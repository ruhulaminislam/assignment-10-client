import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { BuyerOrderDetailsContent } from "@/components/user/buyer-order-details-content";

export const metadata = {
  title: "Order Details | User Dashboard | Bechedaw.com",
  description:
    "View the listing, seller information, payment status, and timeline for your order on Bechedaw.com.",
};

interface BuyerOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function BuyerOrderDetailsPage({
  params,
}: BuyerOrderDetailsPageProps): Promise<React.JSX.Element> {
  const { id: orderId } = await params;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div>
        <Link
          href="/dashboard/user/orders"
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--brand-charcoal)]/65 transition-colors duration-150 hover:bg-white hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 sm:min-h-9"
        >
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
          Back to My Orders
        </Link>
        <h1
          className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Order Details
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--brand-charcoal)]/60">
          View your order information, seller details, and status timeline
        </p>
      </div>

      <BuyerOrderDetailsContent orderId={orderId} />
    </div>
  );
}
