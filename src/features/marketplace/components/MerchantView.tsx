"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  useAcceptBidMutation,
  useCreateMerchantOrderMutation,
  useMerchantBidsQuery,
  useMerchantOrdersQuery,
  useMerchantStatsQuery,
} from "@/features/marketplace/api/marketplaceApi";
import { StatusBadge } from "@/features/marketplace/components/StatusBadge";
import {
  createOrderFormSchema,
  type CreateOrderFormValues,
} from "@/features/marketplace/schemas";
import type { OrderStatus } from "@/features/marketplace/types";
import { AuthAlert } from "@/features/auth/components/AuthAlert";
import { AuthField } from "@/features/auth/components/AuthField";
import { parseApiError } from "@/shared/utils/parseApiError";

const ORDER_FILTERS: Array<OrderStatus | "all"> = [
  "all",
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
];

export function MerchantView() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: statsRes, isLoading: statsLoading } = useMerchantStatsQuery();
  const { data: ordersRes, isLoading: ordersLoading } = useMerchantOrdersQuery(
    statusFilter === "all" ? {} : { status: statusFilter },
  );
  const { data: bidsRes, isLoading: bidsLoading } = useMerchantBidsQuery({});
  const [createOrder, { isLoading: creating }] = useCreateMerchantOrderMutation();
  const [acceptBid, { isLoading: accepting }] = useAcceptBidMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateOrderFormValues>({
    resolver: zodResolver(createOrderFormSchema),
    defaultValues: {
      pickupLatitude: 30.0444,
      pickupLongitude: 31.2357,
      deliveryLatitude: 30.05,
      deliveryLongitude: 31.24,
      pickupAddress: "",
      deliveryAddress: "",
      merchantOfferedPrice: 100,
      orderDescription: "",
      specialInstructions: "",
    },
  });

  const stats = statsRes?.data;
  const orders = ordersRes?.data ?? [];
  const bids = bidsRes?.data ?? [];

  const onCreate = handleSubmit(async (values) => {
    setError(null);
    setMessage(null);
    try {
      await createOrder({
        ...values,
        pickupAddress: values.pickupAddress || undefined,
        deliveryAddress: values.deliveryAddress || undefined,
        orderDescription: values.orderDescription || undefined,
        specialInstructions: values.specialInstructions || undefined,
      }).unwrap();
      setMessage(t("marketplace.merchant.orderCreated"));
      reset();
    } catch (err) {
      setError(parseApiError(err));
    }
  });

  async function handleAccept(orderId: number, offerId: number) {
    setError(null);
    setMessage(null);
    try {
      await acceptBid({ orderId, offerId }).unwrap();
      setMessage(t("marketplace.merchant.bidAccepted"));
    } catch (err) {
      setError(parseApiError(err));
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          {t("marketplace.merchant.title")}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t("marketplace.merchant.subtitle")}</p>
      </div>

      {message ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p>
      ) : null}
      {error ? <AuthAlert message={error} /> : null}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: t("marketplace.stats.total"), value: stats?.total },
          {
            label: t("marketplace.stats.pendingArrival"),
            value: stats?.pendingArrival,
          },
          { label: t("marketplace.stats.inTransit"), value: stats?.inTransit },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {statsLoading ? "…" : (card.value ?? 0)}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">
          {t("marketplace.merchant.createOrder")}
        </h2>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={onCreate} noValidate>
          <AuthField
            label={t("marketplace.fields.pickupLat")}
            type="number"
            step="any"
            error={errors.pickupLatitude?.message}
            {...register("pickupLatitude", { valueAsNumber: true })}
          />
          <AuthField
            label={t("marketplace.fields.pickupLng")}
            type="number"
            step="any"
            error={errors.pickupLongitude?.message}
            {...register("pickupLongitude", { valueAsNumber: true })}
          />
          <AuthField
            label={t("marketplace.fields.deliveryLat")}
            type="number"
            step="any"
            error={errors.deliveryLatitude?.message}
            {...register("deliveryLatitude", { valueAsNumber: true })}
          />
          <AuthField
            label={t("marketplace.fields.deliveryLng")}
            type="number"
            step="any"
            error={errors.deliveryLongitude?.message}
            {...register("deliveryLongitude", { valueAsNumber: true })}
          />
          <AuthField
            label={t("marketplace.fields.pickupAddress")}
            error={errors.pickupAddress?.message}
            {...register("pickupAddress")}
          />
          <AuthField
            label={t("marketplace.fields.deliveryAddress")}
            error={errors.deliveryAddress?.message}
            {...register("deliveryAddress")}
          />
          <AuthField
            label={t("marketplace.fields.price")}
            type="number"
            step="0.01"
            error={errors.merchantOfferedPrice?.message}
            {...register("merchantOfferedPrice", { valueAsNumber: true })}
          />
          <AuthField
            label={t("marketplace.fields.description")}
            error={errors.orderDescription?.message}
            {...register("orderDescription")}
          />
          <div className="sm:col-span-2">
            <AuthField
              label={t("marketplace.fields.instructions")}
              error={errors.specialInstructions?.message}
              {...register("specialInstructions")}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={creating}
              className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {creating
                ? t("marketplace.actions.saving")
                : t("marketplace.merchant.submitOrder")}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium text-slate-900">
            {t("marketplace.merchant.orders")}
          </h2>
          <div className="flex flex-wrap gap-1">
            {ORDER_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusFilter === f
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f === "all" ? t("marketplace.filters.all") : f.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>
        {ordersLoading ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.loading")}</p>
        ) : orders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.empty")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {orders.map((order) => (
              <li key={order.orderId} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div>
                  <p className="font-medium text-slate-900">
                    #{order.orderId} · {order.merchantOfferedPrice}
                  </p>
                  <p className="text-sm text-slate-600">
                    {order.pickupAddress ?? "—"} → {order.deliveryAddress ?? "—"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {t("marketplace.merchant.bidCount", { count: order.bidCount })}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">
          {t("marketplace.merchant.bids")}
        </h2>
        {bidsLoading ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.loading")}</p>
        ) : bids.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("marketplace.empty")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {bids.map((bid) => (
              <li
                key={bid.offerId}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {t("marketplace.merchant.bidLine", {
                      orderId: bid.orderId,
                      driver: bid.driverName,
                      price: bid.proposedPrice,
                    })}
                  </p>
                  {bid.deliveryNotes ? (
                    <p className="text-sm text-slate-500">{bid.deliveryNotes}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={bid.status} />
                  {bid.status === "pending" ? (
                    <button
                      type="button"
                      disabled={accepting}
                      onClick={() => void handleAccept(bid.orderId, bid.offerId)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {t("marketplace.merchant.accept")}
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
