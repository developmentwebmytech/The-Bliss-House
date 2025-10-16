"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Calendar, DollarSign, Package, TrendingUp, Filter, Download, ChevronLeft, ChevronRight } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

interface OrderItem {
    product_id: string
    variation_id: string
    quantity: number
    price: number
    name: string
    image: string
    size: string
    color: string
}

interface Order {
    _id: string
    order_number: string
    user_id: {
        name: string
        email: string
    }
    items: OrderItem[]
    total: number
    subtotal: number
    discount: number
    status: string
    payment_status: string
    payment_method: string
    createdAt: string
    updatedAt: string
}

interface SalesData {
    orders: Order[]
    summary: {
        totalSales: number
        totalOrders: number
        completedOrders: number
        pendingOrders: number
        averageOrderValue: number
        confirmedOrders: number
        processingOrders: number
        shippedOrders: number
        deliveredOrders: number
        cancelledOrders: number
        returnedOrders: number
    }
    overallSummary: {
        totalSales: number
        totalOrders: number
        completedOrders: number
        pendingOrders: number
        averageOrderValue: number
        confirmedOrders: number
        processingOrders: number
        shippedOrders: number
        deliveredOrders: number
        cancelledOrders: number
        returnedOrders: number
    }
    chartData: Array<{
        date: string
        sales: number
        orders: number
    }>
    statusBreakdown: Record<string, { count: number; total: number }>
    overallStatusBreakdown: Record<string, { count: number; total: number }> // Added overall status breakdown
}

const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-purple-100 text-purple-800",
    shipped: "bg-indigo-100 text-indigo-800",
    completed: "bg-green-100 text-green-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    returned: "bg-orange-100 text-orange-800",
}

