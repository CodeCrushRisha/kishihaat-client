import { PageHeader } from "@/components/dashboard/page-header";
import { OrdersTable } from "@/components/orders/orders-table";
import { getOrdersByBuyer } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export const metadata = { title: "My Orders — KrishiHaat" };

export default async function UserOrdersPage() {
  const user = await requireRole("user", "/dashboard/user");
  const orders = await getOrdersByBuyer(user.email);

  return (
    <>
      <PageHeader
        title="My Orders"
        description="Every pre-order you have placed on KrishiHaat."
      />
      <OrdersTable orders={orders} />
    </>
  );
}
