"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircleIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  CheckIcon,
  ClockIcon,
  HistoryIcon,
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
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type {
  CheckoutShippingAddress,
  OrderDetail,
  OrderDetailListing,
  OrderPartySummary,
  OrderPaymentStatus,
  OrderStatus,
} from "@/lib/api";

interface AdminOrderDetailsProps {
  order: OrderDetail;
  canRefund?: boolean;
  paymentLookupError?: string | null;
  onRefund?: () => void;
  onRetryPaymentLookup?: () => void;
  canCancel?: boolean;
  onCancel?: () => void;
}

const CARD_CLASS_NAME =
  "rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-sm sm:p-6";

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

const PROGRESS_STEPS: {
  status: OrderStatus;
  label: string;
  description: string;
}[] = [
  {
    status: "pending",
    label: "Order Placed",
    description: "The buyer created this order and it is awaiting payment.",
  },
  {
    status: "confirmed",
    label: "Order Confirmed",
    description: "Payment has been verified and the order is confirmed.",
  },
  {
    status: "shipped",
    label: "Shipped",
    description: "The seller has shipped the item to the buyer.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "The buyer has confirmed receipt of the item.",
  },
];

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

function formatDateTime(isoString: string): string {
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
): OrderPartySummary | null {
  if (party && typeof party === "object" && "name" in party) {
    return party;
  }
  return null;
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

function getListingStatusStyle(status: string): {
  badgeClassName: string;
  dotClassName: string;
} {
  switch (status.toLowerCase()) {
    case "active":
    case "approved":
      return {
        badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dotClassName: "bg-emerald-500",
      };
    case "pending":
      return {
        badgeClassName: "border-amber-200 bg-amber-50 text-amber-800",
        dotClassName: "bg-amber-500",
      };
    case "rejected":
      return {
        badgeClassName: "border-red-200 bg-red-50 text-red-700",
        dotClassName: "bg-red-500",
      };
    case "sold":
      return {
        badgeClassName:
          "border-[var(--brand-sage)] bg-[var(--brand-charcoal)]/5 text-[var(--brand-charcoal)]/70",
        dotClassName: "bg-[var(--brand-charcoal)]/50",
      };
    default:
      return {
        badgeClassName:
          "border-[var(--brand-sage)] bg-[var(--brand-sage)]/50 text-[var(--brand-charcoal)]/75",
        dotClassName: "bg-[var(--brand-charcoal)]/45",
      };
  }
}

function getOrderStatusBadge(status: OrderStatus): React.JSX.Element {
  switch (status) {
    case "pending":
      return (
        <span
          className={cn(
            BADGE_CLASS_NAME,
            "bg-[var(--brand-sage)]/60 text-[var(--brand-charcoal)]/80",
          )}
        >
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "confirmed":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-blue-100 text-blue-700")}>
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Confirmed
        </span>
      );
    case "shipped":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-sky-100 text-sky-700")}>
          <TruckIcon className="h-3 w-3" aria-hidden="true" />
          Shipped
        </span>
      );
    case "delivered":
      return (
        <span
          className={cn(BADGE_CLASS_NAME, "bg-emerald-100 text-emerald-700")}
        >
          <PackageCheckIcon className="h-3 w-3" aria-hidden="true" />
          Delivered
        </span>
      );
    case "cancelled":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-red-100 text-red-700")}>
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Cancelled
        </span>
      );
    case "refunded":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-gray-100 text-gray-700")}>
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span
          className={cn(
            BADGE_CLASS_NAME,
            "bg-[var(--brand-sage)]/60 capitalize text-[var(--brand-charcoal)]/80",
          )}
        >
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
        <span
          className={cn(BADGE_CLASS_NAME, "bg-emerald-100 text-emerald-700")}
        >
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Paid
        </span>
      );
    case "unpaid":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-red-100 text-red-700")}>
          <AlertCircleIcon className="h-3 w-3" aria-hidden="true" />
          Unpaid
        </span>
      );
    case "failed":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-red-100 text-red-700")}>
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Failed
        </span>
      );
    case "refunded":
      return (
        <span className={cn(BADGE_CLASS_NAME, "bg-gray-100 text-gray-700")}>
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span
          className={cn(
            BADGE_CLASS_NAME,
            "bg-[var(--brand-sage)]/60 capitalize text-[var(--brand-charcoal)]/80",
          )}
        >
          {status}
        </span>
      );
  }
}

