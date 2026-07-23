import { MerchantOrderDetailsView } from "@/features/marketplace/components/MerchantOrderDetails/MerchantOrderDetailsView";

type MerchantOrderDetailsPageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function MerchantOrderDetailsPage({
  params,
}: MerchantOrderDetailsPageProps) {
  const { orderId } = await params;
  return <MerchantOrderDetailsView orderId={orderId} />;
}
  