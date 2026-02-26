import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CreditCard, Loader2, ShoppingBag, ArrowLeft, Receipt } from "lucide-react";
import {
  useGetCart,
  useGetMenuItems,
  useCheckout,
  useIsCallerAdmin,
} from "../hooks/useQueries";
import { useActor } from "../hooks/useActor";
import PaymentSetup from "../components/PaymentSetup";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { ShoppingItem } from "../backend";

type CheckoutSession = { id: string; url: string };

export default function Checkout() {
  const { data: cartItems } = useGetCart();
  const { data: menuItems } = useGetMenuItems();
  const { data: isAdmin } = useIsCallerAdmin();
  const { actor } = useActor();
  const checkout = useCheckout();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const getMenuItem = (menuItemId: string) =>
    menuItems?.find((item) => item.id === menuItemId);

  const subtotal =
    cartItems?.reduce((sum, cartItem) => {
      const menuItem = getMenuItem(cartItem.menuItemId);
      if (!menuItem) return sum;
      return sum + (Number(menuItem.price) / 100) * Number(cartItem.quantity);
    }, 0) ?? 0;

  const deliveryFee = subtotal > 0 ? 2.99 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!actor || !cartItems || cartItems.length === 0) return;
    setIsProcessing(true);
    try {
      const order = await checkout.mutateAsync();
      const shoppingItems: ShoppingItem[] = cartItems.map((cartItem) => {
        const menuItem = getMenuItem(cartItem.menuItemId);
        return {
          productName: menuItem?.name ?? cartItem.menuItemId,
          productDescription: menuItem?.description ?? "",
          priceInCents: menuItem?.price ?? 0n,
          quantity: cartItem.quantity,
          currency: "usd",
        };
      });

      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const result = await actor.createCheckoutSession(
        shoppingItems,
        `${baseUrl}/payment-success?orderId=${order.id}`,
        `${baseUrl}/payment-failure`
      );
      const session = JSON.parse(result) as CheckoutSession;
      if (!session?.url) throw new Error("Stripe session missing url");
      window.location.href = session.url;
    } catch (err) {
      console.error("Checkout failed:", err);
      toast.error("Checkout failed. Please try again.");
      setIsProcessing(false);
    }
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="font-display text-2xl text-foreground mb-2">Nothing to checkout</h2>
        <p className="text-muted-foreground mb-6">Your cart is empty. Add some items first.</p>
        <Button asChild>
          <Link to="/menu">Browse Menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Button variant="ghost" size="icon" asChild className="rounded-xl">
          <Link to="/cart">
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Receipt className="w-6 h-6 text-primary" />
          <h1 className="font-display text-3xl text-foreground">Checkout</h1>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-card p-6 mb-6">
        <h2 className="font-semibold text-foreground mb-4">Order Summary</h2>
        <div className="space-y-3">
          {cartItems.map((cartItem) => {
            const menuItem = getMenuItem(cartItem.menuItemId);
            const itemTotal = menuItem
              ? ((Number(menuItem.price) / 100) * Number(cartItem.quantity)).toFixed(2)
              : "0.00";
            return (
              <div
                key={cartItem.menuItemId}
                className="flex justify-between items-center text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
                    {Number(cartItem.quantity)}
                  </span>
                  <span className="text-foreground">
                    {menuItem?.name ?? cartItem.menuItemId}
                  </span>
                </div>
                <span className="font-medium text-foreground">${itemTotal}</span>
              </div>
            );
          })}
        </div>

        <Separator className="my-4" />

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Delivery fee</span>
            <span className="font-medium">${deliveryFee.toFixed(2)}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span className="text-primary">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="mb-4 flex justify-end">
          <PaymentSetup />
        </div>
      )}

      <Button
        onClick={handleCheckout}
        disabled={isProcessing || checkout.isPending}
        className="w-full h-12 text-base gap-2"
      >
        {isProcessing || checkout.isPending ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing…
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            Pay ${total.toFixed(2)} with Stripe
          </>
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground mt-3">
        Secured by Stripe. Your payment info is never stored on our servers.
      </p>
    </div>
  );
}
