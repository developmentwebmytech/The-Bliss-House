"use client"

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProductPricingProps {
  price: number;
  compareAtPrice?: number;
  taxable: boolean;
  costPerItem?: number;
  sku: string;
  barcode: string;
  inventoryQuantity: number;
  trackQuantity: boolean;
  continueSellingWhenOutOfStock: boolean;
  hasSkuBarcode: boolean;
  onPriceChange: (value: number) => void;
  onCompareAtPriceChange: (value: number | undefined) => void;
  onTaxableChange: (checked: boolean) => void;
  onCostPerItemChange: (value: number | undefined) => void;
  onSkuChange: (value: string) => void;
  onBarcodeChange: (value: string) => void;
  onInventoryQuantityChange: (value: number) => void;
  onTrackQuantityChange: (checked: boolean) => void;
  onContinueSellingWhenOutOfStockChange: (checked: boolean) => void;
  onHasSkuBarcodeChange: (checked: boolean) => void;
}

export function ProductPricing({
  price,
  compareAtPrice,
  taxable,
  costPerItem,
  sku,
  barcode,
  inventoryQuantity,
  trackQuantity,
  continueSellingWhenOutOfStock,
  hasSkuBarcode,
  onPriceChange,
  onCompareAtPriceChange,
  onTaxableChange,
  onCostPerItemChange,
  onSkuChange,
  onBarcodeChange,
  onInventoryQuantityChange,
  onTrackQuantityChange,
  onContinueSellingWhenOutOfStockChange,
  onHasSkuBarcodeChange,
}: ProductPricingProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pricing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price</Label>
          <Input
            id="price"
            type="number"
            value={price}
            onChange={(e) => onPriceChange(Number(e.target.value))}
            placeholder="0.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="compareAtPrice">Compare at price</Label>
          <Input
            id="compareAtPrice"
            type="number"
            value={compareAtPrice ?? ""}
            onChange={(e) => onCompareAtPriceChange(e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Optional"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="costPerItem">Cost per item</Label>
          <Input
            id="costPerItem"
            type="number"
            value={costPerItem ?? ""}
            onChange={(e) => onCostPerItemChange(e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Optional"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="taxable"
            checked={taxable}
            onCheckedChange={onTaxableChange}
          />
          <Label htmlFor="taxable">Charge tax on this product</Label>
        </div>
        {hasSkuBarcode && (
          <>
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={sku}
                onChange={(e) => onSkuChange(e.target.value)}
                placeholder="SKU"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode</Label>
              <Input
                id="barcode"
                value={barcode}
                onChange={(e) => onBarcodeChange(e.target.value)}
                placeholder="Barcode"
              />
            </div>
          </>
        )}
        <div className="space-y-2">
          <Label htmlFor="inventoryQuantity">Inventory quantity</Label>
          <Input
            id="inventoryQuantity"
            type="number"
            value={inventoryQuantity}
            onChange={(e) => onInventoryQuantityChange(Number(e.target.value))}
            placeholder="0"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="trackQuantity"
            checked={trackQuantity}
            onCheckedChange={onTrackQuantityChange}
          />
          <Label htmlFor="trackQuantity">Track quantity</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="continueSellingWhenOutOfStock"
            checked={continueSellingWhenOutOfStock}
            onCheckedChange={onContinueSellingWhenOutOfStockChange}
          />
          <Label htmlFor="continueSellingWhenOutOfStock">Continue selling when out of stock</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="hasSkuBarcode"
            checked={hasSkuBarcode}
            onCheckedChange={onHasSkuBarcodeChange}
          />
          <Label htmlFor="hasSkuBarcode">Has SKU/Barcode</Label>
        </div>
      </CardContent>
    </Card>
  );
}