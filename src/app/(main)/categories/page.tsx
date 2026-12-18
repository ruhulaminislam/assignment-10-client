import { getCategories } from "@/lib/api";
import { CategoryCard } from "@/components/categories/category-card";

export const metadata = {
  title: "Categories | Bechedaw.com",
  description:
    "Explore all product categories on Bechedaw.com and browse pre-owned goods by category.",
};

export default async function CategoriesPage(): Promise<React.JSX.Element> {
  const categories = await getCategories();

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Page Header */}
      <section className="bg-[var(--brand-sage)]/30 py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight mb-3"
              style={{
                fontFamily: "var(--font-heading)",
                color: "var(--brand-charcoal)",
              }}
            >
              Explore Categories
            </h1>
            <p className="text-lg text-[var(--brand-charcoal)]/70 leading-relaxed">
              Browse pre-owned goods from verified sellers across every
              marketplace category.
            </p>
          </div>
        </div>
      </section>

      {/* Category Grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {categories.length === 0 ? (
          <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-12 text-center">
            <h2
              className="text-lg font-semibold mb-2"
              style={{ color: "var(--brand-charcoal)" }}
            >
              No categories yet
            </h2>
            <p className="text-sm text-[var(--brand-charcoal)]/70 max-w-sm mx-auto">
              Categories will appear here once they are added to the
              marketplace.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
