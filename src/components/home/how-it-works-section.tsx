"use client";

import {
  UserPlusIcon,
  SearchIcon,
  CreditCardIcon,
  StarIcon,
} from "lucide-react";
import { m, LazyMotion, domAnimation } from "motion/react";

const STEPS = [
  {
    number: 1,
    title: "Create Your Account",
    description: "Sign up as a buyer or seller with your email and basic information.",
    icon: UserPlusIcon,
  },
  {
    number: 2,
    title: "List or Browse",
    description: "Sellers can list products; buyers can explore thousands of verified listings.",
    icon: SearchIcon,
  },
  {
    number: 3,
    title: "Complete Transaction",
    description: "Pay securely through our payment gateway. Your info is always protected.",
    icon: CreditCardIcon,
  },
  {
    number: 4,
    title: "Leave a Review",
    description: "Share your experience and help other community members build trust.",
    icon: StarIcon,
  },
];

export function HowItWorksSection(): React.JSX.Element {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 sm:py-20 bg-[var(--brand-sage)]">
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
            How Bechedaw.com Works
          </m.h2>
          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-center text-[var(--brand-charcoal)]/70 mb-12 max-w-2xl mx-auto"
          >
            Get started in four simple steps and join our trusted community marketplace.
          </m.p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <m.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  {/* Icon with number */}
                  <div className="relative inline-flex items-center justify-center mb-4">
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: "var(--brand-pine)",
                      }}
                    >
                      <Icon className="h-9 w-9 text-[var(--brand-ivory)]" />
                    </div>
                    <div
                      className="absolute -top-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2"
                      style={{
                        backgroundColor: "var(--brand-ivory)",
                        color: "var(--brand-pine)",
                        borderColor: "var(--brand-pine)",
                      }}
                    >
                      {step.number}
                    </div>
                  </div>
                  <h3
                    className="font-semibold text-lg mb-2"
                    style={{ color: "var(--brand-charcoal)" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--brand-charcoal)]/70 leading-relaxed">
                    {step.description}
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
