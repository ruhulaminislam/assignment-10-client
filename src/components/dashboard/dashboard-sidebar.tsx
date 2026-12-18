"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBagIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface DashboardSidebarUser {
  name: string;
  email: string;
  image?: string | null;
  profileImage?: string | null;
  role?: string | null;
}

interface DashboardSidebarProps {
  user: DashboardSidebarUser;
  /** Navigation items rendered by the role-specific dashboard layout. */
  navItems?: React.ReactNode;
  /** Whether the mobile drawer is open. */
  mobileOpen: boolean;
  /** Called when the mobile drawer should close. */
  onMobileClose: () => void;
}

function getRoleLabel(role?: string | null): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}

function SidebarContent({
  user,
  navItems,
  onClose,
}: {
  user: DashboardSidebarUser;
  navItems?: React.ReactNode;
  onClose?: () => void;
}): React.JSX.Element {
  const profileImage = user.image || user.profileImage;
  const roleLabel = getRoleLabel(user.role);

  return (
    <div className="flex h-full flex-col bg-[var(--brand-pine)] text-[var(--brand-ivory)]">
      {/* Top: logo + optional close button (mobile) */}
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-[var(--brand-ivory)]/10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-champagne)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-pine)]"
          aria-label="Bechedaw.com — go to home"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--brand-ivory)] text-[var(--brand-pine)]"
            aria-hidden="true"
          >
            <ShoppingBagIcon className="h-3.5 w-3.5" />
          </span>
          <span
            className="text-base font-bold tracking-tight text-[var(--brand-ivory)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Bechedaw
            <span className="text-[var(--brand-champagne)]">.com</span>
          </span>
        </Link>

        {/* Close button — rendered only when used inside the mobile drawer */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--brand-ivory)]/70 transition-colors hover:bg-[var(--brand-ivory)]/10 hover:text-[var(--brand-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-champagne)]"
          >
            <XIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Nav slot — role-specific items are injected here */}
      <nav
        aria-label="Dashboard navigation"
        className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4"
      >
        {navItems}
      </nav>

      {/* Bottom: user profile strip */}
      <div className="shrink-0 border-t border-[var(--brand-ivory)]/10 p-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          {profileImage ? (
            <Image
              src={profileImage}
              alt={user.name}
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-ivory)] text-sm font-semibold text-[var(--brand-pine)]"
            >
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--brand-ivory)]">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-[var(--brand-ivory)]/60">
              {roleLabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardSidebar({
  user,
  navItems,
  mobileOpen,
  onMobileClose,
}: DashboardSidebarProps): React.JSX.Element {
  // Close on Escape key
  React.useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === "Escape") {
        onMobileClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {/* Desktop sidebar — always visible at lg+ */}
      <aside
        aria-label="Dashboard sidebar"
        className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0"
      >
        <SidebarContent user={user} navItems={navItems} />
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          aria-modal="true"
          role="dialog"
          aria-label="Dashboard navigation"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            aria-hidden="true"
            onClick={onMobileClose}
          />

          {/* Drawer panel */}
          <div className="relative z-10 h-full w-64 shadow-2xl">
            <SidebarContent
              user={user}
              navItems={navItems}
              onClose={onMobileClose}
            />
          </div>
        </div>
      )}
    </>
  );
}
