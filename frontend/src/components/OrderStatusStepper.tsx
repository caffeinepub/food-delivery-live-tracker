import { OrderStatus } from "../backend";
import { Package, ChefHat, Truck, CheckCircle2 } from "lucide-react";

interface OrderStatusStepperProps {
  status: OrderStatus;
}

const steps = [
  {
    key: OrderStatus.orderPlaced,
    label: "Order Placed",
    description: "We've received your order",
    icon: Package,
  },
  {
    key: OrderStatus.preparing,
    label: "Preparing",
    description: "Kitchen is working on it",
    icon: ChefHat,
  },
  {
    key: OrderStatus.outForDelivery,
    label: "Out for Delivery",
    description: "On the way to you",
    icon: Truck,
  },
  {
    key: OrderStatus.delivered,
    label: "Delivered",
    description: "Enjoy your meal!",
    icon: CheckCircle2,
  },
];

const statusOrder = [
  OrderStatus.orderPlaced,
  OrderStatus.preparing,
  OrderStatus.outForDelivery,
  OrderStatus.delivered,
];

function getStepIndex(status: OrderStatus): number {
  const idx = statusOrder.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export default function OrderStatusStepper({ status }: OrderStatusStepperProps) {
  const currentIndex = getStepIndex(status);

  return (
    <div className="w-full">
      {/* Desktop: Horizontal */}
      <div className="hidden sm:flex items-start justify-between relative">
        {/* Connector line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border mx-10" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-primary mx-10 transition-all duration-500"
          style={{ width: `calc(${(currentIndex / (steps.length - 1)) * 100}% - 5rem * ${currentIndex / (steps.length - 1)})` }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isPending = index > currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center gap-2 flex-1 relative z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isCompleted
                    ? "bg-primary border-primary text-primary-foreground shadow-card"
                    : isCurrent
                    ? "bg-primary/10 border-primary text-primary shadow-card"
                    : "bg-card border-border text-muted-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-center">
                <p
                  className={`text-sm font-semibold ${
                    isCompleted || isCurrent ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 hidden lg:block">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile: Vertical */}
      <div className="sm:hidden flex flex-col gap-0">
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isLast = index === steps.length - 1;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex gap-4">
              {/* Icon + Connector */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all duration-300 ${
                    isCompleted
                      ? "bg-primary border-primary text-primary-foreground"
                      : isCurrent
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-card border-border text-muted-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                {!isLast && (
                  <div
                    className={`w-0.5 flex-1 my-1 min-h-[1.5rem] transition-colors duration-300 ${
                      isCompleted ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>

              {/* Content */}
              <div className="pb-4 pt-1">
                <p
                  className={`text-sm font-semibold ${
                    isCompleted || isCurrent ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
