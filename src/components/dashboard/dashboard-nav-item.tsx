"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboardIcon,
  PackageIcon,
  StarIcon,
  HeartIcon,
  StoreIcon,
  UserCircleIcon,
  ListIcon,
  PlusCircleIcon,
  ShoppingBagIcon,
  UsersIcon,
  TagIcon,
  CreditCardIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Serializable icon identifiers passed from Server Component dashboard
// layouts. Lucide icon components themselves cannot cross the server-to-client
// boundary as prop values, so they are resolved here, inside the Client
// Component, from a plain string key.
const NAV_ICON_MAP = {
  "layout-dashboard": LayoutDashboardIcon,
  package: PackageIcon,
  star: StarIcon,
  heart: HeartIcon,
  store: StoreIcon,
  "user-circle": UserCircleIcon,
  list: ListIcon,
  "plus-circle": PlusCircleIcon,
  "shopping-bag": ShoppingBagIcon,
  users: UsersIcon,
  tag: TagIcon,
  "credit-card": CreditCardIcon,
} as const;

export type DashboardNavIcon = keyof typeof NAV_ICON_MAP;

interface DashboardNavItemProps {
  href: string;
  label: string;
  icon: DashboardNavIcon;
}

export function DashboardNavItem({
  href,
  label,
  icon,
}: DashboardNavItemProps): React.JSX.Element {
  const pathname = usePathname();
  const Icon: LucideIcon = NAV_ICON_MAP[icon];

  // Mark active when the current path matches exactly or is a sub-path,
  // but treat the overview route (/dashboard/x) as exact-match only so it
  // doesn't stay highlighted when a child route is open.
  const hrefSegments = href.split("/").filter(Boolean);
  const isOverview = hrefSegments.length === 2; // e.g. /dashboard/user
  const isActive = isOverview
    ? pathname === href
    : pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-champagne)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--brand-pine)]",
        isActive
          ? "bg-[var(--brand-ivory)] text-[var(--brand-pine)]"
          : "text-[var(--brand-ivory)]/80 hover:bg-[var(--brand-ivory)]/10 hover:text-[var(--brand-ivory)]",
      )}
    >
      <Icon
        className={cn(
          "h-4 w-4 shrink-0",
          isActive ? "text-[var(--brand-pine)]" : "text-[var(--brand-ivory)]/70",
        )}
        aria-hidden="true"
      />
      {label}
    </Link>
  );
}
