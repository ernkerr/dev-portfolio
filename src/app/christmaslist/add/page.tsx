import type { Metadata } from "next";
import { requireSignIn } from "@/app/review/guard";
import { added, plain } from "../wishes";
import AddForm from "./AddForm";

// Where I add to my Christmas list without a deploy. Only me: signed in at
// /review.
export const metadata: Metadata = {
  title: "Add to my Christmas list",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AddPage() {
  await requireSignIn("/christmaslist/add");
  const list = await added().catch(() => []);
  return <AddForm initial={list.map(plain)} />;
}
