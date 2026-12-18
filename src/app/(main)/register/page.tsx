"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  ShoppingBagIcon,
  StoreIcon,
  AlertCircle,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

// Validation schema
const registrationSchema = z
  .object({
    name: z
      .string()
      .min(1, "Full name is required")
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be less than 100 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    profileImage: z
      .string()
      .min(1, "Profile image URL is required")
      .url("Please enter a valid URL"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    accountType: z.enum(["user", "seller"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegistrationFormData = z.infer<typeof registrationSchema>;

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

const fieldClassName = (hasError: boolean): string =>
  cn(
    "w-full rounded-lg border bg-white px-4 py-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-all duration-150 focus:outline-none focus:ring-2",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-[var(--brand-sage)] focus:border-[var(--brand-pine)] focus:ring-[var(--brand-pine)]/20",
  );

const ACCOUNT_TYPES = [
  {
    value: "user" as const,
    label: "Buy",
    description: "Browse and purchase items from the community.",
    icon: ShoppingBagIcon,
  },
  {
    value: "seller" as const,
    label: "Sell",
    description: "List products and manage sales from your seller account.",
    icon: StoreIcon,
  },
];

export default function RegisterPage(): React.JSX.Element {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValidating },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    mode: "onBlur",
    defaultValues: {
      accountType: "user",
    },
  });

  const accountType = useWatch({ control, name: "accountType" });

  const onSubmit = async (data: RegistrationFormData) => {
    setIsSubmitting(true);

    try {
      // accountType is a request-only field read by the server before creating
      // the user; it is not stored as a user document field.
      const signUpPayload = {
        email: data.email,
        password: data.password,
        name: data.name,
        profileImage: data.profileImage,
        accountType: data.accountType,
        callbackURL: "/",
      };

      const result = await authClient.signUp.email(signUpPayload);

      if (result.error) {
        toast.error(
          result.error.message || "Registration failed. Please try again.",
        );
        return;
      }

      if (data.accountType === "seller") {
        toast.success(
          "Registration successful! Your seller account is awaiting admin approval.",
        );
        router.push("/dashboard/seller");
      } else {
        toast.success("Welcome to Bechedaw.com! Registration successful.");
        router.push("/");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An unexpected error occurred";
      toast.error(errorMessage);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto w-full max-w-2xl">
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
            Create Your Account
          </h1>
          <p className="text-sm font-medium text-[var(--brand-charcoal)]/60 sm:text-base">
            Join our community marketplace to buy or sell pre-owned goods.
          </p>
        </div>

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6 rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-xl shadow-[var(--brand-charcoal)]/5 sm:p-8"
        >
          {/* Account Type Selection */}
          <fieldset>
            <legend className="text-sm font-semibold text-[var(--brand-charcoal)]">
              Account Type <span className="text-red-500">*</span>
            </legend>
            <p className="mt-1 text-xs text-[var(--brand-charcoal)]/55">
              Choose how you want to use Bechedaw.com.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ACCOUNT_TYPES.map((option) => {
                const Icon = option.icon;
                const isSelected = accountType === option.value;

                return (
                  <label
                    key={option.value}
                    className={cn(
                      "group relative flex cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 sm:p-5",
                      "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--brand-pine)] has-[:focus-visible]:ring-offset-2",
                      "has-[:checked]:border-[var(--brand-pine)] has-[:checked]:bg-[var(--brand-pine)]/5 has-[:checked]:shadow-md has-[:checked]:shadow-[var(--brand-pine)]/10",
                      isSelected
                        ? "border-[var(--brand-pine)] bg-[var(--brand-pine)]/5"
                        : "border-[var(--brand-sage)] bg-white hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/20",
                      isSubmitting && "cursor-not-allowed opacity-60",
                    )}
                  >
                    <input
                      type="radio"
                      value={option.value}
                      {...register("accountType")}
                      disabled={isSubmitting}
                      className="sr-only"
                    />
                    <span className="flex w-full items-start gap-3">
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                          isSelected
                            ? "bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
                            : "bg-[var(--brand-sage)] text-[var(--brand-pine)]",
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--brand-charcoal)]">
                            {option.label}
                          </span>
                          {isSelected && (
                            <CheckCircle
                              className="h-4 w-4 shrink-0 text-[var(--brand-pine)]"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[var(--brand-charcoal)]/55">
                          {option.description}
                        </span>
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <FieldError
              id="accountType-error"
              message={errors.accountType?.message}
            />

            {/* Seller Info Banner */}
            {accountType === "seller" && (
              <div
                role="status"
                className="mt-4 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
              >
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="mb-1 text-sm font-semibold text-amber-900">
                    Seller approval required
                  </p>
                  <p className="text-xs leading-relaxed text-amber-800">
                    Your seller account will be reviewed by an admin. You can
                    sign in right away, but you cannot create listings until
                    your account is approved.
                  </p>
                </div>
              </div>
            )}
          </fieldset>

          <div className="h-px bg-[var(--brand-sage)]" />

          {/* Full Name Field */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              autoComplete="name"
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              placeholder="John Doe"
              {...register("name")}
              className={fieldClassName(Boolean(errors.name))}
            />
            <FieldError id="name-error" message={errors.name?.message} />
          </div>

          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
            >
              Email Address <span className="text-red-500">*</span>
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

          {/* Profile Image URL Field */}
          <div>
            <label
              htmlFor="profileImage"
              className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
            >
              Profile Image URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              id="profileImage"
              aria-required="true"
              aria-invalid={Boolean(errors.profileImage)}
              aria-describedby={
                errors.profileImage
                  ? "profileImage-error"
                  : "profileImage-hint"
              }
              placeholder="https://example.com/image.jpg"
              {...register("profileImage")}
              className={fieldClassName(Boolean(errors.profileImage))}
            />
            <FieldError
              id="profileImage-error"
              message={errors.profileImage?.message}
            />
            <p
              id="profileImage-hint"
              className="mt-1.5 text-xs text-[var(--brand-charcoal)]/50"
            >
              Enter a valid image URL (e.g., from Imgur, CloudFront, or similar)
            </p>
          </div>

          {/* Password Fields */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
              >
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                id="password"
                autoComplete="new-password"
                aria-required="true"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : "password-hint"
                }
                placeholder="••••••••"
                {...register("password")}
                className={fieldClassName(Boolean(errors.password))}
              />
              <FieldError
                id="password-error"
                message={errors.password?.message}
              />
              <p
                id="password-hint"
                className="mt-1.5 text-xs leading-relaxed text-[var(--brand-charcoal)]/50"
              >
                At least 6 characters with 1 uppercase and 1 lowercase letter
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
              >
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                id="confirmPassword"
                autoComplete="new-password"
                aria-required="true"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "confirmPassword-error"
                    : undefined
                }
                placeholder="••••••••"
                {...register("confirmPassword")}
                className={fieldClassName(Boolean(errors.confirmPassword))}
              />
              <FieldError
                id="confirmPassword-error"
                message={errors.confirmPassword?.message}
              />
            </div>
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
                Creating Account...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Sign In Link */}
        <div className="mt-8 text-center">
          <p className="mb-2 text-sm text-[var(--brand-charcoal)]/70">
            Already have an account?
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-[var(--brand-pine)] transition-colors hover:text-[var(--brand-pine)]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </main>
  );
}
