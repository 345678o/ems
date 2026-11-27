import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrganizerFrame } from "@/components/organizer/OrganizerFrame";
import { PortalLogin, type Portal } from "@/components/organizer/PortalAuth";

const PORTALS: Portal[] = ["student", "club", "admin"];

export function generateStaticParams() {
  return PORTALS.map((portal) => ({ portal }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ portal: string }>;
}) {
  const { portal } = await params;
  return {
    title: `${portal === "admin" ? "College admin" : portal === "club" ? "Club admin" : "Student"} login — EMS.MLRIT`,
  };
}

/** /login/student, /login/club, /login/admin on the night-aurora backdrop. */
export default async function PortalLoginPage({
  params,
}: {
  params: Promise<{ portal: string }>;
}) {
  const { portal } = await params;
  if (!PORTALS.includes(portal as Portal)) notFound();
  return (
    <OrganizerFrame>
      {/* useSearchParams (callbackUrl) needs a Suspense boundary. */}
      <Suspense>
        <PortalLogin portal={portal as Portal} />
      </Suspense>
    </OrganizerFrame>
  );
}
