import {
  CalendarDaysIcon,
  StarIcon,
  StoreIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import type {
  OrderDetail,
  OrderDetailListing,
  OrderPartySummary,
  ReviewRecord,
} from "@/lib/api";

export interface AdminReviewEntry {
  review: ReviewRecord;
  order: OrderDetail | null;
}

interface AdminReviewsTableProps {
  entries: AdminReviewEntry[];
  onDelete: (entry: AdminReviewEntry) => void;
}

const SKELETON_ROWS = 6;

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getParty(
  party: OrderPartySummary | string | null | undefined,
): OrderPartySummary | null {
  if (party && typeof party === "object" && "name" in party) {
    return party;
  }
  return null;
}

function getPartyName(party: OrderPartySummary | null, fallback: string): string {
  const name = party?.name?.trim();
  return name || fallback;
}

function getPartyEmail(party: OrderPartySummary | null): string | null {
  const email = party?.email?.trim();
  return email || null;
}

function getListingTitle(
  listing: OrderDetailListing | null,
  order: OrderDetail | null,
): string {
  const title = listing?.title?.trim();
  if (title) {
    return title;
  }
  return order ? "Listing no longer available" : "Listing details unavailable";
}

function StarRating({ rating }: { rating: number }): React.JSX.Element {
  const normalizedRating = Math.max(1, Math.min(5, Math.round(rating)));

  return (
    <div
      role="img"
      aria-label={`Rated ${normalizedRating} out of 5 stars`}
      className="flex items-center gap-1"
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className={cn(
              "h-3.5 w-3.5",
              star <= normalizedRating
                ? "fill-amber-400 text-amber-400"
                : "text-[var(--brand-charcoal)]/20",
            )}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-[var(--brand-charcoal)]/65">
        {normalizedRating}/5
      </span>
    </div>
  );
}

function PartyCell({
  party,
  idFallback,
  fallbackLabel,
  iconType,
}: {
  party: OrderPartySummary | null;
  idFallback: string;
  fallbackLabel: string;
  iconType: "user" | "store";
}): React.JSX.Element {
  const name = getPartyName(party, fallbackLabel);
  const email = getPartyEmail(party);
  const Icon = iconType === "user" ? UserRoundIcon : StoreIcon;

  return (
    <div className="flex items-start gap-2">
      <span
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
        aria-hidden="true"
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0">
        <span
          className="block truncate font-medium text-[var(--brand-charcoal)]"
          title={name}
        >
          {name}
        </span>
        {email ? (
          <span
            className="block truncate text-xs text-[var(--brand-charcoal)]/60"
            title={email}
          >
            {email}
          </span>
        ) : idFallback ? (
          <span
            className="block max-w-[180px] break-all font-mono text-[11px] text-[var(--brand-charcoal)]/50"
            title={idFallback}
          >
            {idFallback}
          </span>
        ) : null}
      </span>
    </div>
  );
}

export function AdminReviewsTable({
  entries,
  onDelete,
}: AdminReviewsTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Reviewer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Rating
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Comment
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Review Date
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const { review, order } = entry;
            const reviewer = order ? getParty(order.buyerId) : null;
            const seller = order ? getParty(order.sellerId) : null;
            const listing = order?.listingId ?? null;
            const reviewerName = getPartyName(
              reviewer,
              "Reviewer information unavailable",
            );
            const sellerName = getPartyName(
              seller,
              "Seller information unavailable",
            );
            const listingTitle = getListingTitle(listing, order);

            return (
              <TableRow
                key={review._id}
                className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
              >
                <TableCell className="max-w-[230px] whitespace-normal px-4 py-3.5 align-top">
                  <PartyCell
                    party={reviewer}
                    idFallback={reviewer ? "" : review.reviewerId}
                    fallbackLabel={reviewerName}
                    iconType="user"
                  />
                </TableCell>
                <TableCell className="max-w-[230px] whitespace-normal px-4 py-3.5 align-top">
                  <PartyCell
                    party={seller}
                    idFallback={seller ? "" : review.sellerId}
                    fallbackLabel={sellerName}
                    iconType="store"
                  />
                </TableCell>
                <TableCell className="min-w-[190px] max-w-[240px] whitespace-normal px-4 py-3.5 align-top">
                  <span
                    className="block font-medium text-[var(--brand-charcoal)]"
                    title={listingTitle}
                  >
                    {listingTitle}
                  </span>
                  {listing ? (
                    <span className="mt-0.5 block text-xs text-[var(--brand-charcoal)]/60">
                      {CONDITION_LABELS[listing.condition ?? ""] ??
                        listing.condition ??
                        null}
                      {listing.condition
                        ? ` · ${formatAmount(listing.price)}`
                        : formatAmount(listing.price)}
                    </span>
                  ) : (
                    <span
                      className="mt-0.5 block break-all font-mono text-[11px] text-[var(--brand-charcoal)]/50"
                      title={review.listingId}
                    >
                      {review.listingId}
                    </span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 align-top">
                  <StarRating rating={review.rating} />
                </TableCell>
                <TableCell className="min-w-[220px] max-w-[320px] whitespace-normal px-4 py-3.5 align-top">
                  <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
                    {review.comment}
                  </p>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 align-top">
                  <span className="inline-flex items-center gap-1.5 text-sm text-[var(--brand-charcoal)]/70">
                    <CalendarDaysIcon
                      className="h-3.5 w-3.5 text-[var(--brand-charcoal)]/45"
                      aria-hidden="true"
                    />
                    {formatDate(review.createdAt)}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(entry)}
                    aria-label={`Delete review by ${reviewerName} for ${listingTitle}`}
                    className="h-8 gap-1 px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export function AdminReviewsTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading reviews"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Reviewer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Rating
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Comment
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Review Date
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
            <TableRow
              key={index}
              className="border-[var(--brand-sage)] hover:bg-transparent"
            >
              <TableCell className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
                    <div className="h-3 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
                    <div className="h-3 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="space-y-1.5">
                  <div className="h-4 w-36 animate-pulse rounded bg-[var(--brand-sage)]" />
                  <div className="h-3 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="space-y-1.5">
                  <div className="h-3 w-48 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                  <div className="h-3 w-36 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-7 w-16 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
