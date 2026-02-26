import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  MapPin,
  RefreshCw,
  ChevronRight,
  Package,
  Loader2,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { OrderStatus } from "../backend";
import {
  useGetMyOrders,
  useGetAllOrders,
  useUpdateOrderStatus,
  useIsCallerAdmin,
} from "../hooks/useQueries";
import OrderStatusStepper from "../components/OrderStatusStepper";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const statusLabels: Record<OrderStatus, string> = {
  [OrderStatus.orderPlaced]: "Order Placed",
  [OrderStatus.preparing]: "Preparing",
  [OrderStatus.outForDelivery]: "Out for Delivery",
  [OrderStatus.delivered]: "Delivered",
  [OrderStatus.paid]: "Paid",
};

const nextStatusMap: Partial<Record<OrderStatus, OrderStatus>> = {
  [OrderStatus.orderPlaced]: OrderStatus.preparing,
  [OrderStatus.preparing]: OrderStatus.outForDelivery,
  [OrderStatus.outForDelivery]: OrderStatus.delivered,
};

const statusVariant: Record<OrderStatus, string> = {
  [OrderStatus.orderPlaced]:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  [OrderStatus.preparing]:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  [OrderStatus.outForDelivery]:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  [OrderStatus.delivered]:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  [OrderStatus.paid]:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

export default function OrderTracking() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: myOrders, isLoading: myOrdersLoading } = useGetMyOrders();
  const { data: allOrders, isLoading: allOrdersLoading } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const orders = isAdmin ? allOrders : myOrders;
  const isLoading = isAdmin ? allOrdersLoading : myOrdersLoading;

  const selectedOrder =
    orders?.find((o) => o.id === selectedOrderId) ?? orders?.[0] ?? null;

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
          <LogIn className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="font-display text-2xl text-foreground mb-2">
          Sign in to track orders
        </h2>
        <p className="text-muted-foreground mb-6">
          You need to be signed in to view your order history and track deliveries.
        </p>
        <Button asChild>
          <Link to="/menu">Browse Menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <MapPin className="w-6 h-6 text-primary" />
        <h1 className="font-display text-3xl text-foreground">
          {isAdmin ? "All Orders" : "Track Your Orders"}
        </h1>
        {isAdmin && (
          <span className="flex items-center gap-1 px-2.5 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <div className="lg:col-span-2">
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      ) : !orders || orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground text-lg mb-1">No orders yet</h3>
          <p className="text-muted-foreground text-sm mb-5">
            {isAdmin
              ? "No orders have been placed yet."
              : "You haven't placed any orders yet."}
          </p>
          <Button asChild>
            <Link to="/menu">Order Now</Link>
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order List */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground mb-3">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </p>
            {orders.map((order) => {
              const isSelected =
                (selectedOrderId ?? orders[0]?.id) === order.id;
              return (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
                    isSelected
                      ? "border-primary bg-primary/5 shadow-card"
                      : "border-border bg-card hover:border-primary/40 hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-foreground text-sm">
                      Order #{order.id}
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 transition-colors ${
                        isSelected ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusVariant[order.status]}`}
                  >
                    {statusLabels[order.status]}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"} · $
                    {(Number(order.totalPrice) / 100).toFixed(2)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Order Detail */}
          {selectedOrder && (
            <div className="lg:col-span-2 space-y-5">
              <div className="bg-card rounded-2xl border border-border shadow-card p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="font-display text-xl text-foreground">
                      Order #{selectedOrder.id}
                    </h2>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1.5 ${statusVariant[selectedOrder.status]}`}
                    >
                      {statusLabels[selectedOrder.status]}
                    </span>
                  </div>
                  <span className="font-bold text-xl text-foreground">
                    ${(Number(selectedOrder.totalPrice) / 100).toFixed(2)}
                  </span>
                </div>

                <OrderStatusStepper status={selectedOrder.status} />

                {isAdmin && nextStatusMap[selectedOrder.status] && (
                  <div className="mt-6 pt-5 border-t border-border">
                    <Button
                      onClick={() =>
                        updateStatus.mutate({
                          orderId: selectedOrder.id,
                          status: nextStatusMap[selectedOrder.status]!,
                        })
                      }
                      disabled={updateStatus.isPending}
                      className="gap-2"
                    >
                      {updateStatus.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      Advance to &quot;
                      {statusLabels[nextStatusMap[selectedOrder.status]!]}&quot;
                    </Button>
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="bg-card rounded-2xl border border-border shadow-card p-6">
                <h3 className="font-semibold text-foreground mb-4">Items Ordered</h3>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center text-sm py-1.5 border-b border-border last:border-0"
                    >
                      <span className="text-foreground">{item.menuItemId}</span>
                      <span className="text-muted-foreground">
                        × {Number(item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
