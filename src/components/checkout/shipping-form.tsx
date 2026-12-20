"use client";

import * as React from "react";
import { AlertCircleIcon, MapPinIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

export interface ShippingAddressFormValues {
  line1: string;
  city: string;
  country: string;
}

export type ShippingAddressErrors = Partial<
  Record<keyof ShippingAddressFormValues, string>
>;

interface ShippingFormProps {
  values?: Partial<ShippingAddressFormValues>;
  errors?: ShippingAddressErrors;
  onFieldChange?: (
    field: keyof ShippingAddressFormValues,
    value: string
  ) => void;
}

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
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
    >
      <AlertCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function getInputClassName(hasError: boolean): string {
  return cn(
    "min-h-12 w-full rounded-lg border bg-white px-4 py-3 text-base text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/45 transition-all duration-150 focus:outline-none focus:ring-2 sm:text-sm",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-[var(--brand-sage)] focus:border-[var(--brand-pine)] focus:ring-[var(--brand-pine)]/20"
  );
}

export function ShippingForm({
  values,
  errors,
  onFieldChange,
}: ShippingFormProps): React.JSX.Element {
  const [localValues, setLocalValues] =
    React.useState<ShippingAddressFormValues>({
      line1: values?.line1 ?? "",
      city: values?.city ?? "",
      country: values?.country ?? "",
    });

  const currentValues: ShippingAddressFormValues = {
    line1: values?.line1 ?? localValues.line1,
    city: values?.city ?? localValues.city,
    country: values?.country ?? localValues.country,
  };

  function handleChange(
    field: keyof ShippingAddressFormValues,
    nextValue: string
  ): void {
    if (onFieldChange) {
      onFieldChange(field, nextValue);
      return;
    }

    setLocalValues((prev) => ({
      ...prev,
      [field]: nextValue,
    }));
  }

  const line1Error = errors?.line1;
  const cityError = errors?.city;
  const countryError = errors?.country;

  return (
    <section
      aria-labelledby="shipping-information-heading"
      className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-start gap-3 border-b border-[var(--brand-sage)]/80 pb-5">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/70 text-[var(--brand-pine)]"
          aria-hidden="true"
        >
          <MapPinIcon className="h-5 w-5" />
        </span>
        <div>
          <h2
            id="shipping-information-heading"
            className="text-xl font-semibold tracking-tight text-[var(--brand-charcoal)] sm:text-2xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Shipping Information
          </h2>
          <p className="mt-1 text-sm text-[var(--brand-charcoal)]/70">
            Enter the delivery address where you would like to receive this
            item.
          </p>
        </div>
      </div>

      <form
        noValidate
        aria-labelledby="shipping-information-heading"
        className="mt-6 space-y-5"
      >
        <div>
          <Label
            htmlFor="shipping-line1"
            className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
          >
            Street Address
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
            <span className="sr-only"> (required)</span>
          </Label>
          <input
            id="shipping-line1"
            name="line1"
            type="text"
            required
            autoComplete="street-address"
            placeholder="House, road, apartment, or area"
            value={currentValues.line1}
            onChange={(e) => handleChange("line1", e.target.value)}
            aria-required="true"
            aria-invalid={Boolean(line1Error)}
            aria-describedby={
              line1Error ? "shipping-line1-error" : "shipping-line1-hint"
            }
            className={getInputClassName(Boolean(line1Error))}
          />
          {line1Error ? (
            <FieldError id="shipping-line1-error" message={line1Error} />
          ) : (
            <p
              id="shipping-line1-hint"
              className="mt-1.5 text-xs text-[var(--brand-charcoal)]/60"
            >
              Include house number, street name, and any delivery landmarks.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Label
              htmlFor="shipping-city"
              className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
            >
              City
              <span className="text-red-600" aria-hidden="true">
                *
              </span>
              <span className="sr-only"> (required)</span>
            </Label>
            <input
              id="shipping-city"
              name="city"
              type="text"
              required
              autoComplete="address-level2"
              placeholder="Enter city"
              value={currentValues.city}
              onChange={(e) => handleChange("city", e.target.value)}
              aria-required="true"
              aria-invalid={Boolean(cityError)}
              aria-describedby={
                cityError ? "shipping-city-error" : "shipping-city-hint"
              }
              className={getInputClassName(Boolean(cityError))}
            />
            {cityError ? (
              <FieldError id="shipping-city-error" message={cityError} />
            ) : (
              <p
                id="shipping-city-hint"
                className="mt-1.5 text-xs text-[var(--brand-charcoal)]/60"
              >
                City or district for delivery.
              </p>
            )}
          </div>

          <div>
            <Label
              htmlFor="shipping-country"
              className="mb-2 block text-sm font-semibold text-[var(--brand-charcoal)]"
            >
              Country
              <span className="text-red-600" aria-hidden="true">
                *
              </span>
              <span className="sr-only"> (required)</span>
            </Label>
            <input
              id="shipping-country"
              name="country"
              type="text"
              required
              autoComplete="country-name"
              placeholder="Enter country"
              value={currentValues.country}
              onChange={(e) => handleChange("country", e.target.value)}
              aria-required="true"
              aria-invalid={Boolean(countryError)}
              aria-describedby={
                countryError
                  ? "shipping-country-error"
                  : "shipping-country-hint"
              }
              className={getInputClassName(Boolean(countryError))}
            />
            {countryError ? (
              <FieldError id="shipping-country-error" message={countryError} />
            ) : (
              <p
                id="shipping-country-hint"
                className="mt-1.5 text-xs text-[var(--brand-charcoal)]/60"
              >
                Destination country for this order.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/60 px-4 py-3 text-xs leading-relaxed text-[var(--brand-charcoal)]/75">
          Fields marked with{" "}
          <span className="font-semibold text-red-600">*</span> are required.
          Your shipping address is saved as a snapshot on your order once you
          proceed to payment.
        </div>
      </form>
    </section>
  );
}
