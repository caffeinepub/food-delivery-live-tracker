import { Link, useSearch } from "@tanstack/react-router";
import { CheckCircle2, MapPin, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PaymentSuccess() {
  const search = useSearch({ from: "/payment-success" }) as { orderId?: string };
  const orderId = search?.orderId;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-success" />
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-3">
          Order Confirmed!
        </h1>
        <p className="text-muted-foreground text-lg mb-2">
          Thank you for your order. We're getting started on it right away.
        </p>

        {orderId && (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary rounded-xl mt-2 mb-8">
            <span className="text-sm text-muted-foreground">Order ID:</span>
            <span className="font-semibold text-foreground font-mono">#{orderId}</span>
          </div>
        )}

        {!orderId && <div className="mb-8" />}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {orderId && (
            <Button asChild className="gap-2">
              <Link to="/track" search={{ orderId }}>
                <MapPin className="w-4 h-4" />
                Track Order
              </Link>
            </Button>
          )}
          <Button asChild variant={orderId ? "outline" : "default"} className="gap-2">
            <Link to="/menu">
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
              {!orderId && <ArrowRight className="w-4 h-4" />}
            </Link>
          </Button>
        </div>

        <div className="mt-10 p-4 bg-card rounded-2xl border border-border shadow-card">
          <p className="text-sm text-muted-foreground">
            🍽️ Estimated delivery time: <span className="font-semibold text-foreground">25–40 minutes</span>
          </p>
        </div>
      </div>
    </div>
  );
}
