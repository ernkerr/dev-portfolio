import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Erin Kerr’s projects: web apps, iOS apps and macOS tools, with the stack behind each one.",
  alternates: { canonical: "/projects" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
