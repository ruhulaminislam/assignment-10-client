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
  AlertCircleIcon,
  CheckCircle2Icon,
  ClockIcon,
  Loader2Icon,
  PackageCheckIcon,
  RotateCcwIcon,
  TruckIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import type {
  OrderPartySummary,
  OrderPaymentStatus,
  OrderStatus,
  SalesOrderListItem,
} from "@/lib/api";

interface SellerSalesTableProps {
  orders: SalesOrderListItem[];
  shippingOrderId: string | null;
  onMarkAsShipped: (order: SalesOrderListItem) => void;
}

const SKELETON_ROWS = 6;

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function getBuyerName(buyer: OrderPartySummary | string | null): string {
  if (buyer && typeof buyer === "object" && buyer.name?.trim()) {
    return buyer.name;
  }
  return "Buyer information unavailable";
}

function getBuyerEmail(buyer: OrderPartySummary | string | null): string | null {
  if (buyer && typeof buyer === "object" && buyer.email?.trim()) {
    return buyer.email;
  }
  return null;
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

export function SellerSalesTable({
  orders,
  shippingOrderId,
  onMarkAsShipped,
}: SellerSalesTableProps): React.JSX.Element {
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
          {orders.map((order) => {
            const buyerName = getBuyerName(order.buyerId);
            const buyerEmail = getBuyerEmail(order.buyerId);

            return (
              <TableRow
                key={order._id}
                className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
              >
                <TableCell className="max-w-[200px] whitespace-normal px-4 py-3.5 align-top">
                  <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                    {order._id}
                  </span>
                </TableCell>
                <TableCell className="min-w-[200px] px-4 py-3.5 align-top">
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
                  {order.status === "confirmed" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onMarkAsShipped(order)}
                      disabled={shippingOrderId !== null}
                      aria-label={`Mark order ${order._id} as shipped`}
                      className="h-8 min-w-[146px] gap-1.5 px-2.5 text-xs font-medium text-[var(--brand-pine)]"
                    >
                      {shippingOrderId === order._id ? (
                        <>
                          <Loader2Icon
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          Shipping...
                        </>
                      ) : (
                        <>
                          <TruckIcon
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Mark as Shipped
                        </>
                      )}
                    </Button>
                  ) : (
                    <span
                      className="text-xs text-[var(--brand-charcoal)]/40"
                      aria-label="No actions available"
                    >
                      —
                    </span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export function SellerSalesTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading sales orders"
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
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
                    <div className="h-3 w-36 animate-pulse rounded bg-[var(--brand-sage)]" />
                  </div>
                </div>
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
                <div className="ml-auto h-8 w-36 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
