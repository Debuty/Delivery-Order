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
    status === "completed"
      ? 3
      : status === "in_progress"
        ? 2
        : status === "accepted"
          ? 1
          : 0;

  const steps = [
    {
      key: "assigned",
      label: t("marketplace.merchant.orderDetails.progress.assigned"),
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
      done: stage > stepNumber || (status === "completed" && stepNumber === 3),
      active:
        stage === stepNumber &&
        status !== "completed" &&
        status !== "cancelled",
    };
  });
}

function statusHeadlineKey(status: OrderStatus): string {
  switch (status) {
    case "accepted":
      return "marketplace.merchant.orderDetails.assigned.waitingPickup";
    case "in_progress":
      return "marketplace.merchant.orderDetails.assigned.inTransit";
    case "completed":
      return "marketplace.merchant.orderDetails.assigned.completed";
    case "cancelled":
      return "marketplace.merchant.orderDetails.assigned.cancelled";
    default:
      return "marketplace.merchant.orderDetails.assigned.waitingPickup";
  }
}

export function AssignedOrderPanel({
  order,
  acceptedBid,
}: AssignedOrderPanelProps) {
  const { t, i18n } = useTranslation();
  const steps = buildProgressSteps(order.status, t);
  const assignedAt = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(acceptedBid.createdAt));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("marketplace.merchant.orderDetails.assigned.title")}
        </h2>
        <StatusBadge status={order.status} />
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

        {order.status === "cancelled" ? (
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

            {order.status === "accepted" ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {t(
                  "marketplace.merchant.orderDetails.assigned.waitingPickupHint",
                )}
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
