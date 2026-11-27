import { EventPage } from "@/components/student/EventPage";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventPage eventId={id} />;
}
