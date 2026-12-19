"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { createCategory, type CreateCategoryPayload } from "@/lib/api";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

// Validation schema
const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name is required")
    .max(100, "Category name must be less than 100 characters")
    .trim(),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description must be less than 500 characters")
    .trim(),
  image: z
    .string()
    .min(1, "Image URL is required")
    .url("Please enter a valid URL")
    .trim(),
  isActive: z.boolean(),
});

type CreateCategoryFormData = z.infer<typeof createCategorySchema>;

interface CreateCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateCategoryDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateCategoryDialogProps): React.JSX.Element {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateCategoryFormData>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      image: "",
      isActive: true,
    },
  });

  const isActive = watch("isActive");

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onOpenChange(false);
    }
  };

  const onSubmit = async (data: CreateCategoryFormData) => {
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

      // Prepare payload
      const payload: CreateCategoryPayload = {
        name: data.name,
        description: data.description,
        image: data.image,
        isActive: data.isActive,
      };

      // Create category
      await createCategory(payload, tokenValue);

      toast.success("Category created successfully!");
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create category. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Category</DialogTitle>
          <DialogDescription>
            Add a new product category to the marketplace
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Category Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g., Electronics"
              disabled={isSubmitting}
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Description Field */}
          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe this category..."
              rows={3}
              disabled={isSubmitting}
              {...register("description")}
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="text-sm text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Image URL Field */}
          <div className="space-y-2">
            <Label htmlFor="image">
              Image URL <span className="text-red-500">*</span>
            </Label>
            <Input
              id="image"
              type="url"
              placeholder="https://example.com/image.jpg"
              disabled={isSubmitting}
              {...register("image")}
              aria-invalid={!!errors.image}
            />
            {errors.image && (
              <p className="text-sm text-red-600">{errors.image.message}</p>
            )}
            <p className="text-xs text-[var(--brand-charcoal)]/50">
              Enter a direct URL to an image hosted online
            </p>
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-0.5">
              <Label htmlFor="isActive" className="text-sm font-medium">
                Active Status
              </Label>
              <p className="text-xs text-[var(--brand-charcoal)]/60">
                {isActive
                  ? "Category is visible to users"
                  : "Category is hidden from users"}
              </p>
            </div>
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={(checked) => setValue("isActive", checked)}
              disabled={isSubmitting}
            />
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
                  Creating...
                </>
              ) : (
                "Create Category"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
