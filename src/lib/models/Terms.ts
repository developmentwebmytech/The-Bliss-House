import mongoose, { Schema } from "mongoose"

const SectionSchema = new Schema({
  id: String,
  title: String,
  content: String,
  icon: String, // store icon name like "Book" or "ShoppingBag"
})

const TermsSchema = new Schema(
  {
    title: { type: String, default: "Terms and Conditions" },
    lastUpdated: { type: Date, default: Date.now },
    sections: [SectionSchema],
  },
  { timestamps: true }
)

export default mongoose.models.Terms || mongoose.model("Terms", TermsSchema)
