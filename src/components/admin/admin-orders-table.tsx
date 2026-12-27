import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  ClockIcon,
  EyeIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  StoreIcon,
  TruckIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import type {
  AdminOrderListItem,
  CheckoutShippingAddress,
  OrderPartySummary,
  OrderPaymentStatus,
  OrderStatus,
} from "@/lib/api";

interface AdminOrdersTableProps {
  orders: AdminOrderListItem[];
  onViewDetails: (orderId: string) => void;
  onCancelOrder: (order: AdminOrderListItem) => void;
}

const SKELETON_ROWS = 6;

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

function getPartyName(
  party: OrderPartySummary | string | null,
  fallback: string,
): string {
  if (party && typeof party === "object" && party.name?.trim()) {
    return party.name;
  }
  return fallback;
}

function getPartyEmail(
  party: OrderPartySummary | string | null,
): string | null {
  if (party && typeof party === "object" && party.email?.trim()) {
    return party.email;
  }
  return null;
}

function formatShippingAddress(
  address: CheckoutShippingAddress | null | undefined,
): string {
  if (!address) {
    return "—";
  }
  const parts = [address.line1, address.city, address.country].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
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

export function AdminOrdersTable({
  orders,
  onViewDetails,
  onCancelOrder,
}: AdminOrdersTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Buyer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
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
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Shipping Address
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Created Date
            </TableHead>
            <TableHead className="sticky right-0 z-20 h-11 border-l border-[var(--brand-sage)] bg-[#F5F8F5] px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const buyerName = getPartyName(
              order.buyerId,
              "Buyer information unavailable",
            );
            const buyerEmail = getPartyEmail(order.buyerId);
            const sellerName = getPartyName(
              order.sellerId,
              "Seller information unavailable",
            );
            const sellerEmail = getPartyEmail(order.sellerId);
            const shippingAddress = formatShippingAddress(
              order.shippingAddress,
            );

            return (
              <TableRow
                key={order._id}
                className="group border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
              >
                <TableCell className="max-w-[200px] whitespace-normal px-4 py-3.5 align-top">
                  <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                    {order._id}
                  </span>
                </TableCell>
                <TableCell className="min-w-[190px] px-4 py-3.5 align-top">
                  <div className="flex items-start gap-2">
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
                      aria-hidden="true"
                    >
                      <UserRoundIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className="block truncate font-medium text-[var(--brand-charcoal)]"
                        title={buyerName}
                      >
                        {buyerName}
                      </span>
                      {buyerEmail ? (
                        <span
                          className="block truncate text-xs text-[var(--brand-charcoal)]/60"
                          title={buyerEmail}
                        >
                          {buyerEmail}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="min-w-[190px] px-4 py-3.5 align-top">
                  <div className="flex items-start gap-2">
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
                      aria-hidden="true"
                    >
                      <StoreIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className="block truncate font-medium text-[var(--brand-charcoal)]"
                        title={sellerName}
                      >
                        {sellerName}
                      </span>
                      {sellerEmail ? (
                        <span
                          className="block truncate text-xs text-[var(--brand-charcoal)]/60"
                          title={sellerEmail}
                        >
                          {sellerEmail}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="max-w-[240px] px-4 py-3.5 align-top font-medium text-[var(--brand-charcoal)]">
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
                <TableCell className="min-w-[180px] max-w-[240px] whitespace-normal px-4 py-3.5 align-top text-sm text-[var(--brand-charcoal)]/75">
                  {shippingAddress}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 align-top text-right text-sm text-[var(--brand-charcoal)]/60">
                  {formatDate(order.createdAt)}
                </TableCell>
                <TableCell className="sticky right-0 z-10 border-l border-[var(--brand-sage)] bg-white px-4 py-3.5 text-right align-top shadow-[-8px_0_12px_-12px_rgba(24,61,51,0.35)] transition-colors group-hover:bg-[#FCFDFC]">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetails(order._id)}
                      aria-label={`View details for order ${order._id}`}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--brand-sage)] bg-white px-2.5 text-xs font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                    >
                      <EyeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      View Details
                    </button>
                    {(order.status === "pending" ||
                      order.status === "confirmed") && (
                      <button
                        type="button"
                        onClick={() => onCancelOrder(order)}
                        aria-label={`Cancel order ${order._id}`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 text-xs font-medium text-red-700 transition-colors duration-150 hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                      >
                        <XCircleIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        Cancel Order
                      </button>
                    )}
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

export function AdminOrdersTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading orders"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Buyer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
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
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Shipping Address
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Created Date
            </TableHead>
            <TableHead className="sticky right-0 z-20 h-11 border-l border-[var(--brand-sage)] bg-[#F5F8F5] px-4 text-right font-semibold text-[var(--brand-charcoal)]">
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
                <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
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
                <div className="h-4 w-36 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-20 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-8 w-28 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
