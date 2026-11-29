import type { Metadata } from "next";
import { signedIn } from "@/app/review/guard";
import ChristmasList from "./ChristmasList";
import { CHECKED, WISHES } from "./items";

// My Christmas list, for family and friends. Not linked from the site and
// kept out of search.
export const metadata: Metadata = {
  title: "Erin's Christmas List",
  description: "What I'd love for Christmas, with links to each gift.",
  alternates: { canonical: "/christmaslist" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ChristmasListPage() {
  // Signed in at /review means it's me: hide what's been bought
  return (
    <ChristmasList wishes={WISHES} checked={CHECKED} erin={await signedIn()} />
  );
}
