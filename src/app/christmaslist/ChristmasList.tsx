"use client";

import { useEffect, useRef, useState } from "react";
import Snowfall from "react-snowfall";
import { focusRing } from "@/components/site/links";
import type { Wish } from "./items";
import Town, { LaceDefs, PageLace, wobbler } from "./Town";

// The page at /christmaslist. Anyone can mark a gift bought, so nobody
// doubles up: it leaves the list for everyone else, and only its buyer
// (this browser, by a token it keeps) sees it still, with Undo. On my own devices it never shows what's been
// bought: signed in at /review, or after opening /christmaslist?erin once
// (?erin=off undoes it). Nothing on the page mentions this.

const ERIN_KEY = "christmaslist-erin";
const BUYER_KEY = "christmaslist-buyer";

// This browser's token, so it can undo what it marked
function buyerToken() {
  const fresh = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  try {
    let t = localStorage.getItem(BUYER_KEY);
    if (!t) {
      t = fresh();
      localStorage.setItem(BUYER_KEY, t);
    }
    return t;
  } catch {
    return fresh(); // undo works until the page is closed
  }
}

// Little stars in the buildings' colors. A few float in the sky around the
// title; the rest are scattered around each card, some lying on top of a
// corner or edge and some peeking out from behind it, every one a
// different size and angle. Seeded, so they land in the same places on
// the server and in the browser.
const STAR_COLORS = [
  "fill-xmas-red",
  "fill-xmas-pink",
  "fill-xmas-orange",
  "fill-xmas-gold",
];
const STAR_SIZES = ["h-3 w-3", "h-4 w-4", "h-5 w-5", "h-6 w-6", "h-7 w-7"];

type StarSpot = {
  top: string;
  left: string;
  turn: number;
  c: string;
  s: string;
  front: boolean;
};

function scatter(seed: number, count: number, around: boolean): StarSpot[] {
  const r = wobbler(seed);
  const pick = <T,>(list: T[]) =>
    list[Math.min(list.length - 1, Math.floor(((r(1) + 1) / 2) * list.length))];
  return Array.from({ length: count }, (_, k) => {
    let top: number;
    let left: number;
    if (around) {
      // Each card gets a top corner, the opposite bottom corner and a spot
      // along the top (lying on it), and one on each side and along the
      // bottom (tucked behind), all nudged at random
      const flip = seed % 2 === 0;
      const spots: [number, number][] = [
        [0, flip ? 3 : 97],
        [100, flip ? 94 : 6],
        [0, 45 + r(25)],
        [30 + r(15), flip ? 100 : 0],
        [65 + r(15), flip ? 0 : 100],
        [100, 40 + r(20)],
      ];
      [top, left] = spots[k % spots.length];
      top += r(3);
      left += r(3);
    } else {
      // beside the title, not over it
      top = 22 + r(22);
      const side = r(1) > 0;
      left = side ? 96 + r(4) : 4 + r(4);
    }
    return {
      top: `${Math.round(top * 10) / 10}%`,
      left: `${Math.round(left * 10) / 10}%`,
      turn: Math.round(r(30)),
      c: STAR_COLORS[(k + Math.floor((r(1) + 1) * 2)) % STAR_COLORS.length],
      s: pick(STAR_SIZES),
      front: around && k < 3,
    };
  });
}

const STAR_PATH =
  "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6Z";

