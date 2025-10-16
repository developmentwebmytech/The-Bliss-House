import { Schema, models, model } from "mongoose"

/* -------------------------------
   Variant Schema
-------------------------------- */
const VariantSchema = new Schema(
  {
    title: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    compareAtPrice: { type: Number, default: null },
    costPerItem: { type: Number, default: null },
    profit: { type: Number, default: null },
    margin: { type: Number, default: null },
    sku: { type: String, default: "" },
    barcode: { type: String, default: "" },
    inventoryQuantity: { type: Number, default: 0 },
    trackQuantity: { type: Boolean, default: true },
    continueSellingWhenOutOfStock: { type: Boolean, default: false },
    weight: { type: Number, default: 0 },
    weightUnit: { type: String, enum: ["kg", "g", "lb", "oz"], default: "kg" },
    requiresShipping: { type: Boolean, default: true },
    taxable: { type: Boolean, default: true },
    images: [{ url: String, altText: String, position: Number }],
    optionValues: [{ optionName: String, value: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

/* -------------------------------
   Product Option Schema
-------------------------------- */
const ProductOptionSchema = new Schema({
  name: { type: String, required: true },
  values: [{ type: String, required: true }],
})

/* -------------------------------
   Product Schema
-------------------------------- */
const ProductSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true, sparse: true },
    description: { type: String, required: true },

    subcategory: { type: Schema.Types.ObjectId, ref: "Category" },

    handle: { type: String, unique: true, sparse: true, default: null },

    status: {
      type: String,
      enum: ["active", "draft", "archived"],
      default: "draft",
    },
    productType: { type: String, default: "" },
    vendor: { type: String, default: "" },
    tags: [{ type: String }],

    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    brand: { type: Schema.Types.ObjectId, ref: "Brand", required: true },

    collections: [{ type: String }],
    images: [{ url: String, altText: String, position: Number }],

    options: [ProductOptionSchema],
    variants: [VariantSchema],

    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    searchEngineListingPreview: { type: String, default: "" },

    state: { type: String, default: "" },
    city: { type: String, default: "" },

    isActive: { type: Boolean, default: true },
    isHotDeal: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const Product = models.Product || model("Product", ProductSchema)
