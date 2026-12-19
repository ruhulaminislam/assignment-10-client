"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { deleteCategory, type AdminCategory } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface DeleteCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  category: AdminCategory | null;
}

export function DeleteCategoryDialog({
  open,
  onOpenChange,
  onSuccess,
  category,
}: DeleteCategoryDialogProps): React.JSX.Element | null {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = () => {
    if (!isDeleting) {
      onOpenChange(false);
    }
  };

  const handleDelete = async () => {
    if (!category) {
      toast.error("No category selected");
      return;
    }

    setIsDeleting(true);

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

      // Delete category
      await deleteCategory(category._id, tokenValue);

      toast.success(`"${category.name}" deleted successfully!`);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to delete category. Please try again.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!category) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Delete Category
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Warning Alert */}
          <Alert variant="destructive">
            <AlertDescription>
              You are about to permanently delete the category{" "}
              <strong>&quot;{category.name}&quot;</strong>.
            </AlertDescription>
          </Alert>

          {/* Category Information */}
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--brand-charcoal)]/60">Category Name:</span>
                <span className="font-medium">{category.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--brand-charcoal)]/60">Associated Listings:</span>
                <span className="font-medium">
                  {category.listingCount} {category.listingCount === 1 ? "listing" : "listings"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--brand-charcoal)]/60">Status:</span>
                <span className="font-medium">
                  {category.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* Confirmation Text */}
          <p className="text-sm text-[var(--brand-charcoal)]/70">
            Are you sure you want to delete this category? This action is permanent and cannot be reversed.
          </p>
        </div>

        {/* Footer Buttons */}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4" />
                Confirm Delete
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
