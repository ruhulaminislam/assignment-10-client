"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon, MenuIcon, ShoppingBagIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CategoriesDropdown } from "@/components/navbar/categories-dropdown";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { useEffect, useState } from "react";

interface NavLink {
  href: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  role?: string;
}

export function Navbar(): React.JSX.Element {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [mobileOpen, setMobileOpen] = React.useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const { data: session } = await authClient.getSession({
          query: {},
        });
        if (session?.user) {
          setUser(session.user as User);
        }
      } catch (error) {
        // Session not available, user not logged in
      } finally {
        setIsLoading(false);
      }
    };

    fetchSession();
  }, []);

  async function handleLogout() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          setUser(null);
          window.location.href = "/";
        },
      },
    });
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    // Search is UI-only for now; wired to listings API in Phase 3.
  }

  const getDashboardLink = (userRole?: string) => {
    if (userRole === "seller") return "/dashboard/seller";
    if (userRole === "admin") return "/dashboard/admin";
    return "/dashboard/user";
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--brand-ivory)] border-b border-[var(--brand-sage)] shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">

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
            className="text-lg font-bold tracking-tight text-[var(--brand-pine)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Bechedaw<span className="text-[var(--brand-copper)]">.com</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav
          className="hidden lg:flex items-center gap-1 ml-6"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-150",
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
          
          {/* Categories Dropdown */}
          <CategoriesDropdown />
        </nav>

        {/* Search bar — desktop */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="hidden md:flex flex-1 items-center max-w-sm ml-auto"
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

        {/* Auth section — desktop */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {!isLoading && user ? (
            <div className="flex items-center gap-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] flex items-center justify-center text-sm font-medium">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-[var(--brand-charcoal)]">
                  {user.name.split(" ")[0]}
                </p>
                <p className="text-xs text-[var(--brand-charcoal)]/50">
                  {user.role === "seller" ? "Seller" : user.role === "admin" ? "Admin" : "Buyer"}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="ml-2 h-9 px-3 rounded-lg border border-[var(--brand-sage)] text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] transition-colors duration-150 text-sm font-medium"
                title="Logout"
              >
                Logout
              </button>
              <Link
                href={getDashboardLink(user.role)}
                className="h-9 px-3 rounded-lg bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90 transition-colors duration-150 text-sm font-medium inline-flex items-center"
              >
                Dashboard
              </Link>
            </div>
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
          )}
        </div>

        {/* Mobile: search icon + hamburger */}
        <div className="flex items-center gap-2 ml-auto md:hidden">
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

              {/* Mobile User Profile (if logged in) */}
              {!isLoading && user && (
                <div className="border-b border-[var(--brand-sage)] px-5 py-4">
                  <div className="flex items-center gap-3">
                    {user.image && (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    )}
                    {!user.image && (
                      <div className="h-10 w-10 rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] flex items-center justify-center font-medium">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-[var(--brand-charcoal)]">{user.name}</p>
                      <p className="text-xs text-[var(--brand-charcoal)]/60">{user.email}</p>
                    </div>
                  </div>
                </div>
              )}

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
                className="flex flex-col gap-1 px-3 pt-4 flex-1"
                aria-label="Mobile navigation"
              >
                {user && (
                  <>
                    <SheetClose
                      render={
                        <Link
                          href={getDashboardLink(user.role)}
                          className="flex items-center rounded-md px-4 py-2.5 text-sm font-medium text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                        >
                          Dashboard
                        </Link>
                      }
                    />
                    {user.role === "seller" && (
                      <SheetClose
                        render={
                          <Link
                            href="/dashboard/seller/listings"
                            className="flex items-center rounded-md px-4 py-2.5 text-sm font-medium text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                          >
                            My Listings
                          </Link>
                        }
                      />
                    )}
                    <SheetClose
                      render={
                        <Link
                          href="/dashboard/user/orders"
                          className="flex items-center rounded-md px-4 py-2.5 text-sm font-medium text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                        >
                          My Orders
                        </Link>
                      }
                    />
                    <div className="py-2 my-2 border-t border-[var(--brand-sage)]" />
                  </>
                )}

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

                {/* Mobile Categories Section */}
                <div className="pt-2 mt-auto border-t border-[var(--brand-sage)]">
                  <div className="px-4 py-2">
                    <p className="text-xs font-semibold text-[var(--brand-charcoal)]/60 uppercase tracking-wide">
                      Categories
                    </p>
                  </div>
                  <SheetClose
                    render={
                      <Link
                        href="/categories/electronics"
                        className="flex items-center rounded-md px-4 py-2 text-sm text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                      >
                        Electronics
                      </Link>
                    }
                  />
                  <SheetClose
                    render={
                      <Link
                        href="/categories/furniture"
                        className="flex items-center rounded-md px-4 py-2 text-sm text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                      >
                        Furniture
                      </Link>
                    }
                  />
                  <SheetClose
                    render={
                      <Link
                        href="/categories/clothing"
                        className="flex items-center rounded-md px-4 py-2 text-sm text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                      >
                        Clothing
                      </Link>
                    }
                  />
                  <SheetClose
                    render={
                      <Link
                        href="/categories/books"
                        className="flex items-center rounded-md px-4 py-2 text-sm text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)] transition-colors duration-150"
                      >
                        Books
                      </Link>
                    }
                  />
                </div>
              </nav>

              {/* Mobile auth buttons */}
              <div className="mt-auto flex flex-col gap-2 border-t border-[var(--brand-sage)] px-5 py-5">
                {!isLoading && user ? (
                  <>
                    <SheetClose
                      render={
                        <Link
                          href="/dashboard/user/profile"
                          className="w-full h-10 rounded-lg border border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150 flex items-center justify-center font-medium text-sm"
                        >
                          Profile
                        </Link>
                      }
                    />
                    <button
                      onClick={() => {
                        setMobileOpen(false);
                        handleLogout();
                      }}
                      className="w-full h-10 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors duration-150 font-medium text-sm"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      className="w-full border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150"
                      nativeButton={false}
                      render={
                        <Link href="/login" onClick={() => setMobileOpen(false)} />
                      }
                    >
                      Login
                    </Button>
                    <Button
                      className="w-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
                      nativeButton={false}
                      render={
                        <Link href="/register" onClick={() => setMobileOpen(false)} />
                      }
                    >
                      Register
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
}
