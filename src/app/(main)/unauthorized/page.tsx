import Link from "next/link";
import { LockIcon, HomeIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Access Denied | Bechedaw.com",
  description: "You don't have permission to access this resource. Return to the Bechedaw.com homepage.",
};

export default function UnauthorizedPage(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)] flex flex-col items-center justify-center">
      {/* Unauthorized Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mx-auto text-center">
          {/* Lock Icon */}
          <div className="mb-8 flex justify-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "var(--brand-sage)" }}
            >
              <LockIcon
                className="h-10 w-10"
                style={{ color: "var(--brand-pine)" }}
              />
            </div>
          </div>

          {/* Heading */}
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            Access Denied
          </h1>

          {/* Subheading */}
          <h2
            className="text-xl sm:text-2xl font-semibold mb-6"
            style={{ color: "var(--brand-pine)" }}
          >
            401 — Unauthorized
          </h2>

          {/* Description */}
          <p className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 mb-8 leading-relaxed max-w-lg mx-auto">
            You don't have permission to access this resource. This page is restricted to users with
            specific privileges or authentication status.
          </p>

          {/* Information Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 sm:p-8 mb-10 max-w-lg mx-auto">
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: "var(--brand-charcoal)" }}
            >
              Why am I seeing this?
            </h3>
            <ul className="text-sm text-[var(--brand-charcoal)]/70 space-y-2 text-left">
              <li>• You're not logged in, but this page requires authentication</li>
              <li>• Your account doesn't have the required permissions</li>
              <li>• Your account has been suspended or restricted</li>
              <li>• This resource is only available to specific user roles</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150 w-full sm:w-auto">
                <HomeIcon className="h-4 w-4 mr-2" />
                Return to Home
              </Button>
            </Link>
            <Link href="/about">
              <Button
                variant="outline"
                className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150 w-full sm:w-auto"
              >
                Learn About Bechedaw
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Additional Support Section */}
      <section className="w-full bg-[var(--brand-sage)]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center">
          <h3
            className="text-xl sm:text-2xl font-semibold mb-4"
            style={{ color: "var(--brand-charcoal)" }}
          >
            Still Need Help?
          </h3>
          <p className="text-[var(--brand-charcoal)]/70 mb-6 max-w-md mx-auto">
            If you believe this is an error or if you need assistance accessing a specific resource,
            please contact our support team.
          </p>
          <Link href="/contact">
            <Button className="bg-[var(--brand-tan)] text-white hover:bg-[var(--brand-tan)]/85 transition-colors duration-150">
              Contact Support
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
