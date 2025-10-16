"use client";

import type React from "react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useProductAction } from "@/contexts/ProductActionContext";
import { ProductQuickView } from "./ProductQuickView";

interface ProductCardProps {
  product: {
    _id: string;
    title: string;
    slug: string;
    images?: Array<{ url: string; altText?: string }>;
    variants?: Array<{
      _id: string;
      title: string;
      price: number;
      compareAtPrice?: number;
      inventoryQuantity: number;
    }>;
    isHotDeal?: boolean;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showProductAction } = useProductAction();

  // If no variants exist, we use a safe default variant
  const mainVariant = product.variants?.[0] ?? {
    _id: "default",
    title: "Default",
    price: 0,
    compareAtPrice: undefined,
    inventoryQuantity: 0,
  };

  const [selectedVariant, setSelectedVariant] = useState(mainVariant);

  // Ensure selectedVariant is always defined
  const discountPercentage = selectedVariant?.compareAtPrice
    ? Math.round(
        (1 - selectedVariant.price / selectedVariant.compareAtPrice) * 100
      )
    : 0;

  const isInWishlistState = isInWishlist(product._id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart({
      productId: product._id,
      variantId: mainVariant._id,
      name: product.title,
      price: mainVariant.price,
      image: product.images?.[0]?.url || "/placeholder.svg",
      quantity: 1,
    });

    showProductAction(
      {
        _id: product._id,
        title: product.title,
        slug: product.slug,
        price: mainVariant.price,
        compareAtPrice: mainVariant.compareAtPrice,
        image: product.images?.[0]?.url || "/placeholder.svg",
        quantity: 1,
      },
      "cart"
    );
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWishlistState) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist({
        id: product._id,
        productId: product._id,
        name: product.title,
        price: mainVariant.price,
        compareAtPrice: mainVariant.compareAtPrice,
        image: product.images?.[0]?.url || "/placeholder.svg",
        inStock: mainVariant.inventoryQuantity > 0,
      });

      showProductAction(
        {
          _id: product._id,
          title: product.title,
          slug: product.slug,
          price: mainVariant.price,
          compareAtPrice: mainVariant.compareAtPrice,
          image: product.images?.[0]?.url || "/placeholder.svg",
        },
        "wishlist"
      );
    }
  };

  return (
    <>
      <div className="group relative bg-white rounded-xl border border-gray-200 hover:shadow-xl transition-shadow duration-300 w-full max-w-lg overflow-hidden">
        {/* Trending Badge */}
        {product.isHotDeal && (
          <Badge className="absolute top-3 left-3 z-10 bg-red-500 text-white px-2 py-1 text-xs rounded-md shadow-md">
            Trending
          </Badge>
        )}

        {/* Product Image */}
        <Link href={`/products/${product.slug}`}>
          <div className="aspect-square relative overflow-hidden bg-gray-50 flex items-center justify-center">
            {/* Wishlist Button */}
            <Button
              variant="ghost"
              size="icon"
              className={`absolute top-3 right-3 z-20 ${
                isInWishlistState ? "text-red-500" : "text-gray-400"
              } hover:text-red-500 bg-white/70 rounded-full backdrop-blur-sm shadow-md`}
              onClick={handleWishlistToggle}
            >
              <Heart
                className={`h-5 w-5 ${isInWishlistState ? "fill-current" : ""}`}
              />
            </Button>

            {/* Discount Badge */}
            {mainVariant?.compareAtPrice && (
              <span className="absolute top-3 left-3 z-20 bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded-md shadow-sm">
                {discountPercentage}% OFF
              </span>
            )}

            <Image
              src={product.images?.[0]?.url || "/placeholder.svg"}
              alt={product.images?.[0]?.altText || product.title}
              fill
              className="object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </Link>

        {/* Product Info */}
        <div className="p-5">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-medium text-gray-900 mb-3 line-clamp-2 hover:text-[#0042ad] transition-colors">
              {product.title}
            </h3>
          </Link>

          {/* Price Section */}
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-lg font-bold text-gray-900">
              ₹{mainVariant.price.toLocaleString()}
            </span>
            {mainVariant?.compareAtPrice && (
              <span className="text-sm text-gray-500 line-through">
                ₹{mainVariant.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-start">
            <Button
              className="bg-[#009689] hover:bg-[#009689] text-white rounded-full px-5 py-2 text-sm font-medium shadow-md"
              onClick={handleAddToCart}
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </div>

      <ProductQuickView
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
}
