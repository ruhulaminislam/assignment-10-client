import Link from "next/link";
import { HomeIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Page Not Found | Bechedaw.com",
  description: "The page you're looking for doesn't exist. Return to the Bechedaw.com homepage.",
};

export default function NotFoundPage(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)] flex flex-col items-center justify-center">
      {/* 404 Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mx-auto text-center">
          {/* Large 404 Text */}
          <div className="mb-8">
            <h1
              className="text-7xl sm:text-8xl font-bold tracking-tighter mb-4"
              style={{ fontFamily: "var(--font-heading)", color: "var(--brand-pine)" }}
            >
              404
            </h1>
            <div
              className="h-1 w-16 bg-[var(--brand-tan)] mx-auto"
              aria-hidden="true"
            />
          </div>

          {/* Heading */}
          <h2
            className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            Page Not Found
          </h2>

          {/* Description */}
          <p className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 mb-8 leading-relaxed max-w-lg mx-auto">
            We couldn't find the page you're looking for. It might have been removed, renamed, or
            doesn't exist yet. Let's get you back on track.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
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

          {/* Help Text */}
          <div className="bg-[var(--brand-sage)]/30 border border-[var(--brand-sage)] rounded-lg p-6 sm:p-8">
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: "var(--brand-charcoal)" }}
            >
              What You Can Do
            </h3>
            <ul className="space-y-2 text-sm text-[var(--brand-charcoal)]/70">
              <li>• Check the URL for spelling mistakes</li>
              <li>• Browse our marketplace and explore listings</li>
              <li>• Visit our About Us page to learn more about Bechedaw.com</li>
              <li>• Contact us if you believe this is an error</li>
            </ul>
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
            Need Help?
          </h3>
          <p className="text-[var(--brand-charcoal)]/70 mb-6">
            If you think you've reached this page by mistake, or if you have any questions, feel
            free to reach out to our support team.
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
