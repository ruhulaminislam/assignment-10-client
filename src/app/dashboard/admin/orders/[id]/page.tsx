import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { AdminOrderDetailsContent } from "@/components/admin/admin-order-details-content";

export const metadata = {
  title: "Order Details | Admin Dashboard | Bechedaw.com",
  description:
    "View complete details for an order across the platform on Bechedaw.com.",
};

interface AdminOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailsPage({
  params,
}: AdminOrderDetailsPageProps): Promise<React.JSX.Element> {
  const { id: orderId } = await params;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div>
        <Link
          href="/dashboard/admin/orders"
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--brand-charcoal)]/65 transition-colors duration-150 hover:bg-white hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 sm:min-h-9"
        >
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
          Back to Manage Orders
        </Link>
        <h1
          className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Order Details
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--brand-charcoal)]/60">
          View the listing, buyer and seller information, shipping address, and
          status timeline for this order
        </p>
      </div>

      <AdminOrderDetailsContent orderId={orderId} />
    </div>
  );
}
