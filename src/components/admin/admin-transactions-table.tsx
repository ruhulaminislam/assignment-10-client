import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  RotateCcwIcon,
  StoreIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import type {
  AdminPaymentListItem,
  AdminPaymentOrderSummary,
  OrderPartySummary,
  PaymentStatus,
} from "@/lib/api";

interface AdminTransactionsTableProps {
  payments: AdminPaymentListItem[];
}

const SKELETON_ROWS = 6;

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function formatMethod(method: string): string {
  if (!method) return "—";
  return method.charAt(0).toUpperCase() + method.slice(1);
}

function getOrderSummary(
  payment: AdminPaymentListItem,
): AdminPaymentOrderSummary | null {
  if (payment.orderId && typeof payment.orderId === "object") {
    return payment.orderId;
  }
  return null;
}

function getOrderId(payment: AdminPaymentListItem): string {
  if (typeof payment.orderId === "string") {
    return payment.orderId;
  }
  return payment.orderId?._id ?? "—";
}

function getPartyName(
  party: OrderPartySummary | string | null | undefined,
  fallback: string,
): string {
  if (party && typeof party === "object" && party.name?.trim()) {
    return party.name;
  }
  return fallback;
}

function getPartyEmail(
  party: OrderPartySummary | string | null | undefined,
): string | null {
  if (party && typeof party === "object" && party.email?.trim()) {
    return party.email;
  }
  return null;
}

function getPaymentStatusBadge(status: PaymentStatus): React.JSX.Element {
  switch (status) {
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "paid":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Paid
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

export function AdminTransactionsTable({
  payments,
}: AdminTransactionsTableProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Transaction ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Buyer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Amount
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Payment Method
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => {
            const order = getOrderSummary(payment);
            const buyerName = getPartyName(
              order?.buyerId,
              "Buyer information unavailable",
            );
            const buyerEmail = getPartyEmail(order?.buyerId);
            const sellerName = getPartyName(
              order?.sellerId,
              "Seller information unavailable",
            );
            const sellerEmail = getPartyEmail(order?.sellerId);

            return (
              <TableRow
                key={payment._id}
                className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
              >
                <TableCell className="max-w-[220px] whitespace-normal px-4 py-3.5 align-top">
                  <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                    {payment.transactionId}
                  </span>
                </TableCell>
                <TableCell className="max-w-[200px] whitespace-normal px-4 py-3.5 align-top">
                  <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                    {getOrderId(payment)}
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
                <TableCell className="whitespace-nowrap px-4 py-3.5 align-top text-right font-semibold text-[var(--brand-pine)]">
                  {formatAmount(payment.amount)}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 align-top text-sm text-[var(--brand-charcoal)]/80">
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCardIcon
                      className="h-3.5 w-3.5 text-[var(--brand-charcoal)]/50"
                      aria-hidden="true"
                    />
                    {formatMethod(payment.method)}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-center align-top">
                  {getPaymentStatusBadge(payment.status)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export function AdminTransactionsTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading transactions"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Transaction ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Buyer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Seller
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Amount
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Payment Method
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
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
                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-20 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-24 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
