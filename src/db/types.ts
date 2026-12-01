export type ProductCategory = 'mandala' | 'poshak' | 'combo';

export interface ProductVariant {
  id: string;
  product_id: string;
  label: string;
  sku: string;
  price_delta_inr: number;
  stock_qty: number;
  metadata_json: string; // JSON parsed into object
  metadata?: Record<string, any>;
}

export interface ShringarAddon {
  id: string;
  code: string;
  name: string;
  price_inr: number;
  compatible_category: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  category: ProductCategory;
  sub_category: string;
  base_price_inr: number;
  stock_qty: number;
  description: string;
  craft_notes: string;
  artwork_key: string;
  image_url?: string | null;
  is_active: number | boolean;
  created_at: string;
  variants?: ProductVariant[];
  addons?: ShringarAddon[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string | null;
  title_snapshot: string;
  variant_label_snapshot?: string | null;
  addons_json: string; // JSON array of addons
  unit_price_inr: number;
  quantity: number;
}

export type PaymentMethod = 'magic_checkout' | 'cod';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cod_pending';
export type OrderStatus = 'created' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export interface ShippingAddress {
  name: string;
  phone: string;
  email?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  shipping_address_json: string;
  shipping_address?: ShippingAddress;
  subtotal_inr: number;
  shipping_inr: number;
  total_inr: number;
  payment_method: PaymentMethod;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  shiprocket_order_id?: string | null;
  shiprocket_shipment_id?: string | null;
  awb_code?: string | null;
  created_at: string;
  items?: OrderItem[];
}

export interface CommissionRequest {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  category: string;
  preferred_size: string;
  budget_inr?: number | null;
  notes: string;
  status: 'new' | 'reviewed' | 'contacted' | 'commissioned' | 'completed';
  created_at: string;
}

export interface CatalogFilter {
  category?: string;
  subCategory?: string;
  search?: string;
  sort?: 'featured' | 'price-low' | 'price-high' | 'rating';
}
