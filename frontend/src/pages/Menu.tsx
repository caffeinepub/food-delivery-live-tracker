import { useState } from "react";
import { Plus, Loader2, ChefHat, UtensilsCrossed } from "lucide-react";
import { Category } from "../backend";
import {
  useGetMenuItems,
  useAddMenuItem,
  useRemoveMenuItem,
  useIsCallerAdmin,
} from "../hooks/useQueries";
import MenuItemCard from "../components/MenuItemCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const categories = [
  { value: "all", label: "All Items" },
  { value: Category.burgers, label: "Burgers" },
  { value: Category.pizza, label: "Pizza" },
  { value: Category.drinks, label: "Drinks" },
  { value: Category.desserts, label: "Desserts" },
  { value: Category.sweets, label: "Sweets" },
  { value: Category.snacks, label: "Snacks" },
];

/**
 * Normalize a category value that may come back from the ICP SDK as either
 * a plain string ("sweets"), a TypeScript enum value, or a variant object
 * ({ __kind__: "sweets" } or { sweets: null }).
 */
function normalizeCategoryValue(cat: unknown): string {
  if (typeof cat === "string") return cat;
  if (cat && typeof cat === "object") {
    // Handle { __kind__: "sweets" }
    if ("__kind__" in cat && typeof (cat as Record<string, unknown>).__kind__ === "string") {
      return (cat as Record<string, unknown>).__kind__ as string;
    }
    // Handle { sweets: null } — take the first key
    const keys = Object.keys(cat as object);
    if (keys.length > 0) return keys[0];
  }
  return String(cat);
}

export default function Menu() {
  const { data: menuItems, isLoading } = useGetMenuItems();
  const { data: isAdmin } = useIsCallerAdmin();
  const addMenuItem = useAddMenuItem();
  const removeMenuItem = useRemoveMenuItem();

  const [activeCategory, setActiveCategory] = useState("all");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    price: "",
    category: Category.burgers,
  });

  const filteredItems =
    menuItems?.filter((item) => {
      if (activeCategory === "all") return true;
      const normalizedItemCategory = normalizeCategoryValue(item.category);
      const normalizedActiveCategory = normalizeCategoryValue(activeCategory);
      return normalizedItemCategory === normalizedActiveCategory;
    }) ?? [];

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceInCents = Math.round(parseFloat(newItem.price) * 100);
    await addMenuItem.mutateAsync({
      id: `item-${Date.now()}`,
      name: newItem.name,
      description: newItem.description,
      price: BigInt(priceInCents),
      category: newItem.category,
    });
    setNewItem({ name: "", description: "", price: "", category: Category.burgers });
    setAddDialogOpen(false);
  };

  const handleRemoveItem = (id: string) => {
    removeMenuItem.mutate(id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-card border-b border-border">
        <div className="absolute inset-0">
          <img
            src="/assets/generated/menu-hero-banner.dim_1440x480.png"
            alt="Delicious food"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-lg">
            <div className="flex items-center gap-2 mb-3">
              <UtensilsCrossed className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium text-primary uppercase tracking-wider">
                Fresh &amp; Delicious
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl text-white leading-tight mb-3">
              Order Your Favourite Food
            </h1>
            <p className="text-white/80 text-lg">
              Handcrafted meals delivered hot to your door. Browse our menu and order in minutes.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Tabs + Admin Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex gap-1 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-150 ${
                  activeCategory === cat.value
                    ? "bg-primary text-primary-foreground shadow-card"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2 shrink-0">
                  <Plus className="w-4 h-4" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-display text-xl">Add Menu Item</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddItem} className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label htmlFor="itemName">Name</Label>
                    <Input
                      id="itemName"
                      placeholder="e.g. Classic Cheeseburger"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="itemDesc">Description</Label>
                    <Input
                      id="itemDesc"
                      placeholder="Brief description of the item"
                      value={newItem.description}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="itemPrice">Price ($)</Label>
                      <Input
                        id="itemPrice"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="9.99"
                        value={newItem.price}
                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select
                        value={newItem.category}
                        onValueChange={(v) =>
                          setNewItem({ ...newItem, category: v as Category })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Category.burgers}>Burgers</SelectItem>
                          <SelectItem value={Category.pizza}>Pizza</SelectItem>
                          <SelectItem value={Category.drinks}>Drinks</SelectItem>
                          <SelectItem value={Category.desserts}>Desserts</SelectItem>
                          <SelectItem value={Category.sweets}>Sweets</SelectItem>
                          <SelectItem value={Category.snacks}>Snacks</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button type="submit" disabled={addMenuItem.isPending} className="w-full">
                    {addMenuItem.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Adding…
                      </>
                    ) : (
                      "Add to Menu"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Menu Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card rounded-2xl border border-border overflow-hidden">
                <Skeleton className="h-2 w-full" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="flex justify-between items-center pt-1">
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-9 w-28 rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <ChefHat className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground text-lg mb-1">No items found</h3>
            <p className="text-muted-foreground text-sm">
              {activeCategory === "all"
                ? "The menu is empty. Check back soon!"
                : "No items in this category yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                isAdmin={isAdmin}
                onRemove={isAdmin ? handleRemoveItem : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
