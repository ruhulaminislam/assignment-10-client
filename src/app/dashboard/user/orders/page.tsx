import { BuyerOrdersContent } from "@/components/user/buyer-orders-content";

export const metadata = {
  title: "My Orders | User Dashboard | Bechedaw.com",
  description:
    "View the orders you have placed on Bechedaw.com and track their payment and order status.",
};

interface UserOrdersPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function UserOrdersPage({
  searchParams,
}: UserOrdersPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          My Orders
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View all orders you&apos;ve placed and track their status
        </p>
      </div>

      <BuyerOrdersContent searchParams={params} />
    </div>
  );
}
