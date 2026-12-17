import Link from "next/link";
import {
  CheckCircle2Icon,
  ShieldCheckIcon,
  TrendingUpIcon,
  UsersIcon,
  SparklesIcon,
  HeartHandshakeIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn about Bechedaw.com, a trusted community marketplace for pre-owned goods with verified sellers, secure payments, and community reviews.",
};

export default function AboutPage(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Hero Section */}
      <section className="relative py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1
              className="text-4xl sm:text-5xl font-bold tracking-tight mb-6"
              style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
            >
              About Bechedaw.com
            </h1>
            <p className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 max-w-2xl mx-auto leading-relaxed">
              A trusted digital marketplace that makes second-hand commerce organized, safe, and
              accessible to everyone in the community.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Our Mission */}
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold mb-4"
                style={{ fontFamily: "var(--font-heading)", color: "var(--brand-pine)" }}
              >
                Our Mission
              </h2>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
                To provide a centralized, verified, and searchable platform where community
                members can discover affordable second-hand goods while maintaining trust,
                security, and quality in every transaction.
              </p>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                We address the core problems of informal buy-and-sell networks: lack of seller
                verification, unstructured search, insecure payments, and no administrative
                oversight.
              </p>
            </div>

            {/* Our Vision */}
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold mb-4"
                style={{ fontFamily: "var(--font-heading)", color: "var(--brand-pine)" }}
              >
                Our Vision
              </h2>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                A trusted, moderated digital marketplace that makes second-hand commerce
                organized, safe, and accessible — with:
              </p>
              <ul className="mt-4 space-y-2">
                <li className="flex items-start gap-3">
                  <CheckCircle2Icon className="h-5 w-5 mt-0.5 flex-shrink-0 text-[var(--brand-pine)]" />
                  <span className="text-[var(--brand-charcoal)]/80">Verified sellers and buyers</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2Icon className="h-5 w-5 mt-0.5 flex-shrink-0 text-[var(--brand-pine)]" />
                  <span className="text-[var(--brand-charcoal)]/80">Admin-approved listings</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2Icon className="h-5 w-5 mt-0.5 flex-shrink-0 text-[var(--brand-pine)]" />
                  <span className="text-[var(--brand-charcoal)]/80">Secure payments</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2Icon className="h-5 w-5 mt-0.5 flex-shrink-0 text-[var(--brand-pine)]" />
                  <span className="text-[var(--brand-charcoal)]/80">Community reviews and ratings</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2Icon className="h-5 w-5 mt-0.5 flex-shrink-0 text-[var(--brand-pine)]" />
                  <span className="text-[var(--brand-charcoal)]/80">AI-powered shopping assistant</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 sm:py-20 bg-[var(--brand-sage)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl font-bold text-center mb-12"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            Our Core Values
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Trust */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <ShieldCheckIcon className="h-10 w-10 text-[var(--brand-pine)] mb-4" />
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Trust & Safety
              </h3>
              <p className="text-[var(--brand-charcoal)]/70 text-sm leading-relaxed">
                Every seller is verified, every listing is moderated, and every transaction is
                secure. Your safety is our priority.
              </p>
            </div>

            {/* Community */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <UsersIcon className="h-10 w-10 text-[var(--brand-pine)] mb-4" />
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Community First
              </h3>
              <p className="text-[var(--brand-charcoal)]/70 text-sm leading-relaxed">
                We exist to serve our community. Transparent policies, fair pricing, and genuine
                care for our users drive everything we do.
              </p>
            </div>

            {/* Sustainability */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <TrendingUpIcon className="h-10 w-10 text-[var(--brand-pine)] mb-4" />
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Sustainability
              </h3>
              <p className="text-[var(--brand-charcoal)]/70 text-sm leading-relaxed">
                By enabling second-hand commerce, we reduce waste and promote a circular economy.
                Shop smart, shop sustainably.
              </p>
            </div>

            {/* Accessibility */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <HeartHandshakeIcon className="h-10 w-10 text-[var(--brand-pine)] mb-4" />
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Accessibility
              </h3>
              <p className="text-[var(--brand-charcoal)]/70 text-sm leading-relaxed">
                An affordable marketplace for everyone. Quality goods at fair prices make shopping
                more accessible.
              </p>
            </div>

            {/* Transparency */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <SparklesIcon className="h-10 w-10 text-[var(--brand-pine)] mb-4" />
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Transparency
              </h3>
              <p className="text-[var(--brand-charcoal)]/70 text-sm leading-relaxed">
                Clear policies, honest listings, and transparent pricing. No hidden fees, no
                surprises.
              </p>
            </div>

            {/* Innovation */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <TrendingUpIcon className="h-10 w-10 text-[var(--brand-pine)] mb-4" />
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Innovation
              </h3>
              <p className="text-[var(--brand-charcoal)]/70 text-sm leading-relaxed">
                Leveraging AI, secure payments, and modern UX to make second-hand shopping simple
                and delightful.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl font-bold text-center mb-12"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            What Makes Us Different
          </h2>

          <div className="space-y-8">
            {/* Feature 1 */}
            <div className="border-l-4 border-[var(--brand-pine)] pl-6">
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--brand-pine)" }}
              >
                Verified Sellers
              </h3>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                Every seller is verified and approved before they can list products. This ensures
                a trustworthy marketplace for all buyers.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="border-l-4 border-[var(--brand-pine)] pl-6">
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--brand-pine)" }}
              >
                Moderated Listings
              </h3>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                Our admin team reviews all listings before they go live. We maintain quality
                standards and prevent fraudulent or inappropriate products from the platform.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="border-l-4 border-[var(--brand-pine)] pl-6">
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--brand-pine)" }}
              >
                Secure Payments
              </h3>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                All transactions are processed through a secure payment gateway. Your financial
                information is protected with industry-standard encryption.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="border-l-4 border-[var(--brand-pine)] pl-6">
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--brand-pine)" }}
              >
                Community Reviews
              </h3>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                Buyers can leave reviews and ratings for sellers after completing a purchase. This
                transparency helps build trust and holds sellers accountable.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="border-l-4 border-[var(--brand-pine)] pl-6">
              <h3
                className="text-xl font-semibold mb-2"
                style={{ color: "var(--brand-pine)" }}
              >
                AI Shopping Assistant
              </h3>
              <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
                Our Bechedaw Assistant uses AI to help you find exactly what you're looking for.
                Describe what you need in natural language, and get personalized recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-20 bg-[var(--brand-sage)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl font-bold text-center mb-12"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            How Bechedaw.com Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-white"
                style={{ backgroundColor: "var(--brand-pine)" }}
              >
                1
              </div>
              <h3 className="font-semibold text-[var(--brand-charcoal)] mb-2">Register</h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70">
                Sign up as a buyer or seller with your email and basic information.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-white"
                style={{ backgroundColor: "var(--brand-pine)" }}
              >
                2
              </div>
              <h3 className="font-semibold text-[var(--brand-charcoal)] mb-2">Browse & Buy</h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70">
                Explore thousands of verified listings and find the perfect item.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-white"
                style={{ backgroundColor: "var(--brand-pine)" }}
              >
                3
              </div>
              <h3 className="font-semibold text-[var(--brand-charcoal)] mb-2">Secure Payment</h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70">
                Pay securely through our payment gateway. Your info is always protected.
              </p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-white"
                style={{ backgroundColor: "var(--brand-pine)" }}
              >
                4
              </div>
              <h3 className="font-semibold text-[var(--brand-charcoal)] mb-2">Review</h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70">
                Share your experience and help other community members.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="text-3xl sm:text-4xl font-bold mb-6"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            Ready to Join the Community?
          </h2>
          <p className="text-lg text-[var(--brand-charcoal)]/80 mb-8 max-w-2xl mx-auto">
            Start shopping for quality second-hand goods or become a seller today. It's easy,
            safe, and sustainable.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link href="/listings">
              <Button
                variant="outline"
                className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] w-full sm:w-auto"
              >
                Browse Listings
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-12 sm:py-16 border-t border-[var(--brand-sage)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h3
            className="text-xl font-semibold text-center mb-8"
            style={{ color: "var(--brand-charcoal)" }}
          >
            Have Questions?
          </h3>
          <div className="text-center">
            <p className="text-[var(--brand-charcoal)]/80 mb-4">
              Check out our{" "}
              <Link
                href="/contact"
                className="font-semibold text-[var(--brand-pine)] hover:underline"
              >
                Contact page
              </Link>{" "}
              to reach out to our team.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
