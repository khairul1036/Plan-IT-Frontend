import { DashboardLoading } from "@/components/loading/Dashboard";

// Same skeleton DashboardShell shows while auth loads, so a reload shows one skeleton.
export default function Loading() {
  return <DashboardLoading path="/dashboard/itineraries/x" />;
}
