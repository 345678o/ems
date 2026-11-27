import type React from "react";
import "@/components/discover/discover.css";
import { StudentFrame } from "@/components/student/StudentFrame";
import { AppShell } from "@/components/shell/AppShell";

/**
 * The app frame for every signed-in area and the public pages: night-aurora
 * backdrop, labelled rail (menu per role) and top bar. Older screens built
 * on the dz theme keep their tokens through the inner `dz` wrapper.
 */
export function ShowcaseFrame({ children }: { children: React.ReactNode }) {
  return (
    <StudentFrame>
      <AppShell>
        <div className="dz st-page">{children}</div>
      </AppShell>
    </StudentFrame>
  );
}
