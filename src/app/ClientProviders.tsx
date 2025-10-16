// src/app/ClientProviders.tsx
"use client";

import { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { ProductActionProvider } from "@/contexts/ProductActionContext";
import ConditionalNav from "@/components/ui/ConditionalNav";
import Navtop from "@/components/Navtop";
import Navbar from "@/components/Navbar";

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CartProvider>
        <WishlistProvider>
          <ProductActionProvider>
            {/* Navigation components */}
            {/* <Navtop />
            <Navbar /> */}
            <ConditionalNav />
            {children}
          </ProductActionProvider>
        </WishlistProvider>
      </CartProvider>
    </SessionProvider>
  );
}
