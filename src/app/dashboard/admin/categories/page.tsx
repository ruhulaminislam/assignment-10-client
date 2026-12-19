import { AdminCategoriesContent } from "@/components/admin/admin-categories-content";

export default function AdminCategoriesPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Categories
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Create, update, and manage product categories
        </p>
      </div>

      <AdminCategoriesContent />
    </div>
  );
}
