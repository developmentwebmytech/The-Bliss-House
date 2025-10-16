import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/mongodb1"
import { Order } from "@/models/Order"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase()

    const { id } = params

    // First check if this is an Order ID
    const order = await Order.findById(id).populate("items.product").lean()

    if (order) {
      return NextResponse.json({ order }, { status: 200 })
    }

    // If not found, treat it as a userId and fetch all their orders
    const orders = await Order.find({ user: id })
      .populate("items.product")
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ orders }, { status: 200 })
  } catch (error) {
    console.error("Error fetching user/order:", error)
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 })
  }
}
