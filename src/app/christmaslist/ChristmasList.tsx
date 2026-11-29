"use client";

import { useEffect, useState } from "react";
import Snowfall from "react-snowfall";
import type { Wish } from "./items";

// The page at /christmaslist. Anyone can mark a gift bought, so nobody
// doubles up, and unmark it. On my own devices (signed in at /review, or
// after tapping "I'm Erin") it never shows what's been bought.

const ERIN_KEY = "christmaslist-erin";
const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-xmas-gold";

function Art({ kind }: { kind: Wish["art"] }) {
  if (kind === "tee")
    return (
      <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
        <path
          d="M22 8l-14 8 5 11 6-3v32h26V24l6 3 5-11-14-8c-1 4-5 7-10 7s-9-3-10-7z"
          className="fill-xmas-snow stroke-xmas-pine"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M24 9c2 3 5 4 8 4s6-1 8-4"
          fill="none"
          className="stroke-xmas-pine"
          strokeWidth="2.5"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
      <path
        d="M24 8c0 7 2 12 8 14 6-2 8-7 8-14l6 2c-2 8-2 14 2 20-1 8-2 18-1 26H17c1-8 0-18-1-26 4-6 4-12 2-20z"
        className="fill-site-ink stroke-xmas-pine"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="30" r="2" className="fill-xmas-gold" />
    </svg>
  );
}

