import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2Icon,
  ClockIcon,
  EyeIcon,
  PackageIcon,
  PencilIcon,
  Trash2Icon,
  XCircleIcon,
} from "lucide-react";
import type { PublicListing } from "@/lib/api";

interface SellerListingsTableProps {
  listings: PublicListing[];
  onDeleteListing: (listing: PublicListing) => void;
}

const SKELETON_ROWS = 6;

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

export function SellerListingsTable({
  listings,
  onDeleteListing,
}: SellerListingsTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Title
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Price
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Views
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
          {listings.map((listing) => (
            <TableRow
              key={listing._id}
              className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
            >
              <TableCell className="max-w-[280px] px-4 py-3.5 font-medium text-[var(--brand-charcoal)]">
                <span className="block truncate" title={listing.title}>
                  {listing.title}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-[var(--brand-pine)]">
                ৳{listing.price.toLocaleString("en-BD")}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-center">
                {getStatusBadge(listing.status)}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-sm text-[var(--brand-charcoal)]/70">
                <span className="inline-flex items-center justify-end gap-1.5">
                  <EyeIcon
                    className="h-3.5 w-3.5 text-[var(--brand-charcoal)]/45"
                    aria-hidden="true"
                  />
                  {listing.views.toLocaleString("en-US")}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-sm text-[var(--brand-charcoal)]/60">
                {formatDate(listing.createdAt)}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <Link
                    href={`/dashboard/seller/listings/${encodeURIComponent(listing._id)}/edit`}
                    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--brand-sage)] bg-white px-2.5 text-xs font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                  >
                    <PencilIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Link>
                  {listing.status !== "sold" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteListing(listing)}
                      aria-label={`Delete listing ${listing.title}`}
                      className="h-8 gap-1.5 px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function SellerListingsTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading your listings"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Title
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Price
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Views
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
                <div className="h-4 w-44 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-24 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-10 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-8 w-32 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
