import { Link } from "@tanstack/react-router";
import { XCircle, RefreshCw, ShoppingCart, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const failureReasons = [
  "Insufficient funds or card declined",
  "Incorrect card details entered",
  "Card expired or not supported",
  "Payment cancelled by user",
];

export default function PaymentFailure() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        {/* Failure Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
            <XCircle className="w-10 h-10 text-destructive" />
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-3">
          Payment Failed
        </h1>
        <p className="text-muted-foreground text-lg mb-8">
          We couldn't process your payment. Don't worry — your cart is still saved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
          <Button asChild className="gap-2">
            <Link to="/checkout">
              <RefreshCw className="w-4 h-4" />
              Try Again
            </Link>
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link to="/cart">
              <ShoppingCart className="w-4 h-4" />
              View Cart
            </Link>
          </Button>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-card p-5 text-left">
          <div className="flex items-center gap-2 mb-3">
            <HelpCircle className="w-4 h-4 text-muted-foreground" />
            <p className="text-sm font-semibold text-foreground">Common reasons for failure</p>
          </div>
          <ul className="space-y-2">
            {failureReasons.map((reason, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-1.5 flex-shrink-0" />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