function Gift() {
  return (
    <svg viewBox="0 0 32 32" className="mt-1 h-7 w-7 flex-none" aria-hidden="true">
      <rect x="4" y="13" width="24" height="15" rx="2" className="fill-xmas-berry" />
      <rect x="2.5" y="9" width="27" height="6" rx="1.5" className="fill-xmas-berry" />
      <rect x="14" y="9" width="4" height="19" className="fill-xmas-gold" />
      <path
        d="M16 9c-3-5-9-5-8-1s8 1 8 1zm0 0c3-5 9-5 8-1s-8 1-8 1z"
        fill="none"
        className="stroke-xmas-gold"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function ChristmasList({
  wishes,
  checked,
  erin: signedInAsErin,
}: {
  wishes: Wish[];
  checked: string;
  erin: boolean;
}) {
  const [got, setGot] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [erinHere, setErinHere] = useState(false);
  const [snow, setSnow] = useState(false);
  const erin = signedInAsErin || erinHere;

  useEffect(() => {
    try {
      setErinHere(localStorage.getItem(ERIN_KEY) === "1");
    } catch {}
    setSnow(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (erin) return;
    let stop = false;
    const load = () =>
      fetch("/api/christmaslist", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (!stop && Array.isArray(d.got)) setGot(new Set(d.got));
        })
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
    const next = !got.has(id);
    setBusy(id);
    setProblem(null);
    const before = got;
    const after = new Set(got);
    if (next) after.add(id);
    else after.delete(id);
    setGot(after);
    try {
      const res = await fetch("/api/christmaslist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, got: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "That didn't save. Try again.");
      if (Array.isArray(data.got)) setGot(new Set(data.got));
    } catch (e) {
      setGot(before);
      setProblem(e instanceof Error ? e.message : "That didn't save. Try again.");
    } finally {
      setBusy(null);
    }
  }

  function setErin(on: boolean) {
    try {
      if (on) localStorage.setItem(ERIN_KEY, "1");
      else localStorage.removeItem(ERIN_KEY);
    } catch {}
    setErinHere(on);
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-xmas-snow font-sans text-site-ink">
      {snow && (
        <Snowfall
          color="#C9D9CF" // xmas-flake
          snowflakeCount={80}
          style={{ position: "fixed", zIndex: 0 }}
        />
      )}

      <main className="relative z-10 mx-auto flex max-w-measure flex-col gap-8 px-gutter pb-16 pt-14 md:pt-20">
        <header className="flex flex-col gap-3">
          <p className="flex items-center gap-2 font-mono text-label uppercase text-xmas-berry">
            <span aria-hidden="true">✦</span> Christmas 2026
          </p>
          <h1 className="text-balance font-serif text-display-sm md:text-display">
            Erin&apos;s <em className="text-xmas-pine">wish list</em>
          </h1>
          <p className="text-lead-sm text-site-muted md:text-lead">
            Tap a gift to see it in the store. If you buy one, mark it so
            nobody doubles up.
          </p>
        </header>

        <div className="flex items-start gap-4 rounded-2xl border-2 border-dashed border-xmas-gold bg-xmas-card p-5">
          <Gift />
          <p className="text-body text-site-ink/80">
            <span className="block font-serif text-column-title text-site-ink">
              No pressure at all
            </span>
            Anything close to these is perfect, and so is going completely off
            script. You don&apos;t have to get anything on this list.
          </p>
        </div>

        {erin && (
          <p className="rounded-xl border border-site-line bg-xmas-card px-4 py-3 text-body-sm text-site-muted">
            <span className="font-medium text-site-ink">Hi Erin!</span>{" "}
            Surprise mode is on, so you won&apos;t see what&apos;s been bought.
          </p>
        )}
        {problem && (
          <p role="alert" className="rounded-xl border border-xmas-berry/40 bg-xmas-card px-4 py-3 text-body-sm text-xmas-berry">
            {problem}
          </p>
        )}

        <ul className="flex flex-col gap-6">
          {wishes.map((w) => {
            const isGot = !erin && got.has(w.id);
            return (
              <li
                key={w.id}
                className="relative grid grid-cols-1 overflow-hidden rounded-2xl border border-site-line bg-xmas-card transition-opacity duration-300 motion-reduce:transition-none sm:grid-cols-[7rem_minmax(0,1fr)]"
              >
                <div
                  className={`relative grid h-28 place-items-center border-b-2 border-dashed border-site-line bg-xmas-frost sm:h-auto sm:border-b-0 sm:border-r-2 ${isGot ? "opacity-45" : ""}`}
                >
                  <span className="absolute left-3.5 top-3.5 h-3 w-3 rounded-full border border-site-line bg-xmas-snow" />
                  <Art kind={w.art} />
                </div>

                <div className="flex min-w-0 flex-col gap-3 p-5">
                  <div className={`flex flex-col gap-1 ${isGot ? "opacity-45" : ""}`}>
                    <span className="font-mono text-label uppercase text-site-muted">
                      {w.brand}
                    </span>
                  </div>
                  <h2 className="font-serif text-subhead leading-tight">
                    <a
                      href={w.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`transition-colors hover:text-xmas-berry ${focus} ${isGot ? "text-site-muted line-through decoration-xmas-berry decoration-2" : ""}`}
                    >
                      {w.name}
                    </a>
                  </h2>
                  <div className={`flex flex-wrap gap-1.5 ${isGot ? "opacity-45" : ""}`}>
                    {w.details.map((d) => (
                      <span key={d} className="rounded-full bg-xmas-ribbon px-2.5 py-0.5 text-caption">
                        {d}
                      </span>
                    ))}
                  </div>
                  <p className={`flex flex-wrap items-baseline gap-2 tabular-nums ${isGot ? "opacity-45" : ""}`}>
                    <span className="font-serif text-subhead text-xmas-pine">{w.price}</span>
                    {w.was && (
                      <>
                        <span className="text-body-sm text-site-muted line-through">{w.was}</span>
                        <span className="font-mono text-label uppercase text-xmas-berry">On sale</span>
                      </>
                    )}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <a
                      href={w.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-body-sm font-medium transition-colors ${focus} ${isGot ? "border border-site-line text-site-muted" : "bg-xmas-pine text-xmas-card hover:bg-xmas-pine-dark"}`}
                    >
                      View in store <span aria-hidden="true">↗</span>
                    </a>
                    {!erin && (
                      <button
                        type="button"
                        onClick={() => toggle(w.id)}
                        disabled={!loaded || busy === w.id}
                        aria-pressed={isGot}
                        className={`rounded-full border-2 border-xmas-berry px-4 py-1.5 text-body-sm font-medium text-xmas-berry transition-colors hover:bg-xmas-berry/10 active:scale-95 disabled:cursor-progress disabled:opacity-60 motion-reduce:active:scale-100 ${focus}`}
                      >
                        {isGot ? "Undo, I didn't get it" : "I got this!"}
                      </button>
                    )}
                  </div>
                </div>

                {isGot && (
                  <span className="absolute right-4 top-4 rotate-6 rounded-lg border-2 border-xmas-berry bg-xmas-card px-2.5 font-serif text-column-title italic text-xmas-berry">
                    Got it!
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <footer className="flex flex-col items-center gap-2 text-center text-caption text-site-muted">
          <p>Prices checked {checked}. They may have changed, so check the store.</p>
          <button
            type="button"
            onClick={() => setErin(!erinHere)}
            hidden={signedInAsErin}
            className={`underline decoration-site-line underline-offset-4 hover:text-xmas-berry ${focus}`}
          >
            {erinHere ? "Not Erin? Show what's been bought" : "I'm Erin: hide what's been bought"}
          </button>
        </footer>
      </main>
    </div>
  );
}
