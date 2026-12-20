import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  ClockIcon,
  EyeIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  TruckIcon,
  XCircleIcon,
} from "lucide-react";
import type {
  OrderListItem,
  OrderPaymentStatus,
  OrderStatus,
} from "@/lib/api";

interface BuyerOrdersTableProps {
  orders: OrderListItem[];
  detailHrefBase?: string;
}

const SKELETON_ROWS = 6;

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function getOrderStatusBadge(status: OrderStatus): React.JSX.Element {
  switch (status) {
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80">
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "confirmed":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Confirmed
        </span>
      );
    case "shipped":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700">
          <TruckIcon className="h-3 w-3" aria-hidden="true" />
          Shipped
        </span>
      );
    case "delivered":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <PackageCheckIcon className="h-3 w-3" aria-hidden="true" />
          Delivered
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Cancelled
        </span>
      );
    case "refunded":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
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

function getPaymentStatusBadge(
  status: OrderPaymentStatus,
): React.JSX.Element {
  switch (status) {
    case "paid":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Paid
        </span>
      );
    case "unpaid":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <AlertCircleIcon className="h-3 w-3" aria-hidden="true" />
          Unpaid
        </span>
      );
    case "failed":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Failed
        </span>
      );
    case "refunded":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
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

export function BuyerOrdersTable({
  orders,
  detailHrefBase = "/dashboard/user/orders",
}: BuyerOrdersTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Amount
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Payment Status
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Order Status
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow
              key={order._id}
              className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
            >
              <TableCell className="max-w-[200px] whitespace-normal px-4 py-3.5 align-top">
                <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                  {order._id}
                </span>
              </TableCell>
              <TableCell className="max-w-[280px] px-4 py-3.5 align-top font-medium text-[var(--brand-charcoal)]">
                <span
                  className="block truncate"
                  title={order.listingId?.title ?? undefined}
                >
                  {order.listingId?.title ?? "Listing no longer available"}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 align-top text-right font-semibold text-[var(--brand-pine)]">
                {formatAmount(order.amount)}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-center align-top">
                {getPaymentStatusBadge(order.paymentStatus)}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-center align-top">
                {getOrderStatusBadge(order.status)}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                <Link
                  href={`${detailHrefBase}/${encodeURIComponent(order._id)}`}
                  aria-label={`View details for order ${order._id}`}
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--brand-sage)] bg-white px-2.5 text-xs font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                >
                  <EyeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  View Details
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function BuyerOrdersTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading your orders"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Amount
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Payment Status
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Order Status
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
                <div className="h-4 w-36 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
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
                <div className="mx-auto h-6 w-24 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-8 w-24 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