interface SectionHeadingProps {
  id: string;
  icon: LucideIcon;
  title: string;
}

function SectionHeading({
  id,
  icon: Icon,
  title,
}: SectionHeadingProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" />
      </span>
      <h2
        id={id}
        className="text-base font-semibold tracking-tight text-[var(--brand-charcoal)]"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {title}
      </h2>
    </div>
  );
}

function OrderListingCard({
  listing,
}: {
  listing: OrderDetailListing | null;
}): React.JSX.Element {
  const [imageFailed, setImageFailed] = useState(false);
  const primaryImage = listing?.images?.[0] ?? null;
  const showImage = Boolean(primaryImage) && !imageFailed;
  const listingStatus = listing ? getListingStatusStyle(listing.status) : null;

  return (
    <section
      aria-labelledby="admin-order-listing-heading"
      className={CARD_CLASS_NAME}
    >
      <SectionHeading
        id="admin-order-listing-heading"
        icon={PackageIcon}
        title="Listing Details"
      />

      {listing ? (
        <div className="mt-5 flex flex-col gap-5 sm:flex-row">
          <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-sage)]/40 sm:aspect-square sm:h-36 sm:w-36">
            {showImage ? (
              <Image
                src={primaryImage as string}
                alt={listing.title}
                fill
                sizes="(max-width: 640px) 100vw, 144px"
                className="object-cover"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[var(--brand-charcoal)]/40">
                <ImageOffIcon className="h-8 w-8" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="text-lg font-semibold leading-snug tracking-tight text-[var(--brand-charcoal)] sm:text-xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {listing.title}
            </h3>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {listing.condition ? (
                <span
                  className={cn(
                    BADGE_CLASS_NAME,
                    "border px-2.5 py-0.5",
                    getConditionBadgeClassName(listing.condition),
                  )}
                >
                  {CONDITION_LABELS[listing.condition] ?? listing.condition}
                </span>
              ) : null}
              {listingStatus ? (
                <span
                  className={cn(
                    BADGE_CLASS_NAME,
                    "border px-2.5 py-0.5 capitalize",
                    listingStatus.badgeClassName,
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      listingStatus.dotClassName,
                    )}
                    aria-hidden="true"
                  />
                  Listing: {listing.status}
                </span>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-3 border-t border-[var(--brand-sage)]/70 pt-4">
              {listing.location ? (
                <div className="flex min-w-0 items-start gap-2">
                  <MapPinIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-pine)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className={META_LABEL_CLASS_NAME}>Location</p>
                    <p className="mt-0.5 break-words text-sm font-medium text-[var(--brand-charcoal)]">
                      {listing.location}
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="flex min-w-0 items-start gap-2">
                <TagIcon
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-pine)]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className={META_LABEL_CLASS_NAME}>Listing Price</p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--brand-charcoal)]">
                    {formatAmount(listing.price)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/60 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/60 text-[var(--brand-charcoal)]/50">
            <ImageOffIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--brand-charcoal)]">
              Listing no longer available
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
              The listing associated with this order has been removed.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function PartyCard({
  headingId,
  title,
  icon,
  party,
  emptyMessage,
}: {
  headingId: string;
  title: string;
  icon: LucideIcon;
  party: OrderPartySummary | null;
  emptyMessage: string;
}): React.JSX.Element {
  return (
    <section aria-labelledby={headingId} className={CARD_CLASS_NAME}>
      <SectionHeading id={headingId} icon={icon} title={title} />

      {party ? (
        <div className="mt-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--brand-sage)] bg-[var(--brand-sage)]/60">
            <UserRoundIcon
              className="h-5 w-5 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="break-words text-sm font-semibold text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {party.name}
            </p>
            <p className="mt-0.5 flex items-start gap-1.5 text-sm text-[var(--brand-charcoal)]/60">
              <MailIcon
                className="mt-1 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0 break-all">{party.email}</span>
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}

function ShippingAddressCard({
  address,
}: {
  address: CheckoutShippingAddress | null | undefined;
}): React.JSX.Element {
  return (
    <section
      aria-labelledby="admin-order-shipping-heading"
      className={CARD_CLASS_NAME}
    >
      <SectionHeading
        id="admin-order-shipping-heading"
        icon={MapPinIcon}
        title="Shipping Address"
      />

      {address ? (
        <address className="mt-4 not-italic text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
          <p className="font-medium text-[var(--brand-charcoal)]">
            {address.line1 || "—"}
          </p>
          <p className="mt-0.5">
            {[address.city, address.country].filter(Boolean).join(", ") || "—"}
          </p>
        </address>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
          Shipping address is not available for this order.
        </p>
      )}
    </section>
  );
}

function OrderSummaryCard({
  order,
  canRefund,
  paymentLookupError,
  onRefund,
  onRetryPaymentLookup,
  canCancel,
  onCancel,
}: {
  order: OrderDetail;
  canRefund: boolean;
  paymentLookupError: string | null;
  onRefund?: () => void;
  onRetryPaymentLookup?: () => void;
  canCancel: boolean;
  onCancel?: () => void;
}): React.JSX.Element {
  return (
    <section
      aria-labelledby="admin-order-summary-heading"
      className={CARD_CLASS_NAME}
    >
      <SectionHeading
        id="admin-order-summary-heading"
        icon={ReceiptTextIcon}
        title="Order Summary"
      />

      <div className="mt-4 rounded-xl border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-4 py-3.5">
        <p className={META_LABEL_CLASS_NAME}>Order Amount</p>
        <p
          className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-pine)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {formatAmount(order.amount)}
        </p>
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--brand-charcoal)]/60">Payment Status</dt>
          <dd>{getPaymentStatusBadge(order.paymentStatus)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--brand-charcoal)]/60">Order Status</dt>
          <dd>{getOrderStatusBadge(order.status)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--brand-charcoal)]/60">Placed On</dt>
          <dd className="font-medium text-[var(--brand-charcoal)]">
            {formatDate(order.createdAt)}
          </dd>
        </div>
        <div className="border-t border-[var(--brand-sage)]/70 pt-3">
          <dt className={META_LABEL_CLASS_NAME}>Order ID</dt>
          <dd className="mt-1.5 rounded-lg border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-2.5 py-2">
            <span className="block break-all font-mono text-[11px] leading-relaxed text-[var(--brand-charcoal)]/75">
              {order._id}
            </span>
          </dd>
        </div>
      </dl>

      {order.paymentStatus === "paid" ? (
        <div className="mt-5 border-t border-[var(--brand-sage)]/70 pt-4">
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
            <p className="text-sm font-semibold text-[var(--brand-charcoal)]">
              Refund Payment
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--brand-charcoal)]/65">
              Refund this order&apos;s payment through Stripe. The payment and
              order status will be updated to refunded.
            </p>

            {paymentLookupError ? (
              <div className="mt-3 space-y-2.5">
                <p
                  role="alert"
                  className="text-xs leading-relaxed text-red-700"
                >
                  {paymentLookupError}
                </p>
                {onRetryPaymentLookup ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onRetryPaymentLookup}
                    className="h-9 w-full rounded-lg border-[var(--brand-sage)] bg-white text-xs font-semibold text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
                  >
                    <RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry Payment Lookup
                  </Button>
                ) : null}
              </div>
            ) : (
              <Button
                type="button"
                variant="destructive"
                onClick={onRefund}
                disabled={!canRefund || !onRefund}
                className="mt-3 h-10 w-full rounded-lg border-red-200 bg-red-600 text-sm font-semibold text-white hover:bg-red-700 hover:text-white focus-visible:border-red-500 focus-visible:ring-red-500/30 disabled:opacity-50"
              >
                <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
                Refund Payment
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {order.status === "pending" || order.status === "confirmed" ? (
        <div className="mt-5 border-t border-[var(--brand-sage)]/70 pt-4">
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
            <p className="text-sm font-semibold text-[var(--brand-charcoal)]">
              Cancel Order
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--brand-charcoal)]/65">
              Cancel this order before it is shipped. The order status will be
              updated to cancelled.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={!canCancel || !onCancel}
              className="mt-3 h-10 w-full rounded-lg border-red-200 bg-white text-sm font-semibold text-red-700 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            >
              <XCircleIcon className="h-4 w-4" aria-hidden="true" />
              Cancel Order
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function getProgressSteps(status: OrderStatus): {
  key: string;
  label: string;
  description: string;
  state: "completed" | "current" | "upcoming";
  cancelledStyle?: boolean;
}[] {
  if (status === "cancelled" || status === "refunded") {
    return [
      {
        key: "pending",
        label: "Order Placed",
        description: "The order was created.",
        state: "completed",
      },
      {
        key: status,
        label: status === "cancelled" ? "Order Cancelled" : "Order Refunded",
        description:
          status === "cancelled"
            ? "This order was cancelled before delivery."
            : "The payment for this order was refunded.",
        state: "current",
        cancelledStyle: status === "cancelled",
      },
    ];
  }

  const currentIndex = PROGRESS_STEPS.findIndex(
    (step) => step.status === status,
  );

  return PROGRESS_STEPS.map((step, index) => ({
    key: step.status,
    label: step.label,
    description: step.description,
    state:
      index < currentIndex
        ? "completed"
        : index === currentIndex
          ? "current"
          : "upcoming",
  }));
}

function TimelineStepIcon({
  stepKey,
  isCompleted,
  isCurrent,
}: {
  stepKey: string;
  isCompleted: boolean;
  isCurrent: boolean;
}): React.JSX.Element {
  if (isCompleted) {
    return <CheckIcon className="h-4 w-4" aria-hidden="true" />;
  }

  if (isCurrent) {
    switch (stepKey) {
      case "pending":
        return <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />;
      case "confirmed":
        return <CheckCircle2Icon className="h-4 w-4" aria-hidden="true" />;
      case "shipped":
        return <TruckIcon className="h-4 w-4" aria-hidden="true" />;
      case "delivered":
        return <PackageCheckIcon className="h-4 w-4" aria-hidden="true" />;
      case "cancelled":
        return <XCircleIcon className="h-4 w-4" aria-hidden="true" />;
      case "refunded":
        return <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />;
      default:
        break;
    }
  }

  return (
    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
  );
}

function OrderTimelineCard({
  order,
}: {
  order: OrderDetail;
}): React.JSX.Element {
  const steps = getProgressSteps(order.status);

  return (
    <section
      aria-labelledby="admin-order-timeline-heading"
      className={CARD_CLASS_NAME}
    >
      <SectionHeading
        id="admin-order-timeline-heading"
        icon={HistoryIcon}
        title="Order Timeline"
      />

      <ol className="mt-5">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isCompleted = step.state === "completed";
          const isCurrent = step.state === "current";
          const isUpcoming = step.state === "upcoming";

          return (
            <li
              key={step.key}
              className={cn("relative flex gap-3.5", !isLast && "pb-5")}
            >
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-[13px] top-7 h-[calc(100%-28px)] w-0.5 rounded-full",
                    isCompleted
                      ? "bg-[var(--brand-pine)]/35"
                      : "bg-[var(--brand-sage)]",
                  )}
                />
              ) : null}

              <span
                className={cn(
                  "relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2",
                  isCompleted
                    ? "border-[var(--brand-pine)] bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
                    : step.cancelledStyle
                      ? "border-red-200 bg-red-100 text-red-600"
                      : isCurrent
                        ? "border-[var(--brand-pine)] bg-[var(--brand-sage)] text-[var(--brand-pine)] ring-4 ring-[var(--brand-sage)]/40"
                        : "border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)]/30",
                )}
              >
                <TimelineStepIcon
                  stepKey={step.key}
                  isCompleted={isCompleted}
                  isCurrent={isCurrent}
                />
              </span>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      isUpcoming
                        ? "text-[var(--brand-charcoal)]/45"
                        : "text-[var(--brand-charcoal)]",
                    )}
                  >
                    {step.label}
                  </p>
                  {isCurrent ? (
                    <span className="rounded-full bg-[var(--brand-sage)]/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--brand-pine)]">
                      Current
                    </span>
                  ) : null}
                  <span className="sr-only">
                    {isCompleted
                      ? "Completed"
                      : isCurrent
                        ? "Current stage"
                        : "Upcoming"}
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-1 text-sm leading-relaxed",
                    isUpcoming
                      ? "text-[var(--brand-charcoal)]/40"
                      : "text-[var(--brand-charcoal)]/65",
                  )}
                >
                  {step.description}
                </p>
                {step.key === "pending" ? (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[var(--brand-charcoal)]/55">
                    <CalendarDaysIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    {formatDateTime(order.createdAt)}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 flex items-center gap-1.5 border-t border-[var(--brand-sage)]/70 pt-4 text-xs text-[var(--brand-charcoal)]/55">
        <ClockIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Last updated: {formatDateTime(order.updatedAt)}
      </p>
    </section>
  );
}

