import { del, list, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { wishIds } from "@/app/christmaslist/wishes";
import {
  bump,
  countOf,
  hash,
  inBlob,
  inFolder,
  ipOf,
  json,
  type DailyCounts,
} from "@/lib/serverStore";

// Which gifts on my Christmas list (/christmaslist) someone has bought.
//
//   GET   { got: [ids], mine: [ids] }: every bought gift, and the ones the
//         asker bought
//   POST  { id, got } marks one bought, or, for whoever bought it, not
//
// No sign-in: whoever marks a gift is a token their browser keeps
// (x-gift-buyer), like the aquarium's fish owners. Once a gift is bought
// it leaves the list for everyone else, and only its buyer can undo it.
// Nothing says who anyone is.
//
// A bought gift is an empty file, "christmaslist/<id>--<buyer>", the buyer
// a hash of their token, in Vercel Blob (the camera's store), or an entry
// in .data/christmaslist.json while developing.

export const dynamic = "force-dynamic";

const PREFIX = "christmaslist/";
const FILE = path.join(process.cwd(), ".data", "christmaslist.json");
const NAME = /^([a-z0-9-]+)--([0-9a-f]{16})$/;
const TOKEN = /^[\w-]{16,100}$/;
const MARKS_PER_DAY = 60;
const marks: DailyCounts = new Map();

type Bought = { id: string; buyer: string; url?: string };

const buyerOf = (request: Request) => {
  const token = request.headers.get("x-gift-buyer") ?? "";
  return TOKEN.test(token) ? hash(token).toString("hex").slice(0, 16) : null;
};

async function bought(): Promise<Bought[]> {
  const ids = await wishIds();
  if (inBlob()) {
    const page = await list({ prefix: PREFIX, limit: 1000 });
    return page.blobs.flatMap((b) => {
      const m = NAME.exec(b.pathname.slice(PREFIX.length));
      return m && ids.has(m[1]) ? [{ id: m[1], buyer: m[2], url: b.url }] : [];
    });
  }
  if (inFolder()) {
    const text = await readFile(FILE, "utf8").catch(() => "{}");
    const map = JSON.parse(text) as Record<string, string>;
    return Object.entries(map)
      .filter(([id]) => ids.has(id))
      .map(([id, buyer]) => ({ id, buyer }));
  }
  return [];
}

async function saveFolder(all: Bought[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(
    FILE,
    JSON.stringify(Object.fromEntries(all.map((b) => [b.id, b.buyer]))),
  );
}

const answer = (all: Bought[], buyer: string | null) =>
  json({
    got: [...new Set(all.map((b) => b.id))],
    mine: all.filter((b) => b.buyer === buyer).map((b) => b.id),
  });

export async function GET(request: Request) {
  try {
    return answer(await bought(), buyerOf(request));
  } catch {
    return json({ error: "The list didn't load." }, 502);
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!(await wishIds()).has(id) || typeof body?.got !== "boolean")
    return json({ error: "That isn't on the list." }, 400);
  const buyer = buyerOf(request);
  if (!buyer) return json({ error: "Reload the page and try again." }, 400);

  const ip = ipOf(request);
  if (countOf(marks, ip) >= MARKS_PER_DAY)
    return json({ error: "That's a lot of changes. Try again tomorrow." }, 429);
  bump(marks, ip);

  if (!inBlob() && !inFolder())
    return json({ error: "Saving isn't set up yet." }, 503);
  try {
    const all = await bought();
    const it = all.filter((b) => b.id === id);
    if (body.got) {
      if (it.some((b) => b.buyer !== buyer))
        return json({ error: "Someone already got this one." }, 409);
      if (!it.length) {
        if (inBlob())
          await put(`${PREFIX}${id}--${buyer}`, "1", {
            access: "public",
            contentType: "text/plain",
            addRandomSuffix: false,
            allowOverwrite: true,
          });
        else await saveFolder([...all, { id, buyer }]);
      }
    } else {
      const mine = it.filter((b) => b.buyer === buyer);
      if (!mine.length)
        return json({ error: "Only whoever bought it can undo that." }, 403);
      if (inBlob()) await del(mine.map((b) => b.url!));
      else
        await saveFolder(
          all.filter((b) => !(b.id === id && b.buyer === buyer)),
        );
    }
    return answer(await bought(), buyer);
  } catch {
    return json({ error: "That didn't save. Try again." }, 502);
  }
}
