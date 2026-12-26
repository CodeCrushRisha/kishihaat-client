import { PaymentResult } from "@/components/payment/payment-result";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment Cancelled — KrishiHaat" };
export const dynamic = "force-dynamic";

/** SSLCommerz redirects here with ?tranId=… when the buyer cancels. */
export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string }>;
}) {
  await requireRole("user", "/payment/cancel");
  const { tranId = "" } = await searchParams;

  return <PaymentResult outcome="cancel" tranId={tranId} valId="" />;
}
