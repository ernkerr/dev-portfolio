"use client";

import { useEffect, useState } from "react";
import Snowfall from "react-snowfall";
import { focusRing } from "@/components/site/links";
import type { Wish } from "./items";

// The page at /christmaslist. Anyone can mark a gift bought, so nobody
// doubles up, and unmark it. On my own devices (signed in at /review, or
// after tapping "I'm Erin") it never shows what's been bought.

const ERIN_KEY = "christmaslist-erin";

// A little bow over the title
function Bow() {
  return (
    <svg viewBox="0 0 40 24" className="h-6 w-10" aria-hidden="true">
      <path
        d="M20 12C15 4 5 2 4 8s9 7 16 4zm0 0c5-8 15-10 16-4s-9 7-16 4z"
        fill="none"
        className="stroke-xmas-berry"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M18 13l-5 9m9-9l5 9"
        fill="none"
        className="stroke-xmas-berry"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="20" cy="12" r="2.25" className="fill-xmas-berry" />
    </svg>
  );
}

function Status({ got }: { got: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-label uppercase ${got ? "text-xmas-berry" : "text-site-muted"}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${got ? "bg-xmas-berry" : "bg-xmas-pine"}`}
      />
      {got ? "Bought" : "Still needed"}
    </span>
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
  const needed = wishes.filter((w) => !got.has(w.id)).length;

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
          color="#D3DCE5" // xmas-flake
          snowflakeCount={28}
          radius={[1, 2.5]}
          speed={[0.4, 1.2]}
          wind={[-0.3, 0.6]}
          style={{ position: "fixed", zIndex: 0 }}
        />
      )}

      <main className="relative z-10 mx-auto flex max-w-measure flex-col gap-8 px-gutter pb-16 pt-14 md:pt-20">
        <header className="flex flex-col gap-3">
          <Bow />
          <p className="font-mono text-label uppercase text-site-muted">
            Christmas 2026
          </p>
          <h1 className="text-balance font-serif text-display-sm md:text-display">
            Erin&apos;s wish list
          </h1>
          <p className="text-lead-sm text-site-ink/80 md:text-lead">
            Tap a gift to see it in the store. If you buy one, mark it so
            nobody doubles up.
          </p>
        </header>

        <p className="border border-site-line bg-site-paper px-5 py-4 text-body text-site-ink/80">
          <span className="font-medium text-site-ink">No pressure.</span>{" "}
          Anything close to these is perfect, and so is going off script. You
          don&apos;t have to get anything here.
        </p>

        <div className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-mono text-label uppercase text-site-muted">
              The list
            </h2>
            {!erin && loaded && (
              <p className="text-body-sm text-site-muted" aria-live="polite">
                {needed === 0
                  ? "Everything's been bought"
                  : `${needed} of ${wishes.length} still needed`}
              </p>
            )}
          </div>

          {erin && (
            <p className="text-body-sm text-site-muted">
              <span className="font-medium text-site-ink">Hi Erin.</span>{" "}
              Surprise mode is on, so you won&apos;t see what&apos;s been
              bought.
            </p>
          )}
          {problem && (
            <p role="alert" className="text-body-sm text-xmas-berry">
              {problem}
            </p>
          )}

          <ul className="flex flex-col gap-4">
            {wishes.map((w) => {
              const isGot = !erin && got.has(w.id);
              const rows: [string, string][] = w.details;
              return (
                <li
                  key={w.id}
                  className={`flex flex-col gap-5 border bg-site-paper p-5 transition-colors motion-reduce:transition-none sm:p-6 ${isGot ? "border-site-line" : "border-site-line hover:border-site-muted/50"}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-label uppercase text-site-muted">
                      {w.brand}
                    </span>
                    {!erin && <Status got={isGot} />}
                  </div>

                  <div className={`flex flex-col gap-4 ${isGot ? "opacity-50" : ""}`}>
                    <h3
                      className={`font-serif text-subhead leading-snug ${isGot ? "line-through decoration-xmas-berry decoration-2" : ""}`}
                    >
                      <a
                        href={w.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`transition-colors hover:text-xmas-berry ${focusRing}`}
                      >
                        {w.name}
                      </a>
                    </h3>

                    {rows.length > 0 && (
                      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1 text-body-sm">
                        {rows.map(([k, v]) => (
                          <div key={k} className="contents">
                            <dt className="text-site-muted">{k}</dt>
                            <dd className="text-site-ink">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <p className="flex flex-wrap items-baseline gap-2 tabular-nums">
                      {w.price ? (
                        <>
                          <span className="text-lead-sm font-medium text-site-ink">
                            {w.price}
                          </span>
                          {w.was && (
                            <>
                              <span className="text-body-sm text-site-muted line-through">
                                {w.was}
                              </span>
                              <span className="font-mono text-label uppercase text-xmas-berry">
                                Sale
                              </span>
                            </>
                          )}
                        </>
                      ) : (
                        <span className="text-body-sm text-site-muted">
                          See the price on {w.brand}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <a
                      href={w.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex h-11 items-center justify-center gap-2 text-body-sm font-medium transition-colors ${focusRing} ${isGot ? "border border-site-line text-site-ink hover:border-site-muted" : "bg-site-ink text-site-paper hover:bg-site-ink/85"}`}
                    >
                      View in store <span aria-hidden="true">↗</span>
                    </a>
                    {!erin && (
                      <button
                        type="button"
                        onClick={() => toggle(w.id)}
                        disabled={!loaded || busy === w.id}
                        aria-pressed={isGot}
                        className={`flex h-11 items-center justify-center border text-body-sm font-medium transition-colors disabled:cursor-progress disabled:opacity-60 ${focusRing} ${isGot ? "border-xmas-berry text-xmas-berry hover:bg-xmas-berry/5" : "border-site-line text-site-ink hover:border-xmas-berry hover:text-xmas-berry"}`}
                      >
                        {isGot ? "Undo, I didn't buy it" : "I bought this"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <footer className="flex flex-col items-center gap-2 text-center text-caption text-site-muted">
          <p>Prices checked {checked}. They may have changed.</p>
          <button
            type="button"
            onClick={() => setErin(!erinHere)}
            hidden={signedInAsErin}
            className={`underline decoration-site-line underline-offset-4 hover:text-xmas-berry ${focusRing}`}
          >
            {erinHere
              ? "Not Erin? Show what's been bought"
              : "I'm Erin: hide what's been bought"}
          </button>
        </footer>
      </main>
    </div>
  );
}
