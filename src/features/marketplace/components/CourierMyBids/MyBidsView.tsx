"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { MyBidCard } from "@/features/marketplace/components/CourierMyBids/MyBidCard";
import type { DemoCourierBidStatus } from "@/features/marketplace/components/CourierMyBids/types";
import { DEMO_COURIER_BIDS } from "@/features/marketplace/data/demoCourierBids";
import { PlusIcon } from "@/shared/icons";
import { ROUTES } from "@/shared/constants/routes";

type BidTab = "all" | "active" | "completed";

function matchesTab(status: DemoCourierBidStatus, tab: BidTab): boolean {
  if (tab === "all") return true;
  if (tab === "active") return status === "pending" || status === "accepted";
  return status === "rejected";
}

export function MyBidsView() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<BidTab>("all");

  const visibleBids = useMemo(
    () => DEMO_COURIER_BIDS.filter((bid) => matchesTab(bid.status, tab)),
    [tab],
  );

  const tabs: BidTab[] = ["all", "active", "completed"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("marketplace.courier.myBidsPage.title")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {t("marketplace.courier.myBidsPage.subtitle")}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {tabs.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                tab === value
                  ? "bg-violet-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t(`marketplace.courier.myBidsPage.tabs.${value}`)}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3 lg:gap-6">
        {visibleBids.map((bid) => (
          <MyBidCard key={bid.id} bid={bid} />
        ))}

        <Link
          href={ROUTES.courier}
          className="flex min-h-[16rem] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center transition hover:border-violet-300 hover:bg-violet-50/40"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
            <PlusIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {t("marketplace.courier.myBidsPage.exploreTitle")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {t("marketplace.courier.myBidsPage.exploreSubtitle")}
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
