"use client";

import {
  ShieldCheckIcon,
  FileCheckIcon,
  LockIcon,
  MessageSquareIcon,
  SparklesIcon,
} from "lucide-react";
import { m, LazyMotion, domAnimation } from "motion/react";

const BENEFITS = [
  {
    icon: ShieldCheckIcon,
    title: "Verified Sellers",
    description:
      "Every seller is verified and approved before they can list products. This ensures a trustworthy marketplace for all buyers.",
  },
  {
    icon: FileCheckIcon,
    title: "Moderated Listings",
    description:
      "Our admin team reviews all listings before they go live. We maintain quality standards and prevent fraudulent or inappropriate products.",
  },
  {
    icon: LockIcon,
    title: "Secure Payments",
    description:
      "All transactions are processed through a secure payment gateway. Your financial information is protected with industry-standard encryption.",
  },
  {
    icon: MessageSquareIcon,
    title: "Community Reviews",
    description:
      "Buyers can leave reviews and ratings for sellers after completing a purchase. This transparency helps build trust and holds sellers accountable.",
  },
  {
    icon: SparklesIcon,
    title: "AI Shopping Assistant",
    description:
      "Our Bechedaw Assistant uses AI to help you find exactly what you're looking for. Describe what you need in natural language and get personalized recommendations.",
  },
];

export function WhyChooseSection(): React.JSX.Element {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 sm:py-20 bg-[var(--brand-ivory)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold text-center mb-4"
            style={{
              fontFamily: "var(--font-heading)",
              color: "var(--brand-charcoal)",
            }}
          >
            Why Choose Bechedaw.com?
          </m.h2>
          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-center text-[var(--brand-charcoal)]/70 mb-12 max-w-2xl mx-auto"
          >
            Experience the difference of a trusted, secure, and community-focused marketplace.
          </m.p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {BENEFITS.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <m.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-[var(--brand-sage)] hover:shadow-lg hover:border-[var(--brand-pine)]/30 transition-all duration-200"
                >
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                    style={{ backgroundColor: "var(--brand-sage)" }}
                  >
                    <Icon className="h-6 w-6 text-[var(--brand-pine)]" />
                  </div>
                  <h3
                    className="text-xl font-semibold mb-3"
                    style={{ color: "var(--brand-pine)" }}
                  >
                    {benefit.title}
                  </h3>
                  <p className="text-[var(--brand-charcoal)]/80 leading-relaxed text-sm">
                    {benefit.description}
                  </p>
                </m.div>
              );
            })}
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
