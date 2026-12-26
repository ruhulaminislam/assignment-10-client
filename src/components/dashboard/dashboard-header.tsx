"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MenuIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDashboardPath } from "@/lib/auth-routes";
import { NotificationBell } from "@/components/shared/notification-bell";

interface DashboardHeaderProps {
  /** User to display in the right-hand avatar area. */
  user: {
    name: string;
    email: string;
    image?: string | null;
    profileImage?: string | null;
    role?: string | null;
  };
  /** Page title or breadcrumb displayed on the left. */
  title?: React.ReactNode;
  /** Called when the mobile menu button is clicked. */
  onMenuClick: () => void;
}

function getRoleLabel(role?: string | null): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}

export function DashboardHeader({
  user,
  title,
  onMenuClick,
}: DashboardHeaderProps): React.JSX.Element {
  const profileImage = user.image || user.profileImage;
  const roleLabel = getRoleLabel(user.role);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-[var(--brand-sage)] bg-white px-4 sm:px-6">
      {/* Mobile: hamburger */}
      <button
        type="button"
        aria-label="Open navigation"
        onClick={onMenuClick}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-md lg:hidden",
          "text-[var(--brand-charcoal)] transition-colors hover:bg-[var(--brand-sage)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]",
        )}
      >
        <MenuIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Page title */}
      <div className="flex flex-1 items-center min-w-0">
        {title ? (
          <div className="text-sm font-semibold text-[var(--brand-charcoal)] truncate">
            {title}
          </div>
        ) : null}
      </div>

      {/* Right: notifications + user avatar + name */}
      <div className="flex shrink-0 items-center gap-3">
        <NotificationBell />
        <div className="hidden sm:flex flex-col items-end leading-none">
          <span className="text-sm font-semibold text-[var(--brand-charcoal)] truncate max-w-[12rem]">
            {user.name}
          </span>
          <span className="mt-0.5 text-xs text-[var(--brand-charcoal)]/60">
            {roleLabel}
          </span>
        </div>
        <Link
          href={getDashboardPath(user.role)}
          aria-label={`Go to ${user.name}'s profile`}
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
        >
          {profileImage ? (
            <Image
              src={profileImage}
              alt={user.name}
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand-pine)] text-sm font-semibold text-[var(--brand-ivory)]"
            >
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
