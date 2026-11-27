import type React from "react";
import { RoleGate } from "@/components/discover/RoleGate";
import { ShowcaseFrame } from "@/components/discover/ShowcaseFrame";

export const metadata = {
  title: "Organizer — EMS.MLRIT",
  description: "Run your club's events: registrations, sales and details.",
};

/** Club workspace in the shared app frame (event workspaces add sections). */
export default function ClubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ShowcaseFrame>
      <RoleGate allow={["club"]}>{children}</RoleGate>
    </ShowcaseFrame>
  );
}
