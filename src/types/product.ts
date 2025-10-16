// types/product.ts
export interface Product {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  images: Array<{ url: string; altText?: string }>;
  variants: Array<{
    _id: string;
    title: string;
    price: number;
    compareAtPrice?: number;
    inventoryQuantity: number;
  }>;
  bestSeller?: boolean;
  trending?: boolean;
  featured?: boolean;
  isHotDeal?: boolean;
}
