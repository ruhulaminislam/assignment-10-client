"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  ClockIcon,
  ListIcon,
  PackageIcon,
  RotateCcwIcon,
  StoreIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminDashboardOverview,
  type AdminDashboardOverview,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AdminListingStatusDonutChart,
  MonthlyListingTrendChart,
  MonthlyOrderTrendChart,
  PopularCategoriesChart,
  SellerApplicationTrendChart,
  SellerStatusDonutChart,
} from "./admin-overview-charts";

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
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

function AdminOverviewSkeleton(): React.JSX.Element {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading admin dashboard overview"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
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

      {Array.from({ length: 3 }).map((_, rowIdx) => (
        <div key={rowIdx} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, colIdx) => (
            <Card
              key={colIdx}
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
      ))}
    </div>
  );
}

export function AdminOverviewContent(): React.JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const [data, setData] = useState<AdminDashboardOverview | null>(null);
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

        const overview = await getAdminDashboardOverview(tokenValue);

        if (!cancelled) {
          setData(overview);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load the admin dashboard overview. Please try again.";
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
    return <AdminOverviewSkeleton />;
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
          Unable to load admin overview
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
          No admin dashboard data is available right now.
        </p>
      </div>
    );
  }

  const totalSellersCount =
    data.totalSellers.pending +
    data.totalSellers.approved +
    data.totalSellers.rejected;
  const totalListingsCount =
    data.totalListings.active +
    data.totalListings.pending +
    data.totalListings.sold;

  const sectionInitial = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 12 };
  const sectionAnimate = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0 };

  return (
    <LazyMotion features={domAnimation}>
      <div className="space-y-6">
        {/* KPI Cards */}
        <m.section
          aria-label="Platform key metrics"
          initial={sectionInitial}
          animate={sectionAnimate}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <KpiCard
            label="Total Users"
            value={data.totalUsers.toLocaleString("en-BD")}
            hint="Manage buyer accounts"
            accent="pine"
            href="/dashboard/admin/users"
            icon={<UsersIcon className="h-5 w-5" />}
          />
          <KpiCard
            label="Total Sellers"
            value={totalSellersCount.toLocaleString("en-BD")}
            hint="Manage seller accounts"
            accent="sage"
            href="/dashboard/admin/sellers"
            icon={<StoreIcon className="h-5 w-5" />}
          />
          <KpiCard
            label="Total Listings"
            value={totalListingsCount.toLocaleString("en-BD")}
            hint="Moderate platform listings"
            accent="sage"
            href="/dashboard/admin/listings"
            icon={<ListIcon className="h-5 w-5" />}
          />
          <KpiCard
            label="Total Orders"
            value={data.totalOrders.toLocaleString("en-BD")}
            hint="View all orders"
            accent="pine"
            href="/dashboard/admin/orders"
            icon={<PackageIcon className="h-5 w-5" />}
          />
          <KpiCard
            label="Total Revenue"
            value={formatAmount(data.totalRevenue)}
            hint="Paid orders total"
            accent="sage"
            href="/dashboard/admin/transactions"
            icon={<WalletIcon className="h-5 w-5" />}
          />
          <KpiCard
            label="Pending Applications"
            value={data.pendingApplicationCount.toLocaleString("en-BD")}
            hint="Review seller applications"
            accent="copper"
            href="/dashboard/admin/sellers"
            icon={<ClockIcon className="h-5 w-5" />}
          />
        </m.section>

        {/* Status Distribution Row */}
        <m.section
          aria-label="Seller and listing status distributions"
          initial={sectionInitial}
          animate={sectionAnimate}
          transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          <SellerStatusDonutChart data={data.totalSellers} />
          <AdminListingStatusDonutChart data={data.totalListings} />
        </m.section>

        {/* Monthly Listing & Order Trends */}
        <m.section
          aria-label="Monthly platform trends"
          initial={sectionInitial}
          animate={sectionAnimate}
          transition={{ duration: 0.35, delay: 0.14, ease: "easeOut" }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          <MonthlyListingTrendChart data={data.monthlyListingTrend} />
          <MonthlyOrderTrendChart data={data.monthlyOrderTrend} />
        </m.section>

        {/* Popular Categories & Seller Applications Trend */}
        <m.section
          aria-label="Category popularity and seller application trends"
          initial={sectionInitial}
          animate={sectionAnimate}
          transition={{ duration: 0.35, delay: 0.2, ease: "easeOut" }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          <PopularCategoriesChart data={data.popularCategories} />
          <SellerApplicationTrendChart data={data.monthlyApplicationTrend} />
        </m.section>
      </div>
    </LazyMotion>
  );
}
