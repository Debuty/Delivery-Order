"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { DemoCourierOrder } from "@/features/marketplace/components/CourierMarketplace/types";
import {
  courierPlaceBidFormSchema,
  type CourierPlaceBidFormValues,
} from "@/features/marketplace/schemas";
import { CheckIcon } from "@/shared/icons";

type PlaceBidFormProps = {
  order: DemoCourierOrder;
  onClose: () => void;
};

export function PlaceBidForm({ order, onClose }: PlaceBidFormProps) {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourierPlaceBidFormValues>({
    resolver: zodResolver(courierPlaceBidFormSchema),
    defaultValues: {
      bidAmount: undefined,
      eta: "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    console.log("Place Bid submitted:", {
      orderId: order.id,
      ...values,
    });
    onClose();
  });

  const suggestedBid = Math.max(order.currentLowBid - 50, 1);

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
      <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
          {t("marketplace.courier.placeBid.orderSummary")}
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-900">
          {t("marketplace.courier.placeBid.summaryLine", {
            id: order.id,
            from: order.pickupCity,
            to: order.deliveryCity,
          })}
        </p>
        <p className="mt-1 text-xs text-slate-600">
          {order.cargoType} • {order.weightLbs.toLocaleString()}{" "}
          {t("marketplace.courier.marketplace.lbs")} • {order.vehicleType}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="bidAmount"
          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          {t("marketplace.courier.placeBid.bidAmount")}
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
            $
          </span>
          <input
            id="bidAmount"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            placeholder="0.00"
            className={`w-full rounded-xl border bg-white py-2.5 ps-8 pe-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 ${
              errors.bidAmount
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-slate-200"
            }`}
            aria-invalid={errors.bidAmount ? true : undefined}
            {...register("bidAmount", { valueAsNumber: true })}
          />
        </div>
        {errors.bidAmount?.message ? (
          <p className="text-xs text-red-600">{errors.bidAmount.message}</p>
        ) : (
          <p className="text-xs text-slate-500">
            {t("marketplace.courier.placeBid.lowBidHint", {
              low: `$${order.currentLowBid.toLocaleString()}`,
              suggest: `$${suggestedBid.toLocaleString()}`,
            })}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="eta"
          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          {t("marketplace.courier.placeBid.eta")}
        </label>
        <input
          id="eta"
          type="datetime-local"
          className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 ${
            errors.eta
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-slate-200"
          }`}
          aria-invalid={errors.eta ? true : undefined}
          {...register("eta")}
        />
        {errors.eta?.message ? (
          <p className="text-xs text-red-600">{errors.eta.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t("marketplace.courier.placeBid.submit")}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {t("marketplace.courier.placeBid.cancel")}
        </button>
      </div>

      <p className="inline-flex items-start gap-2 text-xs text-emerald-700">
        <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {t("marketplace.courier.placeBid.verifiedNote")}
      </p>
    </form>
  );
}
