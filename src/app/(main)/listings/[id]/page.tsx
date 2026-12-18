import { ListingGallery } from "@/components/listing-details/listing-gallery";
import { ListingInfo } from "@/components/listing-details/listing-info";
import { SellerInfo } from "@/components/listing-details/seller-info";
import { BuyNowSection } from "@/components/listing-details/buy-now-section";
import { RelatedListings } from "@/components/listing-details/related-listings";
import Link from "next/link";

export const metadata = {
  title: "Listing Details | Bechedaw.com",
  description: "View detailed information about this listing on Bechedaw.com.",
};

interface ListingDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingDetailsPage({
  params,
}: ListingDetailsPageProps): Promise<React.JSX.Element> {
  const { id: listingId } = await params;

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Breadcrumb Navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <nav className="flex items-center gap-2 text-sm text-[var(--brand-charcoal)]/70">
          <Link href="/" className="hover:text-[var(--brand-pine)] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/listings" className="hover:text-[var(--brand-pine)] transition-colors">
            Browse Listings
          </Link>
          <span>/</span>
          <span className="text-[var(--brand-charcoal)]">Listing Details</span>
        </nav>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Gallery Section */}
          <div className="lg:col-span-2">
            <ListingGallery listingId={listingId} />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            {/* Listing Info */}
            <ListingInfo listingId={listingId} />

            {/* Buy Now Section */}
            <BuyNowSection listingId={listingId} />

            {/* Seller Info */}
            <SellerInfo listingId={listingId} />
          </div>
        </div>

        {/* Related Listings */}
        <div className="mt-12 sm:mt-16 pt-8 sm:pt-12 border-t border-[var(--brand-sage)]">
          <RelatedListings listingId={listingId} />
        </div>
      </div>
    </main>
  );
}
