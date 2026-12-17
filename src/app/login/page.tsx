"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBagIcon,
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
    "min-h-12 w-full rounded-lg border bg-white px-4 py-3 text-base text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/70 transition-all duration-150 focus:outline-none focus:ring-2 sm:text-sm",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-[var(--brand-sage)] focus:border-[var(--brand-pine)] focus:ring-[var(--brand-pine)]/20",
    extraClassName,
  );

export default function LoginPage(): React.JSX.Element {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValidating },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const result = await authClient.signIn.email({
        email: data.email,
        password: data.password,
        callbackURL: "/",
      });

      if (result.error) {
        toast.error(
          result.error.message || "Login failed. Please check your credentials.",
        );
        return;
      }

      router.push("/");
    } catch (err) {
      toast.error("An error occurred. Please try again.");
      console.error(err);
    }
  };

  return (
    <main className="flex-1 bg-[var(--brand-ivory)] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        {/* Header Section */}
        <div className="mb-8 text-center sm:mb-10">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-pine)]/10">
            <ShoppingBagIcon
              className="h-7 w-7 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h1
            className="mb-2 text-3xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-4xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Sign In
          </h1>
          <p className="text-sm font-medium text-[var(--brand-charcoal)]/70 sm:text-base">
            Welcome back to Bechedaw.com
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6 rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-xl shadow-[var(--brand-charcoal)]/5 sm:p-8"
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
              aria-describedby={errors.email ? "email-error" : undefined}
              placeholder="you@example.com"
              {...register("email")}
              className={fieldClassName(Boolean(errors.email))}
            />
            <FieldError id="email-error" message={errors.email?.message} />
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
                aria-describedby={errors.password ? "password-error" : undefined}
                placeholder="••••••••"
                {...register("password")}
                className={fieldClassName(Boolean(errors.password), "pr-14")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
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
            <FieldError id="password-error" message={errors.password?.message} />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || isValidating}
            aria-busy={isSubmitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)] px-4 py-3 text-sm font-semibold text-[var(--brand-ivory)] transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Register Link */}
        <div className="mt-8 text-center">
          <p className="mb-2 text-sm text-[var(--brand-charcoal)]/70">
            Don&apos;t have an account?
          </p>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-[var(--brand-pine)] transition-all duration-150 hover:text-[var(--brand-pine)]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            Create Account
          </Link>
        </div>
      </div>
    </main>
  );
}
