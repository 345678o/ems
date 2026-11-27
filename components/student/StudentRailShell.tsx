import type React from "react";

/** Page title + content for the student's own pages (frame comes from AppShell). */
export function StudentRailShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <h1 className="og-h1 og-rise mb-7">{title}</h1>
      {children}
    </div>
  );
}
