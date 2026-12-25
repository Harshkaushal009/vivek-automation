import { PortalLoader } from "@/components/portal/PortalLoader";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#070708] text-white">
      <div className="h-16 border-b border-white/10 bg-[#0c0c10]/90" />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <PortalLoader label="Loading your portal & downloads..." />
      </main>
    </div>
  );
}
