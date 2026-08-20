import type { AssignmentStatus, OfferStatus, OrderStatus } from "@/features/marketplace/types";

const orderColors: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  assigned: "bg-blue-100 text-blue-800",
  picked_up: "bg-violet-100 text-violet-800",
  in_transit: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  early_canceled: "bg-slate-100 text-slate-600",
};

const offerColors: Record<OfferStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  countered: "bg-orange-100 text-orange-800",
  accepted: "bg-emerald-100 text-emerald-800",
  blocked: "bg-red-100 text-red-700",
  withdrawn: "bg-slate-100 text-slate-600",
  closed: "bg-slate-100 text-slate-600",
};

const assignmentColors: Record<AssignmentStatus, string> = {
  assigned: "bg-blue-100 text-blue-800",
  picked_up: "bg-violet-100 text-violet-800",
  in_transit: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  merchant_cancel: "bg-red-100 text-red-700",
  driver_cancel: "bg-red-100 text-red-700",
};

type StatusBadgeProps = {
  status: OrderStatus | OfferStatus | AssignmentStatus;
  label?: string;
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const className =
    orderColors[status as OrderStatus] ??
    offerColors[status as OfferStatus] ??
    assignmentColors[status as AssignmentStatus] ??
    "bg-slate-100 text-slate-700";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}
