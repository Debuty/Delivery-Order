"use client";

import { useTranslation } from "react-i18next";
import type { Order } from "@/features/marketplace/types";
import { InfoIcon } from "@/shared/icons";

type MarketInsightCardProps = {
  order: Order;
};

export function MarketInsightCard({ order }: MarketInsightCardProps) {
  const { t } = useTranslation();
  const marketAverage = order.systemFairPrice;
  const offered = order.merchantOfferedPrice;
  const diff = marketAverage - offered;
  const percent =
    marketAverage > 0 ? Math.round((Math.abs(diff) / marketAverage) * 100) : 0;

  return (
    <section className="flex gap-3 rounded-2xl border border-violet-100 bg-violet-50 px-4 py-4 text-sm text-violet-900">
      <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
      <div>
        <p className="font-semibold">
          {t("marketplace.merchant.orderDetails.marketInsightTitle")}
        </p>
        <p className="mt-1 leading-relaxed text-violet-800/90">
          {t("marketplace.merchant.orderDetails.marketInsightBody", {
            offered: `$${offered.toLocaleString()}`,
            average: `$${marketAverage.toLocaleString()}`,
            percent,
            direction:
              diff > 0
                ? t("marketplace.merchant.orderDetails.below")
                : t("marketplace.merchant.orderDetails.above"),
          })}
        </p>
      </div>
    </section>
  );
}
