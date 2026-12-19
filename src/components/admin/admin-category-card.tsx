import Image from "next/image";
import type { AdminCategory } from "@/lib/api";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

interface AdminCategoryCardProps {
  category: AdminCategory;
  onUpdate: (category: AdminCategory) => void;
  onDelete: (category: AdminCategory) => void;
}

export function AdminCategoryCard({
  category,
  onUpdate,
  onDelete,
}: AdminCategoryCardProps): React.JSX.Element {
  const canDelete = category.listingCount === 0;

  return (
    <Card className="flex flex-col overflow-hidden">
      {/* Category Image */}
      <div className="relative h-40 w-full overflow-hidden bg-[var(--brand-sage)]/20">
        <Image
          src={category.image}
          alt={category.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
        />
      </div>

      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-1">{category.name}</CardTitle>
          <Badge
            variant={category.isActive ? "default" : "secondary"}
            className={
              category.isActive
                ? "bg-green-100 text-green-800 hover:bg-green-100"
                : "bg-gray-100 text-gray-800 hover:bg-gray-100"
            }
          >
            {category.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">
          {category.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-grow">
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          {category.listingCount}{" "}
          {category.listingCount === 1 ? "listing" : "listings"}
        </p>
      </CardContent>

      <CardFooter className="gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onUpdate(category)}
        >
          <Pencil className="h-3.5 w-3.5" />
          Update
        </Button>
        {canDelete && (
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => onDelete(category)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
