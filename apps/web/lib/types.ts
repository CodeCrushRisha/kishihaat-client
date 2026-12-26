export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

export type Crop = {
  _id: string;
  name: string;
  category: string;
  season: string;
  image: string;
  description: string;
  isActive: boolean;
  createdAt: string;
};

export type Batch = {
  _id: string;
  cropId: string;
  title: string;
  cropName: string;
  category: string;
  description: string;
  image: string;
  district: string;
  /** ISO timestamp (Date) */
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
};

export type Order = {
  _id: string;
  tranId: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
};

export type Payment = {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId: string;
  amount: number;
  currency: string;
  status: "VALID" | "FAILED" | "CANCELLED";
  cardType: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
};

export type ChartPoint = { label: string; value: number };

/**
 * Local declaration of the BetterAuth `user.additionalFields` (mirrors
 * lib/auth.ts). `lib/auth-client.ts` feeds this to `inferAdditionalFields`
 * instead of inferring from the server auth object — this better-auth
 * version erases additionalFields from `typeof auth`, which left
 * signUp.email / updateUser rejecting role, phone, district, …
 */
export type AuthUserFieldsSchema = {
  user: {
    role: { type: "string"; defaultValue: "user" };
    phone: { type: "string"; required: false };
    district: { type: "string"; required: false };
    address: { type: "string"; required: false };
    farmName: { type: "string"; required: false };
    isVerified: { type: "boolean"; defaultValue: false; input: false };
  };
};
