import { PaymentResult } from "@/components/payment/payment-result";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment Failed — KrishiHaat" };
export const dynamic = "force-dynamic";

/** SSLCommerz redirects here with ?tranId=… when a payment fails. */
export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string }>;
}) {
  await requireRole("user", "/payment/fail");
  const { tranId = "" } = await searchParams;

  return <PaymentResult outcome="fail" tranId={tranId} valId="" />;
}
