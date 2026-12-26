import { PaymentResult } from "@/components/payment/payment-result";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Payment Successful — KrishiHaat" };
export const dynamic = "force-dynamic";

/** SSLCommerz redirects here with ?tranId=…&val_id=… after a valid payment. */
export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ tranId?: string; val_id?: string; valId?: string }>;
}) {
  await requireRole("user", "/payment/success");
  const { tranId = "", val_id = "", valId = "" } = await searchParams;

  return (
    <PaymentResult outcome="success" tranId={tranId} valId={val_id || valId} />
  );
}
