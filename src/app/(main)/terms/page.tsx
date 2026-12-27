import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Terms & Conditions | Bechedaw.com",
  description:
    "Read the Terms & Conditions for using Bechedaw.com, a community marketplace for buying and selling pre-owned goods.",
};

interface TermsSection {
  title: string;
  content: React.ReactNode;
}

const TERMS_SECTIONS: TermsSection[] = [
  {
    title: "1. Acceptance of Terms",
    content: (
      <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
        By accessing Bechedaw.com, creating an account, or using our marketplace, you agree to
        these Terms &amp; Conditions. If you do not agree with these terms, please do not use the
        platform.
      </p>
    ),
  },
  {
    title: "2. Account Responsibilities",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          You are responsible for maintaining the security and accuracy of your Bechedaw account.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>Provide accurate and current information when registering or updating your profile.</li>
          <li>Keep your login credentials private and notify us promptly of any unauthorized use.</li>
          <li>Do not share your account or impersonate another person or business.</li>
          <li>
            Sellers must complete the seller approval process before listing products for sale.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Listing Accuracy",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          Sellers are responsible for the listings they publish. Every listing should be clear,
          honest, and relevant to the pre-owned marketplace.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>
            Provide accurate details, including the item&apos;s title, description, category,
            condition, price, location, and images.
          </li>
          <li>Only list items you own or have the legal right to sell.</li>
          <li>Disclose significant defects, wear, or limitations of the item.</li>
          <li>
            Listings may be reviewed, declined, or removed if they violate these terms or platform
            standards.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Buying and Selling",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          Bechedaw.com provides a platform that connects buyers and sellers. The transaction is
          between the buyer and the seller, and both parties are expected to act in good faith.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>Buyers should review listing details carefully before placing an order.</li>
          <li>Sellers should fulfill orders promptly and communicate honestly with buyers.</li>
          <li>
            Items sold on Bechedaw are pre-owned unless the listing clearly states otherwise.
          </li>
          <li>
            Reviews and ratings should reflect genuine experiences with a completed order.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "5. Payments",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          Payments are processed securely through our payment gateway. By making a purchase, you
          agree to pay the amount shown for the order.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>Payment confirmation is verified before an order is marked as paid.</li>
          <li>
            Payment statuses may include pending, paid, failed, or refunded and are visible in your
            dashboard.
          </li>
          <li>
            Refund requests are reviewed by the platform team in accordance with the order and
            payment status.
          </li>
          <li>Do not attempt to bypass the platform&apos;s payment process or submit false payment details.</li>
        </ul>
      </>
    ),
  },
  {
    title: "6. Orders",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          When a buyer places an order, Bechedaw records the order and the item details at the time
          of purchase.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>Order status and payment status updates are shown in the relevant dashboard.</li>
          <li>
            Buyers and sellers should use the order records to track progress and resolve issues.
          </li>
          <li>
            Orders may be cancelled or refunded where permitted by the platform and applicable
            payment status.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "7. Prohibited Activities",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          To keep Bechedaw safe and trustworthy, the following activities are not permitted:
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>Listing stolen, counterfeit, illegal, unsafe, or prohibited items.</li>
          <li>Posting false, misleading, spam, or duplicate listings.</li>
          <li>Harassing, threatening, or defrauding other users.</li>
          <li>Manipulating reviews, payments, or platform features.</li>
          <li>Attempting to disrupt or gain unauthorized access to the platform.</li>
        </ul>
      </>
    ),
  },
  {
    title: "8. Platform Responsibilities",
    content: (
      <>
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4">
          Bechedaw.com works to provide a reliable, moderated marketplace, but we do not own or
          manufacture the items listed by sellers.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--brand-charcoal)]/80 leading-relaxed marker:text-[var(--brand-pine)]">
          <li>
            We review seller applications and moderate listings to support trust and safety.
          </li>
          <li>
            We may suspend accounts or remove content that violates these terms or harms the
            community.
          </li>
          <li>
            We strive to keep the platform available and secure but do not guarantee uninterrupted
            access or that every listing will meet your expectations.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "9. Changes to These Terms",
    content: (
      <p className="text-[var(--brand-charcoal)]/80 leading-relaxed">
        We may update these Terms &amp; Conditions as Bechedaw.com evolves. Continued use of the
        platform after changes are posted means you accept the updated terms.
      </p>
    ),
  },
];

export default function TermsPage(): React.JSX.Element {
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
              Terms &amp; Conditions
            </h1>
            <p className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 max-w-2xl mx-auto leading-relaxed">
              Clear guidelines for buying and selling pre-owned goods on Bechedaw.com. Please read
              these terms before using our community marketplace.
            </p>
          </div>
        </div>
      </section>

      {/* Terms Content */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-6 sm:p-8 lg:p-10 shadow-sm space-y-10">
            {TERMS_SECTIONS.map((section) => (
              <section
                key={section.title}
                className="border-l-4 border-[var(--brand-pine)] pl-5 sm:pl-6"
              >
                <h2
                  className="text-xl sm:text-2xl font-bold mb-3"
                  style={{ fontFamily: "var(--font-heading)", color: "var(--brand-pine)" }}
                >
                  {section.title}
                </h2>
                {section.content}
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 sm:py-20 bg-[var(--brand-sage)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="text-3xl sm:text-4xl font-bold mb-6"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            Questions About These Terms?
          </h2>
          <p className="text-lg text-[var(--brand-charcoal)]/80 mb-8 max-w-2xl mx-auto">
            If you have questions about these Terms &amp; Conditions or how Bechedaw.com works,
            reach out to our team.
          </p>
          <Link href="/contact">
            <Button className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 w-full sm:w-auto">
              Contact Us
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
