"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  PackageCheckIcon,
  PackageOpenIcon,
  RotateCcwIcon,
  ShoppingBagIcon,
  StoreIcon,
  TruckIcon,
  WalletIcon,
  XCircleIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getSellerDashboardOverview,
  type SellerDashboardOverview,
  type SellerOverviewRecentOrder,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  ListingStatusDonutChart,
  MonthlyRevenueTrendChart,
} from "./seller-overview-charts";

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

function getOrderStatusBadge(status: string): React.JSX.Element {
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

interface KpiCardProps {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  accent?: "pine" | "sage" | "copper";
  href: string;
}

function KpiCard({
  label,
  value,
  hint,
  icon,
  accent = "pine",
  href,
}: KpiCardProps): React.JSX.Element {
  const iconContainerClass =
    accent === "pine"
      ? "bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
      : accent === "copper"
        ? "bg-[var(--brand-copper)]/15 text-[var(--brand-copper)]"
        : "bg-[var(--brand-sage)] text-[var(--brand-pine)]";

  return (
    <Link
      href={href}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
    >
      <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--brand-pine)]/30 group-hover:shadow-md">
        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-[var(--brand-charcoal)]/70">
              {label}
            </p>
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
                iconContainerClass,
              )}
              aria-hidden="true"
            >
              {icon}
            </div>
          </div>
          <div>
            <p
              className="text-2xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-3xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {value}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--brand-charcoal)]/55">
              <span>{hint}</span>
              <ArrowRightIcon
                className="h-3 w-3 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                aria-hidden="true"
              />
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function RecentOrdersSection({
  orders,
}: {
  orders: SellerOverviewRecentOrder[];
}): React.JSX.Element {
  return (
    <Card className="border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
        <div>
          <CardTitle
            className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Recent Orders
          </CardTitle>
          <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
            The 5 most recent orders received by your store
          </CardDescription>
        </div>
        <Link
          href="/dashboard/seller/sales"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--brand-pine)] transition-colors hover:bg-[var(--brand-sage)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 sm:text-sm"
        >
          View all sales
          <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 px-6 py-10 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
              <PackageOpenIcon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            </div>
            <p
              className="text-sm font-semibold text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              No orders received yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--brand-charcoal)]/60">
              When buyers order one of your listings, the latest orders will
              appear here.
            </p>
            <Link
              href="/dashboard/seller/listings/create"
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-xs font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              Create Listing
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[var(--brand-sage)]">
            <Table>
              <TableHeader>
                <TableRow className="bg-[var(--brand-sage)]/35 hover:bg-[var(--brand-sage)]/35">
                  <TableHead className="h-10 px-4 font-semibold text-[var(--brand-charcoal)]">
                    Order ID
                  </TableHead>
                  <TableHead className="hidden h-10 px-4 font-semibold text-[var(--brand-charcoal)] sm:table-cell">
                    Listing ID
                  </TableHead>
                  <TableHead className="hidden h-10 px-4 font-semibold text-[var(--brand-charcoal)] md:table-cell">
                    Date
                  </TableHead>
                  <TableHead className="h-10 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                    Amount
                  </TableHead>
                  <TableHead className="h-10 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order._id}
                    className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/15"
                  >
                    <TableCell className="whitespace-nowrap px-4 py-3">
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span className="cursor-default font-mono text-xs font-medium text-[var(--brand-charcoal)] sm:text-sm" />
                          }
                        >
                          #{order._id.slice(-8)}
                        </TooltipTrigger>
                        <TooltipContent className="font-mono text-xs">
                          {order._id}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap px-4 py-3 sm:table-cell">
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span className="cursor-default font-mono text-xs text-[var(--brand-charcoal)]/75" />
                          }
                        >
                          {order.listingId.slice(-8)}
                        </TooltipTrigger>
                        <TooltipContent className="font-mono text-xs">
                          {order.listingId}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap px-4 py-3 text-xs text-[var(--brand-charcoal)]/70 md:table-cell">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold tabular-nums text-[var(--brand-pine)]">
                      {formatAmount(order.amount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3 text-center">
                      {getOrderStatusBadge(order.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SellerOverviewSkeleton(): React.JSX.Element {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading seller dashboard overview"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card
            key={idx}
            className="border border-[var(--brand-sage)] bg-white shadow-sm ring-0"
          >
            <CardContent className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-4 w-32 bg-[var(--brand-sage)]" />
                <Skeleton className="h-10 w-10 rounded-xl bg-[var(--brand-sage)]" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-8 w-24 bg-[var(--brand-sage)]" />
                <Skeleton className="h-3 w-36 bg-[var(--brand-sage)]/70" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, idx) => (
          <Card
            key={idx}
            className="border border-[var(--brand-sage)] bg-white shadow-sm ring-0"
          >
            <CardHeader className="pb-2">
              <Skeleton className="h-5 w-48 bg-[var(--brand-sage)]" />
              <Skeleton className="mt-1.5 h-3.5 w-64 bg-[var(--brand-sage)]/70" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[240px] w-full rounded-xl bg-[var(--brand-sage)]/50" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-36 bg-[var(--brand-sage)]" />
          <Skeleton className="mt-1.5 h-3.5 w-56 bg-[var(--brand-sage)]/70" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className="h-12 w-full rounded-lg bg-[var(--brand-sage)]/50"
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function SellerOverviewContent(): React.JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const [data, setData] = useState<SellerDashboardOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchOverview() {
      setIsLoading(true);
      setError(null);

      try {
        const tokenResponse = (await authClient.$fetch("/token", {
          method: "GET",
        })) as {
          data?: { token?: unknown } | null;
          error?: { status?: number; message?: string } | null;
        };

        const tokenValue = tokenResponse.data?.token;
        if (typeof tokenValue !== "string" || !tokenValue) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const overview = await getSellerDashboardOverview(tokenValue);

        if (!cancelled) {
          setData(overview);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load your seller dashboard overview. Please try again.";
          setError(message);
          setData(null);
          setIsLoading(false);
        }
      }
    }

    fetchOverview();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  if (isLoading) {
    return <SellerOverviewSkeleton />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-8 text-center sm:p-10"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <AlertTriangleIcon
            className="h-6 w-6 text-red-600"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load seller overview
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          {error}
        </p>
        <Button
          type="button"
          onClick={handleRetry}
          className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
        >
          <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center">
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          No seller dashboard data is available right now.
        </p>
      </div>
    );
  }

  const sectionInitial = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 12 };
  const sectionAnimate = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0 };

  return (
    <TooltipProvider>
      <LazyMotion features={domAnimation}>
        <div className="space-y-6">
          {/* KPI Cards */}
          <m.section
            aria-label="Key metrics"
            initial={sectionInitial}
            animate={sectionAnimate}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <KpiCard
              label="Total Active Listings"
              value={data.totalListings.active.toLocaleString("en-BD")}
              hint="Manage your listings"
              accent="pine"
              href="/dashboard/seller/listings"
              icon={<StoreIcon className="h-5 w-5" />}
            />
            <KpiCard
              label="Total Orders Received"
              value={data.totalOrdersReceived.toLocaleString("en-BD")}
              hint="View all sales"
              accent="sage"
              href="/dashboard/seller/sales"
              icon={<ShoppingBagIcon className="h-5 w-5" />}
            />
            <KpiCard
              label="Total Sales Revenue"
              value={formatAmount(data.totalRevenue)}
              hint="Paid orders total"
              accent="sage"
              href="/dashboard/seller/sales"
              icon={<WalletIcon className="h-5 w-5" />}
            />
            <KpiCard
              label="Pending Shipments"
              value={data.pendingShipments.toLocaleString("en-BD")}
              hint="Confirmed orders to ship"
              accent="copper"
              href="/dashboard/seller/sales"
              icon={<TruckIcon className="h-5 w-5" />}
            />
          </m.section>

          {/* Charts Row */}
          <m.section
            aria-label="Store analytics charts"
            initial={sectionInitial}
            animate={sectionAnimate}
            transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            <ListingStatusDonutChart data={data.totalListings} />
            <MonthlyRevenueTrendChart data={data.monthlyRevenueTrend} />
          </m.section>

          {/* Recent Orders */}
          <m.section
            aria-label="Recent orders"
            initial={sectionInitial}
            animate={sectionAnimate}
            transition={{ duration: 0.35, delay: 0.16, ease: "easeOut" }}
          >
            <RecentOrdersSection orders={data.recentOrders} />
          </m.section>
        </div>
      </LazyMotion>
    </TooltipProvider>
  );
}
