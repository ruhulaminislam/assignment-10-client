import { SellerListingForm } from "@/components/seller/seller-listing-form";

export const metadata = {
  title: "Edit Listing | Seller Dashboard | Bechedaw.com",
  description:
    "Update your listing details, pricing, and images on Bechedaw.com.",
};

interface EditListingPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditListingPage({
  params,
}: EditListingPageProps): Promise<React.JSX.Element> {
  const { id: listingId } = await params;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Edit Listing
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Update the details and images for your listing.
        </p>
      </div>

      <SellerListingForm mode="edit" listingId={listingId} />
    </div>
  );
}
