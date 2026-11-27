"use client";

import type React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/components/discover/useUserRole";
import { DEMO_ENABLED, DEMO_HOME, startDemo } from "@/lib/demo";

/**
 * A role card's Login button. While demo mode is on it skips the form and
 * opens that role's pages straight away (view only); otherwise it goes to
 * the real sign-in page.
 */
export function RoleLoginButton({
  role,
  href,
  className,
  children,
}: {
  role: UserRole;
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  if (!DEMO_ENABLED) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        startDemo(role);
        router.push(DEMO_HOME[role]);
      }}
    >
      {children}
    </button>
  );
}

/** While demo mode is on, links to the real sign-in forms. */
export function RealLoginLinks() {
  if (!DEMO_ENABLED) return null;
  return (
    <p
      className="og-sub og-rise mt-10 text-center"
      style={{ ["--i" as string]: 5 }}
    >
      Login opens a view-only demo for now. Real account?{" "}
      <Link href="/login/student" className="og-link !text-[var(--og-text)]">
        Student
      </Link>
      {" · "}
      <Link href="/login/admin" className="og-link !text-[var(--og-text)]">
        College admin
      </Link>
      {" · "}
      <Link href="/login/club" className="og-link !text-[var(--og-text)]">
        Club admin
      </Link>
    </p>
  );
}
