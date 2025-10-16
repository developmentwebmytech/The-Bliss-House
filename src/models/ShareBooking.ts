import mongoose from "mongoose"

const shareBookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    merchantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Merchant",
      required: true,
    },
    sharedBy: {
      type: String,
      required: true,
    },
    sharedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["pending", "viewed", "accepted", "rejected"],
      default: "pending",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
)

// ✅ Prevent duplicate shares
shareBookingSchema.index({ bookingId: 1, merchantId: 1 }, { unique: true })

// ✅ Fix model overwrite error
const ShareBooking = mongoose.models["ShareBooking"] || mongoose.model("ShareBooking", shareBookingSchema)

export default ShareBooking
