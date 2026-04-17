import { DashboardPageContent } from "@/components/dashboard-page-content";
import { getRuntimeSnapshots } from "@/lib/runtimes";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const runtimes = await getRuntimeSnapshots();
  return <DashboardPageContent runtimes={runtimes} />;
}
