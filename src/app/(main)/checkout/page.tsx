import Link from "next/link";
import {
  AlertTriangleIcon,
  CheckIcon,
  ChevronRightIcon,
  PackageXIcon,
  ShoppingBagIcon,
} from "lucide-react";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import type { CheckoutListingSummary } from "@/components/checkout/order-summary";
import { getListingById, type PublicListing } from "@/lib/api";
import { requireServerSession } from "@/lib/server-session";

export const metadata = {
  title: "Checkout | Bechedaw.com",
  description:
    "Confirm your shipping details and review your order summary on Bechedaw.com.",
};

interface CheckoutPageProps {
  searchParams: Promise<{
    listingId?: string | string[];
    canceled?: string | string[];
  }>;
}

interface CheckoutStep {
  number: number;
  label: string;
  status: "completed" | "current" | "upcoming";
}

const CHECKOUT_STEPS: CheckoutStep[] = [
  { number: 1, label: "Listing Selected", status: "completed" },
  { number: 2, label: "Shipping Details", status: "current" },
  { number: 3, label: "Payment", status: "upcoming" },
];

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

function extractListingId(
  rawListingId: string | string[] | undefined,
): string | null {
  const value = Array.isArray(rawListingId) ? rawListingId[0] : rawListingId;
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function isListingPurchasable(listing: PublicListing): boolean {
  return listing.status === "approved" || listing.status === "active";
}

function CheckoutNoticeCard({
  icon,
  title,
  description,
  listingId,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  listingId?: string;
}): React.JSX.Element {
  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-xl rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center shadow-sm sm:p-10"
    >
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
        {icon}
      </div>
      <h2
        className="text-2xl font-semibold tracking-tight text-[var(--brand-charcoal)]"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
        {description}
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        {listingId ? (
          <Link
            href={`/listings/${encodeURIComponent(listingId)}`}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--brand-pine)] px-5 text-sm font-semibold text-[var(--brand-pine)] transition-colors hover:bg-[var(--brand-pine)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
          >
            Back to Listing
          </Link>
        ) : null}
        <Link
          href="/listings"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-5 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
        >
          Browse Listings
        </Link>
      </div>
    </section>
  );
}

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps): Promise<React.JSX.Element> {
  const session = await requireServerSession();
  const params = await searchParams;
  const listingId = extractListingId(params.listingId);
  const canceledParam = Array.isArray(params.canceled)
    ? params.canceled[0]
    : params.canceled;
  const isCanceled = canceledParam === "true";

  let listing: PublicListing | null = null;
  let fetchError = false;

  if (listingId) {
    try {
      listing = await getListingById(listingId);
    } catch {
      fetchError = true;
    }
  }

  const isUnavailable = listing ? !isListingPurchasable(listing) : false;
  const isOwnListing = Boolean(
    session.user.id &&
      listing?.seller?._id &&
      session.user.id === listing.seller._id,
  );

  const summaryListing: CheckoutListingSummary | null =
    listing && !isUnavailable
      ? {
          _id: listing._id,
          title: listing.title,
          price: listing.price,
          images: listing.images,
          condition: CONDITION_LABELS[listing.condition] ?? listing.condition,
          location: listing.location,
          sellerName:
            listing.seller?.businessName || listing.seller?.name || null,
        }
      : null;

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Breadcrumb Navigation */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--brand-charcoal)]/65">
            <li>
              <Link
                href="/"
                className="rounded-sm transition-colors hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link
                href="/listings"
                className="rounded-sm transition-colors hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                Browse Listings
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </li>
            <li aria-current="page">
              <span className="font-medium text-[var(--brand-charcoal)]">
                Checkout
              </span>
            </li>
          </ol>
        </nav>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* Page Heading & Step Context Indicator */}
        <header className="mb-8 flex flex-col gap-5 border-b border-[var(--brand-sage)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-pine)]">
              Order Confirmation
            </p>
            <h1
              className="mt-1.5 text-3xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-4xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Checkout
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--brand-charcoal)]/75 sm:text-base">
              Confirm your delivery address and review your order summary before
              proceeding to payment.
            </p>
          </div>

          <nav aria-label="Checkout progress" className="shrink-0">
            <ol className="flex flex-wrap items-center gap-2 sm:gap-3">
              {CHECKOUT_STEPS.map((step, index) => {
                const isCompleted = step.status === "completed";
                const isCurrent = step.status === "current";

                return (
                  <li key={step.number} className="flex items-center gap-2 sm:gap-3">
                    <div
                      className={
                        isCurrent
                          ? "flex items-center gap-2 rounded-full border border-[var(--brand-pine)] bg-[var(--brand-pine)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-ivory)] shadow-xs"
                          : isCompleted
                            ? "flex items-center gap-2 rounded-full border border-[var(--brand-pine)]/25 bg-[var(--brand-sage)]/70 px-3 py-1.5 text-xs font-semibold text-[var(--brand-pine)]"
                            : "flex items-center gap-2 rounded-full border border-[var(--brand-sage)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--brand-charcoal)]/60"
                      }
                      aria-current={isCurrent ? "step" : undefined}
                    >
                      <span
                        className={
                          isCurrent
                            ? "flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-ivory)] text-[10px] font-bold text-[var(--brand-pine)]"
                            : isCompleted
                              ? "flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
                              : "flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-sage)] text-[10px] font-semibold text-[var(--brand-charcoal)]/70"
                        }
                        aria-hidden="true"
                      >
                        {isCompleted ? (
                          <CheckIcon className="h-2.5 w-2.5 stroke-[3]" />
                        ) : (
                          step.number
                        )}
                      </span>
                      <span>{step.label}</span>
                    </div>

                    {index < CHECKOUT_STEPS.length - 1 ? (
                      <ChevronRightIcon
                        className="hidden h-4 w-4 text-[var(--brand-charcoal)]/35 sm:block"
                        aria-hidden="true"
                      />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </nav>
        </header>

        {/* Checkout Body */}
        {!listingId ? (
          <CheckoutNoticeCard
            icon={
              <ShoppingBagIcon
                className="h-7 w-7 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No listing selected for checkout"
            description="Select an item from Browse Listings and click Buy Now to start checkout."
          />
        ) : fetchError ? (
          <CheckoutNoticeCard
            icon={
              <AlertTriangleIcon
                className="h-7 w-7 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="Couldn't load listing details"
            description="We could not retrieve this listing right now. Please try again or return to the listing page."
            listingId={listingId}
          />
        ) : !listing ? (
          <CheckoutNoticeCard
            icon={
              <PackageXIcon
                className="h-7 w-7 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="Listing not found"
            description="The listing ID may be invalid, or this listing is no longer publicly available."
          />
        ) : isUnavailable ? (
          <CheckoutNoticeCard
            icon={
              <PackageXIcon
                className="h-7 w-7 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="Listing unavailable for purchase"
            description={
              listing.status === "sold"
                ? `"${listing.title}" has already been sold and is no longer available for checkout.`
                : `"${listing.title}" is currently unavailable for purchase.`
            }
            listingId={listing._id}
          />
        ) : summaryListing ? (
          <CheckoutFlow
            listing={summaryListing}
            isOwnListing={isOwnListing}
            canceled={isCanceled}
          />
        ) : null}
      </div>
    </main>
  );
}
