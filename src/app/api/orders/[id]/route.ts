import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { Order } from "@/models/Order"
import { getServerSession } from "next-auth"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  await connectDB()
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const order = await Order.findById(params.id).populate("user").lean()
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // ✅ allow only order owner or admin
    if (order.user._id.toString() !== session.user.id && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ order })
  } catch (err) {
    console.error("Error fetching order:", err)
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  await connectDB()
  try {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const order = await Order.findById(params.id).populate("user")

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // ✅ only order owner or admin can update
    if (order.user._id.toString() !== session.user.id && session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // update allowed fields
    if (body.status) order.status = body.status
    if (body.trackingNumber) order.trackingNumber = body.trackingNumber

    await order.save()

    return NextResponse.json({ order })
  } catch (err) {
    console.error("Error updating order:", err)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}
