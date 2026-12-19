"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import {
  createSellerApplication,
  type CreateSellerApplicationPayload,
} from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Store } from "lucide-react";
import { toast } from "sonner";

// Validation schema
const sellerApplicationSchema = z.object({
  businessName: z
    .string()
    .min(1, "Business name is required")
    .max(200, "Business name must be less than 200 characters")
    .trim(),
  businessDescription: z
    .string()
    .min(1, "Business description is required")
    .max(1000, "Business description must be less than 1000 characters")
    .trim(),
  nidOrDocument: z
    .string()
    .min(1, "NID or business document URL is required")
    .url("Please enter a valid URL")
    .trim(),
});

type SellerApplicationFormData = z.infer<typeof sellerApplicationSchema>;

interface ApplySellerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function ApplySellerDialog({
  open,
  onOpenChange,
  onSuccess,
}: ApplySellerDialogProps): React.JSX.Element {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SellerApplicationFormData>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: {
      businessName: "",
      businessDescription: "",
      nidOrDocument: "",
    },
  });

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onOpenChange(false);
    }
  };

  const onSubmit = async (data: SellerApplicationFormData) => {
    setIsSubmitting(true);

    try {
      // Get authentication token
      const tokenResponse = (await authClient.$fetch("/token", {
        method: "GET",
      })) as {
        data?: { token?: unknown } | null;
        error?: { status?: number; message?: string } | null;
      };

      const tokenValue = tokenResponse.data?.token;
      if (typeof tokenValue !== "string" || !tokenValue) {
        toast.error("Authentication failed. Please sign in again.");
        return;
      }

      // Submit application
      const payload: CreateSellerApplicationPayload = {
        businessName: data.businessName,
        businessDescription: data.businessDescription,
        nidOrDocument: data.nidOrDocument,
      };

      await createSellerApplication(payload, tokenValue);

      toast.success(
        "Application submitted successfully! We'll review it soon.",
      );
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to submit application. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-[var(--brand-pine)]" />
            Apply to Become a Seller
          </DialogTitle>
          <DialogDescription>
            Fill in the details below to submit your seller application. Our
            team will review it and get back to you soon.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Business Name Field */}
          <div className="space-y-2">
            <Label htmlFor="businessName">
              Business Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="businessName"
              placeholder="e.g., Tech Gadgets Store"
              disabled={isSubmitting}
              {...register("businessName")}
              aria-invalid={!!errors.businessName}
            />
            {errors.businessName && (
              <p className="text-sm text-red-600">
                {errors.businessName.message}
              </p>
            )}
            <p className="text-xs text-[var(--brand-charcoal)]/50">
              Enter the name of your business or store
            </p>
          </div>

          {/* Business Description Field */}
          <div className="space-y-2">
            <Label htmlFor="businessDescription">
              Business Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="businessDescription"
              placeholder="Describe what you plan to sell and your business background..."
              rows={5}
              disabled={isSubmitting}
              {...register("businessDescription")}
              aria-invalid={!!errors.businessDescription}
            />
            {errors.businessDescription && (
              <p className="text-sm text-red-600">
                {errors.businessDescription.message}
              </p>
            )}
            <p className="text-xs text-[var(--brand-charcoal)]/50">
              Tell us about your business and what products you'll offer
            </p>
          </div>

          {/* NID or Document URL Field */}
          <div className="space-y-2">
            <Label htmlFor="nidOrDocument">
              NID or Business Document URL <span className="text-red-500">*</span>
            </Label>
            <Input
              id="nidOrDocument"
              type="url"
              placeholder="https://example.com/document.jpg"
              disabled={isSubmitting}
              {...register("nidOrDocument")}
              aria-invalid={!!errors.nidOrDocument}
            />
            {errors.nidOrDocument && (
              <p className="text-sm text-red-600">
                {errors.nidOrDocument.message}
              </p>
            )}
            <p className="text-xs text-[var(--brand-charcoal)]/50">
              Upload your NID or business document to a service like Imgur or
              Cloudinary, then paste the URL here
            </p>
          </div>

          {/* Footer Buttons */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Store className="h-4 w-4" />
                  Submit Application
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
