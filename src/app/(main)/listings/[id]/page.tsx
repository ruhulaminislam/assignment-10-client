import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRightIcon } from "lucide-react";
import { ListingGallery } from "@/components/listing-details/listing-gallery";
import { ListingInfo } from "@/components/listing-details/listing-info";
import { SellerInfo } from "@/components/listing-details/seller-info";
import { SellerReviews } from "@/components/listing-details/seller-reviews";
import { getListingById } from "@/lib/api";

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
  const listing = await getListingById(listingId);

  if (!listing) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Breadcrumb Navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--brand-charcoal)]/65">
            <li>
              <Link
                href="/"
                className="rounded-sm transition-colors hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link
                href="/listings"
                className="rounded-sm transition-colors hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                Browse Listings
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li className="min-w-0" aria-current="page">
              <span className="block max-w-[220px] truncate font-medium text-[var(--brand-charcoal)] sm:max-w-xs">
                {listing.title}
              </span>
            </li>
          </ol>
        </nav>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-8">
          {/* Image Gallery */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <ListingGallery
              key={listing._id}
              images={listing.images}
              title={listing.title}
            />
          </div>

          {/* Listing Summary & Actions */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
            <ListingInfo listing={listing} />
          </div>

          {/* Description */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2">
            <section
              aria-labelledby="listing-description-heading"
              className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 sm:p-8 shadow-sm"
            >
              <h2
                id="listing-description-heading"
                className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--brand-charcoal)]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Description
              </h2>
              <p className="mt-4 whitespace-pre-line text-[15px] sm:text-base leading-relaxed text-[var(--brand-charcoal)]/80">
                {listing.description}
              </p>
            </section>
          </div>

          {/* Seller Information */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2">
            <SellerInfo
              key={listing.seller?._id ?? "seller-unavailable"}
              seller={listing.seller}
            />
          </div>

          {/* Seller Reviews */}
          <div className="lg:col-span-12 lg:row-start-3">
            <SellerReviews
              key={listing.seller?._id ?? "seller-unavailable"}
              sellerId={listing.seller?._id ?? null}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
