"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SearchIcon, MenuIcon, ShoppingBagIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { authClient } from "@/lib/auth-client";
import { NotificationBell } from "@/components/shared/notification-bell";
import { ProfileDropdown } from "@/components/shared/profile-dropdown";

interface NavLink {
  href: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const NAV_LINK_SKELETON_WIDTHS = ["w-10", "w-24", "w-20", "w-16", "w-14"];

function NavbarSkeleton(): React.JSX.Element {
  return (
    <header
      role="status"
      aria-label="Loading navigation"
      aria-busy="true"
      className="sticky top-0 z-50 w-full bg-[var(--brand-ivory)] border-b border-[var(--brand-sage)] shadow-sm"
    >
      <span className="sr-only">Loading navigation...</span>
      <div
        className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 md:gap-1.5 lg:gap-3 lg:px-8 xl:gap-4"
        aria-hidden="true"
      >
        {/* Logo + site name */}
        <div className="flex shrink-0 items-center gap-2.5">
          <Skeleton className="h-8 w-8 rounded-md bg-[var(--brand-sage)]" />
          <Skeleton className="h-5 w-24 md:w-20 lg:w-28 bg-[var(--brand-sage)]" />
        </div>

        {/* Main nav links — visible from tablet up */}
        <div className="ml-1 hidden shrink-0 items-center gap-0.5 md:flex lg:ml-3 xl:ml-6 xl:gap-1">
          {NAV_LINK_SKELETON_WIDTHS.map((width, index) => (
            <Skeleton
              key={index}
              className={cn("h-7 rounded-md bg-[var(--brand-sage)]", width)}
            />
          ))}
        </div>

        {/* Search — collapsed icon on tablet */}
        <div className="ml-auto hidden shrink-0 md:flex lg:hidden">
          <Skeleton className="h-9 w-9 rounded-md bg-[var(--brand-sage)]" />
        </div>

        {/* Search — laptop and desktop */}
        <div className="ml-auto hidden min-w-36 max-w-[11rem] flex-1 items-center lg:flex xl:max-w-sm">
          <Skeleton className="h-9 w-full rounded-lg bg-[var(--brand-sage)]" />
        </div>

        {/* Auth actions — desktop */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <Skeleton className="h-7 w-16 rounded-lg bg-[var(--brand-sage)]" />
          <Skeleton className="h-7 w-20 rounded-lg bg-[var(--brand-sage)]" />
        </div>

        {/* Mobile: search icon + menu control */}
        <div className="ml-auto flex items-center gap-2 md:hidden">
          <Skeleton className="h-9 w-9 rounded-md bg-[var(--brand-sage)]" />
          <Skeleton className="h-9 w-9 rounded-md bg-[var(--brand-sage)]" />
        </div>
      </div>
    </header>
  );
}

export function Navbar(): React.JSX.Element {
  const pathname = usePathname();
  const router = useRouter();
  // Better Auth's hook inference resolves to never with the current plugin tuple.
  const { data: session, isPending } = authClient.useSession() as unknown as {
    data: { user?: unknown } | null;
    isPending: boolean;
  };
  const user = session?.user;
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [searchOpen, setSearchOpen] = React.useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = React.useState<boolean>(false);

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      router.push(`/listings?search=${encodeURIComponent(trimmedQuery)}`);
    } else {
      router.push("/listings");
    }
    setSearchOpen(false);
  }

