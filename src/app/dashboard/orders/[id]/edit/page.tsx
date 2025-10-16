"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export default function UserOrdersPage() {
  const searchParams = useSearchParams()
  const id = searchParams.get("id") || searchParams.get("user") // can be userId or orderId

  const [orders, setOrders] = useState<any[]>([])
  const [singleOrder, setSingleOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("🔍 Extracted ID from URL:", id)

    if (id) {
      const url = `/api/users/order1/${id}`
      console.log("📡 Fetching from:", url)

      fetch(url)
        .then((res) => res.json())
        .then((data) => {
          console.log("✅ API returned:", data)

          if (data.order) {
            setSingleOrder(data.order)
          } else if (data.orders) {
            setOrders(data.orders)
          }
        })
        .catch((err) => {
          console.error("❌ Fetch error:", err)
        })
        .finally(() => setLoading(false))
    }
  }, [id])

  if (loading) return <p className="p-6 text-center">Loading orders...</p>

  // 🔹 If single order found
  if (singleOrder) {
    return (
      <div className="max-w-4xl mx-auto py-10">
        <h1 className="text-3xl font-bold text-center">Order Details</h1>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Order #{singleOrder._id}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Status: {singleOrder.status}</p>
            <p>Tracking: {singleOrder.trackingNumber || "N/A"}</p>
            <div className="mt-4">
              <h3 className="font-semibold">Items:</h3>
              <ul className="list-disc pl-6">
                {singleOrder.items.map((item: any, i: number) => (
                  <li key={i}>
                    {item.product?.name || "Unknown"} × {item.quantity} — $
                    {item.price}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // 🔹 Otherwise, show all orders for a user
  return (
    <div className="max-w-4xl mx-auto py-10 space-y-6">
      <h1 className="text-3xl font-bold text-center">User Orders</h1>
      {orders.length === 0 ? (
        <p className="text-center">No orders found.</p>
      ) : (
        orders.map((order) => (
          <Card key={order._id}>
            <CardHeader>
              <CardTitle>Order #{order._id}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Status: {order.status}</p>
              <p>Tracking: {order.trackingNumber || "N/A"}</p>
              <div className="mt-4">
                <h3 className="font-semibold">Items:</h3>
                <ul className="list-disc pl-6">
                  {order.items.map((item: any, i: number) => (
                    <li key={i}>
                      {item.product?.name || "Unknown"} × {item.quantity} — $
                      {item.price}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )
}