function Stars({ spots }: { spots: StarSpot[] }) {
  return (
    <>
      {spots.map((p) => (
        <svg
          key={`${p.top}-${p.left}`}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 ${p.s} ${p.front ? "z-20" : "z-0"}`}
          style={{ top: p.top, left: p.left, rotate: `${p.turn}deg` }}
        >
          <path className={p.c} d={STAR_PATH} />
        </svg>
      ))}
    </>
  );
}

const SKY_STARS = scatter(7, 9, false).map((p) => ({ ...p, front: false }));

function Bought() {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-label uppercase text-xmas-red">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-xmas-red"
      />
      You got this
    </span>
  );
}

export default function ChristmasList({
  wishes,
  erin: signedInAsErin,
}: {
  wishes: Wish[];
  erin: boolean;
}) {
  const [got, setGot] = useState<Set<string>>(new Set());
  const [mine, setMine] = useState<Set<string>>(new Set());
  const token = useRef<string>("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [erinHere, setErinHere] = useState(false);
  const [snow, setSnow] = useState(false);
  const erin = signedInAsErin || erinHere;

  useEffect(() => {
    try {
      const ask = new URLSearchParams(location.search).get("erin");
      if (ask === "off") localStorage.removeItem(ERIN_KEY);
      else if (ask !== null) localStorage.setItem(ERIN_KEY, "1");
      setErinHere(localStorage.getItem(ERIN_KEY) === "1");
    } catch {}
    setSnow(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const take = (d: { got?: unknown; mine?: unknown }) => {
    if (Array.isArray(d.got)) setGot(new Set(d.got));
    if (Array.isArray(d.mine)) setMine(new Set(d.mine));
  };
  const headers = () => {
    token.current ||= buyerToken();
    return { "x-gift-buyer": token.current };
  };

  useEffect(() => {
    if (erin) return;
    let stop = false;
    const load = () =>
      fetch("/api/christmaslist", { cache: "no-store", headers: headers() })
        .then((r) => r.json())
        .then((d) => !stop && take(d))
        .catch(() => {})
        .finally(() => !stop && setLoaded(true));
    load();
    // Pick up what others mark while the page is open
    const timer = setInterval(load, 30_000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [erin]);

  async function toggle(id: string) {
    if (busy) return;
    const next = !mine.has(id);
    setBusy(id);
    setProblem(null);
    try {
      const res = await fetch("/api/christmaslist", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers() },
        body: JSON.stringify({ id, got: next }),
      });
      const data = await res.json().catch(() => ({}));
      take(data); // a 409 also brings back the list as it is now
      if (!res.ok)
        throw new Error(data.error || "That didn't save. Try again.");
    } catch (e) {
      setProblem(
        e instanceof Error ? e.message : "That didn't save. Try again.",
      );
    } finally {
      setBusy(null);
    }
  }

  // Others' gifts leave the list once bought; mine stay, so I can undo
  const shown = erin
    ? wishes
    : wishes.filter((w) => !got.has(w.id) || mine.has(w.id));

  // View in store takes the town's colors in turn, down the list
  const BUTTONS = [
    "bg-xmas-red text-xmas-cream hover:bg-xmas-red/90",
    "bg-xmas-pink text-site-ink hover:bg-xmas-pink/90",
    "bg-xmas-orange text-site-ink hover:bg-xmas-orange/90",
    "bg-xmas-gold text-site-ink hover:bg-xmas-gold/90",
  ];

  const card = (w: Wish, i: number) => {
    const isGot = !erin && mine.has(w.id);
    return (
      <li key={w.id} className="relative">
        <Stars spots={scatter(w.id.length * 131 + i * 17 + i, 6, true)} />
        <div className="relative z-10 flex flex-col gap-5 bg-xmas-cream p-5 sm:p-6">
          {(w.brand || isGot) && (
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-label uppercase text-site-muted">
                {w.brand}
              </span>
              {isGot && <Bought />}
            </div>
          )}

          <div className={`flex flex-col gap-2 ${isGot ? "opacity-50" : ""}`}>
            <h3
              className={`font-serif text-subhead leading-snug ${isGot ? "line-through decoration-xmas-red decoration-2" : ""}`}
            >
              {w.url ? (
                <a
                  href={w.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-colors hover:text-xmas-red ${focusRing}`}
                >
                  {w.name}
                </a>
              ) : (
                w.name
              )}
            </h3>

            {w.details.length > 0 && (
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 text-caption text-site-muted">
                {w.details.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {(w.url || !erin) && (
            <div
              className={`grid grid-cols-1 gap-2 ${w.url && !erin ? "sm:grid-cols-2" : ""}`}
            >
              {w.url && (
                <a
                  href={w.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex h-11 items-center justify-center text-body-sm font-medium transition-colors ${focusRing} ${isGot ? "border border-site-ink/20 text-site-ink hover:border-site-ink/50" : BUTTONS[i % BUTTONS.length]}`}
                >
                  View in store
                </a>
              )}
              {!erin && (
                <button
                  type="button"
                  onClick={() => toggle(w.id)}
                  disabled={!loaded || busy === w.id}
                  aria-pressed={isGot}
                  className={`flex h-11 items-center justify-center border text-body-sm font-medium transition-colors disabled:cursor-progress disabled:opacity-60 ${focusRing} ${isGot ? "border-xmas-red text-xmas-red hover:bg-xmas-red/5" : "border-site-ink/20 text-site-ink hover:border-xmas-red hover:text-xmas-red"}`}
                >
                  {isGot ? "Undo" : "I bought this"}
                </button>
              )}
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-xmas-night font-sans text-site-ink">
      <LaceDefs />
      <PageLace />
      {snow && (
        <Snowfall
          color="#FFF7E8" // xmas-cream
          snowflakeCount={40}
          radius={[1, 2.5]}
          speed={[0.4, 1.2]}
          wind={[-0.3, 0.6]}
          style={{ position: "fixed", zIndex: 0 }}
        />
      )}

      <main className="relative z-10 mx-auto flex max-w-measure flex-col gap-8 px-gutter pb-16 pt-14 md:pt-20">
        <header className="relative flex flex-col gap-3 text-center">
          <Stars spots={SKY_STARS} />
          <p className="font-mono text-label uppercase text-xmas-gold">
            Christmas 2026
          </p>
          <h1 className="text-balance font-serif text-display-sm text-xmas-cream md:text-display">
            Erin&apos;s wish list
          </h1>
          <p className="text-lead-sm text-xmas-cream/80 md:text-lead">
            No pressure. Anything close is perfect, and so is going off script.
          </p>
        </header>

        <Town />

        <div className="relative flex flex-col gap-4">
          {problem && (
            <p role="alert" className="text-body-sm text-xmas-window">
              {problem}
            </p>
          )}

          {!erin && loaded && shown.length === 0 && (
            <p className="bg-xmas-cream px-5 py-6 text-center text-body text-site-ink/80">
              Everything&apos;s taken care of. Going off script is always
              welcome.
            </p>
          )}

          {(erin || loaded) && (
            <ul className="flex flex-col gap-4">
              {shown.filter((w) => !w.idea).map(card)}
            </ul>
          )}

          {(erin || loaded) && shown.some((w) => w.idea) && (
            <>
              <h2 className="mt-6 font-mono text-label uppercase text-xmas-gold">
                A few ideas
              </h2>
              <ul className="flex flex-col gap-4">
                {shown.filter((w) => w.idea).map(card)}
              </ul>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
