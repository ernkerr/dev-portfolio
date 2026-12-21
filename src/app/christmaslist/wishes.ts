import { del, list, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { inBlob, inFolder } from "@/lib/serverStore";
import { WISHES, type Wish } from "./items";

// Everything on my Christmas list: the gifts in items.ts, plus the ones I add
// at /christmaslist/add. Those live in Vercel Blob, one file per gift,
// "christmaslist-wishes/<id>.json" (never rewritten, so a cached copy is never
// stale), or in .data/christmaslist-wishes.json while developing.

const PREFIX = "christmaslist-wishes/";
const FILE = path.join(process.cwd(), ".data", "christmaslist-wishes.json");

export type Added = Wish & { file?: string };

// A gift without where it's stored, for the page
export const plain = (w: Added): Wish => {
  const copy = { ...w };
  delete copy.file;
  return copy;
};

export async function added(): Promise<Added[]> {
  if (inBlob()) {
    const page = await list({ prefix: PREFIX, limit: 1000 });
    const blobs = [...page.blobs].sort(
      (a, b) => +new Date(a.uploadedAt) - +new Date(b.uploadedAt),
    );
    const read = await Promise.all(
      blobs.map((b) =>
        fetch(b.url, { cache: "no-store" })
          .then((r) => (r.ok ? (r.json() as Promise<Wish>) : null))
          .then((w) => (w ? { ...w, file: b.url } : null))
          .catch(() => null),
      ),
    );
    return read.filter((w) => w !== null) as Added[];
  }
  if (inFolder()) {
    const text = await readFile(FILE, "utf8").catch(() => "[]");
    return JSON.parse(text) as Added[];
  }
  return [];
}

// The whole list, in the order it shows: my gifts, the ones I added, then
// ideas (the page puts ideas in their own section either way)
export async function allWishes(): Promise<Wish[]> {
  const extra = (await added().catch(() => [])).map(plain);
  return [...WISHES, ...extra];
}

export async function wishIds() {
  return new Set((await allWishes()).map((w) => w.id));
}

export async function addWish(wish: Wish) {
  if (inBlob()) {
    await put(`${PREFIX}${wish.id}.json`, JSON.stringify(wish), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
    });
    return;
  }
  const all = await added();
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify([...all, wish]));
}

export async function removeWish(id: string) {
  const all = await added();
  const it = all.find((w) => w.id === id);
  if (!it) return false;
  if (inBlob()) await del(it.file!);
  else await writeFile(FILE, JSON.stringify(all.filter((w) => w.id !== id)));
  return true;
}
