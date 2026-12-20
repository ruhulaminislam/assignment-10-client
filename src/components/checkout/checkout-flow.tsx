"use client";

import * as React from "react";
import { InfoIcon } from "lucide-react";
import {
  ShippingForm,
  type ShippingAddressErrors,
  type ShippingAddressFormValues,
} from "@/components/checkout/shipping-form";
import {
  OrderSummary,
  type CheckoutListingSummary,
} from "@/components/checkout/order-summary";
import { createCheckoutSession, createOrder } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface CheckoutFlowProps {
  listing: CheckoutListingSummary;
  isOwnListing: boolean;
  canceled?: boolean;
}

async function getAuthToken(): Promise<string> {
  const tokenResponse = (await authClient.$fetch("/token", {
    method: "GET",
  })) as {
    data?: { token?: unknown } | null;
    error?: { status?: number; message?: string } | null;
  };

  const tokenValue = tokenResponse.data?.token;
  if (typeof tokenValue !== "string" || !tokenValue) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  return tokenValue;
}

function validateShippingAddress(
  values: ShippingAddressFormValues,
): ShippingAddressErrors {
  const errors: ShippingAddressErrors = {};

  if (!values.line1.trim()) {
    errors.line1 = "Street address is required.";
  }
  if (!values.city.trim()) {
    errors.city = "City is required.";
  }
  if (!values.country.trim()) {
    errors.country = "Country is required.";
  }

  return errors;
}

export function CheckoutFlow({
  listing,
  isOwnListing,
  canceled = false,
}: CheckoutFlowProps): React.JSX.Element {
  const [values, setValues] = React.useState<ShippingAddressFormValues>({
    line1: "",
    city: "",
    country: "Bangladesh",
  });
  const [errors, setErrors] = React.useState<ShippingAddressErrors>({});
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleFieldChange = React.useCallback(
    (field: keyof ShippingAddressFormValues, value: string) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field]) {
          return prev;
        }
        const next = { ...prev };
        delete next[field];
        return next;
      });
      setCheckoutError(null);
    },
    [],
  );

  const handlePayNow = async (): Promise<void> => {
    if (isOwnListing || isSubmitting) {
      return;
    }

    const validationErrors = validateShippingAddress(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setCheckoutError("Please fill in your required shipping details.");
      return;
    }

    setCheckoutError(null);
    setIsSubmitting(true);

    try {
      const token = await getAuthToken();
      const order = await createOrder(
        {
          listingId: listing._id,
          shippingAddress: {
            line1: values.line1.trim(),
            city: values.city.trim(),
            country: values.country.trim(),
          },
        },
        token,
      );
      const result = await createCheckoutSession({ orderId: order._id }, token);

      window.location.assign(result.checkoutUrl);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to initiate Stripe checkout. Please try again.";
      setCheckoutError(message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {canceled ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <InfoIcon
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Payment canceled</p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
              Your Stripe checkout was canceled and you were not charged. Review
              your shipping details and click Pay Now whenever you are ready.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
        <div className="lg:col-span-7">
          <ShippingForm
            values={values}
            errors={errors}
            onFieldChange={handleFieldChange}
          />
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <OrderSummary
            listing={listing}
            payNowDisabled={isOwnListing}
            restrictionMessage={
              isOwnListing
                ? "You are the seller of this listing. Sellers cannot purchase their own listings."
                : undefined
            }
            onPayNow={handlePayNow}
            isSubmitting={isSubmitting}
            checkoutError={checkoutError}
          />
        </div>
      </div>
    </div>
  );
}
