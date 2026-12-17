"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FooterLink {
  href: string;
  label: string;
}

const QUICK_LINKS: FooterLink[] = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
];

const IMPORTANT_LINKS: FooterLink[] = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
];

const FOOTER_LINK_CLASSES =
  "inline-flex min-h-11 items-center rounded-sm text-sm text-[var(--brand-ivory)]/80 transition-colors duration-150 hover:text-[var(--brand-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-champagne)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-pine)]";

const FOOTER_HEADING_CLASSES =
  "text-sm font-semibold tracking-wide text-[var(--brand-ivory)]";

export function Footer(): React.JSX.Element {
  const [newsletterEmail, setNewsletterEmail] = React.useState<string>("");

  function handleNewsletterSubmit(
    e: React.FormEvent<HTMLFormElement>
  ): void {
    e.preventDefault();
    // Newsletter subscription is UI-only for now; no backend integration.
  }

  return (
    <footer className="mt-auto border-t border-[var(--brand-ivory)]/15 bg-[var(--brand-pine)] text-[var(--brand-ivory)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-12 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-champagne)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-pine)]"
              aria-label="Bechedaw.com — go to home"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--brand-ivory)] text-[var(--brand-pine)]"
                aria-hidden="true"
              >
                <ShoppingBagIcon className="h-4 w-4" />
              </span>
              <span
                className="text-lg font-bold tracking-tight text-[var(--brand-ivory)]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Bechedaw
                <span className="text-[var(--brand-champagne)]">.com</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-base leading-relaxed text-[var(--brand-ivory)]/80">
              A trusted community marketplace for buying and selling pre-owned
              goods.
            </p>

            <div className="mt-6">
              <h2 className={FOOTER_HEADING_CLASSES}>Get in Touch</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--brand-ivory)]/70">
                Have a question or feedback? Reach out through our contact
                page.
              </p>
              <Link href="/contact" className={`${FOOTER_LINK_CLASSES} mt-1`}>
                Contact Us
              </Link>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h2 className={FOOTER_HEADING_CLASSES}>Quick Links</h2>
            <nav aria-label="Quick links" className="mt-3">
              <ul className="flex flex-col">
                {QUICK_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={FOOTER_LINK_CLASSES}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Important pages */}
          <div className="lg:col-span-2">
            <h2 className={FOOTER_HEADING_CLASSES}>Important Pages</h2>
            <nav aria-label="Important pages" className="mt-3">
              <ul className="flex flex-col">
                {IMPORTANT_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={FOOTER_LINK_CLASSES}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 md:col-span-12 lg:col-span-4">
            <h2 className={FOOTER_HEADING_CLASSES}>Newsletter</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--brand-ivory)]/70">
              Subscribe to hear about new listings and community updates.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="mt-4">
              <label
                htmlFor="footer-newsletter-email"
                className="block text-sm font-medium text-[var(--brand-ivory)]"
              >
                Email address
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewsletterEmail(e.target.value)
                  }
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="h-11 min-w-0 flex-1 rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)] px-3 text-base text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/50 transition-colors duration-150 focus:border-[var(--brand-pine)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-champagne)]/60 sm:text-sm"
                />
                <Button
                  type="submit"
                  className="h-11 w-full shrink-0 bg-[var(--brand-ivory)] px-5 text-sm font-semibold text-[var(--brand-pine)] hover:bg-[var(--brand-sage)] focus-visible:border-[var(--brand-champagne)] focus-visible:ring-[var(--brand-champagne)]/60 sm:w-auto"
                >
                  Subscribe
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--brand-ivory)]/15">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <p className="text-sm text-[var(--brand-ivory)]/70">
            © Bechedaw.com. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
