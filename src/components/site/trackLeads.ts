"use client";

import { useEffect } from "react";

// Counts in Google Analytics (the gtag in src/app/layout.tsx) when someone
// reaches out: an email link clicked, a resume opened, the contact form
// sent. These are the site's key events; without them goose-rank can only
// measure traffic. Mark them as key events in GA4 Admin > Events.

type Gtag = (command: "event", name: string, params?: object) => void;

export type LeadEvent = "contact_click" | "resume_download" | "contact_submit";

export function trackLead(event: LeadEvent, params?: object) {
  (window as unknown as { gtag?: Gtag }).gtag?.("event", event, params);
}

// One listener for the whole site, so every mailto link and resume PDF
// counts without each one wiring up its own handler.
export default function TrackLeads() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("mailto:")) {
        trackLead("contact_click", { page: window.location.pathname });
      } else if (href.startsWith("/resume/")) {
        trackLead("resume_download", {
          file: href.split("/").pop(),
          page: window.location.pathname,
        });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
