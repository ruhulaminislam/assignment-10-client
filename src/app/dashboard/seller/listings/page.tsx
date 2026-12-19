import { SellerListingsContent } from "@/components/seller/seller-listings-content";

export const metadata = {
  title: "My Listings | Seller Dashboard | Bechedaw.com",
  description:
    "View the status and performance of the listings you have created on Bechedaw.com.",
};

interface SellerListingsPageProps {
  searchParams: Promise<{
    status?: string;
    page?: string;
  }>;
}

export default async function SellerListingsPage({
  searchParams,
}: SellerListingsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          My Listings
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Track the status and performance of the listings you&apos;ve created
        </p>
      </div>

      <SellerListingsContent searchParams={params} />
    </div>
  );
}
