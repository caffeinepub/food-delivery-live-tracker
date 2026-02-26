import { Link } from "@tanstack/react-router";
import { ShoppingCart, ArrowRight, ShoppingBag, Loader2 } from "lucide-react";
import { useGetCart, useGetMenuItems } from "../hooks/useQueries";
import CartItemRow from "../components/CartItemRow";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

export default function Cart() {
  const { data: cartItems, isLoading: cartLoading } = useGetCart();
  const { data: menuItems, isLoading: menuLoading } = useGetMenuItems();

  const isLoading = cartLoading || menuLoading;

  const getMenuItem = (menuItemId: string) =>
    menuItems?.find((item) => item.id === menuItemId);

  const subtotal = cartItems?.reduce((sum, cartItem) => {
    const menuItem = getMenuItem(cartItem.menuItemId);
    if (!menuItem) return sum;
    return sum + (Number(menuItem.price) / 100) * Number(cartItem.quantity);
  }, 0) ?? 0;

  const deliveryFee = subtotal > 0 ? 2.99 : 0;
  const total = subtotal + deliveryFee;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-8 w-40 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-5">
            <ShoppingBag className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="font-display text-2xl text-foreground mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">
            Looks like you haven't added anything yet. Browse our menu to get started.
          </p>
          <Button asChild>
            <Link to="/menu">
              Browse Menu
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <ShoppingCart className="w-6 h-6 text-primary" />
        <h1 className="font-display text-3xl text-foreground">Your Cart</h1>
        <span className="ml-1 px-2.5 py-0.5 bg-primary/10 text-primary text-sm font-medium rounded-full">
          {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-2xl border border-border shadow-card px-5">
            {cartItems.map((cartItem) => (
              <CartItemRow
                key={cartItem.menuItemId}
                cartItem={cartItem}
                menuItem={getMenuItem(cartItem.menuItemId)}
              />
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-2xl border border-border shadow-card p-5 sticky top-24">
            <h2 className="font-semibold text-foreground text-lg mb-4">Order Summary</h2>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery fee</span>
                <span className="font-medium text-foreground">${deliveryFee.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-bold text-xl text-foreground">${total.toFixed(2)}</span>
              </div>
            </div>

            <Button asChild className="w-full mt-5 h-11 gap-2">
              <Link to="/checkout">
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>

            <Button asChild variant="ghost" className="w-full mt-2 text-muted-foreground">
              <Link to="/menu">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
