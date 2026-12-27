"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBagIcon, TrendingUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { m, LazyMotion, domAnimation } from "motion/react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

function HeroSectionSkeleton(): React.JSX.Element {
  return (
    <section
      role="status"
      aria-label="Loading hero section"
      aria-busy="true"
      className="relative min-h-screen bg-[var(--brand-ivory)] overflow-hidden flex items-center justify-center"
    >
      <span className="sr-only">Loading hero section...</span>

      {/* Hero Background Image Placeholder */}
      <Skeleton
        aria-hidden="true"
        className="absolute inset-0 rounded-none bg-[var(--brand-sage)]/50"
      />

      {/* Background Gradient Accent */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at top right, var(--brand-sage), transparent 60%)",
        }}
        aria-hidden="true"
      />

      {/* Background Readability Overlay */}
      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[var(--brand-ivory)]/80 via-[var(--brand-ivory)]/60 to-[var(--brand-ivory)]/80 lg:bg-gradient-to-r lg:from-[var(--brand-ivory)]/85 lg:via-[var(--brand-ivory)]/35 lg:to-transparent"
        aria-hidden="true"
      />

      {/* Content Container */}
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col space-y-6" aria-hidden="true">
            {/* Badge */}
            <Skeleton className="h-7 w-56 max-w-full rounded-full bg-[var(--brand-sage)]" />

            {/* Heading */}
            <div className="space-y-3">
              <Skeleton className="h-12 sm:h-16 lg:h-20 w-full max-w-xl bg-[var(--brand-sage)]" />
              <Skeleton className="h-12 sm:h-16 lg:h-20 w-3/4 max-w-md bg-[var(--brand-sage)]" />
            </div>

            {/* Description */}
            <div className="space-y-3 max-w-lg">
              <Skeleton className="h-5 sm:h-6 w-full bg-[var(--brand-sage)]/80" />
              <Skeleton className="h-5 sm:h-6 w-full bg-[var(--brand-sage)]/80" />
              <Skeleton className="h-5 sm:h-6 w-full bg-[var(--brand-sage)]/80" />
              <Skeleton className="h-5 sm:h-6 w-4/5 bg-[var(--brand-sage)]/80" />
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Skeleton className="h-12 w-full sm:w-44 rounded-lg bg-[var(--brand-sage)]" />
              <Skeleton className="h-12 w-full sm:w-52 rounded-lg bg-[var(--brand-sage)]/80" />
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-[var(--brand-sage)]">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <Skeleton className="h-8 w-16 bg-[var(--brand-sage)]" />
                  <Skeleton className="h-4 w-24 bg-[var(--brand-sage)]/80" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HeroSection(): React.JSX.Element {
  const router = useRouter();
  const {
    data: session,
    isPending: isSessionPending,
  } = authClient.useSession() as unknown as {
    data: { user?: any } | null;
    isPending: boolean;
  };

  const userInfo = session?.user ? {
    role: session.user.role,
    sellerStatus: session.user.sellerStatus,
    isBanned: session.user.isBanned,
  } : null;

  const handleStartSellingClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Unauthenticated visitor → `/login`
    if (!userInfo) {
      router.push("/login");
      return;
    }

    // Banned/blocked user → existing blocked or restricted-access experience
    if (userInfo.isBanned) {
      // Banned users will get 403 from API when trying to access protected routes
      // Redirect to unauthorized page which explains access restrictions
      router.push("/unauthorized");
      return;
    }

    // Admin → `/dashboard/admin`
    if (userInfo.role === "admin") {
      router.push("/dashboard/admin");
      return;
    }

    // Normal user/buyer → `/dashboard/user/become-seller`
    if (userInfo.role === "user") {
      router.push("/dashboard/user/become-seller");
      return;
    }

    // Seller role handling
    if (userInfo.role === "seller") {
      // Approved seller → existing Seller Dashboard Create Listing page
      if (userInfo.sellerStatus === "approved") {
        router.push("/dashboard/seller/listings/create");
        return;
      }
      
      // Pending or rejected seller → existing seller application status page
      // Both pending and rejected sellers see status pages at `/dashboard/seller`
      router.push("/dashboard/seller");
      return;
    }

    // Fallback for any other cases
    router.push("/login");
  };

  if (isSessionPending) {
    return <HeroSectionSkeleton />;
  }

  return (
    <LazyMotion features={domAnimation}>
      <section className="relative min-h-screen bg-[var(--brand-ivory)] overflow-hidden flex items-center justify-center">
      {/* Hero Background Image */}
      <Image
        src="/hero-background.png"
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover object-[72%_50%] md:object-[62%_50%] lg:object-center"
      />

      {/* Background Gradient Accent */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at top right, var(--brand-sage), transparent 60%)",
        }}
        aria-hidden="true"
      />

      {/* Background Readability Overlay */}
      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[var(--brand-ivory)]/80 via-[var(--brand-ivory)]/60 to-[var(--brand-ivory)]/80 lg:bg-gradient-to-r lg:from-[var(--brand-ivory)]/85 lg:via-[var(--brand-ivory)]/35 lg:to-transparent"
        aria-hidden="true"
      />

      {/* Content Container */}
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="flex flex-col space-y-6"
          >
            {/* Badge */}
            <m.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="inline-flex w-fit"
            >
              <span
                className="px-3 py-1 rounded-full text-sm font-semibold"
                style={{
                  backgroundColor: "var(--brand-sage)",
                  color: "var(--brand-pine)",
                }}
              >
                Trusted Community Marketplace
              </span>
            </m.div>

            {/* Heading */}
            <m.h1
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight"
              style={{
                fontFamily: "var(--font-heading)",
                color: "var(--brand-charcoal)",
              }}
            >
              Buy & Sell Pre-Owned Goods Safely
            </m.h1>

            {/* Description */}
            <m.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
              className="text-lg sm:text-xl leading-relaxed max-w-lg"
              style={{ color: "var(--brand-charcoal)" }}
            >
              Welcome to Bechedaw.com, where verified sellers offer quality pre-owned goods to
              savvy buyers. Browse thousands of listings with confidence — every seller is verified,
              every listing is moderated, and every transaction is secure.
            </m.p>

            {/* CTA Buttons */}
            <m.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <Button
                onClick={handleStartSellingClick}
                disabled={isSessionPending}
                className="w-full sm:w-auto bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150 h-12 text-base font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <TrendingUpIcon className="h-5 w-5 mr-2" />
                {isSessionPending ? "Loading..." : "Start Selling"}
              </Button>
              <Link href="/listings" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="w-full border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150 h-12 text-base font-semibold rounded-lg"
                >
                  <ShoppingBagIcon className="h-5 w-5 mr-2" />
                  Explore Listings
                </Button>
              </Link>
            </m.div>

            {/* Trust Indicators */}
            <m.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-[var(--brand-sage)]"
            >
              <div className="flex flex-col">
                <span
                  className="text-2xl font-bold"
                  style={{ color: "var(--brand-pine)" }}
                >
                  10K+
                </span>
                <span
                  className="text-sm"
                  style={{ color: "var(--brand-charcoal)" }}
                >
                  Active Listings
                </span>
              </div>
              <div className="flex flex-col">
                <span
                  className="text-2xl font-bold"
                  style={{ color: "var(--brand-pine)" }}
                >
                  5K+
                </span>
                <span
                  className="text-sm"
                  style={{ color: "var(--brand-charcoal)" }}
                >
                  Verified Sellers
                </span>
              </div>
              <div className="flex flex-col">
                <span
                  className="text-2xl font-bold"
                  style={{ color: "var(--brand-pine)" }}
                >
                  100%
                </span>
                <span
                  className="text-sm"
                  style={{ color: "var(--brand-charcoal)" }}
                >
                  Secure Payments
                </span>
              </div>
            </m.div>
          </m.div>
        </div>
      </div>
    </section>
    </LazyMotion>
  );
}
