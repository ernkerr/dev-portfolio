import { del, list, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { WISH_IDS } from "@/app/christmaslist/items";
import {
  bump,
  countOf,
  inBlob,
  inFolder,
  ipOf,
  json,
  type DailyCounts,
} from "@/lib/serverStore";

// Which gifts on my Christmas list (/christmaslist) someone has bought.
//
//   GET   { got: [ids] }
//   POST  { id, got } marks one bought, or not
//
// Anyone can mark one: it's for family and friends, no sign-in. Nothing
// says who. A bought gift is an empty file named for it under
// christmaslist/ in Vercel Blob (the camera's store), or a list in
// .data/christmaslist.json while developing.

export const dynamic = "force-dynamic";

const PREFIX = "christmaslist/";
const FILE = path.join(process.cwd(), ".data", "christmaslist.json");
const MARKS_PER_DAY = 60;
const marks: DailyCounts = new Map();

async function bought(): Promise<string[]> {
  if (inBlob()) {
    const page = await list({ prefix: PREFIX, limit: 1000 });
    return page.blobs
      .map((b) => b.pathname.slice(PREFIX.length))
      .filter((id) => WISH_IDS.has(id));
  }
  if (inFolder()) {
    const text = await readFile(FILE, "utf8").catch(() => "[]");
    const ids = JSON.parse(text);
    return Array.isArray(ids) ? ids.filter((id) => WISH_IDS.has(id)) : [];
  }
  return [];
}

async function mark(id: string, got: boolean) {
  if (inBlob()) {
    if (got)
      await put(PREFIX + id, "1", {
        access: "public",
        contentType: "text/plain",
        addRandomSuffix: false,
        allowOverwrite: true,
      });
    else {
      const page = await list({ prefix: PREFIX + id, limit: 10 });
      const exact = page.blobs.filter((b) => b.pathname === PREFIX + id);
      if (exact.length) await del(exact.map((b) => b.url));
    }
    return;
  }
  if (!inFolder()) throw new Error("No store");
  const ids = new Set(await bought());
  if (got) ids.add(id);
  else ids.delete(id);
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify([...ids]));
}

export async function GET() {
  try {
    return json({ got: await bought() });
  } catch {
    return json({ error: "The list didn't load." }, 502);
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!WISH_IDS.has(id) || typeof body?.got !== "boolean")
    return json({ error: "That isn't on the list." }, 400);

  const ip = ipOf(request);
  if (countOf(marks, ip) >= MARKS_PER_DAY)
    return json({ error: "That's a lot of changes. Try again tomorrow." }, 429);
  bump(marks, ip);

  if (!inBlob() && !inFolder())
    return json({ error: "Saving isn't set up yet." }, 503);
  try {
    await mark(id, body.got);
    return json({ got: await bought() });
  } catch {
    return json({ error: "That didn't save. Try again." }, 502);
  }
}
