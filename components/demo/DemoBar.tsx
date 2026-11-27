"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { endDemo, useDemoRole } from "@/lib/demo";

const LABEL = {
  student: "Student",
  club: "Club admin",
  admin: "College admin",
  faculty: "Faculty",
};

/** Floating "Demo mode" pill with an exit, shown while a demo role is on. */
export function DemoBar() {
  const role = useDemoRole();
  const router = useRouter();
  if (!role) return null;
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "6px 6px 6px 14px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        color: "#fff",
        background: "linear-gradient(135deg,#a855f7,#5b21b6)",
        boxShadow: "0 12px 30px -10px rgba(139,92,246,.7)",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      Demo · {LABEL[role]} · view only
      <button
        type="button"
        onClick={() => {
          endDemo();
          router.push("/welcome");
        }}
        aria-label="Exit demo"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          padding: "4px 10px",
          borderRadius: 999,
          background: "rgba(0,0,0,.25)",
        }}
      >
        <X size={12} aria-hidden /> Exit
      </button>
    </div>
  );
}
