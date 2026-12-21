import { SellerOverviewContent } from "@/components/seller/seller-overview-content";

export const metadata = {
  title: "Overview | Seller Dashboard | Bechedaw.com",
  description:
    "Monitor your active listings, received orders, sales revenue, and pending shipments on Bechedaw.com.",
};

export default function SellerOverviewPage(): React.JSX.Element {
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
          Monitor your listings, received orders, revenue trends, and pending
          shipments
        </p>
      </div>

      <SellerOverviewContent />
    </div>
  );
}
