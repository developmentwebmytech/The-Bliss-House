import mongoose, { Schema, models, model } from "mongoose";

const BrandSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    slug: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

// ✅ Slug middleware
BrandSchema.pre("save", function (next) {
  if (this.isModified("name") && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  next();
});

export const Brand = models.Brand || model("Brand", BrandSchema);
