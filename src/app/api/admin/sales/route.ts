import { type NextRequest, NextResponse } from "next/server"
import { Order } from "@/models/Order"
import { connectDB } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "monthly" // yearly, monthly, weekly, custom
    const status = searchParams.get("status") || "all"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build date filter
    let dateFilter: any = {}
    const now = new Date()

    if (period === "yearly") {
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59)
      dateFilter = { createdAt: { $gte: startOfYear, $lte: endOfYear } }
    } else if (period === "monthly") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
      dateFilter = { createdAt: { $gte: startOfMonth, $lte: endOfMonth } }
    } else if (period === "weekly") {
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay())
      startOfWeek.setHours(0, 0, 0, 0)
      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 6)
      endOfWeek.setHours(23, 59, 59, 999)
      dateFilter = { createdAt: { $gte: startOfWeek, $lte: endOfWeek } }
    } else if (period === "custom" && startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate + "T23:59:59.999Z"),
        },
      }
    }

    const overallOrders = await Order.find(dateFilter).populate("user_id", "name email").sort({ createdAt: -1 }).lean()

    // Calculate overall summary statistics for top cards
    const overallSummary = {
      totalSales: overallOrders.reduce((sum, order) => sum + order.total, 0),
      totalOrders: overallOrders.length,
      completedOrders: overallOrders.filter((order) => order.status === "completed").length,
      pendingOrders: overallOrders.filter((order) => order.status === "pending").length,
      confirmedOrders: overallOrders.filter((order) => order.status === "confirmed").length,
      processingOrders: overallOrders.filter((order) => order.status === "processing").length,
      shippedOrders: overallOrders.filter((order) => order.status === "shipped").length,
      deliveredOrders: overallOrders.filter((order) => order.status === "delivered").length,
      cancelledOrders: overallOrders.filter((order) => order.status === "cancelled").length,
      returnedOrders: overallOrders.filter((order) => order.status === "returned").length,
      averageOrderValue:
        overallOrders.length > 0
          ? overallOrders.reduce((sum, order) => sum + order.total, 0) / overallOrders.length
          : 0,
    }

    // Build status filter for detailed view
    let statusFilter: any = {}
    if (status !== "all") {
      statusFilter = { status }
    }

    // Combine filters for detailed view
    const filter = { ...dateFilter, ...statusFilter }

    // Get filtered orders for detailed view
    const filteredOrders = await Order.find(filter).populate("user_id", "name email").sort({ createdAt: -1 }).lean()

    // Calculate filtered summary statistics
    const filteredSummary = {
      totalSales: filteredOrders.reduce((sum, order) => sum + order.total, 0),
      totalOrders: filteredOrders.length,
      completedOrders: filteredOrders.filter((order) => order.status === "completed").length,
      pendingOrders: filteredOrders.filter((order) => order.status === "pending").length,
      confirmedOrders: filteredOrders.filter((order) => order.status === "confirmed").length,
      processingOrders: filteredOrders.filter((order) => order.status === "processing").length,
      shippedOrders: filteredOrders.filter((order) => order.status === "shipped").length,
      deliveredOrders: filteredOrders.filter((order) => order.status === "delivered").length,
      cancelledOrders: filteredOrders.filter((order) => order.status === "cancelled").length,
      returnedOrders: filteredOrders.filter((order) => order.status === "returned").length,
      averageOrderValue:
        filteredOrders.length > 0
          ? filteredOrders.reduce((sum, order) => sum + order.total, 0) / filteredOrders.length
          : 0,
    }

    // Group sales by date for chart data (using filtered orders)
    const salesByDate = filteredOrders.reduce((acc: any, order) => {
      const date = new Date(order.createdAt).toISOString().split("T")[0]
      if (!acc[date]) {
        acc[date] = { date, sales: 0, orders: 0 }
      }
      acc[date].sales += order.total
      acc[date].orders += 1
      return acc
    }, {})

    const chartData = Object.values(salesByDate).sort(
      (a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    )

    // Group by status for status breakdown (using filtered orders)
    const statusBreakdown = filteredOrders.reduce((acc: any, order) => {
      if (!acc[order.status]) {
        acc[order.status] = { count: 0, total: 0 }
      }
      acc[order.status].count += 1
      acc[order.status].total += order.total
      return acc
    }, {})

    const overallStatusBreakdown = overallOrders.reduce((acc: any, order) => {
      if (!acc[order.status]) {
        acc[order.status] = { count: 0, total: 0 }
      }
      acc[order.status].count += 1
      acc[order.status].total += order.total
      return acc
    }, {})

    return NextResponse.json({
      success: true,
      data: {
        orders: filteredOrders, // Filtered orders for detailed view
        summary: filteredSummary, // Filtered summary for charts and detailed stats
        overallSummary, // Overall summary for top status cards
        chartData,
        statusBreakdown, // Filtered status breakdown
        overallStatusBreakdown, // Overall status breakdown for top cards
      },
    })
  } catch (error) {
    console.error("Sales API Error:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch sales data" }, { status: 500 })
  }
}
