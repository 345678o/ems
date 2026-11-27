import type React from "react";
import { Sora } from "next/font/google";
import "@/components/organizer/organizer.css";
import "@/components/organizer/organizer-theme.css";

// Variable on purpose: fixed weight lists get Google "l/font?kit=" URLs
// that Turbopack can't load.
const sora = Sora({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-og",
});

/**
 * Night-aurora backdrop + type for every organizer screen (workspace and
 * the role picker / organizer auth pages). Light or dark follows the app
 * theme (<html class="light|dark">), see organizer-theme.css.
 */
export function OrganizerFrame({ children }: { children: React.ReactNode }) {
  return <div className={`og ${sora.variable}`}>{children}</div>;
}
