import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ASCII Cam",
  description:
    "A real-time webcam and image to ASCII art converter with custom character sets and export options, built in about 2 hours with React and the Canvas API.",
  alternates: { canonical: "/asciiCam" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
