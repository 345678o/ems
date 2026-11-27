import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrganizerFrame } from "@/components/organizer/OrganizerFrame";
import {
  PortalSignup,
  type SignupKind,
} from "@/components/organizer/PortalAuth";

const KINDS: SignupKind[] = ["student", "club"];

export function generateStaticParams() {
  return KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;
  return {
    title: `${kind === "club" ? "Club admin" : "Student"} signup — EMS.MLRIT`,
  };
}

/** /signup/student and /signup/club on the night-aurora backdrop. */
export default async function SignupPage({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;
  if (!KINDS.includes(kind as SignupKind)) notFound();
  return (
    <OrganizerFrame>
      {/* useSearchParams (callbackUrl) needs a Suspense boundary. */}
      <Suspense>
        <PortalSignup kind={kind as SignupKind} />
      </Suspense>
    </OrganizerFrame>
  );
}
