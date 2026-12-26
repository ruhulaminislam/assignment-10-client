"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";
import { authClient } from "@/lib/auth-client";
import {
  DEMO_ACCOUNTS,
  type DemoAccount,
  type DemoAccountRole,
} from "@/lib/demo-accounts";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  ArrowUpLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingBagIcon,
  Store,
} from "lucide-react";
import { toast } from "sonner";

// Validation schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface FieldErrorProps {
  id: string;
  message?: string;
}

function FieldError({ id, message }: FieldErrorProps): React.JSX.Element | null {
  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600"
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

const fieldClassName = (hasError: boolean, extraClassName?: string): string =>
  cn(
    "min-h-12 w-full rounded-lg border bg-white px-4 py-3 text-base text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/55 transition-all duration-150 focus:outline-none focus:ring-2 sm:text-sm",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-[var(--brand-sage)] focus:border-[var(--brand-pine)] focus:ring-[var(--brand-pine)]/20",
    extraClassName,
  );

const ROLE_VISUALS: Record<
  DemoAccountRole,
  {
    icon: typeof Store;
    iconBgClass: string;
    badgeClass: string;
  }
> = {
  seller: {
    icon: Store,
    iconBgClass:
      "bg-[var(--brand-copper)]/15 text-[var(--brand-copper)] group-hover:bg-[var(--brand-copper)]/20",
    badgeClass:
      "border-[var(--brand-copper)]/25 bg-[var(--brand-copper)]/10 text-[var(--brand-copper)]",
  },
  buyer: {
    icon: ShoppingBagIcon,
    iconBgClass:
      "bg-[var(--brand-sage)] text-[var(--brand-pine)] group-hover:bg-[var(--brand-pine)]/15",
    badgeClass:
      "border-[var(--brand-pine)]/20 bg-[var(--brand-sage)]/70 text-[var(--brand-pine)]",
  },
  admin: {
    icon: ShieldCheck,
    iconBgClass:
      "bg-[var(--brand-pine)] text-[var(--brand-ivory)] group-hover:bg-[var(--brand-pine)]/90",
    badgeClass:
      "border-[var(--brand-pine)]/25 bg-[var(--brand-pine)]/10 text-[var(--brand-pine)]",
  },
};

export default function LoginPage(): React.JSX.Element {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemoId, setSelectedDemoId] = useState<DemoAccountRole | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isValidating },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSelectDemoAccount = (account: DemoAccount): void => {
    setValue("email", account.email, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("password", account.password, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    setSelectedDemoId(account.id);
    toast.info(
      `${account.label} credentials filled. Click Sign In to continue.`,
      { id: "demo-account-autofill" },
    );
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      const result = await authClient.signIn.email({
        email: data.email,
        password: data.password,
        // callbackURL: "/",
        
      });
       
      if (result.error) {
        toast.error(
          result.error.message || "Login failed. Please check your credentials.",
        );
        return;
      }
        toast.success(
          "Successfully signed in",
        );
      router.push("/");
    } catch (err) {
      toast.error("An error occurred. Please try again.");
      console.error(err);
    }
  };

  const selectedAccount = selectedDemoId
    ? DEMO_ACCOUNTS.find((account) => account.id === selectedDemoId) ?? null
    : null;

  const sectionInitial = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 };
  const sectionAnimate = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 };

  return (
    <LazyMotion features={domAnimation}>
      <main className="relative flex-1 overflow-x-clip bg-[var(--brand-ivory)] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {/* Subtle decorative background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-80 bg-[radial-gradient(ellipse_at_top,var(--brand-sage)_0%,transparent_70%)] opacity-55"
        />

        <div className="relative z-10 mx-auto w-full max-w-5xl">
          {/* Header Section */}
          <m.div
            initial={sectionInitial}
            animate={sectionAnimate}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="mx-auto mb-8 max-w-2xl text-center sm:mb-10"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--brand-pine)]/15 bg-white/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[var(--brand-pine)] shadow-xs">
              <ShoppingBagIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Bechedaw.com · Secure Sign In
            </div>
            <h1
              className="mb-2.5 text-3xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-4xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Welcome back
            </h1>
            <p className="text-sm leading-relaxed text-[var(--brand-charcoal)]/75 sm:text-base">
              Sign in to browse verified pre-owned listings, manage your orders,
              or continue running your store.
            </p>
          </m.div>

          {/* Main Grid: Login Form + Demo Account Cards */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Login Form Card */}
            <m.div
              initial={sectionInitial}
              animate={sectionAnimate}
              transition={{ duration: 0.4, delay: 0.05, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              <div className="flex h-full flex-col justify-between rounded-2xl border border-[var(--brand-sage)] bg-white p-6 shadow-xl shadow-[var(--brand-charcoal)]/5 sm:p-8 lg:p-10">
                <div>
                  <div className="mb-6 flex items-start justify-between gap-4 border-b border-[var(--brand-sage)]/70 pb-5">
                    <div>
                      <h2
                        className="text-xl font-semibold tracking-tight text-[var(--brand-charcoal)] sm:text-2xl"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        Sign In
                      </h2>
                      <p className="mt-1 text-sm text-[var(--brand-charcoal)]/70">
                        Enter your registered email and password to continue.
                      </p>
                    </div>
                    <div
                      className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-pine)]/10 text-[var(--brand-pine)] sm:flex"
                      aria-hidden="true"
                    >
                      <Lock className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Login Form */}
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="space-y-5"
                  >
                    {/* Email Field */}
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
                      >
                        Email Address{" "}
                        <span className="text-red-500" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        autoComplete="email"
                        aria-required="true"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "email-error" : undefined
                        }
                        placeholder="you@example.com"
                        {...register("email", {
                          onChange: () => {
                            if (selectedDemoId) {
                              setSelectedDemoId(null);
                            }
                          },
                        })}
                        className={fieldClassName(Boolean(errors.email))}
                      />
                      <FieldError
                        id="email-error"
                        message={errors.email?.message}
                      />
                    </div>

                    {/* Password Field */}
                    <div>
                      <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
                      >
                        Password{" "}
                        <span className="text-red-500" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          autoComplete="current-password"
                          aria-required="true"
                          aria-invalid={Boolean(errors.password)}
                          aria-describedby={
                            errors.password ? "password-error" : undefined
                          }
                          placeholder="••••••••"
                          {...register("password", {
                            onChange: () => {
                              if (selectedDemoId) {
                                setSelectedDemoId(null);
                              }
                            },
                          })}
                          className={fieldClassName(
                            Boolean(errors.password),
                            "pr-14",
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          aria-pressed={showPassword}
                          aria-controls="password"
                          disabled={isSubmitting}
                          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--brand-charcoal)]/70 transition-all duration-150 hover:bg-[var(--brand-sage)]/50 hover:text-[var(--brand-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Eye className="h-5 w-5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      <FieldError
                        id="password-error"
                        message={errors.password?.message}
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting || isValidating}
                        aria-busy={isSubmitting}
                        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)] px-4 py-3 text-sm font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              aria-hidden="true"
                            />
                            Signing in...
                          </>
                        ) : (
                          "Sign In"
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Register Link + Security Note */}
                <div className="mt-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--brand-sage)]/70 pt-5">
                    <p className="text-sm text-[var(--brand-charcoal)]/75">
                      Don&apos;t have an account?
                    </p>
                    <Link
                      href="/register"
                      className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-[var(--brand-pine)] transition-all duration-150 hover:bg-[var(--brand-sage)]/40 hover:text-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.98]"
                    >
                      Create Account
                    </Link>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-[var(--brand-ivory)]/80 px-3.5 py-2.5 text-xs text-[var(--brand-charcoal)]/75">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[var(--brand-pine)]"
                      aria-hidden="true"
                    />
                    <span>
                      Protected session with role-based access for Buyers,
                      Sellers, and Admins.
                    </span>
                  </div>
                </div>
              </div>
            </m.div>

            {/* Demo Account Autofill Panel */}
            <m.aside
              initial={sectionInitial}
              animate={sectionAnimate}
              transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
              aria-labelledby="demo-accounts-heading"
              className="lg:col-span-5"
            >
              <div className="flex h-full flex-col rounded-2xl border border-[var(--brand-sage)] bg-white/80 p-5 shadow-lg shadow-[var(--brand-charcoal)]/5 backdrop-blur-xs sm:p-6">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-copper)]/25 bg-[var(--brand-champagne)]/35 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-charcoal)]">
                      <KeyRound
                        className="h-3 w-3 text-[var(--brand-copper)]"
                        aria-hidden="true"
                      />
                      Quick Access
                    </div>
                    <h2
                      id="demo-accounts-heading"
                      className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      Demo Accounts
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--brand-charcoal)]/75 sm:text-sm">
                      Select a role card to autofill the sign-in form. You will
                      submit manually.
                    </p>
                  </div>
                </div>

                {/* Three Demo Account Cards */}
                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  {DEMO_ACCOUNTS.map((account) => {
                    const visual = ROLE_VISUALS[account.id];
                    const Icon = visual.icon;
                    const isSelected = selectedDemoId === account.id;

                    return (
                      <button
                        key={account.id}
                        type="button"
                        disabled={isSubmitting}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectDemoAccount(account)}
                        className={cn(
                          "group flex w-full cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
                          isSelected
                            ? "border-[var(--brand-pine)] bg-[var(--brand-sage)]/45 shadow-sm"
                            : "border-[var(--brand-sage)] bg-white hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-ivory)]/60 hover:shadow-sm",
                        )}
                      >
                        <div className="flex w-full items-start justify-between gap-2.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-150",
                                visual.iconBgClass,
                              )}
                              aria-hidden="true"
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="text-sm font-semibold text-[var(--brand-charcoal)]"
                                  style={{ fontFamily: "var(--font-heading)" }}
                                >
                                  {account.label}
                                </span>
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium",
                                    visual.badgeClass,
                                  )}
                                >
                                  {account.roleBadge}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-[var(--brand-charcoal)]/70">
                                {account.email}
                              </p>
                            </div>
                          </div>

                          <span
                            className={cn(
                              "mt-0.5 inline-flex shrink-0 items-center gap-1 text-xs font-medium transition-colors",
                              isSelected
                                ? "text-[var(--brand-pine)]"
                                : "text-[var(--brand-charcoal)]/50 group-hover:text-[var(--brand-pine)]",
                            )}
                            aria-hidden="true"
                          >
                            {isSelected ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <ArrowUpLeft className="h-4 w-4" />
                            )}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--brand-sage)]/60 pt-2.5">
                          <p className="line-clamp-1 text-xs text-[var(--brand-charcoal)]/70">
                            {account.description}
                          </p>
                          <span
                            className={cn(
                              "shrink-0 text-[11px] font-semibold",
                              isSelected
                                ? "text-[var(--brand-pine)]"
                                : "text-[var(--brand-pine)]/80 group-hover:text-[var(--brand-pine)]",
                            )}
                          >
                            {isSelected ? "Filled" : "Use"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live status feedback for autofill */}
                <div
                  aria-live="polite"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--brand-sage)]/80 bg-[var(--brand-ivory)]/85 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--brand-charcoal)]/75"
                >
                  <Lock
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]"
                    aria-hidden="true"
                  />
                  <span>
                    {selectedAccount
                      ? `${selectedAccount.label} credentials are loaded in the form. Click "Sign In" to continue.`
                      : "Passwords remain hidden and masked. Clicking a card only fills the form."}
                  </span>
                </div>
              </div>
            </m.aside>
          </div>
        </div>
      </main>
    </LazyMotion>
  );
}
