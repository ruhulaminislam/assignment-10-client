import { UserOverviewContent } from "@/components/user/user-overview-content";

export const metadata = {
  title: "Overview | User Dashboard | Bechedaw.com",
  description:
    "Track your orders, spending trends, wishlist, and recent reviews on Bechedaw.com.",
};

export default function UserOverviewPage(): React.JSX.Element {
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
          Track your orders, spending history, saved items, and recent reviews
        </p>
      </div>

      <UserOverviewContent />
    </div>
  );
}
