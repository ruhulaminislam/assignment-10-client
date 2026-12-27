import Link from "next/link";
import {
  MailIcon,
  MapPinIcon,
  MessageSquareIcon,
  PhoneIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_CONTACT } from "@/lib/demo-contact";

export const metadata = {
  title: "Contact Us | Bechedaw.com",
  description:
    "Get in touch with the Bechedaw.com team. We're here to help with questions, feedback, and support.",
};

export default function ContactPage(): React.JSX.Element {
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
              Get in Touch
            </h1>
            <p className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 max-w-2xl mx-auto leading-relaxed">
              Have questions, feedback, or need support? We'd love to hear from you. Reach out to
              the Bechedaw.com team.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h2
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
              >
                Contact Information
              </h2>
              <span className="rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-semibold text-[var(--brand-pine)]">
                Demo details
              </span>
            </div>
            <p className="text-[var(--brand-charcoal)]/70">
              These are placeholder contact details for this demo project. Please replace them with
              real contact information before launch.
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-4">
                <dt className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-pine)]">
                  <MailIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Email
                </dt>
                <dd className="mt-2 text-sm text-[var(--brand-charcoal)]/80">
                  <a
                    href={`mailto:${DEMO_CONTACT.email}`}
                    className="break-all rounded-sm transition-colors duration-150 hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                  >
                    {DEMO_CONTACT.email}
                  </a>
                </dd>
              </div>

              <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-4">
                <dt className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-pine)]">
                  <PhoneIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Phone
                </dt>
                <dd className="mt-2 text-sm text-[var(--brand-charcoal)]/80">
                  <a
                    href={DEMO_CONTACT.phoneHref}
                    className="rounded-sm transition-colors duration-150 hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                  >
                    {DEMO_CONTACT.phone}
                  </a>
                </dd>
              </div>

              <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-4">
                <dt className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-pine)]">
                  <MapPinIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Address
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
                  {DEMO_CONTACT.address}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-8 shadow-sm">
            <h2
              className="text-2xl sm:text-3xl font-bold mb-2"
              style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
            >
              Send us a Message
            </h2>
            <p className="text-[var(--brand-charcoal)]/70 mb-8">
              Fill out the form below and we'll respond to your inquiry as soon as possible.
            </p>

            <form className="space-y-6">
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2"
                >
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  required
                  className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:border-[var(--brand-pine)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-pine)]/20"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:border-[var(--brand-pine)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-pine)]/20"
                />
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="subject"
                  className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2"
                >
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  defaultValue=""
                  required
                  className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] transition-colors duration-150 focus:border-[var(--brand-pine)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-pine)]/20"
                >
                  <option value="">Select a subject...</option>
                  <option value="general">General Inquiry</option>
                  <option value="support">Technical Support</option>
                  <option value="seller">Seller Account</option>
                  <option value="buyer">Buyer Account</option>
                  <option value="listing">Listing Issue</option>
                  <option value="payment">Payment Issue</option>
                  <option value="feedback">Feedback</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Please describe your message or inquiry..."
                  rows={6}
                  required
                  className="w-full rounded-lg border border-[var(--brand-sage)] bg-white px-3 py-2 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:border-[var(--brand-pine)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-pine)]/20 resize-none"
                />
              </div>

              {/* Submit Button */}
              <div>
                <Button
                  type="submit"
                  className="w-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
                >
                  <MessageSquareIcon className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </div>

              {/* Info Text */}
              <p className="text-xs text-[var(--brand-charcoal)]/60 text-center">
                This is a contact form template. Backend integration is coming in a future phase.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Additional Support Section */}
      <section className="py-16 sm:py-20 bg-[var(--brand-sage)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl sm:text-4xl font-bold text-center mb-12"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            How We Can Help
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Buyer Support */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <h3
                className="text-lg font-semibold mb-3"
                style={{ color: "var(--brand-pine)" }}
              >
                Buyer Support
              </h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70 mb-4">
                Have questions about browsing, purchasing, or your orders? We're here to help.
              </p>
              <ul className="space-y-2 text-sm text-[var(--brand-charcoal)]/70">
                <li>• How to search and filter listings</li>
                <li>• Payment and checkout issues</li>
                <li>• Order tracking and delivery</li>
                <li>• Accounts and wishlist help</li>
              </ul>
            </div>

            {/* Seller Support */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <h3
                className="text-lg font-semibold mb-3"
                style={{ color: "var(--brand-pine)" }}
              >
                Seller Support
              </h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70 mb-4">
                Questions about becoming a seller or managing your listings?
              </p>
              <ul className="space-y-2 text-sm text-[var(--brand-charcoal)]/70">
                <li>• Seller registration and verification</li>
                <li>• Creating and managing listings</li>
                <li>• Fulfillment and shipping</li>
                <li>• Seller dashboard features</li>
              </ul>
            </div>

            {/* General Support */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-[var(--brand-sage)]">
              <h3
                className="text-lg font-semibold mb-3"
                style={{ color: "var(--brand-pine)" }}
              >
                General Support
              </h3>
              <p className="text-sm text-[var(--brand-charcoal)]/70 mb-4">
                Other questions or feedback about Bechedaw.com?
              </p>
              <ul className="space-y-2 text-sm text-[var(--brand-charcoal)]/70">
                <li>• About our platform</li>
                <li>• Feedback and suggestions</li>
                <li>• Partnership opportunities</li>
                <li>• Other inquiries</li>
              </ul>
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
            More Information
          </h2>
          <p className="text-lg text-[var(--brand-charcoal)]/80 mb-8 max-w-2xl mx-auto">
            For more details about how Bechedaw.com works and our community values, visit our About Us
            page.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/about">
              <Button className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 w-full sm:w-auto">
                Learn About Us
              </Button>
            </Link>
            <Link href="/">
              <Button
                variant="outline"
                className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] w-full sm:w-auto"
              >
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Privacy Notice */}
      <section className="py-8 sm:py-12 border-t border-[var(--brand-sage)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-[var(--brand-charcoal)]/60 text-center">
            Your privacy is important to us. Any information you provide through this form will be
            handled in accordance with our privacy policy.
          </p>
        </div>
      </section>
    </main>
  );
}
