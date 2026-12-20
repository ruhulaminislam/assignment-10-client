import Link from "next/link";
import {
  AlertCircleIcon,
  ImageIcon,
  Loader2Icon,
  LockIcon,
  PackageIcon,
  ShieldCheckIcon,
} from "lucide-react";

export interface CheckoutListingSummary {
  _id: string;
  title: string;
  price: number;
  images: string[];
  condition?: string;
  location?: string;
  sellerName?: string | null;
}

interface OrderSummaryProps {
  listing?: CheckoutListingSummary | null;
  payNowDisabled?: boolean;
  restrictionMessage?: string;
  onPayNow?: () => void;
  isSubmitting?: boolean;
  checkoutError?: string | null;
}

function formatPrice(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

export function OrderSummary({
  listing,
  payNowDisabled = false,
  restrictionMessage,
  onPayNow,
  isSubmitting = false,
  checkoutError,
}: OrderSummaryProps): React.JSX.Element {
  const primaryImage = listing?.images?.[0];
  const isPayDisabled = payNowDisabled || !listing || isSubmitting;

  return (
    <aside
      aria-labelledby="order-summary-heading"
      className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-7"
    >
      <div className="flex items-center justify-between border-b border-[var(--brand-sage)]/80 pb-4">
        <h2
          id="order-summary-heading"
          className="text-xl font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Order Summary
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--brand-sage)] bg-[var(--brand-sage)]/45 px-2.5 py-0.5 text-xs font-medium text-[var(--brand-pine)]">
          <PackageIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Single Item
        </span>
      </div>

      {/* Listing Preview */}
      <div className="mt-5">
        {listing ? (
          <div className="flex items-start gap-4 rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-3.5">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--brand-sage)] bg-white">
              {primaryImage ? (
                <img
                  src={primaryImage}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[var(--brand-charcoal)]/35">
                  <ImageIcon className="h-6 w-6" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--brand-charcoal)]">
                {listing.title}
              </p>

              {(listing.condition || listing.location) && (
                <p className="mt-1 truncate text-xs text-[var(--brand-charcoal)]/65">
                  {[listing.condition, listing.location]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}

              {listing.sellerName && (
                <p className="mt-1 truncate text-xs text-[var(--brand-charcoal)]/65">
                  Seller: {listing.sellerName}
                </p>
              )}

              <p className="mt-2 text-base font-bold text-[var(--brand-pine)]">
                {formatPrice(listing.price)}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4 rounded-lg border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-4">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)]/35"
              aria-hidden="true"
            >
              <ImageIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--brand-charcoal)]">
                No listing selected
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--brand-charcoal)]/65">
                Listing image, title, and verified price will appear here once
                you start checkout from a listing page.
              </p>
              <Link
                href="/listings"
                className="mt-2 inline-block text-xs font-semibold text-[var(--brand-pine)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] rounded-sm"
              >
                Browse listings
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Price Breakdown */}
      <dl className="mt-6 space-y-3 border-t border-[var(--brand-sage)]/80 pt-5 text-sm">
        <div className="flex items-center justify-between text-[var(--brand-charcoal)]/75">
          <dt>Item Price</dt>
          <dd className="font-medium text-[var(--brand-charcoal)]">
            {listing ? formatPrice(listing.price) : "—"}
          </dd>
        </div>

        <div className="flex items-center justify-between text-[var(--brand-charcoal)]/75">
          <dt>Verified By</dt>
          <dd className="font-medium text-[var(--brand-charcoal)]">
            Bechedaw Checkout
          </dd>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--brand-sage)]/80 pt-3.5">
          <dt
            className="text-base font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Total
          </dt>
          <dd className="text-2xl font-bold tracking-tight text-[var(--brand-pine)]">
            {listing ? formatPrice(listing.price) : "—"}
          </dd>
        </div>
      </dl>

      {/* Primary Action */}
      <div className="mt-6">
        {restrictionMessage ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"
          >
            <AlertCircleIcon
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <span>{restrictionMessage}</span>
          </div>
        ) : null}

        {checkoutError ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3.5 text-xs leading-relaxed text-red-800"
          >
            <AlertCircleIcon
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <span>{checkoutError}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onPayNow}
          disabled={isPayDisabled}
          aria-disabled={isPayDisabled}
          aria-busy={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)] px-5 text-base font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[var(--brand-pine)] disabled:hover:shadow-sm disabled:active:scale-100"
        >
          {isSubmitting ? (
            <>
              <Loader2Icon
                className="h-4 w-4 animate-spin"
                aria-hidden="true"
              />
              Redirecting to Stripe...
            </>
          ) : (
            <>
              <LockIcon className="h-4 w-4" aria-hidden="true" />
              Pay Now
            </>
          )}
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--brand-charcoal)]/65">
          <ShieldCheckIcon
            className="h-4 w-4 shrink-0 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
          <span>
            Encrypted payment session will open in Stripe when connected.
          </span>
        </p>
      </div>
    </aside>
  );
}
