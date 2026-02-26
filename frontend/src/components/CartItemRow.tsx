import { Minus, Plus, Trash2, Loader2 } from "lucide-react";
import { CartItem, MenuItem } from "../backend";
import { useUpdateCartItem, useRemoveCartItem } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";

interface CartItemRowProps {
  cartItem: CartItem;
  menuItem: MenuItem | undefined;
}

export default function CartItemRow({ cartItem, menuItem }: CartItemRowProps) {
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();

  const quantity = Number(cartItem.quantity);
  const price = menuItem ? Number(menuItem.price) / 100 : 0;
  const subtotal = (price * quantity).toFixed(2);

  const handleIncrement = () => {
    updateCartItem.mutate({ menuItemId: cartItem.menuItemId, quantity: BigInt(quantity + 1) });
  };

  const handleDecrement = () => {
    if (quantity <= 1) {
      removeCartItem.mutate(cartItem.menuItemId);
    } else {
      updateCartItem.mutate({ menuItemId: cartItem.menuItemId, quantity: BigInt(quantity - 1) });
    }
  };

  const handleRemove = () => {
    removeCartItem.mutate(cartItem.menuItemId);
  };

  const isMutating = updateCartItem.isPending || removeCartItem.isPending;

  return (
    <div className="flex items-center gap-4 py-4 border-b border-border last:border-0">
      {/* Item Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground truncate">
          {menuItem?.name ?? cartItem.menuItemId}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5">
          ${price.toFixed(2)} each
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="w-8 h-8 rounded-lg"
          onClick={handleDecrement}
          disabled={isMutating}
        >
          {isMutating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Minus className="w-3.5 h-3.5" />
          )}
        </Button>
        <span className="w-8 text-center font-semibold text-foreground tabular-nums">
          {quantity}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="w-8 h-8 rounded-lg"
          onClick={handleIncrement}
          disabled={isMutating}
        >
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Subtotal */}
      <div className="w-20 text-right">
        <span className="font-semibold text-foreground">${subtotal}</span>
      </div>

      {/* Remove */}
      <Button
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        onClick={handleRemove}
        disabled={isMutating}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
