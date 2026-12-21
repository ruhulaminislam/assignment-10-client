import Link from "next/link";
import Image from "next/image";
import { MapPinIcon } from "lucide-react";
import type { PublicListing } from "@/lib/api";

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

interface ListingCardListing {
  _id: string;
  title: string;
  price: number;
  images: string[];
  condition: string;
  location: string;
  description?: string;
  category?: PublicListing["category"];
  seller?: PublicListing["seller"];
}

interface ListingCardProps {
  listing: ListingCardListing;
}

export function ListingCard({ listing }: ListingCardProps): React.JSX.Element {
  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--brand-pine)]/50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
    >
      {/* Listing Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-sage)]">
        {listing.images[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            priority={false}
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.06]"
          />
        ) : null}
        {/* Subtle scrim to lift badges and text off busy photos */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent"
        />
        <span className="absolute top-3 right-3 rounded-md bg-[var(--brand-ivory)]/95 border border-[var(--brand-sage)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-pine)] shadow-sm">
          {CONDITION_LABELS[listing.condition] ?? listing.condition}
        </span>
      </div>

      {/* Listing Content */}
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <h3 className="text-[17px] leading-snug font-semibold line-clamp-2 text-[var(--brand-charcoal)] group-hover:text-[var(--brand-pine)] transition-colors duration-150">
          {listing.title}
        </h3>
        <p className="text-sm leading-relaxed line-clamp-2 text-[var(--brand-charcoal)]/65">
          {listing.description}
        </p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="text-2xl font-bold tracking-tight text-[var(--brand-pine)]">
            ৳{listing.price.toLocaleString("en-BD")}
          </p>
          {listing.category ? (
            <span className="mb-0.5 shrink-0 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80 truncate max-w-[55%]">
              {listing.category.name}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--brand-charcoal)]/65">
          {listing.seller ? (
            <span className="truncate">by {listing.seller.name}</span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]/70" />
            {listing.location}
          </span>
        </div>
        <span className="mt-auto pt-3 border-t border-[var(--brand-sage)] flex items-center justify-between text-sm font-semibold text-[var(--brand-pine)] transition-colors duration-150 group-hover:text-[var(--brand-copper)]">
          View Details
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
