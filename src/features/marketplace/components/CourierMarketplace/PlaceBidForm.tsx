"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { usePlaceBidMutation } from "@/features/marketplace/api/marketplaceApi";
import type { DriverOrder } from "@/features/marketplace/types";
import {
  courierPlaceBidFormSchema,
  type CourierPlaceBidFormValues,
} from "@/features/marketplace/schemas";
import { CheckIcon } from "@/shared/icons";
import { parseApiError } from "@/shared/utils/parseApiError";

type PlaceBidFormProps = {
  order: DriverOrder;
  onClose: () => void;
};

function formatAddress(address: string | null) {
  const trimmed = address?.trim();
  return trimmed ? trimmed : "—";
}

export function PlaceBidForm({ order, onClose }: PlaceBidFormProps) {
  const { t } = useTranslation();
  const [apiError, setApiError] = useState<string | null>(null);
  const [placeBid, { isLoading }] = usePlaceBidMutation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourierPlaceBidFormValues>({
    resolver: zodResolver(courierPlaceBidFormSchema),
    defaultValues: {
      bidAmount: undefined,
      deliveryNotes: "",
    },
  });

  const submitting = isSubmitting || isLoading;
  const suggestedBid = Math.max(order.merchantOfferedPrice - 50, 1);

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);
    const deliveryNotes = values.deliveryNotes?.trim();

    try {
      await placeBid({
        orderId: order.orderId,
        proposedPrice: values.bidAmount,
        deliveryNotes: deliveryNotes ? deliveryNotes : undefined,
      }).unwrap();
      onClose();
    } catch (error) {
      setApiError(parseApiError(error));
    }
  });

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
      <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
          {t("marketplace.courier.placeBid.orderSummary")}
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-900">
          {t("marketplace.courier.placeBid.summaryLine", {
            id: order.orderId,
            from: formatAddress(order.pickupAddress),
            to: formatAddress(order.deliveryAddress),
          })}
        </p>
        <p className="mt-1 text-xs text-slate-600">
          {order.orderDescription?.trim() ||
            t("marketplace.courier.marketplace.noDescription")}
          {" • "}$
          {order.merchantOfferedPrice.toLocaleString()}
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
              low: `$${order.merchantOfferedPrice.toLocaleString()}`,
              suggest: `$${suggestedBid.toLocaleString()}`,
            })}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="deliveryNotes"
          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          {t("marketplace.courier.placeBid.deliveryNotes")}
        </label>
        <textarea
          id="deliveryNotes"
          rows={3}
          placeholder={t("marketplace.courier.placeBid.deliveryNotesPlaceholder")}
          className={`w-full resize-none rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 ${
            errors.deliveryNotes
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-slate-200"
          }`}
          aria-invalid={errors.deliveryNotes ? true : undefined}
          {...register("deliveryNotes")}
        />
        {errors.deliveryNotes?.message ? (
          <p className="text-xs text-red-600">{errors.deliveryNotes.message}</p>
        ) : null}
      </div>

      {/* ETA temporarily disabled until delivery timing is supported by the API */}
      <div className="flex flex-col gap-1.5 opacity-50">
        <label
          htmlFor="eta"
          className="text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          {t("marketplace.courier.placeBid.eta")}
        </label>
        <input
          id="eta"
          type="datetime-local"
          disabled
          className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-400 outline-none"
        />
        <p className="text-xs text-slate-400">
          {t("marketplace.courier.placeBid.etaDisabled")}
        </p>
      </div>

      {apiError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {apiError}
        </p>
      ) : null}

      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="w-full cursor-pointer rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t("marketplace.courier.placeBid.submit")}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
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
