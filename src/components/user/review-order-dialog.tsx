"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  Loader2Icon,
  StarIcon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  ReviewApiError,
  submitReview,
  type OrderDetail,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

const RATING_VALUES = [1, 2, 3, 4, 5] as const;

const reviewFormSchema = z.object({
  rating: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Please select a rating from 1 to 5")
    .max(5, "Please select a rating from 1 to 5"),
  comment: z
    .string()
    .trim()
    .min(1, "Comment is required"),
});

type ReviewFormData = z.infer<typeof reviewFormSchema>;

interface ReviewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: OrderDetail | null;
  onSuccess: () => void;
  onAlreadyReviewed: () => void;
}

export function ReviewOrderDialog({
  open,
  onOpenChange,
  order,
  onSuccess,
  onAlreadyReviewed,
}: ReviewOrderDialogProps): React.JSX.Element | null {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 0,
      comment: "",
    },
  });

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      setErrorMessage(null);
      setIsDuplicate(false);
      onOpenChange(false);
    }
  };

  const onSubmit = async (data: ReviewFormData) => {
    if (isSubmitting) {
      return;
    }
    if (!order) {
      toast.error("No order selected.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const tokenResponse = (await authClient.$fetch("/token", {
        method: "GET",
      })) as {
        data?: { token?: unknown } | null;
        error?: { status?: number; message?: string } | null;
      };

      const tokenValue = tokenResponse.data?.token;
      if (typeof tokenValue !== "string" || !tokenValue) {
        throw new Error(
          tokenResponse.error?.message ||
            "Your session has expired. Please sign in again.",
        );
      }

      await submitReview(
        {
          orderId: order._id,
          rating: data.rating,
          comment: data.comment,
        },
        tokenValue,
      );

      toast.success("Review submitted successfully.");
      reset();
      setErrorMessage(null);
      setIsDuplicate(false);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to submit your review. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      if (err instanceof ReviewApiError && err.status === 409) {
        setIsDuplicate(true);
        onAlreadyReviewed();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!order) {
    return null;
  }

  const isFormDisabled = isSubmitting || isDuplicate;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        } else {
          onOpenChange(true);
        }
      }}
    >
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StarIcon
              className="h-5 w-5 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
            Leave a Review
          </DialogTitle>
          <DialogDescription>
            Share your experience with this order. Your review will help other
            buyers on Bechedaw.com.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label id="review-rating-label">
              Rating <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="rating"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  value={field.value >= 1 ? field.value : null}
                  onValueChange={(value) => {
                    if (typeof value === "number") {
                      field.onChange(value);
                    }
                  }}
                  disabled={isFormDisabled}
                  aria-labelledby="review-rating-label"
                  className="flex flex-wrap gap-2"
                >
                  {RATING_VALUES.map((value) => {
                    const isActive = field.value >= value;
                    return (
                      <label
                        key={value}
                        htmlFor={`review-rating-${value}`}
                        className={cn(
                          "flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "border-[var(--brand-pine)] bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
                            : "border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)]/65 hover:bg-[var(--brand-sage)]/30",
                          isFormDisabled && "cursor-not-allowed opacity-60",
                        )}
                      >
                        <RadioGroupItem
                          id={`review-rating-${value}`}
                          value={value}
                          aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        />
                        <StarIcon
                          className={cn(
                            "h-4 w-4",
                            isActive && "fill-current",
                          )}
                          aria-hidden="true"
                        />
                        <span>{value}</span>
                      </label>
                    );
                  })}
                </RadioGroup>
              )}
            />
            {errors.rating ? (
              <p className="text-sm text-red-600">{errors.rating.message}</p>
            ) : (
              <p className="text-xs text-[var(--brand-charcoal)]/50">
                Choose a rating from 1 (poor) to 5 (excellent).
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">
              Comment <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="review-comment"
              placeholder="Tell us about your experience with this order..."
              rows={4}
              disabled={isFormDisabled}
              {...register("comment")}
              aria-invalid={!!errors.comment}
              className="border-[var(--brand-sage)] bg-white"
            />
            {errors.comment ? (
              <p className="text-sm text-red-600">{errors.comment.message}</p>
            ) : null}
          </div>

          {errorMessage ? (
            <Alert variant="destructive">
              <AlertCircleIcon aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              {isDuplicate ? "Close" : "Cancel"}
            </Button>
            <Button
              type="submit"
              disabled={isFormDisabled}
              className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : isDuplicate ? (
                <>
                  <CheckCircle2Icon className="h-4 w-4" aria-hidden="true" />
                  Review Already Submitted
                </>
              ) : (
                "Submit Review"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