export function AdminOrderDetails({
  order,
  canRefund = false,
  paymentLookupError = null,
  onRefund,
  onRetryPaymentLookup,
  canCancel = false,
  onCancel,
}: AdminOrderDetailsProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start xl:gap-6">
      <div className="contents xl:col-start-1 xl:row-start-1 xl:block xl:space-y-6">
        <div className="order-2">
          <OrderListingCard listing={order.listingId} />
        </div>
        <div className="order-3">
          <OrderTimelineCard order={order} />
        </div>
      </div>

      <aside
        aria-label="Order summary and party information"
        className="contents xl:sticky xl:top-20 xl:col-start-2 xl:row-start-1 xl:block xl:space-y-6"
      >
        <div className="order-1">
          <OrderSummaryCard
            order={order}
            canRefund={canRefund}
            paymentLookupError={paymentLookupError}
            onRefund={onRefund}
            onRetryPaymentLookup={onRetryPaymentLookup}
            canCancel={canCancel}
            onCancel={onCancel}
          />
        </div>
        <div className="order-4">
          <PartyCard
            headingId="admin-order-buyer-heading"
            title="Buyer Information"
            icon={UserRoundIcon}
            party={getParty(order.buyerId)}
            emptyMessage="Buyer information is not available for this order."
          />
        </div>
        <div className="order-5">
          <PartyCard
            headingId="admin-order-seller-heading"
            title="Seller Information"
            icon={StoreIcon}
            party={getParty(order.sellerId)}
            emptyMessage="Seller information is not available for this order."
          />
        </div>
        <div className="order-6">
          <ShippingAddressCard address={order.shippingAddress} />
        </div>
      </aside>
    </div>
  );
}

