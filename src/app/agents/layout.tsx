import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agents",
  description:
    "AI agents Erin Kerr has built for real production work: systems that read messy real-world inputs, reason with tools and take action, with a human in the loop.",
  alternates: { canonical: "/agents" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
