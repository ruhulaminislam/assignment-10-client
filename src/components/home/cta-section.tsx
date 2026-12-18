"use client";

import Link from "next/link";
import { TrendingUpIcon, ShoppingBagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { m, LazyMotion, domAnimation } from "motion/react";

export function CtaSection(): React.JSX.Element {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 sm:py-20 lg:py-24 bg-gradient-to-br from-[var(--brand-sage)] to-[var(--brand-ivory)]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <m.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
              style={{
                fontFamily: "var(--font-heading)",
                color: "var(--brand-charcoal)",
              }}
            >
              Ready to Start Selling?
            </m.h2>
            <m.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 mb-8 max-w-2xl mx-auto leading-relaxed"
            >
              Join thousands of verified sellers and buyers on Bechedaw.com. List your pre-owned
              goods, reach a trusted community, and complete secure transactions—all in one place.
            </m.p>
            <m.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/register" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150 h-12 text-base font-semibold rounded-lg shadow-md hover:shadow-lg"
                >
                  <TrendingUpIcon className="h-5 w-5 mr-2" />
                  Get Started as Seller
                </Button>
              </Link>
              <Link href="/listings" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-2 border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150 h-12 text-base font-semibold rounded-lg"
                >
                  <ShoppingBagIcon className="h-5 w-5 mr-2" />
                  Browse Listings
                </Button>
              </Link>
            </m.div>
            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              viewport={{ once: true }}
              className="mt-6 text-sm text-[var(--brand-charcoal)]/60"
            >
              It's easy, safe, and sustainable. Start today!
            </m.p>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
