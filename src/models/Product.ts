import mongoose, { Schema } from "mongoose";

const VariantSchema = new Schema(
  {
    title: String,
    price: { type: Number, default: 0 },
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
    weightUnit: { type: String, enum: ["kg","g","lb","oz"], default: "kg" },
    requiresShipping: { type: Boolean, default: true },
    taxable: { type: Boolean, default: true },
    images: [{ url: String, altText: String, position: Number }],
    optionValues: [{ optionName: String, value: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ProductOptionSchema = new Schema({
  name: { type: String, required: true },
  values: [{ type: String, required: true }],
});

const ProductSchema = new Schema(
  {
    title: String,
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    tax: { type: Number, enum: [0,5,12,18,28], default: 0 },
    handle: { type: String, required: true, unique: true },
    status: { type: String, enum: ["active","draft","archived"], default: "draft" },
    productType: { type: String, default: "" },
    vendor: { type: String, default: "" },
    tags: [String],
    category: { type: Schema.Types.ObjectId, ref: "Category" }, // ✅ populate works
    subcategory: { type: Schema.Types.ObjectId, ref: "Category" },
    brand: { type: Schema.Types.ObjectId, ref: "Brand" },       // ✅ populate works
    state: { type: String, default: "" },
    city: { type: String, default: "" },
    collections: [String],
    images: [{ url: String, altText: String, position: Number }],
    options: [ProductOptionSchema],
    variants: [VariantSchema],
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    trending: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    searchEngineListingPreview: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    isHotDeal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.pre("save", function(next) {
  if (this.isModified("title") && !this.handle) {
    this.handle = this.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
  }
  if (this.isModified("title") && !this.slug) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
  }
  next();
});

export const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
