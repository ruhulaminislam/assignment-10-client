"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getAdminCategories, type AdminCategory } from "@/lib/api";
import { AdminCategoriesGrid } from "./admin-categories-grid";
import { CreateCategoryDialog } from "./create-category-dialog";
import { UpdateCategoryDialog } from "./update-category-dialog";
import { DeleteCategoryDialog } from "./delete-category-dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function AdminCategoriesContent(): React.JSX.Element {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<AdminCategory | null>(null);

  const fetchCategories = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get authentication token for admin access
      const tokenResponse = (await authClient.$fetch("/token", {
        method: "GET",
      })) as {
        data?: { token?: unknown } | null;
        error?: { status?: number; message?: string } | null;
      };

      const tokenValue = tokenResponse.data?.token;
      const token = typeof tokenValue === "string" ? tokenValue : undefined;

      if (!token) {
        throw new Error("Authentication token not available");
      }

      // Fetch categories with listing counts for admin
      const data = await getAdminCategories(token);
      setCategories(data);
      setIsLoading(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load categories. Please try again.";
      setError(message);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      await fetchCategories();
    }

    if (!cancelled) {
      loadCategories();
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreateSuccess = () => {
    // Refresh the categories list after successful creation
    fetchCategories();
  };

  const handleUpdateClick = (category: AdminCategory) => {
    setSelectedCategory(category);
    setIsUpdateDialogOpen(true);
  };

  const handleUpdateSuccess = () => {
    // Refresh the categories list after successful update
    fetchCategories();
  };

  const handleDeleteClick = (category: AdminCategory) => {
    setSelectedCategory(category);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteSuccess = () => {
    // Refresh the categories list after successful deletion
    fetchCategories();
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8">
        <div className="flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-sage)] border-t-[var(--brand-pine)]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8">
        <p className="text-center text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            {categories.length === 0
              ? "No categories found"
              : `${categories.length} ${categories.length === 1 ? "category" : "categories"}`}
          </p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
        >
          <Plus className="h-4 w-4" />
          Create Category
        </Button>
      </div>

      {/* Categories Grid or Empty State */}
      {categories.length === 0 ? (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-12 text-center">
          <p className="text-[var(--brand-charcoal)]/60">
            No categories found. Create your first category to get started.
          </p>
        </div>
      ) : (
        <AdminCategoriesGrid
          categories={categories}
          onUpdate={handleUpdateClick}
          onDelete={handleDeleteClick}
        />
      )}

      {/* Create Category Dialog */}
      <CreateCategoryDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSuccess={handleCreateSuccess}
      />

      {/* Update Category Dialog */}
      <UpdateCategoryDialog
        open={isUpdateDialogOpen}
        onOpenChange={setIsUpdateDialogOpen}
        onSuccess={handleUpdateSuccess}
        category={selectedCategory}
      />

      {/* Delete Category Dialog */}
      <DeleteCategoryDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onSuccess={handleDeleteSuccess}
        category={selectedCategory}
      />
    </div>
  );
}
