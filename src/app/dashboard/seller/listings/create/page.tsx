import { SellerListingForm } from "@/components/seller/seller-listing-form";

export const metadata = {
  title: "Create Listing | Seller Dashboard | Bechedaw.com",
  description:
    "Create a new listing for admin approval on Bechedaw.com.",
};

export default function CreateListingPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Create Listing
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Add a new item to your seller listings for admin approval.
        </p>
      </div>

      <SellerListingForm mode="create" />
    </div>
  );
}