  if (isPending) {
    return <NavbarSkeleton />;
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--brand-ivory)] border-b border-[var(--brand-sage)] shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 md:gap-1.5 lg:gap-3 lg:px-8 xl:gap-4">

        {/* Logo + site name */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] rounded-sm"
          aria-label="Bechedaw.com — go to home"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
            aria-hidden="true"
          >
            <ShoppingBagIcon className="h-4 w-4" />
          </span>
          <span
            className="text-lg font-bold tracking-tight text-[var(--brand-pine)] md:text-base lg:text-lg"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Bechedaw<span className="text-[var(--brand-copper)]">.com</span>
          </span>
        </Link>

        {/* Main nav links — visible from tablet up */}
        <nav
          className="ml-1 hidden shrink-0 items-center gap-0.5 md:flex lg:ml-3 xl:ml-6 xl:gap-1"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "whitespace-nowrap rounded-md px-1.5 py-1.5 text-xs font-medium transition-colors duration-150 lg:px-2 lg:text-sm xl:px-3",
                "text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]",
                pathname === href &&
                  "bg-[var(--brand-sage)] text-[var(--brand-pine)] font-semibold"
              )}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Search bar — tablet: collapsed into expandable icon */}
        <div className="ml-auto hidden shrink-0 md:flex lg:hidden">
          <Popover open={searchOpen} onOpenChange={setSearchOpen}>
            <PopoverTrigger
              type="button"
              aria-label="Search listings"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-md",
                "text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]",
                "data-popup-open:bg-[var(--brand-sage)]"
              )}
            >
              <SearchIcon className="h-5 w-5" aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent
              align="end"
              side="bottom"
              sideOffset={8}
              className="w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--brand-sage)] bg-white p-3 text-[var(--brand-charcoal)] shadow-xl shadow-[var(--brand-charcoal)]/10"
            >
              <PopoverTitle className="sr-only">Search listings</PopoverTitle>
              <form onSubmit={handleSearchSubmit} role="search">
                <label htmlFor="navbar-search-collapsed" className="sr-only">
                  Search listings
                </label>
                <div className="relative w-full">
                  <SearchIcon
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-charcoal)]/50"
                    aria-hidden="true"
                  />
                  <input
                    id="navbar-search-collapsed"
                    type="search"
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setSearchQuery(e.target.value)
                    }
                    placeholder="Search listings…"
                    autoFocus
                    className={cn(
                      "h-9 w-full rounded-lg border border-[var(--brand-sage)] bg-white pl-9 pr-3",
                      "text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40",
                      "transition-colors duration-150",
                      "focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20"
                    )}
                  />
                </div>
              </form>
            </PopoverContent>
          </Popover>
        </div>

        {/* Search bar — laptop and desktop */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="ml-auto hidden min-w-36 max-w-[11rem] flex-1 items-center lg:flex xl:max-w-sm"
        >
          <label htmlFor="navbar-search" className="sr-only">
            Search listings
          </label>
          <div className="relative w-full">
            <SearchIcon
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-charcoal)]/50"
              aria-hidden="true"
            />
            <input
              id="navbar-search"
              type="search"
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchQuery(e.target.value)
              }
              placeholder="Search listings…"
              className={cn(
                "h-9 w-full rounded-lg border border-[var(--brand-sage)] bg-white pl-9 pr-3",
                "text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40",
                "transition-colors duration-150",
                "focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20"
              )}
            />
          </div>
        </form>

        {/* Notifications — shared across desktop and mobile */}
        {!isPending && user ? (
          <div className="ml-auto -mr-2 shrink-0 md:ml-0 md:mr-0 xl:-mr-2">
            <NotificationBell />
          </div>
        ) : null}

        {/* Auth section — desktop */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {!isPending &&
            (user ? (
              <ProfileDropdown />
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150"
                  nativeButton={false}
                  render={<Link href="/login" />}
                >
                  Login
                </Button>
                <Button
                  size="sm"
                  className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
                  nativeButton={false}
                  render={<Link href="/register" />}
                >
                  Register
                </Button>
              </>
            ))}
        </div>

        {/* Mobile: search icon + hamburger */}
        <div
          className={cn(
            "flex items-center gap-2 md:hidden",
            user ? "ml-0" : "ml-auto"
          )}
        >
          <button
            type="button"
            aria-label="Search listings"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-md",
              "text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
            )}
            onClick={() => setMobileOpen(true)}
          >
            <SearchIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-md",
                "text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
              )}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            <SheetContent
              side="right"
              id="mobile-nav"
              className="w-full max-w-xs bg-[var(--brand-ivory)] p-0 flex flex-col"
              aria-label="Navigation menu"
            >
              <SheetHeader className="border-b border-[var(--brand-sage)] px-5 py-4">
                <SheetTitle className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
                    aria-hidden="true"
                  >
                    <ShoppingBagIcon className="h-3.5 w-3.5" />
                  </span>
                  <span
                    className="text-base font-bold text-[var(--brand-pine)]"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    Bechedaw
                    <span className="text-[var(--brand-copper)]">.com</span>
                  </span>
                </SheetTitle>
              </SheetHeader>

              {/* Mobile search */}
              <div className="px-5 pt-4">
                <form onSubmit={handleSearchSubmit} role="search">
                  <label htmlFor="mobile-search" className="sr-only">
                    Search listings
                  </label>
                  <div className="relative">
                    <SearchIcon
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-charcoal)]/50"
                      aria-hidden="true"
                    />
                    <input
                      id="mobile-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSearchQuery(e.target.value)
                      }
                      placeholder="Search listings…"
                      className={cn(
                        "h-10 w-full rounded-lg border border-[var(--brand-sage)] bg-white pl-9 pr-3",
                        "text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40",
                        "focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20"
                      )}
                    />
                  </div>
                </form>
              </div>

              {/* Mobile nav links */}
              <nav
                className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4 pt-4"
                aria-label="Mobile navigation"
              >
                {NAV_LINKS.map(({ href, label }) => (
                  <SheetClose
                    key={href}
                    render={
                      <Link
                        href={href}
                        className={cn(
                          "flex items-center rounded-md px-4 py-2.5 text-sm font-medium transition-colors duration-150",
                          "text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)]",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]",
                          pathname === href &&
                            "bg-[var(--brand-sage)] text-[var(--brand-pine)] font-semibold"
                        )}
                        aria-current={pathname === href ? "page" : undefined}
                      >
                        {label}
                      </Link>
                    }
                  />
                ))}
              </nav>

              {/* Mobile auth / account section */}
              {!isPending && (
                <div className="mt-auto border-t border-[var(--brand-sage)] px-5 py-5">
                  {user ? (
                    <ProfileDropdown
                      variant="mobile"
                      onNavigate={() => setMobileOpen(false)}
                    />
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        className="w-full border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150"
                        nativeButton={false}
                        render={
                          <Link
                            href="/login"
                            onClick={() => setMobileOpen(false)}
                          />
                        }
                      >
                        Login
                      </Button>
                      <Button
                        className="w-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
                        nativeButton={false}
                        render={
                          <Link
                            href="/register"
                            onClick={() => setMobileOpen(false)}
                          />
                        }
                      >
                        Register
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
}
