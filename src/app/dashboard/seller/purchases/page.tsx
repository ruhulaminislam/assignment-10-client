import { BuyerOrdersContent } from "@/components/user/buyer-orders-content";

export const metadata = {
  title: "My Purchases | Seller Dashboard | Bechedaw.com",
  description:
    "View the orders you have placed as a buyer on Bechedaw.com and track their payment and order status.",
};

interface SellerPurchasesPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function SellerPurchasesPage({
  searchParams,
}: SellerPurchasesPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          My Purchases
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View all orders you&apos;ve placed as a buyer and track their status
        </p>
      </div>

      <BuyerOrdersContent
        searchParams={params}
        basePath="/dashboard/seller/purchases"
      />
    </div>
  );
}
