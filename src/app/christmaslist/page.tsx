import type { Metadata } from "next";
import { signedIn } from "@/app/review/guard";
import ChristmasList from "./ChristmasList";
import { allWishes } from "./wishes";

// My Christmas list, for family and friends. Not linked from the site and
// kept out of search.
export const metadata: Metadata = {
  title: "Erin's Christmas List",
  description: "What I'd love for Christmas, with links to each gift.",
  alternates: { canonical: "/christmaslist" },
  robots: { index: false, follow: false },
  // The link preview: opengraph-image.png and twitter-image.png here, the
  // town at night with the title
  openGraph: {
    title: "Erin's wish list",
    description:
      "No pressure. Anything close is perfect, and so is going off script.",
    url: "https://erinkerr.me/christmaslist",
    siteName: "Erin Kerr",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Erin's wish list",
    description:
      "No pressure. Anything close is perfect, and so is going off script.",
  },
};

export const dynamic = "force-dynamic";

export default async function ChristmasListPage() {
  // Signed in at /review means it's me: hide what's been bought
  return <ChristmasList wishes={await allWishes()} erin={await signedIn()} />;
}
