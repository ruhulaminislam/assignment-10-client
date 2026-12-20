import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { BuyerOrderDetailsContent } from "@/components/user/buyer-order-details-content";

export const metadata = {
  title: "Purchase Details | Seller Dashboard | Bechedaw.com",
  description:
    "View the listing, seller information, payment status, and timeline for your purchase on Bechedaw.com.",
};

interface SellerPurchaseDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function SellerPurchaseDetailsPage({
  params,
}: SellerPurchaseDetailsPageProps): Promise<React.JSX.Element> {
  const { id: orderId } = await params;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div>
        <Link
          href="/dashboard/seller/purchases"
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--brand-charcoal)]/65 transition-colors duration-150 hover:bg-white hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 sm:min-h-9"
        >
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
          Back to My Purchases
        </Link>
        <h1
          className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Order Details
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--brand-charcoal)]/60">
          View your purchase information, seller details, and status timeline
        </p>
      </div>

      <BuyerOrderDetailsContent
        orderId={orderId}
        backHref="/dashboard/seller/purchases"
        backLabel="Back to My Purchases"
      />
    </div>
  );
}
