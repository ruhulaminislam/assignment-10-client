import { CategoryHeader } from "@/components/categories/category-header";
import { ListingsGrid } from "@/components/listings/listings-grid";

export const metadata = {
  title: "Category | Bechedaw.com",
  description: "Browse listings in this category on Bechedaw.com.",
};

interface CategoryPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    location?: string;
    page?: string;
  }>;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps): Promise<React.JSX.Element> {
  const { id: categoryId } = await params;
  const categoryParams = await searchParams;

  // Build params with category pre-filled
  const gridParams = {
    ...categoryParams,
    category: categoryId,
  };

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Category Header */}
      <CategoryHeader categoryId={categoryId} />

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Listings Grid */}
        <ListingsGrid params={gridParams} />
      </div>
    </main>
  );
}
