import mongoose, { Schema, Document, Model } from "mongoose";

// Define TypeScript interface
export interface IShareUserBooking extends Document {
  bookingId: string;
  userEmail: string;
  sharedWithEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

// Schema definition
const ShareUserBookingSchema = new Schema<IShareUserBooking>(
  {
    bookingId: { type: String, required: true },
    userEmail: { type: String, required: true },
    sharedWithEmail: { type: String, required: true },
  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

// Prevent model overwrite (important for Next.js hot-reload)
const ShareUserBooking: Model<IShareUserBooking> =
  mongoose.models.ShareUserBooking ||
  mongoose.model<IShareUserBooking>("ShareUserBooking", ShareUserBookingSchema);

export default ShareUserBooking;
