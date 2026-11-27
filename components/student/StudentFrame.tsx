import type React from "react";
import { Anton } from "next/font/google";
import { OrganizerFrame } from "@/components/organizer/OrganizerFrame";
import "@/components/student/student.css";

// Condensed display face for the event page's section heads and prices.
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-st-display",
});

/** Night-aurora frame for student screens (adds the display face). */
export function StudentFrame({ children }: { children: React.ReactNode }) {
  return (
    <OrganizerFrame>
      <div className={anton.variable}>{children}</div>
    </OrganizerFrame>
  );
}
