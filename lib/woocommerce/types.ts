export type WooCommerceMetaEntry = {
  id?: number;
  key: string;
  value: unknown;
};

export type WooCommerceOrderItem = {
  id: number;
  name: string;
  product_id: number;
  variation_id: number;
  quantity: number | string;
  subtotal: string;
  total: string;
  sku?: string;
};

export type WooCommerceAddress = {
  city?: string;
  state?: string;
  country?: string;
};

export type WooCommerceOrder = {
  id: number;
  parent_id?: number;
  number: string;
  status: string;
  currency: string;

  total: string;
  discount_total: string;
  shipping_total: string;
  total_tax: string;

  customer_id: number;

  payment_method?: string;
  payment_method_title?: string;

  billing?: WooCommerceAddress;
  shipping?: WooCommerceAddress;

  date_created?: string;
  date_modified?: string;
  date_created_gmt?: string;
  date_modified_gmt?: string;

  meta_data?: WooCommerceMetaEntry[];
  line_items?: WooCommerceOrderItem[];
};