export function AdminOrderDetailsSkeleton(): React.JSX.Element {
  return (
    <div
      className="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start xl:gap-6"
      aria-busy="true"
      aria-label="Loading order details"
    >
      <div className="contents xl:col-start-1 xl:row-start-1 xl:block xl:space-y-6">
        <div className={cn("order-2", CARD_CLASS_NAME)}>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
            <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
          </div>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row">
            <div className="aspect-[4/3] w-full shrink-0 animate-pulse rounded-xl bg-[var(--brand-sage)] sm:aspect-square sm:h-36 sm:w-36" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="flex gap-2">
                <div className="h-5 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                <div className="h-5 w-28 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </div>
              <div className="space-y-2 border-t border-[var(--brand-sage)]/70 pt-4">
                <div className="h-3 w-16 animate-pulse rounded bg-[var(--brand-sage)]/80" />
                <div className="h-4 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
              </div>
            </div>
          </div>
        </div>

        <div className={cn("order-3", CARD_CLASS_NAME)}>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
            <div className="h-4 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
          </div>
          <div className="mt-5 space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex gap-3.5">
                <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
                  <div className="h-3 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-[var(--brand-sage)]/70 pt-4">
            <div className="h-3 w-40 animate-pulse rounded bg-[var(--brand-sage)]/80" />
          </div>
        </div>
      </div>

      <div className="contents xl:sticky xl:top-20 xl:col-start-2 xl:row-start-1 xl:block xl:space-y-6">
        <div className={cn("order-1", CARD_CLASS_NAME)}>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
            <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
          </div>
          <div className="mt-4 rounded-xl border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-4 py-3.5">
            <div className="h-3 w-20 animate-pulse rounded bg-[var(--brand-sage)]/80" />
            <div className="mt-2 h-8 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
          </div>
          <div className="mt-4 space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4"
              >
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]/80" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </div>
            ))}
            <div className="border-t border-[var(--brand-sage)]/70 pt-3">
              <div className="h-3 w-16 animate-pulse rounded bg-[var(--brand-sage)]/80" />
              <div className="mt-2 h-9 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
            </div>
          </div>
        </div>

        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              index === 0 ? "order-4" : index === 1 ? "order-5" : "order-6",
              CARD_CLASS_NAME,
            )}
          >
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              <div className="h-4 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
            </div>
            <div className="mt-4 flex items-center gap-3.5">
              <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-3.5 w-44 max-w-full animate-pulse rounded bg-[var(--brand-sage)]/80" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
