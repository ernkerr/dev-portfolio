import { randomBytes } from "node:crypto";
import { addWish, added, plain, removeWish } from "@/app/christmaslist/wishes";
import type { Wish } from "@/app/christmaslist/items";
import { inBlob, inFolder, json, refused, reviewing } from "@/lib/serverStore";

// Adding to my Christmas list from /christmaslist/add, without a deploy.
// Only me: signed in at /review, called with ?review.
//
//   GET     the gifts added here
//   POST    { url?, name?, brand?, size?, color?, idea? } adds one. A blank
//           name or brand is read from the store's page.
//   DELETE  { id } takes one off

export const dynamic = "force-dynamic";

// Tracking bits stores and Instagram add to a shared link
const TRACKING =
  /^(utm_.*|fbclid|gclid|igsh|igshid|mc_[a-z]+|_su_rec|_pos|_sid|_ss|_psq|_v|ref|ref_|share_.*|si|srsltid|pf_rd_.*|pd_rd_.*|psc|th|dib.*|crid|sprefix|qid|sr)$/i;

const clean = (raw: string) => {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    for (const key of [...url.searchParams.keys()])
      if (TRACKING.test(key)) url.searchParams.delete(key);
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
};

const text = (value: unknown, max = 120) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCharCode(parseInt(n, 16)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const meta = (html: string, key: string) => {
  const tag = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`,
    "i",
  ).exec(html)?.[0];
  const content = tag && /content=["']([^"']*)["']/i.exec(tag)?.[1];
  return content ? decode(content) : "";
};

// The product's name and store, from the page's link preview tags
async function lookUp(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; erinkerr.me Christmas list; link preview)",
        Accept: "text/html",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return {};
    const html = (await response.text()).slice(0, 400_000);
    const title =
      meta(html, "og:title") ||
      meta(html, "twitter:title") ||
      decode(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] ?? "");
    return { name: title, brand: meta(html, "og:site_name") };
  } catch {
    return {};
  }
}

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

// When the page can't be read: "the-blueprint" from the path, "Slam" from
// slam.co
const fromUrl = (url: string) => {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^(www|shop|store)\./, "").split(".")[0];
  const slug = pathname
    .split("/")
    .filter(
      (p) =>
        p &&
        !/^\d+$/.test(p) &&
        !/^(products?|listing|dp|p|item|shop)$/i.test(p),
    )
    .pop();
  return {
    name: slug
      ? titleCase(decodeURIComponent(slug).replace(/[-_+]+/g, " "))
      : "",
    brand: titleCase(host),
  };
};

// "Parker Top – Marcella" → "Parker Top"
const trimStore = (name: string, brand: string) => {
  if (!brand) return name;
  const parts = name.split(/\s+[|–—-]\s+/);
  return parts.length > 1 &&
    parts.some((p) => p.toLowerCase() === brand.toLowerCase())
    ? parts.filter((p) => p.toLowerCase() !== brand.toLowerCase()).join(" – ")
    : name;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "gift";

async function me(request: Request) {
  const review = await reviewing(request);
  if (review === "yes") return null;
  return review === "no"
    ? json({ error: "Sign in at /review." }, 401)
    : refused(review);
}

export async function GET(request: Request) {
  const no = await me(request);
  if (no) return no;
  return json({ added: (await added()).map(plain) });
}

export async function POST(request: Request) {
  const no = await me(request);
  if (no) return no;
  if (!inBlob() && !inFolder())
    return json({ error: "Saving isn't set up yet." }, 503);

  const body = await request.json().catch(() => null);
  const idea = body?.idea === true;
  const raw = text(body?.url, 2000);
  const url = raw ? clean(raw) : null;
  if (raw && !url) return json({ error: "That link doesn't look right." }, 400);
  if (!url && !idea) return json({ error: "Paste a link." }, 400);

  let name = text(body?.name);
  let brand = text(body?.brand, 60);
  if (url && (!name || !brand)) {
    const found = await lookUp(url);
    const guess = fromUrl(url);
    brand ||= text(found.brand, 60) || guess.brand;
    name ||= text(trimStore(found.name ?? "", brand), 120) || guess.name;
  }
  if (!name) return json({ error: "Give it a name." }, 400);

  const details: [string, string][] = [];
  const color = text(body?.color, 60);
  const size = text(body?.size, 60);
  if (color) details.push(["Color", color]);
  if (size) details.push(["Size", size]);

  const wish: Wish = {
    id: `${slugify(name)}-${randomBytes(3).toString("hex")}`,
    ...(brand && !idea ? { brand } : {}),
    ...(idea ? { idea: true as const } : {}),
    name,
    details,
    ...(url ? { url } : {}),
  };
  try {
    await addWish(wish);
    return json({ wish, added: (await added()).map(plain) });
  } catch {
    return json({ error: "That didn't save. Try again." }, 502);
  }
}

export async function DELETE(request: Request) {
  const no = await me(request);
  if (no) return no;
  const body = await request.json().catch(() => null);
  const id = text(body?.id, 80);
  try {
    if (!(await removeWish(id)))
      return json({ error: "That isn't one you added here." }, 404);
    return json({ added: (await added()).map(plain) });
  } catch {
    return json({ error: "That didn't save. Try again." }, 502);
  }
}
