import { repository } from '../db/repository';

export interface CartItemInput {
  productId: string;
  variantId?: string | null;
  addonCodes?: string[];
  quantity: number;
}

export interface CalculatedCartItem {
  productId: string;
  variantId?: string | null;
  titleSnapshot: string;
  variantLabelSnapshot?: string | null;
  addons: { code: string; name: string; price: number }[];
  unitPriceInr: number;
  quantity: number;
  itemTotalInr: number;
}

export interface CalculatedOrderPricing {
  items: CalculatedCartItem[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  amountPaise: number;
  isFreeShipping: boolean;
}

const FREE_SHIPPING_THRESHOLD = Number(process.env.FREE_SHIPPING_THRESHOLD || 1499);
const DEFAULT_SHIPPING_FEE = Number(process.env.DEFAULT_SHIPPING_FEE || 99);

export async function calculateCartServerSide(cartItems: CartItemInput[]): Promise<CalculatedOrderPricing> {
  if (!cartItems || cartItems.length === 0) {
    throw new Error('Shopping bag cannot be empty.');
  }

  const calculatedItems: CalculatedCartItem[] = [];
  let subtotalInr = 0;

  for (const item of cartItems) {
    const qty = Math.max(1, Math.floor(item.quantity || 1));
    const product = await repository.getProductById(item.productId);
    if (!product) {
      throw new Error(`Product with ID "${item.productId}" was not found in catalog.`);
    }

    let unitPrice = product.base_price_inr;
    let variantLabelSnapshot: string | null = null;

    if (item.variantId) {
      const variant = await repository.getVariantById(item.variantId);
      if (variant && variant.product_id === product.id) {
        unitPrice += variant.price_delta_inr;
        variantLabelSnapshot = variant.label;
        if (variant.stock_qty < qty) {
          throw new Error(
            `Insufficient stock for "${product.title}" (${variant.label}). Available: ${variant.stock_qty}, Requested: ${qty}`
          );
        }
      }
    }

    const itemAddons: { code: string; name: string; price: number }[] = [];
    if (item.addonCodes && Array.isArray(item.addonCodes)) {
      for (const code of item.addonCodes) {
        const addon = await repository.getAddonById(code);
        if (addon) {
          unitPrice += addon.price_inr;
          itemAddons.push({
            code: addon.code,
            name: addon.name,
            price: addon.price_inr,
          });
        }
      }
    }

    const itemTotal = unitPrice * qty;
    subtotalInr += itemTotal;

    calculatedItems.push({
      productId: product.id,
      variantId: item.variantId || null,
      titleSnapshot: product.title,
      variantLabelSnapshot,
      addons: itemAddons,
      unitPriceInr: unitPrice,
      quantity: qty,
      itemTotalInr: itemTotal,
    });
  }

  const isFreeShipping = subtotalInr >= FREE_SHIPPING_THRESHOLD;
  const shippingInr = isFreeShipping ? 0 : DEFAULT_SHIPPING_FEE;
  const totalInr = subtotalInr + shippingInr;
  const amountPaise = totalInr * 100;

  return {
    items: calculatedItems,
    subtotalInr,
    shippingInr,
    totalInr,
    amountPaise,
    isFreeShipping,
  };
}
