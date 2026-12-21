"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3Icon, PieChartIcon, TagsIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type {
  AdminOverviewListingStatusTotals,
  AdminOverviewMonthlyApplication,
  AdminOverviewMonthlyListing,
  AdminOverviewMonthlyOrder,
  AdminOverviewPopularCategory,
  AdminOverviewSellerStatusTotals,
} from "@/lib/api";

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    month < 1 ||
    month > 12
  ) {
    return monthKey;
  }
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "2-digit",
  }).format(date);
}

function formatCurrency(value: number): string {
  return `৳${value.toLocaleString("en-BD")}`;
}

function formatCompactCurrency(value: number): string {
  if (value >= 100000) {
    return `৳${(value / 100000).toFixed(1).replace(/\.0$/, "")}L`;
  }
  if (value >= 1000) {
    return `৳${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return `৳${value}`;
}

function ChartEmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 px-4 py-8 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
        {icon}
      </div>
      <p
        className="text-sm font-semibold text-[var(--brand-charcoal)]"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {title}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--brand-charcoal)]/60">
        {description}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Seller Status Donut Chart                                                  */
/* -------------------------------------------------------------------------- */

const SELLER_STATUS_CONFIG: ChartConfig = {
  count: { label: "Sellers" },
  approved: { label: "Approved", color: "var(--brand-pine)" },
  pending: { label: "Pending", color: "var(--brand-copper)" },
  rejected: { label: "Rejected", color: "var(--destructive)" },
};

export function SellerStatusDonutChart({
  data,
}: {
  data: AdminOverviewSellerStatusTotals;
}): React.JSX.Element {
  const totalCount = data.pending + data.approved + data.rejected;
  const rows = [
    {
      status: "approved",
      label: "Approved",
      count: data.approved,
      fill: "var(--brand-pine)",
      dotClass: "bg-[var(--brand-pine)]",
    },
    {
      status: "pending",
      label: "Pending",
      count: data.pending,
      fill: "var(--brand-copper)",
      dotClass: "bg-[var(--brand-copper)]",
    },
    {
      status: "rejected",
      label: "Rejected",
      count: data.rejected,
      fill: "var(--destructive)",
      dotClass: "bg-[var(--destructive)]",
    },
  ];
  const chartData = rows.filter((item) => item.count > 0);

  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Seller Status Overview
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Distribution of seller accounts by approval status
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {totalCount === 0 ? (
          <ChartEmptyState
            icon={
              <PieChartIcon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No sellers registered yet"
            description="Seller accounts grouped by approval status will appear here."
          />
        ) : (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
            <ChartContainer
              config={SELLER_STATUS_CONFIG}
              className="aspect-square h-[210px] w-[210px] shrink-0"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name, item) => {
                        const label =
                          (item.payload as { label?: string })?.label ??
                          String(name);
                        const numValue = Number(value);
                        const pct = Math.round((numValue / totalCount) * 100);
                        return (
                          <div className="flex w-full items-center justify-between gap-3">
                            <span className="text-[var(--brand-charcoal)]/80">
                              {label}
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-[var(--brand-charcoal)]">
                              {numValue} ({pct}%)
                            </span>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <Pie
                  data={chartData}
                  dataKey="count"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={2}
                  strokeWidth={2}
                  stroke="var(--card)"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-[var(--brand-charcoal)] text-2xl font-bold"
                              style={{ fontFamily: "var(--font-heading)" }}
                            >
                              {totalCount.toLocaleString("en-BD")}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy ?? 0) + 20}
                              className="fill-[var(--brand-charcoal)]/60 text-xs"
                            >
                              {totalCount === 1 ? "Seller" : "Sellers"}
                            </tspan>
                          </text>
                        );
                      }
                      return null;
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>

            <ul
              className="w-full min-w-0 flex-1 space-y-2.5"
              aria-label="Seller status counts"
            >
              {rows.map((entry) => {
                const percentage = Math.round((entry.count / totalCount) * 100);
                return (
                  <li
                    key={entry.status}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[var(--brand-ivory)]/70 px-3 py-2 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${entry.dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[var(--brand-charcoal)]">
                        {entry.label}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--brand-charcoal)]/80">
                      {entry.count}{" "}
                      <span className="font-normal text-[var(--brand-charcoal)]/50">
                        ({percentage}%)
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Listing Status Donut Chart                                                 */
/* -------------------------------------------------------------------------- */

const LISTING_STATUS_CONFIG: ChartConfig = {
  count: { label: "Listings" },
  active: { label: "Active", color: "var(--brand-pine)" },
  pending: { label: "Pending", color: "var(--brand-copper)" },
  sold: { label: "Sold", color: "var(--muted-foreground)" },
};

export function AdminListingStatusDonutChart({
  data,
}: {
  data: AdminOverviewListingStatusTotals;
}): React.JSX.Element {
  const totalCount = data.active + data.pending + data.sold;
  const rows = [
    {
      status: "active",
      label: "Active",
      count: data.active,
      fill: "var(--brand-pine)",
      dotClass: "bg-[var(--brand-pine)]",
    },
    {
      status: "pending",
      label: "Pending",
      count: data.pending,
      fill: "var(--brand-copper)",
      dotClass: "bg-[var(--brand-copper)]",
    },
    {
      status: "sold",
      label: "Sold",
      count: data.sold,
      fill: "var(--muted-foreground)",
      dotClass: "bg-[var(--muted-foreground)]",
    },
  ];
  const chartData = rows.filter((item) => item.count > 0);

  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Listing Status Distribution
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Platform-wide active, pending, and sold listings
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {totalCount === 0 ? (
          <ChartEmptyState
            icon={
              <PieChartIcon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No listings created yet"
            description="Listing counts grouped by status will appear here once sellers post items."
          />
        ) : (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
            <ChartContainer
              config={LISTING_STATUS_CONFIG}
              className="aspect-square h-[210px] w-[210px] shrink-0"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name, item) => {
                        const label =
                          (item.payload as { label?: string })?.label ??
                          String(name);
                        const numValue = Number(value);
                        const pct = Math.round((numValue / totalCount) * 100);
                        return (
                          <div className="flex w-full items-center justify-between gap-3">
                            <span className="text-[var(--brand-charcoal)]/80">
                              {label}
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-[var(--brand-charcoal)]">
                              {numValue} ({pct}%)
                            </span>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <Pie
                  data={chartData}
                  dataKey="count"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={2}
                  strokeWidth={2}
                  stroke="var(--card)"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-[var(--brand-charcoal)] text-2xl font-bold"
                              style={{ fontFamily: "var(--font-heading)" }}
                            >
                              {totalCount.toLocaleString("en-BD")}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy ?? 0) + 20}
                              className="fill-[var(--brand-charcoal)]/60 text-xs"
                            >
                              {totalCount === 1 ? "Listing" : "Listings"}
                            </tspan>
                          </text>
                        );
                      }
                      return null;
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>

            <ul
              className="w-full min-w-0 flex-1 space-y-2.5"
              aria-label="Listing status counts"
            >
              {rows.map((entry) => {
                const percentage = Math.round((entry.count / totalCount) * 100);
                return (
                  <li
                    key={entry.status}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[var(--brand-ivory)]/70 px-3 py-2 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${entry.dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[var(--brand-charcoal)]">
                        {entry.label}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--brand-charcoal)]/80">
                      {entry.count}{" "}
                      <span className="font-normal text-[var(--brand-charcoal)]/50">
                        ({percentage}%)
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Monthly Listing Trend Bar Chart                                            */
/* -------------------------------------------------------------------------- */

const LISTING_TREND_CONFIG: ChartConfig = {
  count: {
    label: "Listings",
    color: "var(--brand-pine)",
  },
};

export function MonthlyListingTrendChart({
  data,
}: {
  data: AdminOverviewMonthlyListing[];
}): React.JSX.Element {
  const chartData = data.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Monthly Listing Trend
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Number of listings created each month across the platform
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {chartData.length === 0 ? (
          <ChartEmptyState
            icon={
              <BarChart3Icon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No monthly listing data yet"
            description="New listings submitted by sellers will populate this trend chart."
          />
        ) : (
          <ChartContainer
            config={LISTING_TREND_CONFIG}
            className="aspect-auto h-[250px] w-full"
          >
            <BarChart
              data={chartData}
              margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--brand-sage)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={40}
                tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-[var(--brand-charcoal)]/70">
                          Listings
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[var(--brand-pine)]">
                          {Number(value).toLocaleString("en-BD")}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="count"
                fill="var(--brand-pine)"
                radius={[6, 6, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Monthly Order Trend Area Chart                                             */
/* -------------------------------------------------------------------------- */

const ORDER_TREND_CONFIG: ChartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--brand-pine)",
  },
  count: {
    label: "Orders",
    color: "var(--brand-copper)",
  },
};

export function MonthlyOrderTrendChart({
  data,
}: {
  data: AdminOverviewMonthlyOrder[];
}): React.JSX.Element {
  const chartData = data.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Monthly Order Trend
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Paid revenue and total order volume by month
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {chartData.length === 0 ? (
          <ChartEmptyState
            icon={
              <BarChart3Icon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No monthly order data yet"
            description="Orders placed on the marketplace will populate this trend chart."
          />
        ) : (
          <ChartContainer
            config={ORDER_TREND_CONFIG}
            className="aspect-auto h-[250px] w-full"
          >
            <AreaChart
              data={chartData}
              margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="adminOrderRevenueFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="var(--brand-pine)"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--brand-pine)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="var(--brand-sage)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={56}
                tickFormatter={formatCompactCurrency}
                tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, _name, item) => {
                      const ordersCount =
                        (item.payload as { count?: number })?.count ?? 0;
                      return (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[var(--brand-charcoal)]/70">
                              Revenue
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-[var(--brand-pine)]">
                              {formatCurrency(Number(value))}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-[11px] text-[var(--brand-charcoal)]/60">
                            <span>Orders</span>
                            <span className="font-mono tabular-nums">
                              {ordersCount.toLocaleString("en-BD")}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                }
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--brand-pine)"
                strokeWidth={2.5}
                fill="url(#adminOrderRevenueFill)"
                dot={{
                  r: 4,
                  fill: "var(--brand-pine)",
                  stroke: "var(--card)",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: "var(--brand-pine)",
                  stroke: "var(--card)",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Popular Categories Horizontal Bar Chart                                    */
/* -------------------------------------------------------------------------- */

const POPULAR_CATEGORIES_CONFIG: ChartConfig = {
  listingCount: {
    label: "Listings",
    color: "var(--brand-copper)",
  },
};

export function PopularCategoriesChart({
  data,
}: {
  data: AdminOverviewPopularCategory[];
}): React.JSX.Element {
  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Popular Categories
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Top categories ranked by total listing count
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {data.length === 0 ? (
          <ChartEmptyState
            icon={
              <TagsIcon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No category data yet"
            description="Categories with listings will be ranked here automatically."
          />
        ) : (
          <ChartContainer
            config={POPULAR_CATEGORIES_CONFIG}
            className="aspect-auto h-[260px] w-full"
          >
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            >
              <CartesianGrid
                horizontal={false}
                stroke="var(--brand-sage)"
                strokeDasharray="3 3"
              />
              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={110}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-[var(--brand-charcoal)]/70">
                          Listings
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[var(--brand-pine)]">
                          {Number(value).toLocaleString("en-BD")}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="listingCount"
                fill="var(--brand-copper)"
                radius={[0, 6, 6, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Seller Application Trend Grouped Bar Chart                                 */
/* -------------------------------------------------------------------------- */

const APPLICATION_TREND_CONFIG: ChartConfig = {
  submitted: {
    label: "Submitted",
    color: "var(--brand-champagne)",
  },
  approved: {
    label: "Approved",
    color: "var(--brand-pine)",
  },
  rejected: {
    label: "Rejected",
    color: "var(--destructive)",
  },
};

export function SellerApplicationTrendChart({
  data,
}: {
  data: AdminOverviewMonthlyApplication[];
}): React.JSX.Element {
  const chartData = data.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Seller Application Trend
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Monthly submitted, approved, and rejected seller applications
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {chartData.length === 0 ? (
          <ChartEmptyState
            icon={
              <BarChart3Icon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            }
            title="No seller application history yet"
            description="Monthly seller applications and review outcomes will appear here."
          />
        ) : (
          <div className="space-y-3">
            <ChartContainer
              config={APPLICATION_TREND_CONFIG}
              className="aspect-auto h-[230px] w-full"
            >
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--brand-sage)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  width={36}
                  tick={{ fill: "var(--brand-charcoal)", fontSize: 12 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="submitted"
                  fill="var(--brand-champagne)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                />
                <Bar
                  dataKey="approved"
                  fill="var(--brand-pine)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                />
                <Bar
                  dataKey="rejected"
                  fill="var(--destructive)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                />
              </BarChart>
            </ChartContainer>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--brand-charcoal)]/70">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[var(--brand-champagne)]"
                  aria-hidden="true"
                />
                Submitted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[var(--brand-pine)]"
                  aria-hidden="true"
                />
                Approved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[var(--destructive)]"
                  aria-hidden="true"
                />
                Rejected
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
