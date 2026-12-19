import type { AdminCategory } from "@/lib/api";
import { AdminCategoryCard } from "./admin-category-card";

interface AdminCategoriesGridProps {
  categories: AdminCategory[];
  onUpdate: (category: AdminCategory) => void;
  onDelete: (category: AdminCategory) => void;
}

export function AdminCategoriesGrid({
  categories,
  onUpdate,
  onDelete,
}: AdminCategoriesGridProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {categories.map((category) => (
        <AdminCategoryCard
          key={category._id}
          category={category}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
