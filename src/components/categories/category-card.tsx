import Link from "next/link";
import Image from "next/image";
import type { PublicCategory } from "@/lib/api";

interface CategoryCardProps {
  category: PublicCategory;
}

export function CategoryCard({ category }: CategoryCardProps): React.JSX.Element {
  return (
    <Link
      href={`/listings?category=${category._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-[var(--brand-sage)] bg-white transition-all duration-150 hover:border-[var(--brand-pine)]/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
    >
      {/* Category Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-sage)]">
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-150 group-hover:scale-[1.03]"
        />
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h2
          className="text-lg font-semibold"
          style={{
            fontFamily: "var(--font-heading)",
            color: "var(--brand-charcoal)",
          }}
        >
          {category.name}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          {category.description}
        </p>
        <span className="mt-auto pt-2 text-sm font-medium text-[var(--brand-pine)] group-hover:text-[var(--brand-copper)] transition-colors duration-150">
          Browse listings →
        </span>
      </div>
    </Link>
  );
}
