import { useState } from "react";
import { Settings, Loader2, CreditCard, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useIsStripeConfigured, useSetStripeConfiguration } from "../hooks/useQueries";

export default function PaymentSetup() {
  const { data: isConfigured } = useIsStripeConfigured();
  const setConfig = useSetStripeConfiguration();
  const [open, setOpen] = useState(false);
  const [secretKey, setSecretKey] = useState("");
  const [countries, setCountries] = useState("US, CA, GB");

  if (isConfigured) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allowedCountries = countries.split(",").map((c) => c.trim()).filter(Boolean);
    await setConfig.mutateAsync({ secretKey, allowedCountries });
    setOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2 border-warning text-warning hover:bg-warning/10"
      >
        <Settings className="w-4 h-4" />
        Configure Stripe
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-primary" />
              </div>
              <DialogTitle className="text-xl font-display">Stripe Configuration</DialogTitle>
            </div>
            <DialogDescription>
              Configure your Stripe payment settings to enable checkout.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="secretKey">Stripe Secret Key</Label>
              <Input
                id="secretKey"
                type="password"
                placeholder="sk_live_..."
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                className="h-11 font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="countries">Allowed Countries</Label>
              <Input
                id="countries"
                placeholder="US, CA, GB, AU"
                value={countries}
                onChange={(e) => setCountries(e.target.value)}
                className="h-11"
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated ISO country codes
              </p>
            </div>
            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!secretKey.trim() || setConfig.isPending}
                className="flex-1"
              >
                {setConfig.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Saving…
                  </>
                ) : (
                  "Save Configuration"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
