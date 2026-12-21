"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3Icon, PieChartIcon } from "lucide-react";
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
  SellerOverviewListingStatusTotals,
  SellerOverviewMonthlyRevenue,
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

interface ListingStatusDonutChartProps {
  data: SellerOverviewListingStatusTotals;
}

const LISTING_STATUS_CONFIG: ChartConfig = {
  count: {
    label: "Listings",
  },
  active: {
    label: "Active",
    color: "var(--brand-pine)",
  },
  pending: {
    label: "Pending",
    color: "var(--brand-copper)",
  },
  sold: {
    label: "Sold",
    color: "var(--muted-foreground)",
  },
};

export function ListingStatusDonutChart({
  data,
}: ListingStatusDonutChartProps): React.JSX.Element {
  const totalCount = data.active + data.pending + data.sold;

  const statusRows = [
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

  const chartData = statusRows.filter((item) => item.count > 0);
  const hasData = totalCount > 0;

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
          Active, pending, and sold listings on your store
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {!hasData ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 px-4 py-8 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
              <PieChartIcon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            </div>
            <p
              className="text-sm font-semibold text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              No listings yet
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--brand-charcoal)]/60">
              Create your first listing to see how your inventory breaks down by
              status.
            </p>
          </div>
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
                        const pct =
                          totalCount > 0
                            ? Math.round((numValue / totalCount) * 100)
                            : 0;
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
              {statusRows.map((entry) => {
                const percentage =
                  totalCount > 0
                    ? Math.round((entry.count / totalCount) * 100)
                    : 0;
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

interface MonthlyRevenueTrendChartProps {
  data: SellerOverviewMonthlyRevenue[];
}

const REVENUE_CHART_CONFIG: ChartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--brand-pine)",
  },
};

export function MonthlyRevenueTrendChart({
  data,
}: MonthlyRevenueTrendChartProps): React.JSX.Element {
  const chartData = data.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  const hasData = chartData.length > 0;

  return (
    <Card className="h-full border border-[var(--brand-sage)] bg-white shadow-sm ring-0">
      <CardHeader className="pb-2">
        <CardTitle
          className="text-base font-semibold text-[var(--brand-charcoal)] sm:text-lg"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Monthly Revenue Trend
        </CardTitle>
        <CardDescription className="text-xs text-[var(--brand-charcoal)]/60 sm:text-sm">
          Revenue and paid order count grouped by month
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center">
        {!hasData ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 px-4 py-8 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
              <BarChart3Icon
                className="h-5 w-5 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            </div>
            <p
              className="text-sm font-semibold text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              No revenue data yet
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--brand-charcoal)]/60">
              Paid orders received by your store will populate this monthly
              revenue chart.
            </p>
          </div>
        ) : (
          <ChartContainer
            config={REVENUE_CHART_CONFIG}
            className="aspect-auto h-[240px] w-full"
          >
            <AreaChart
              data={chartData}
              margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="sellerRevenueAreaFill"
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
                        (item.payload as { orders?: number })?.orders ?? 0;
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
                            <span>Paid orders</span>
                            <span className="font-mono tabular-nums">
                              {ordersCount}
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
                fill="url(#sellerRevenueAreaFill)"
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
