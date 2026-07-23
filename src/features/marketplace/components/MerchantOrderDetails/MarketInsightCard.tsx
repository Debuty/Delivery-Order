"use client";

import { useTranslation } from "react-i18next";
import type { DemoMerchantOrder } from "@/features/marketplace/components/MerchantOrderDetails/types";
import { InfoIcon } from "@/shared/icons";

type MarketInsightCardProps = {
  order: DemoMerchantOrder;
};

export function MarketInsightCard({ order }: MarketInsightCardProps) {
  const { t } = useTranslation();
  const diff = order.marketAverage - order.merchantOfferedPrice;
  const percent =
    order.marketAverage > 0
      ? Math.round((Math.abs(diff) / order.marketAverage) * 100)
      : 0;

  return (
    <section className="flex gap-3 rounded-2xl border border-violet-100 bg-violet-50 px-4 py-4 text-sm text-violet-900">
      <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
      <div>
        <p className="font-semibold">
          {t("marketplace.merchant.orderDetails.marketInsightTitle")}
        </p>
        <p className="mt-1 leading-relaxed text-violet-800/90">
          {t("marketplace.merchant.orderDetails.marketInsightBody", {
            offered: `$${order.merchantOfferedPrice.toLocaleString()}`,
            average: `$${order.marketAverage.toLocaleString()}`,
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
