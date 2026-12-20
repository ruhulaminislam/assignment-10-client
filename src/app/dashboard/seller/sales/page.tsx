import { SellerSalesContent } from "@/components/seller/seller-sales-content";

export const metadata = {
  title: "My Sales | Seller Dashboard | Bechedaw.com",
  description:
    "View orders received for your listings on Bechedaw.com, including buyer, payment, and order status information.",
};

interface SellerSalesPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function SellerSalesPage({
  searchParams,
}: SellerSalesPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          My Sales
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View all orders received for your listings
        </p>
      </div>

      <SellerSalesContent searchParams={params} />
    </div>
  );
}
