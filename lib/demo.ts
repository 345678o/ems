"use client";

import { useSyncExternalStore } from "react";
import type { UserRole } from "@/components/discover/useUserRole";

/**
 * Click-through demo: lets someone open the student, club or admin screens
 * without signing in. UI only — it just lets RoleGate render the pages.
 * Data still comes through Supabase RLS and the API with no session, so
 * nothing private is exposed and nothing can be saved.
 *
 * On in development; in production only with NEXT_PUBLIC_DEMO_MODE=true.
 */
export const DEMO_ENABLED =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const KEY = "ems-demo-role";
const ROLES: UserRole[] = ["student", "club", "admin"];
const listeners = new Set<() => void>();

function read(): UserRole | null {
  if (!DEMO_ENABLED) return null;
  try {
    const v = sessionStorage.getItem(KEY);
    return ROLES.includes(v as UserRole) ? (v as UserRole) : null;
  } catch {
    return null;
  }
}

function write(role: UserRole | null) {
  try {
    if (role) sessionStorage.setItem(KEY, role);
    else sessionStorage.removeItem(KEY);
  } catch {
    // storage blocked: demo just won't stick
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The demo role for this tab, or null. */
export function useDemoRole() {
  return useSyncExternalStore(subscribe, read, () => null);
}

export const DEMO_HOME: Record<string, string> = {
  student: "/discover",
  club: "/club",
  admin: "/admin",
};

export function startDemo(role: UserRole) {
  write(role);
}

export function endDemo() {
  write(null);
}
