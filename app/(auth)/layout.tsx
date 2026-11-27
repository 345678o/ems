import type React from "react";
import { Outfit } from "next/font/google";
import "@/components/auth/auth.css";

// Same geometric face as the landing hero. Variable font on purpose: fixed
// weight lists get Google "l/font?kit=" URLs that Turbopack can't load.
const outfit = Outfit({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-az",
});

export const metadata = {
  title: "Sign in — EMS.MLRIT",
  description: "Sign in or create your EMS.MLRIT account.",
};

/**
 * Standalone frame for sign-in / sign-up: no app navigation before
 * authentication. The page draws its own full-screen animated scene.
 */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className={outfit.variable}>{children}</div>;
}