export default function SalesPage() {
    const [salesData, setSalesData] = useState<SalesData | null>(null)
    const [loading, setLoading] = useState(true)
    const [period, setPeriod] = useState("monthly")
    const [status, setStatus] = useState("all")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [viewMode, setViewMode] = useState<"summary" | "detailed">("summary")
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage] = useState(10)

    const fetchSalesData = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({
                period,
                status,
                ...(period === "custom" && startDate && endDate && { startDate, endDate }),
            })

            const response = await fetch(`/api/admin/sales?${params}`)
            const result = await response.json()

            if (result.success) {
                setSalesData(result.data)
                setCurrentPage(1)
            }
        } catch (error) {
            console.error("Failed to fetch sales data:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSalesData()
    }, [period, status, startDate, endDate])

    const handleStatusCardClick = (selectedStatus: string) => {
        setStatus(selectedStatus)
        setCurrentPage(1)
    }

    const totalPages = salesData ? Math.ceil(salesData.orders.length / itemsPerPage) : 0
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentOrders = salesData ? salesData.orders.slice(startIndex, endIndex) : []

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "INR",
        }).format(amount)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const exportToCSV = () => {
        if (!salesData) return

        const headers = [
            "Order Number",
            "Customer Name",
            "Customer Email",
            "Date",
            "Status",
            "Payment Method",
            "Payment Status",
            "Total",
        ]

        const rows = salesData.orders.map((order) => [
            order.order_number,
            order.user_id?.name || "N/A",
            order.user_id?.email || "N/A",
            formatDate(order.createdAt),
            order.status,
            order.payment_method,
            order.payment_status,
            order.total,
        ])

        const csvContent = [headers, ...rows].map((row) => row.map((val) => `"${val}"`).join(",")).join("\n")

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", `sales_data_${Date.now()}.csv`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    if (loading) {
        return (
            <div className="container mx-auto p-6">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Sales Dashboard</h1>
                    <p className="text-muted-foreground">Track your sales performance and order details</p>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={exportToCSV}>
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Top Status Cards - Now clickable and show overall stats */}
            {salesData && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Completed Orders */}
                    <Card
                        className={`cursor-pointer transition-all hover:shadow-md ${status === "completed" ? "ring-2 ring-green-500" : ""}`}
                        onClick={() => handleStatusCardClick("completed")}
                    >
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Completed</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-lg font-bold">{salesData.overallSummary.completedOrders} Orders</div>
                            <div className="text-sm text-muted-foreground">
                                {formatCurrency(salesData.overallStatusBreakdown?.completed?.total || 0)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card
                        className={`cursor-pointer transition-all hover:shadow-md ${status === "pending" ? "ring-2 ring-yellow-500" : ""}`}
                        onClick={() => handleStatusCardClick("pending")}
                    >
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-lg font-bold">{salesData.overallSummary.pendingOrders} Orders</div>
                            <div className="text-sm text-muted-foreground">
                                {formatCurrency(salesData.overallStatusBreakdown?.pending?.total || 0)}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Delivered Orders */}
                    <Card
                        className={`cursor-pointer transition-all hover:shadow-md ${status === "delivered" ? "ring-2 ring-emerald-500" : ""}`}
                        onClick={() => handleStatusCardClick("delivered")}
                    >
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-lg font-bold">{salesData.overallSummary.deliveredOrders} Orders</div>
                            <div className="text-sm text-muted-foreground">
                                {formatCurrency(salesData.overallStatusBreakdown?.delivered?.total || 0)}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Cancelled Orders */}
                    <Card
                        className={`cursor-pointer transition-all hover:shadow-md ${status === "cancelled" ? "ring-2 ring-red-500" : ""}`}
                        onClick={() => handleStatusCardClick("cancelled")}
                    >
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-lg font-bold">{salesData.overallSummary.cancelledOrders} Orders</div>
                            <div className="text-sm text-muted-foreground">
                                {formatCurrency(salesData.overallStatusBreakdown?.cancelled?.total || 0)}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pending Orders */}



                </div>
            )}

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block">Time Period</label>
                            <Select value={period} onValueChange={setPeriod}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="yearly">This Year</SelectItem>
                                    <SelectItem value="monthly">This Month</SelectItem>
                                    <SelectItem value="weekly">This Week</SelectItem>
                                    <SelectItem value="custom">Custom Range</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block">Status</label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="confirmed">Confirmed</SelectItem>
                                    <SelectItem value="processing">Processing</SelectItem>
                                    <SelectItem value="shipped">Shipped</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="delivered">Delivered</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                    <SelectItem value="returned">Returned</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {period === "custom" && (
                            <>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Start Date</label>
                                    <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">End Date</label>
                                    <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                                </div>
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Summary Cards */}
            {salesData && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(salesData.summary.totalSales)}</div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                                <Package className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{salesData.summary.totalOrders}</div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Filtered Orders</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{salesData.orders.length}</div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(salesData.summary.averageOrderValue)}</div>
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}

            {/* Charts */}
            {salesData && salesData.chartData.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sales Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={salesData.chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                                    <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Orders by Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart
                                    data={Object.entries(salesData.statusBreakdown).map(([status, data]) => ({
                                        status,
                                        count: data.count,
                                        total: data.total,
                                    }))}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="status" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* View Mode Toggle */}
            <div className="flex gap-2">
                <Button variant={viewMode === "summary" ? "default" : "outline"} onClick={() => setViewMode("summary")}>
                    Summary View
                </Button>
                <Button variant={viewMode === "detailed" ? "default" : "outline"} onClick={() => setViewMode("detailed")}>
                    Detailed View
                </Button>
            </div>

            {/* Orders Table with Pagination */}
            {salesData && (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>
                                    {viewMode === "detailed" ? "Detailed Sales Records" : "Sales Summary"}
                                    <span className="text-sm font-normal text-muted-foreground ml-2">
                                        ({salesData.orders.length} orders)
                                        {totalPages > 1 && (
                                            <span>
                                                {" "}
                                                • Page {currentPage} of {totalPages}
                                            </span>
                                        )}
                                    </span>
                                </CardTitle>
                            </div>
                            {totalPages > 1 && (
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <span className="text-sm text-muted-foreground">
                                        {startIndex + 1}-{Math.min(endIndex, salesData.orders.length)} of {salesData.orders.length}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2">Order #</th>
                                        <th className="text-left p-2">Customer</th>
                                        <th className="text-left p-2">Date</th>
                                        <th className="text-left p-2">Status</th>
                                        <th className="text-left p-2">Payment</th>
                                        <th className="text-right p-2">Total</th>
                                        {viewMode === "detailed" && <th className="text-left p-2">Items</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentOrders.map((order) => (
                                        <tr key={order._id} className="border-b hover:bg-muted/50">
                                            <td className="p-2 font-medium">{order.order_number}</td>
                                            <td className="p-2">
                                                <div>
                                                    <div className="font-medium">{order.user_id?.name || "N/A"}</div>
                                                    <div className="text-sm text-muted-foreground">{order.user_id?.email || "N/A"}</div>
                                                </div>
                                            </td>
                                            <td className="p-2 text-sm">{formatDate(order.createdAt)}</td>
                                            <td className="p-2">
                                                <Badge className={statusColors[order.status] || "bg-gray-100 text-gray-800"}>
                                                    {order.status}
                                                </Badge>
                                            </td>
                                            <td className="p-2">
                                                <div className="text-sm">
                                                    <div>{order.payment_method}</div>
                                                    <Badge
                                                        variant={order.payment_status === "completed" ? "default" : "secondary"}
                                                        className="text-xs"
                                                    >
                                                        {order.payment_status}
                                                    </Badge>
                                                </div>
                                            </td>
                                            <td className="p-2 text-right font-medium">{formatCurrency(order.total)}</td>
                                            {viewMode === "detailed" && (
                                                <td className="p-2">
                                                    <div className="space-y-1">
                                                        {order.items.map((item, index) => (
                                                            <div key={index} className="text-sm">
                                                                <div className="font-medium">{item.name}</div>
                                                                <div className="text-muted-foreground">
                                                                    {item.quantity}x {formatCurrency(item.price)}
                                                                    {item.size && ` • Size: ${item.size}`}
                                                                    {item.color && ` • Color: ${item.color}`}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
