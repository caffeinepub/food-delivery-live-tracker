import { useState } from "react";
import { ShoppingCart, Check, Loader2, Plus, UtensilsCrossed } from "lucide-react";
import { MenuItem, Category } from "../backend";
import { useAddToCart } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";
import { getProductImage } from "../constants/productImages";

interface MenuItemCardProps {
  item: MenuItem;
  onRemove?: (id: string) => void;
  isAdmin?: boolean;
}

const categoryLabels: Record<string, string> = {
  [Category.burgers]: "Burger",
  [Category.pizza]: "Pizza",
  [Category.drinks]: "Drink",
  [Category.desserts]: "Dessert",
  [Category.sweets]: "Sweet",
  [Category.snacks]: "Snack",
};

const categoryColors: Record<string, string> = {
  [Category.burgers]: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  [Category.pizza]: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  [Category.drinks]: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  [Category.desserts]: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  [Category.sweets]: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  [Category.snacks]: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

const categoryPlaceholderBg: Record<string, string> = {
  [Category.burgers]: "bg-amber-50 dark:bg-amber-950/20",
  [Category.pizza]: "bg-red-50 dark:bg-red-950/20",
  [Category.drinks]: "bg-blue-50 dark:bg-blue-950/20",
  [Category.desserts]: "bg-pink-50 dark:bg-pink-950/20",
  [Category.sweets]: "bg-yellow-50 dark:bg-yellow-950/20",
  [Category.snacks]: "bg-orange-50 dark:bg-orange-950/20",
};

/**
 * Normalize a category value that may come back from the ICP SDK as either
 * a plain string ("sweets"), a TypeScript enum value, or a variant object
 * ({ __kind__: "sweets" } or { sweets: null }).
 */
function normalizeCategoryValue(cat: unknown): string {
  if (typeof cat === "string") return cat;
  if (cat && typeof cat === "object") {
    if ("__kind__" in cat && typeof (cat as Record<string, unknown>).__kind__ === "string") {
      return (cat as Record<string, unknown>).__kind__ as string;
    }
    const keys = Object.keys(cat as object);
    if (keys.length > 0) return keys[0];
  }
  return String(cat);
}

export default function MenuItemCard({ item, onRemove, isAdmin }: MenuItemCardProps) {
  const addToCart = useAddToCart();
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleAddToCart = async () => {
    try {
      await addToCart.mutateAsync({ menuItemId: item.id, quantity: 1n });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  const price = (Number(item.price) / 100).toFixed(2);
  const normalizedCategory = normalizeCategoryValue(item.category);
  const categoryLabel = categoryLabels[normalizedCategory] ?? normalizedCategory;
  const categoryColor =
    categoryColors[normalizedCategory] ??
    "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
  const placeholderBg =
    categoryPlaceholderBg[normalizedCategory] ?? "bg-muted";

  const productImage = getProductImage(item.name);
  const showImage = !!productImage && !imgError;

  return (
    <div className="group bg-card rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-all duration-200 overflow-hidden flex flex-col">
      {/* Product Image or Placeholder */}
      {showImage ? (
        <div className="relative w-full aspect-[4/3] overflow-hidden">
          <img
            src={productImage}
            alt={item.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      ) : (
        <div
          className={`w-full aspect-[4/3] flex items-center justify-center ${placeholderBg}`}
        >
          <UtensilsCrossed className="w-12 h-12 text-muted-foreground/30" />
        </div>
      )}

      <div className="p-5 flex flex-col flex-1 gap-3">
        {/* Category Badge */}
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryColor}`}
          >
            {categoryLabel}
          </span>
          {isAdmin && onRemove && (
            <button
              onClick={() => onRemove(item.id)}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              Remove
            </button>
          )}
        </div>

        {/* Name & Description */}
        <div className="flex-1">
          <h3 className="font-semibold text-foreground text-base leading-snug mb-1">
            {item.name}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {item.description}
          </p>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xl font-bold text-foreground">${price}</span>
          <Button
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
            size="sm"
            className={`gap-1.5 transition-all ${added ? "bg-success hover:bg-success text-success-foreground" : ""}`}
          >
            {addToCart.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : added ? (
              <Check className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {added ? "Added!" : "Add to Cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}
