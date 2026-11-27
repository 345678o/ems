import type React from "react";
import { ShowcaseFrame } from "@/components/discover/ShowcaseFrame";

export const metadata = {
  title: "Profile — EMS.MLRIT",
};

export default function ProfileLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <ShowcaseFrame>{children}</ShowcaseFrame>;
}
