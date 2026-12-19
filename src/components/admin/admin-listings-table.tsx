import Image from "next/image";
import {
  CheckCircle2Icon,
  ClockIcon,
  EyeIcon,
  ImageIcon,
  PackageIcon,
  PencilIcon,
  StarIcon,
  Trash2Icon,
  XCircleIcon,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import type { PublicListing } from "@/lib/api";

interface AdminListingsTableProps {
  listings: PublicListing[];
  onModerate?: (listing: PublicListing) => void;
  onToggleFeature?: (listing: PublicListing) => void;
  onDelete?: (listing: PublicListing) => void;
}

const SKELETON_ROWS = 6;

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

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

function formatCondition(condition: string): string {
  return CONDITION_LABELS[condition] ?? condition;
}

function getStatusBadge(status: string): React.JSX.Element {
  switch (status) {
    case "approved":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Approved
        </span>
      );
    case "active":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Active
        </span>
      );
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Rejected
        </span>
      );
    case "sold":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/70 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80">
          <PackageIcon className="h-3 w-3" aria-hidden="true" />
          Sold
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
          {status}
        </span>
      );
  }
}

export function AdminListingsTable({
  listings,
  onModerate,
  onToggleFeature,
  onDelete,
}: AdminListingsTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Category
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Price
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Condition
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Featured
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Created Date
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listings.map((listing) => {
            const thumbnail = listing.images[0];
            return (
              <TableRow
                key={listing._id}
                className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
              >
                <TableCell className="max-w-[260px] px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/20">
                      {thumbnail ? (
                        <Image
                          src={thumbnail}
                          alt={listing.title}
                          fill
                          sizes="44px"
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon
                          className="h-4 w-4 text-[var(--brand-charcoal)]/40"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span
                      className="min-w-0 truncate font-medium text-[var(--brand-charcoal)]"
                      title={listing.title}
                    >
                      {listing.title}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="max-w-[180px] px-4 py-3.5">
                  {listing.seller ? (
                    <div className="min-w-0">
                      <p
                        className="truncate text-sm font-medium text-[var(--brand-charcoal)]"
                        title={listing.seller.name}
                      >
                        {listing.seller.name}
                      </p>
                      {listing.seller.businessName && (
                        <p
                          className="truncate text-xs text-[var(--brand-charcoal)]/60"
                          title={listing.seller.businessName}
                        >
                          {listing.seller.businessName}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-[var(--brand-charcoal)]/50">
                      Unknown seller
                    </span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-[var(--brand-charcoal)]/80">
                  {listing.category?.name ?? "Uncategorized"}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-[var(--brand-pine)]">
                  ৳{listing.price.toLocaleString("en-BD")}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-[var(--brand-charcoal)]/80">
                  {formatCondition(listing.condition)}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-center">
                  {getStatusBadge(listing.status)}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-center">
                  {listing.isFeatured ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                      <StarIcon
                        className="h-3 w-3 fill-amber-500 text-amber-600"
                        aria-hidden="true"
                      />
                      Featured
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[var(--brand-sage)]/40 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/60">
                      Standard
                    </span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-sm text-[var(--brand-charcoal)]/60">
                  {formatDate(listing.createdAt)}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`View listing ${listing.title}`}
                      className="h-8 gap-1 px-2.5 text-xs font-medium text-[var(--brand-charcoal)]"
                    >
                      <EyeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      View
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onModerate?.(listing)}
                      aria-label={`Moderate listing ${listing.title}`}
                      className="h-8 gap-1 px-2.5 text-xs font-medium text-[var(--brand-charcoal)]"
                    >
                      <PencilIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Moderate
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onToggleFeature?.(listing)}
                      aria-label={`${listing.isFeatured ? "Unfeature" : "Feature"} listing ${listing.title}`}
                      className="h-8 gap-1 px-2.5 text-xs font-medium text-[var(--brand-charcoal)]"
                    >
                      <StarIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      {listing.isFeatured ? "Unfeature" : "Feature"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete?.(listing)}
                      aria-label={`Delete listing ${listing.title}`}
                      className="h-8 gap-1 px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export function AdminListingsTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading listings"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Category
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Price
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Condition
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Featured
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Created Date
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
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
                  <div className="h-4 w-36 animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-8 w-56 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
