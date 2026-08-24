"use client";

import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import type { Offer, Order, OrderStatus } from "@/features/marketplace/types";
import {
  CheckIcon,
  ClockIcon,
  PackageIcon,
  PriceIcon,
  UserIcon,
} from "@/shared/icons";

type AssignedOrderPanelProps = {
  order: Order;
  acceptedBid: Offer;
  assignmentId: number | null;
  canceling?: boolean;
  onCancelAssignment?: () => void;
};

type ProgressStep = {
  key: string;
  label: string;
  done: boolean;
  active: boolean;
};

function buildProgressSteps(
  status: OrderStatus,
  t: (key: string) => string,
): ProgressStep[] {
  const stage =
    status === "delivered"
      ? 4
      : status === "in_transit"
        ? 3
        : status === "picked_up"
          ? 2
          : status === "assigned"
            ? 1
            : 0;

  const steps = [
    {
      key: "assigned",
      label: t("marketplace.merchant.orderDetails.progress.assigned"),
    },
    {
      key: "pickedUp",
      label: t("marketplace.merchant.orderDetails.progress.pickedUp"),
    },
    {
      key: "inTransit",
      label: t("marketplace.merchant.orderDetails.progress.inTransit"),
    },
    {
      key: "delivered",
      label: t("marketplace.merchant.orderDetails.progress.delivered"),
    },
  ];

  return steps.map((step, index) => {
    const stepNumber = index + 1;
    return {
      ...step,
      done: stage > stepNumber || (status === "delivered" && stepNumber === 4),
      active:
        stage === stepNumber &&
        status !== "delivered" &&
        status !== "early_canceled",
    };
  });
}

function statusHeadlineKey(status: OrderStatus): string {
  switch (status) {
    case "assigned":
      return "marketplace.merchant.orderDetails.assigned.waitingPickup";
    case "picked_up":
      return "marketplace.merchant.orderDetails.assigned.pickedUp";
    case "in_transit":
      return "marketplace.merchant.orderDetails.assigned.inTransit";
    case "delivered":
      return "marketplace.merchant.orderDetails.assigned.completed";
    case "early_canceled":
      return "marketplace.merchant.orderDetails.assigned.cancelled";
    default:
      return "marketplace.merchant.orderDetails.assigned.waitingPickup";
  }
}

export function AssignedOrderPanel({
  order,
  acceptedBid,
  assignmentId,
  canceling = false,
  onCancelAssignment,
}: AssignedOrderPanelProps) {
  const { t, i18n } = useTranslation();
  const steps = buildProgressSteps(order.status, t);
  
  const assignedAt = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(acceptedBid.createdAt));

  const canCancelAssignment =
    Boolean(assignmentId) &&
    Boolean(onCancelAssignment) &&
    (order.status === "assigned" ||
      order.status === "picked_up" ||
      order.status === "in_transit");

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("marketplace.merchant.orderDetails.assigned.title")}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          {canCancelAssignment ? (
            <button
              type="button"
              disabled={canceling}
              onClick={onCancelAssignment}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
            >
              {t("marketplace.merchant.orderDetails.cancelAssignment")}
            </button>
          ) : null}
        </div>
      </div>

      <article className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
        <div className="border-b border-violet-100 bg-violet-50 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
            {t("marketplace.merchant.orderDetails.assigned.eyebrow")}
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {t("marketplace.merchant.orderDetails.assigned.headline", {
              name:
                acceptedBid.driverName ||
                t("marketplace.merchant.orderDetails.carrier"),
            })}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {t(statusHeadlineKey(order.status))}
          </p>
        </div>

        <div className="grid gap-4 px-5 py-5 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <UserIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {t("marketplace.merchant.orderDetails.carrier")}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {acceptedBid.driverName ||
                  t("marketplace.merchant.orderDetails.carrier")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <PriceIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {t("marketplace.merchant.orderDetails.agreedPrice")}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                ${acceptedBid.proposedPrice.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <ClockIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {t("marketplace.merchant.orderDetails.assignedAt")}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {assignedAt}
              </p>
            </div>
          </div>
        </div>

        {order.status === "early_canceled" ? (
          <div className="mx-5 mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {t("marketplace.merchant.orderDetails.assigned.cancelledBody")}
          </div>
        ) : (
          <div className="border-t border-slate-100 px-5 py-5">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {t("marketplace.merchant.orderDetails.progress.title")}
            </p>
            <ol className="space-y-3">
              {steps.map((step) => (
                <li key={step.key} className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      step.done
                        ? "bg-emerald-100 text-emerald-700"
                        : step.active
                          ? "bg-violet-600 text-white"
                          : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {step.done ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : step.active ? (
                      <PackageIcon className="h-4 w-4" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-current" />
                    )}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        step.done || step.active
                          ? "text-slate-900"
                          : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.active ? (
                      <p className="text-xs text-violet-600">
                        {t(
                          "marketplace.merchant.orderDetails.progress.current",
                        )}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>

            {order.status === "assigned" ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {t(
                  "marketplace.merchant.orderDetails.assigned.waitingPickupHint",
                )}
              </p>
            ) : null}

            {order.status === "picked_up" ? (
              <p className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-800">
                {t("marketplace.merchant.orderDetails.assigned.pickedUpHint")}
              </p>
            ) : null}

            {acceptedBid.deliveryNotes ? (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <span className="font-semibold text-slate-800">
                  {t("marketplace.merchant.orderDetails.carrierNotes")}:{" "}
                </span>
                {acceptedBid.deliveryNotes}
              </p>
            ) : null}
          </div>
        )}
      </article>
    </section>
  );
}
