import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
} from "lucide-react";
import {
  getCheckoutSessionStatus,
  type CheckoutSessionStatus,
} from "@/lib/api";
import { auth } from "@/lib/auth";
import { requireServerSession } from "@/lib/server-session";

export const metadata = {
  title: "Payment Confirmation | Bechedaw.com",
  description: "Stripe payment confirmation on Bechedaw.com.",
};

interface CheckoutSuccessPageProps {
  searchParams: Promise<{
    session_id?: string | string[];
  }>;
}

function extractSessionId(
  rawSessionId: string | string[] | undefined,
): string | null {
  const value = Array.isArray(rawSessionId) ? rawSessionId[0] : rawSessionId;
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function formatAmount(amountTotal: number | null, currency: string | null): string {
  if (amountTotal === null) {
    return "—";
  }
  const majorAmount = amountTotal / 100;
  if (!currency || currency.toLowerCase() === "bdt") {
    return `৳${majorAmount.toLocaleString("en-BD")}`;
  }
  return `${majorAmount.toLocaleString("en-US")} ${currency.toUpperCase()}`;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps): Promise<React.JSX.Element> {
  await requireServerSession();
  const params = await searchParams;
  const sessionId = extractSessionId(params.session_id);

  let sessionStatus: CheckoutSessionStatus | null = null;
  let errorMessage: string | null = null;

  if (!sessionId) {
    errorMessage = "Missing Stripe checkout session ID.";
  } else {
    try {
      const tokenResult = await auth.api.getToken({
        headers: await headers(),
      });
      const token = tokenResult?.token;

      if (!token) {
        redirect("/login");
      }

      sessionStatus = await getCheckoutSessionStatus(sessionId, token);
    } catch (err) {
      errorMessage =
        err instanceof Error
          ? err.message
          : "Unable to verify your Stripe checkout session.";
    }
  }

  if (sessionStatus?.status === "open") {
    const returnUrl = sessionStatus.listingId
      ? `/checkout?listingId=${encodeURIComponent(sessionStatus.listingId)}`
      : "/checkout";
    redirect(returnUrl);
  }

  const isComplete =
    sessionStatus?.status === "complete" ||
    sessionStatus?.paymentStatus === "paid";

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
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
                Payment Confirmation
              </span>
            </li>
          </ol>
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {isComplete && sessionStatus ? (
          <section className="mx-auto max-w-xl rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2Icon
                className="h-8 w-8 text-emerald-700"
                aria-hidden="true"
              />
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-pine)]">
              Stripe Checkout Complete
            </p>
            <h1
              className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-3xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Payment Successful
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--brand-charcoal)]/75">
              Thank you for your purchase on Bechedaw.com.
              {sessionStatus.customerEmail
                ? ` A Stripe receipt will be sent to ${sessionStatus.customerEmail}.`
                : ""}
            </p>

            <dl className="mt-6 space-y-3 rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-4 text-left text-sm">
              {sessionStatus.listingTitle ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[var(--brand-charcoal)]/70">Item</dt>
                  <dd className="text-right font-semibold text-[var(--brand-charcoal)]">
                    {sessionStatus.listingTitle}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--brand-charcoal)]/70">Amount Paid</dt>
                <dd className="font-bold text-[var(--brand-pine)]">
                  {formatAmount(
                    sessionStatus.amountTotal,
                    sessionStatus.currency,
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--brand-charcoal)]/70">Status</dt>
                <dd className="font-medium capitalize text-emerald-700">
                  {sessionStatus.paymentStatus}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--brand-charcoal)]/70">Session ID</dt>
                <dd className="max-w-[220px] truncate font-mono text-xs text-[var(--brand-charcoal)]/80">
                  {sessionStatus.sessionId}
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/listings"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-5 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                Continue Browsing
              </Link>
              <Link
                href="/dashboard/user/orders"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--brand-pine)] px-5 text-sm font-semibold text-[var(--brand-pine)] transition-colors hover:bg-[var(--brand-pine)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                View Dashboard
              </Link>
            </div>
          </section>
        ) : (
          <section className="mx-auto max-w-xl rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
              <AlertTriangleIcon
                className="h-7 w-7 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            </div>

            <h1
              className="text-2xl font-semibold tracking-tight text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Unable to confirm payment
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
              {errorMessage ||
                "Your payment session has not completed yet."}
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/listings"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-5 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              >
                Browse Listings
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
