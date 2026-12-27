import { PaymentHistoryContent } from "@/components/payments/payment-history-content";

export const metadata = {
  title: "Payment History | Seller Dashboard | Bechedaw.com",
  description:
    "View payments received from buyers for your listings on Bechedaw.com.",
};

export default function SellerPaymentsPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Payment History
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View payments received from buyers for your listings
        </p>
      </div>

      <PaymentHistoryContent scope="seller" />
    </div>
  );
}
