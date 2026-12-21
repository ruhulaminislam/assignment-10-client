import { AdminOverviewContent } from "@/components/admin/admin-overview-content";

export const metadata = {
  title: "Overview | Admin Dashboard | Bechedaw.com",
  description:
    "Monitor platform users, sellers, listings, orders, revenue, popular categories, and seller applications on Bechedaw.com.",
};

export default function AdminOverviewPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Overview
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Platform-wide analytics for users, sellers, listings, orders, revenue,
          and applications
        </p>
      </div>

      <AdminOverviewContent />
    </div>
  );
}
