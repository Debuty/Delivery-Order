"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AvailableOrderCard } from "@/features/marketplace/components/CourierMarketplace/AvailableOrderCard";
import { PlaceBidModal } from "@/features/marketplace/components/CourierMarketplace/PlaceBidModal";
import { DEMO_COURIER_ORDERS } from "@/features/marketplace/data/demoCourierOrders";
import { ChevronDownIcon, FilterIcon } from "@/shared/icons";

export function AvailableOrdersView() {
  const { t } = useTranslation();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder =
    DEMO_COURIER_ORDERS.find((order) => order.id === selectedOrderId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("marketplace.courier.marketplace.title")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {t("marketplace.courier.marketplace.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <FilterIcon className="h-4 w-4" />
            {t("marketplace.courier.marketplace.filter")}
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            {t("marketplace.courier.marketplace.newest")}
            <ChevronDownIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3 lg:gap-6">
        {DEMO_COURIER_ORDERS.map((order) => (
          <AvailableOrderCard
            key={order.id}
            order={order}
            onPlaceBid={setSelectedOrderId}
          />
        ))}
      </section>

      <PlaceBidModal
        open={selectedOrder !== null}
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
      />
    </div>
  );
}
