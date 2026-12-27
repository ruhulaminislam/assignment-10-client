"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertCircleIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  ImageOffIcon,
  MailIcon,
  MapPinIcon,
  PackageCheckIcon,
  PackageIcon,
  ReceiptTextIcon,
  RotateCcwIcon,
  StoreIcon,
  TagIcon,
  TruckIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminPayments,
  getOrderById,
  type AdminPaymentListItem,
  type OrderDetail,
  type OrderDetailListing,
  type OrderPartySummary,
  type OrderPaymentStatus,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { RefundOrderDialog } from "./refund-order-dialog";
import { CancelOrderDialog } from "./cancel-order-dialog";

interface AdminOrderDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string | null;
  onOrderCancelled?: () => void;
}

const CARD_CLASS_NAME =
  "rounded-xl border border-[var(--brand-sage)] bg-white p-4 sm:p-5";

const BADGE_CLASS_NAME =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium";

const META_LABEL_CLASS_NAME =
  "text-xs font-medium uppercase tracking-wider text-[var(--brand-charcoal)]/55";

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function formatDate(isoString: string | undefined): string {
  if (!isoString) {
    return "—";
  }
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

function formatDateTime(isoString: string | undefined): string {
  if (!isoString) {
    return "—";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getParty(
  party: OrderPartySummary | string | null,
): OrderPartySummary | string | null {
  if (party && typeof party === "object" && "name" in party) {
    return party;
  }
  if (typeof party === "string" && party.trim()) {
    return party;
  }
  return null;
}

function getPaymentOrderId(payment: AdminPaymentListItem): string | null {
  if (typeof payment.orderId === "string") {
    return payment.orderId;
  }
  if (payment.orderId && typeof payment.orderId === "object") {
    return payment.orderId._id ?? null;
  }
  return null;
}

function getOrderStatusBadge(status: OrderStatus): React.JSX.Element {
  switch (status) {
    case "pending":
      return (
        <span
          className={`${BADGE_CLASS_NAME} bg-[var(--brand-sage)]/60 text-[var(--brand-charcoal)]/80`}
        >
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "confirmed":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-blue-100 text-blue-700`}>
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Confirmed
        </span>
      );
    case "shipped":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-sky-100 text-sky-700`}>
          <TruckIcon className="h-3 w-3" aria-hidden="true" />
          Shipped
        </span>
      );
    case "delivered":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-emerald-100 text-emerald-700`}>
          <PackageCheckIcon className="h-3 w-3" aria-hidden="true" />
          Delivered
        </span>
      );
    case "cancelled":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-red-100 text-red-700`}>
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Cancelled
        </span>
      );
    case "refunded":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-gray-100 text-gray-700`}>
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span
          className={`${BADGE_CLASS_NAME} bg-[var(--brand-sage)]/60 capitalize text-[var(--brand-charcoal)]/80`}
        >
          {status}
        </span>
      );
  }
}

function getOrderPaymentStatusBadge(
  status: OrderPaymentStatus,
): React.JSX.Element {
  switch (status) {
    case "paid":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-emerald-100 text-emerald-700`}>
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Paid
        </span>
      );
    case "unpaid":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-red-100 text-red-700`}>
          <AlertCircleIcon className="h-3 w-3" aria-hidden="true" />
          Unpaid
        </span>
      );
    case "failed":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-red-100 text-red-700`}>
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Failed
        </span>
      );
    case "refunded":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-gray-100 text-gray-700`}>
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span
          className={`${BADGE_CLASS_NAME} bg-[var(--brand-sage)]/60 capitalize text-[var(--brand-charcoal)]/80`}
        >
          {status}
        </span>
      );
  }
}

function getPaymentStatusBadge(status: PaymentStatus): React.JSX.Element {
  switch (status) {
    case "pending":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-amber-100 text-amber-700`}>
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "paid":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-emerald-100 text-emerald-700`}>
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Paid
        </span>
      );
    case "failed":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-red-100 text-red-700`}>
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Failed
        </span>
      );
    case "refunded":
      return (
        <span className={`${BADGE_CLASS_NAME} bg-gray-100 text-gray-700`}>
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span
          className={`${BADGE_CLASS_NAME} bg-[var(--brand-sage)]/60 capitalize text-[var(--brand-charcoal)]/80`}
        >
          {status}
        </span>
      );
  }
}

