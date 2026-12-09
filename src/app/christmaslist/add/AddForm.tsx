"use client";

import Link from "next/link";
import { useState } from "react";
import { focusRing } from "@/components/site/links";
import type { Wish } from "../items";

const API = "/api/christmaslist/wishes?review";

const field = `h-11 w-full border border-site-ink/20 bg-xmas-cream px-3 text-body-sm text-site-ink placeholder:text-site-muted ${focusRing}`;
const labelText = "font-mono text-label uppercase text-site-muted";

export default function AddForm({ initial }: { initial: Wish[] }) {
  const [list, setList] = useState(initial);
  const [idea, setIdea] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  async function send(method: "POST" | "DELETE", body: object) {
    setBusy(true);
    setNote(null);
    try {
      const response = await fetch(API, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNote({ ok: false, text: data.error ?? "That didn't work." });
        return null;
      }
      setList(data.added ?? []);
      return data;
    } catch {
      setNote({ ok: false, text: "That didn't go through. Try again." });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    const data = await send("POST", { ...values, idea });
    if (data?.wish) {
      form.reset();
      setNote({ ok: true, text: `Added ${data.wish.name}.` });
    }
  }

  return (
    <div className="min-h-screen bg-xmas-night font-sans text-site-ink">
      <main className="mx-auto flex max-w-measure flex-col gap-8 px-gutter pb-16 pt-14">
        <header className="flex flex-col gap-3">
          <p className="font-mono text-label uppercase text-xmas-gold">
            Only you see this
          </p>
          <h1 className="font-serif text-display-sm text-xmas-cream">
            Add to my list
          </h1>
          <p className="text-body text-xmas-cream/80">
            Paste a link. The name and store come from the page if you leave
            them blank. It shows on{" "}
            <Link
              href="/christmaslist"
              className={`underline decoration-xmas-cream/40 underline-offset-4 hover:text-xmas-gold ${focusRing}`}
            >
              the list
            </Link>{" "}
            right away.
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-5 bg-xmas-cream p-5 sm:p-6"
        >
          <label className="flex items-center gap-3 text-body-sm text-site-ink">
            <input
              type="checkbox"
              checked={idea}
              onChange={(e) => setIdea(e.target.checked)}
              className={`h-4 w-4 accent-xmas-red ${focusRing}`}
            />
            An idea, no link yet
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelText}>Link{idea ? " (optional)" : ""}</span>
            <input
              name="url"
              type="url"
              inputMode="url"
              required={!idea}
              placeholder="https://"
              className={field}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelText}>Name{idea ? "" : " (optional)"}</span>
            <input
              name="name"
              required={idea}
              placeholder={idea ? "A pocket photo printer" : "From the page"}
              className={field}
            />
          </label>

          {!idea && (
            <label className="flex flex-col gap-2">
              <span className={labelText}>Store or brand (optional)</span>
              <input
                name="brand"
                placeholder="From the page"
                className={field}
              />
            </label>
          )}

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className={labelText}>Size</span>
              <input name="size" className={field} />
            </label>
            <label className="flex flex-col gap-2">
              <span className={labelText}>Color</span>
              <input name="color" className={field} />
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className={`flex h-11 items-center justify-center bg-xmas-red text-body-sm font-medium text-xmas-cream transition-colors hover:bg-xmas-red/90 disabled:cursor-progress disabled:opacity-60 ${focusRing}`}
          >
            {busy ? "Saving…" : "Add to my list"}
          </button>

          {note && (
            <p
              role={note.ok ? "status" : "alert"}
              className={`text-body-sm ${note.ok ? "text-xmas-green" : "text-xmas-red"}`}
            >
              {note.text}
            </p>
          )}
        </form>

        <section className="flex flex-col gap-4">
          <h2 className="font-mono text-label uppercase text-xmas-gold">
            Added here
          </h2>
          {list.length === 0 ? (
            <p className="text-body-sm text-xmas-cream/70">
              Nothing yet. The gifts already in the code don&apos;t show here.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {list.map((w) => (
                <li
                  key={w.id}
                  className="flex items-center justify-between gap-4 bg-xmas-cream p-4"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="font-mono text-label uppercase text-site-muted">
                      {w.idea ? "Idea" : w.brand}
                    </span>
                    {w.url ? (
                      <a
                        href={w.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`truncate font-serif text-tile-title hover:text-xmas-red ${focusRing}`}
                      >
                        {w.name}
                      </a>
                    ) : (
                      <span className="truncate font-serif text-tile-title">
                        {w.name}
                      </span>
                    )}
                    {w.details.length > 0 && (
                      <span className="text-caption text-site-muted">
                        {w.details.map(([k, v]) => `${k} ${v}`).join(" · ")}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (confirm(`Take ${w.name} off the list?`))
                        send("DELETE", { id: w.id });
                    }}
                    className={`h-9 shrink-0 border border-site-ink/20 px-3 text-body-sm text-site-ink transition-colors hover:border-xmas-red hover:text-xmas-red disabled:opacity-60 ${focusRing}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
