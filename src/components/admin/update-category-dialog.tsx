"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { updateCategory, type UpdateCategoryPayload, type AdminCategory } from "@/lib/api";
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

// Validation schema - all fields optional for update
const updateCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name cannot be empty")
    .max(100, "Category name must be less than 100 characters")
    .trim(),
  description: z
    .string()
    .min(1, "Description cannot be empty")
    .max(500, "Description must be less than 500 characters")
    .trim(),
  image: z
    .string()
    .min(1, "Image URL cannot be empty")
    .url("Please enter a valid URL")
    .trim(),
  isActive: z.boolean(),
});

type UpdateCategoryFormData = z.infer<typeof updateCategorySchema>;

interface UpdateCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  category: AdminCategory | null;
}

export function UpdateCategoryDialog({
  open,
  onOpenChange,
  onSuccess,
  category,
}: UpdateCategoryDialogProps): React.JSX.Element {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UpdateCategoryFormData>({
    resolver: zodResolver(updateCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      image: "",
      isActive: true,
    },
  });

  const isActive = watch("isActive");

  // Pre-fill form when category changes
  useEffect(() => {
    if (category && open) {
      reset({
        name: category.name,
        description: category.description,
        image: category.image,
        isActive: category.isActive,
      });
    }
  }, [category, open, reset]);

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      onOpenChange(false);
    }
  };

  const onSubmit = async (data: UpdateCategoryFormData) => {
    if (!category) {
      toast.error("No category selected");
      return;
    }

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

      // Prepare payload - only include changed fields
      const payload: UpdateCategoryPayload = {};
      
      if (data.name !== category.name) {
        payload.name = data.name;
      }
      if (data.description !== category.description) {
        payload.description = data.description;
      }
      if (data.image !== category.image) {
        payload.image = data.image;
      }
      if (data.isActive !== category.isActive) {
        payload.isActive = data.isActive;
      }

      // Check if any changes were made
      if (Object.keys(payload).length === 0) {
        toast.error("No changes detected");
        return;
      }

      // Update category
      await updateCategory(category._id, payload, tokenValue);

      toast.success("Category updated successfully!");
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update category. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!category) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Update Category</DialogTitle>
          <DialogDescription>
            Edit the details of &quot;{category.name}&quot;
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="update-name">
              Category Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="update-name"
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
            <Label htmlFor="update-description">
              Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="update-description"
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
            <Label htmlFor="update-image">
              Image URL <span className="text-red-500">*</span>
            </Label>
            <Input
              id="update-image"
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
              <Label htmlFor="update-isActive" className="text-sm font-medium">
                Active Status
              </Label>
              <p className="text-xs text-[var(--brand-charcoal)]/60">
                {isActive
                  ? "Category is visible to users"
                  : "Category is hidden from users"}
              </p>
            </div>
            <Switch
              id="update-isActive"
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
                  Updating...
                </>
              ) : (
                "Update Category"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