function getConditionBadgeClassName(condition: string): string {
  switch (condition) {
    case "new":
    case "like-new":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "used":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "refurbished":
      return "border-[var(--brand-sage)] bg-[var(--brand-ivory)] text-[var(--brand-charcoal)]/70";
    default:
      return "border-[var(--brand-sage)] bg-[var(--brand-sage)]/50 text-[var(--brand-charcoal)]/80";
  }
}

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: typeof PackageIcon;
  title: string;
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" />
      </span>
      <h3
        className="text-base font-semibold tracking-tight text-[var(--brand-charcoal)]"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {title}
      </h3>
    </div>
  );
}

function DetailItem({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className={META_LABEL_CLASS_NAME}>{label}</dt>
      <dd className="mt-1 break-words text-sm text-[var(--brand-charcoal)]/85">
        {children}
      </dd>
    </div>
  );
}

function ListingThumbnail({
  listing,
}: {
  listing: OrderDetailListing;
}): React.JSX.Element {
  const [imageFailed, setImageFailed] = useState(false);
  const primaryImage = listing.images?.[0] ?? null;
  const showImage = Boolean(primaryImage) && !imageFailed;

  return (
    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-sage)]/40 sm:h-28 sm:w-28">
      {showImage ? (
        <Image
          src={primaryImage as string}
          alt={listing.title}
          fill
          sizes="(max-width: 640px) 100vw, 112px"
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[var(--brand-charcoal)]/40">
          <ImageOffIcon className="h-7 w-7" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

function OrderListingSection({
  listing,
}: {
  listing: OrderDetailListing | null;
}): React.JSX.Element {
  return (
    <section aria-label="Listing details" className={CARD_CLASS_NAME}>
      <SectionHeading icon={PackageIcon} title="Listing Details" />

      {listing ? (
        <>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            <ListingThumbnail
              key={`${listing._id}-${listing.images?.[0] ?? "no-image"}`}
              listing={listing}
            />

            <div className="min-w-0 flex-1">
              <h4
                className="text-base font-semibold leading-snug tracking-tight text-[var(--brand-charcoal)]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {listing.title || "Untitled listing"}
              </h4>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {listing.condition ? (
                  <span
                    className={`${BADGE_CLASS_NAME} border px-2.5 py-0.5 ${getConditionBadgeClassName(listing.condition)}`}
                  >
                    {CONDITION_LABELS[listing.condition] ??
                      listing.condition}
                  </span>
                ) : null}
                {listing.status ? (
                  <span
                    className={`${BADGE_CLASS_NAME} border border-[var(--brand-sage)] bg-[var(--brand-sage)]/40 px-2.5 py-0.5 capitalize text-[var(--brand-charcoal)]/80`}
                  >
                    Listing: {listing.status}
                  </span>
                ) : null}
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--brand-sage)]/70 pt-3 sm:grid-cols-2">
                <DetailItem label="Listing Price">
                  <span className="font-semibold text-[var(--brand-charcoal)]">
                    {formatAmount(listing.price)}
                  </span>
                </DetailItem>
                <DetailItem label="Listing ID">
                  <span className="break-all font-mono text-xs">
                    {listing._id}
                  </span>
                </DetailItem>
                {listing.location ? (
                  <DetailItem label="Location">
                    <span className="inline-flex items-start gap-1.5">
                      <MapPinIcon
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
                        aria-hidden="true"
                      />
                      {listing.location}
                    </span>
                  </DetailItem>
                ) : null}
                {listing.categoryId ? (
                  <DetailItem label="Category ID">
                    <span className="inline-flex items-start gap-1.5">
                      <TagIcon
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
                        aria-hidden="true"
                      />
                      <span className="break-all font-mono text-xs">
                        {listing.categoryId}
                      </span>
                    </span>
                  </DetailItem>
                ) : null}
              </dl>

              {listing.description ? (
                <div className="mt-3 border-t border-[var(--brand-sage)]/70 pt-3">
                  <p className={META_LABEL_CLASS_NAME}>Description</p>
                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--brand-charcoal)]/75">
                    {listing.description}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/60 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/60 text-[var(--brand-charcoal)]/50">
            <ImageOffIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--brand-charcoal)]">
              Listing no longer available
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
              The listing associated with this order has been removed and no
              product snapshot is available.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function PartySection({
  title,
  icon,
  party,
  emptyMessage,
}: {
  title: string;
  icon: typeof UserRoundIcon;
  party: OrderPartySummary | string | null;
  emptyMessage: string;
}): React.JSX.Element {
  return (
    <section aria-label={title} className={CARD_CLASS_NAME}>
      <SectionHeading icon={icon} title={title} />

      {party ? (
        typeof party === "string" ? (
          <dl className="mt-4">
            <DetailItem label="User ID">
              <span className="break-all font-mono text-xs">{party}</span>
            </DetailItem>
          </dl>
        ) : (
          <dl className="mt-4 space-y-3">
            <DetailItem label="Name">
              <span className="font-semibold text-[var(--brand-charcoal)]">
                {party.name || "—"}
              </span>
            </DetailItem>
            <DetailItem label="Email">
              <span className="inline-flex items-start gap-1.5">
                <MailIcon
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-all">{party.email || "—"}</span>
              </span>
            </DetailItem>
            <DetailItem label="User ID">
              <span className="break-all font-mono text-xs">{party._id}</span>
            </DetailItem>
          </dl>
        )
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}

function PaymentRecordCard({
  payment,
}: {
  payment: AdminPaymentListItem;
}): React.JSX.Element {
  return (
    <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--brand-charcoal)]">
          {formatAmount(payment.amount)}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
            {payment.method || "—"}
          </span>
          {getPaymentStatusBadge(payment.status)}
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <DetailItem label="Payment ID">
          <span className="break-all font-mono text-xs">{payment._id}</span>
        </DetailItem>
        <DetailItem label="Transaction ID">
          <span className="break-all font-mono text-xs">
            {payment.transactionId || "—"}
          </span>
        </DetailItem>
        <DetailItem label="Created">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDaysIcon
              className="h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
            {formatDateTime(payment.createdAt)}
          </span>
        </DetailItem>
      </dl>
    </div>
  );
}

function PaymentSection({
  paymentStatus,
  payments,
  paymentError,
}: {
  paymentStatus: OrderPaymentStatus;
  payments: AdminPaymentListItem[];
  paymentError: string | null;
}): React.JSX.Element {
  return (
    <section aria-label="Payment information" className={CARD_CLASS_NAME}>
      <SectionHeading icon={CreditCardIcon} title="Payment Information" />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-3.5 py-3">
        <span className="text-sm text-[var(--brand-charcoal)]/65">
          Order Payment Status
        </span>
        {getOrderPaymentStatusBadge(paymentStatus)}
      </div>

      {paymentError ? (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800"
        >
          {paymentError}
        </p>
      ) : null}

      {payments.length > 0 ? (
        <div className="mt-3 space-y-3">
          {payments.map((payment) => (
            <PaymentRecordCard key={payment._id} payment={payment} />
          ))}
        </div>
      ) : !paymentError ? (
        <p className="mt-3 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
          No payment records were found for this order.
        </p>
      ) : null}
    </section>
  );
}

function DetailsSkeleton(): React.JSX.Element {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Loading order details"
    >
      <div className={CARD_CLASS_NAME}>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-8 rounded-lg bg-[var(--brand-sage)]" />
          <Skeleton className="h-4 w-32 bg-[var(--brand-sage)]" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-1.5">
              <Skeleton className="h-3 w-20 bg-[var(--brand-sage)]/80" />
              <Skeleton className="h-4 w-32 max-w-full bg-[var(--brand-sage)]" />
            </div>
          ))}
        </div>
      </div>
      <div className={CARD_CLASS_NAME}>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-8 rounded-lg bg-[var(--brand-sage)]" />
          <Skeleton className="h-4 w-28 bg-[var(--brand-sage)]" />
        </div>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row">
          <Skeleton className="aspect-[4/3] w-full shrink-0 rounded-xl bg-[var(--brand-sage)] sm:h-28 sm:w-28" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-3/4 bg-[var(--brand-sage)]" />
            <Skeleton className="h-4 w-40 bg-[var(--brand-sage)]" />
            <Skeleton className="h-4 w-full bg-[var(--brand-sage)]" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className={CARD_CLASS_NAME}>
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-8 w-8 rounded-lg bg-[var(--brand-sage)]" />
              <Skeleton className="h-4 w-28 bg-[var(--brand-sage)]" />
            </div>
            <div className="mt-4 space-y-3">
              <Skeleton className="h-4 w-32 bg-[var(--brand-sage)]" />
              <Skeleton className="h-4 w-44 max-w-full bg-[var(--brand-sage)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminOrderDetailsDialog({
  open,
  onOpenChange,
  orderId,
  onOrderCancelled,
}: AdminOrderDetailsDialogProps): React.JSX.Element | null {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [payments, setPayments] = useState<AdminPaymentListItem[]>([]);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  useEffect(() => {
    if (!open || !orderId) {
      return;
    }

    let cancelled = false;

    async function fetchOrderDetails() {
      setIsLoading(true);
      setError(null);
      setIsNotFound(false);
      setPaymentError(null);

      try {
        const tokenResponse = (await authClient.$fetch("/token", {
          method: "GET",
        })) as {
          data?: { token?: unknown } | null;
          error?: { status?: number; message?: string } | null;
        };

        const tokenValue = tokenResponse.data?.token;
        if (typeof tokenValue !== "string" || !tokenValue) {
          throw new Error(
            tokenResponse.error?.message ||
              "Your session has expired. Please sign in again.",
          );
        }

        const data = await getOrderById(orderId as string, tokenValue);

        if (!data) {
          if (!cancelled) {
            setOrder(null);
            setPayments([]);
            setPaymentError(null);
            setIsNotFound(true);
            setIsLoading(false);
          }
          return;
        }

        let paymentRecords: AdminPaymentListItem[] = [];
        let lookupError: string | null = null;

        try {
          const paymentsResult = await getAdminPayments(
            { search: data._id, limit: 50 },
            tokenValue,
          );
          paymentRecords = paymentsResult.payments.filter(
            (payment) => getPaymentOrderId(payment) === data._id,
          );
        } catch (lookupErr) {
          lookupError =
            lookupErr instanceof Error
              ? lookupErr.message
              : "Failed to load payment records for this order.";
        }

        if (!cancelled) {
          setOrder(data);
          setPayments(paymentRecords);
          setPaymentError(lookupError);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load order details. Please try again.";
          setError(message);
          setOrder(null);
          setPayments([]);
          setPaymentError(null);
          setIsLoading(false);
        }
      }
    }

    fetchOrderDetails();

    return () => {
      cancelled = true;
    };
  }, [open, orderId, reloadKey]);

  if (!orderId) {
    return null;
  }

  const paidPaymentId =
    order && order.paymentStatus === "paid"
      ? (payments.find(
          (payment) =>
            payment.status === "paid" &&
            getPaymentOrderId(payment) === order._id,
        )?._id ?? null)
      : null;

  const canRefund =
    order !== null &&
    order.paymentStatus === "paid" &&
    paidPaymentId !== null &&
    !isLoading &&
    !error &&
    !isNotFound;

  const canCancel =
    order !== null &&
    (order.status === "pending" || order.status === "confirmed") &&
    !isLoading &&
    !error &&
    !isNotFound;

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <DetailsSkeleton />;
    }

    if (error) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-100">
            <AlertCircleIcon
              className="h-5 w-5 text-red-600"
              aria-hidden="true"
            />
          </div>
          <h3
            className="text-base font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Unable to load order details
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {error}
          </p>
          <Button
            type="button"
            onClick={() => setReloadKey((current) => current + 1)}
            className="mt-4 h-9 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
          >
            <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      );
    }

    if (isNotFound || !order) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-10 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
            <PackageIcon
              className="h-5 w-5 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h3
            className="text-base font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Order not found
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
            No order details are available for this order ID.
          </p>
        </div>
      );
    }

    const buyer = getParty(order.buyerId);
    const seller = getParty(order.sellerId);
    const address = order.shippingAddress;

    return (
      <div className="space-y-4">
        <section aria-label="Order summary" className={CARD_CLASS_NAME}>
          <SectionHeading icon={ReceiptTextIcon} title="Order Summary" />

          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-3.5 py-3">
              <dt className={META_LABEL_CLASS_NAME}>Order Amount</dt>
              <dd
                className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-pine)]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {formatAmount(order.amount)}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-3.5 py-3">
              <dt className={META_LABEL_CLASS_NAME}>Order ID</dt>
              <dd className="mt-1.5 break-all font-mono text-xs leading-relaxed text-[var(--brand-charcoal)]/75">
                {order._id}
              </dd>
            </div>
            <DetailItem label="Order Status">
              {getOrderStatusBadge(order.status)}
            </DetailItem>
            <DetailItem label="Payment Status">
              {getOrderPaymentStatusBadge(order.paymentStatus)}
            </DetailItem>
            <DetailItem label="Placed On">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDaysIcon
                  className="h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
                  aria-hidden="true"
                />
                {formatDateTime(order.createdAt)}
              </span>
            </DetailItem>
            <DetailItem label="Last Updated">
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon
                  className="h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
                  aria-hidden="true"
                />
                {formatDateTime(order.updatedAt)}
              </span>
            </DetailItem>
          </dl>
        </section>

        <OrderListingSection listing={order.listingId} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PartySection
            title="Buyer Information"
            icon={UserRoundIcon}
            party={buyer}
            emptyMessage="Buyer information is not available for this order."
          />
          <PartySection
            title="Seller Information"
            icon={StoreIcon}
            party={seller}
            emptyMessage="Seller information is not available for this order."
          />
        </div>

        <section aria-label="Shipping address" className={CARD_CLASS_NAME}>
          <SectionHeading icon={MapPinIcon} title="Shipping Address" />
          {address ? (
            <address className="mt-4 not-italic text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
              <p className="font-medium text-[var(--brand-charcoal)]">
                {address.line1 || "—"}
              </p>
              <p className="mt-0.5">
                {[address.city, address.country].filter(Boolean).join(", ") ||
                  "—"}
              </p>
            </address>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
              Shipping address is not available for this order.
            </p>
          )}
        </section>

        <PaymentSection
          paymentStatus={order.paymentStatus}
          payments={payments}
          paymentError={paymentError}
        />
      </div>
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setIsRefundDialogOpen(false);
            setIsCancelDialogOpen(false);
            onOpenChange(false);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle
              className="text-lg"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Order Details
            </DialogTitle>
            <DialogDescription>
              Complete available information for order{" "}
              <span className="break-all font-mono text-xs">{orderId}</span>.
            </DialogDescription>
          </DialogHeader>

          {renderBody()}

          <DialogFooter className="sm:justify-between">
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="destructive"
                disabled={!canRefund}
                onClick={() => setIsRefundDialogOpen(true)}
                className="border-red-200 bg-red-600 text-white hover:bg-red-700 hover:text-white disabled:opacity-50"
              >
                <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
                Refund
              </Button>
              {canCancel ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCancelDialogOpen(true)}
                  className="border-red-200 bg-white text-red-700 hover:bg-red-50 hover:text-red-700"
                >
                  <XCircleIcon className="h-4 w-4" aria-hidden="true" />
                  Cancel Order
                </Button>
              ) : null}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <RefundOrderDialog
        key={`${order?._id ?? orderId}-${paidPaymentId ?? "none"}`}
        open={isRefundDialogOpen}
        onOpenChange={setIsRefundDialogOpen}
        order={order}
        paymentId={paidPaymentId}
        onSuccess={() => setReloadKey((current) => current + 1)}
      />
      <CancelOrderDialog
        key={`${order?._id ?? orderId}-${order?.status ?? "none"}-cancel`}
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        order={order}
        onSuccess={() => {
          setReloadKey((current) => current + 1);
          onOrderCancelled?.();
        }}
      />
    </>
  );
}
