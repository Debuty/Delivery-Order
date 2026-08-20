"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CarrierBidCard } from "@/features/marketplace/components/MerchantOrderDetails/CarrierBidCard";
import type { Offer } from "@/features/marketplace/types";
import { SortIcon } from "@/shared/icons";

type SortMode = "priceAsc" | "priceDesc" | "newest";

type CarrierBidsListProps = {
  bids: Offer[];
  isLoading: boolean;
  acceptedOfferId: number | null;
  canNegotiate: boolean;
  acceptingOfferId: number | null;
  busyOfferId: number | null;
  onAccept: (offerId: number) => void;
  onCounter: (offerId: number, merchantCounterPrice: number) => void;
  onBlock: (offerId: number) => void;
};

export function CarrierBidsList({
  bids,
  isLoading,
  acceptedOfferId,
  canNegotiate,
  acceptingOfferId,
  busyOfferId,
  onAccept,
  onCounter,
  onBlock,
}: CarrierBidsListProps) {
  const { t } = useTranslation();
  const [sortMode, setSortMode] = useState<SortMode>("newest");

  const visibleBids = useMemo(() => {
    return [...bids].sort((a, b) => {
      switch (sortMode) {
        case "priceAsc":
          return a.proposedPrice - b.proposedPrice;
        case "priceDesc":
          return b.proposedPrice - a.proposedPrice;
        case "newest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [bids, sortMode]);

  function cycleSort() {
    const modes: SortMode[] = ["newest", "priceAsc", "priceDesc"];
    const index = modes.indexOf(sortMode);
    setSortMode(modes[(index + 1) % modes.length]);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("marketplace.merchant.orderDetails.carrierBids", {
            count: bids.length,
          })}
        </h2>
        <button
          type="button"
          onClick={cycleSort}
          aria-label={t("marketplace.merchant.orderDetails.sortBids")}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <SortIcon className="h-4 w-4" />
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
          {t("marketplace.loading")}
        </div>
      ) : visibleBids.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
          {t("marketplace.merchant.orderDetails.noBids")}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleBids.map((bid) => {
            const open =
              bid.status === "pending" || bid.status === "countered";
            return (
              <CarrierBidCard
                key={bid.offerId}
                bid={bid}
                accepted={
                  acceptedOfferId === bid.offerId || bid.status === "accepted"
                }
                disabled={!canNegotiate || !open}
                accepting={acceptingOfferId === bid.offerId}
                busy={busyOfferId === bid.offerId}
                onAccept={onAccept}
                onCounter={onCounter}
                onBlock={onBlock}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
