import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Git Racer",
  description:
    "Git Racer turns your GitHub contributions into a race against your friends. A web app built with React, Hono, PostgreSQL and Three.js.",
  alternates: { canonical: "/gitRacer" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
