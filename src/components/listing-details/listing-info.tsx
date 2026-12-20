import { Calendar, Eye, MapPin, Package, Tag } from "lucide-react";
import type { PublicListing } from "@/lib/api";
import { ListingActions } from "./listing-actions";

interface ListingInfoProps {
  listing: PublicListing;
}

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

const CONDITION_STYLES: Record<string, string> = {
  new: "border-emerald-200 bg-emerald-50 text-emerald-800",
  "like-new":
    "border-[var(--brand-pine)]/15 bg-[var(--brand-sage)] text-[var(--brand-pine)]",
  used: "border-amber-200 bg-amber-50 text-amber-800",
  refurbished:
    "border-[var(--brand-sage)] bg-[var(--brand-charcoal)]/5 text-[var(--brand-charcoal)]/75",
};

function formatPostedDate(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function ListingInfo({ listing }: ListingInfoProps): React.JSX.Element {
  const conditionLabel = CONDITION_LABELS[listing.condition] ?? listing.condition;
  const conditionStyle =
    CONDITION_STYLES[listing.condition] ?? CONDITION_STYLES.refurbished;
  const postedDate = formatPostedDate(listing.createdAt);

  return (
    <section
      aria-labelledby="listing-title"
      className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 sm:p-7 shadow-sm"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${conditionStyle}`}
          >
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            {conditionLabel}
          </span>

          {listing.category ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-sage)] bg-[var(--brand-sage)]/50 px-3 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              {listing.category.name}
            </span>
          ) : null}

          {listing.isFeatured ? (
            <span className="inline-flex items-center rounded-full border border-[var(--brand-champagne)] bg-[var(--brand-champagne)]/25 px-3 py-1 text-xs font-semibold text-[var(--brand-charcoal)]">
              Featured
            </span>
          ) : null}
        </div>

        <h1
          id="listing-title"
          className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {listing.title}
        </h1>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-charcoal)]/55">
            Price
          </p>
          <p className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--brand-pine)]">
            ৳{listing.price.toLocaleString("en-BD")}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/60 p-4 text-sm sm:grid-cols-3">
        <div className="flex items-center gap-2.5">
          <MapPin
            className="h-4 w-4 shrink-0 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--brand-charcoal)]/55">
              Location
            </p>
            <p className="truncate font-medium text-[var(--brand-charcoal)]">
              {listing.location}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Eye
            className="h-4 w-4 shrink-0 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--brand-charcoal)]/55">
              Views
            </p>
            <p className="font-medium text-[var(--brand-charcoal)]">
              {listing.views.toLocaleString("en-BD")}{" "}
              {listing.views === 1 ? "view" : "views"}
            </p>
          </div>
        </div>

        {postedDate ? (
          <div className="flex items-center gap-2.5">
            <Calendar
              className="h-4 w-4 shrink-0 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--brand-charcoal)]/55">
                Posted
              </p>
              <p className="font-medium text-[var(--brand-charcoal)]">
                {postedDate}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-6 border-t border-[var(--brand-sage)] pt-6">
        <ListingActions
          listingId={listing._id}
          sellerId={listing.seller?._id ?? null}
        />
      </div>
    </section>
  );
}
