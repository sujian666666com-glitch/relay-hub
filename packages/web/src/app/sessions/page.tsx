import { SessionsPageContent } from "@/components/sessions-page-content";
import { mockSessions } from "@/lib/mock-data";

export default function SessionsPage() {
  return <SessionsPageContent sessions={mockSessions} />;
}
