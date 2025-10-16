"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"

type Merchant = {
  _id: string
  businessName: string
  businessType: string
  address: string
  mode: string
  status?: string
  createdAt?: string
  userId?: {
    _id: string
    name: string
    email: string
    phone: string
  }
}

export default function AccountMerchant() {
  const { data: session } = useSession()
  const userId = session?.user?.id || session?.user?.email

  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMerchants = async () => {
    if (!userId) return
    setIsLoading(true)
    setError(null)
    try {
      // console.log("Logged in user ID/email:", userId)

      const res = await fetch(`/api/admin/bookings/shareuser/${userId}`)
      if (!res.ok) throw new Error("Failed to fetch merchants")

      const data = await res.json()
      // console.log("Fetched merchants:", data)

      setMerchants(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (userId) fetchMerchants()
  }, [userId])

  return (
    <main className="mx-auto w-full max-w-6xl p-4 md:p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">My Merchants</h1>
          <p className="text-sm text-slate-600">Merchants shared with you</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-700">
            {merchants.length} total
          </span>
          <button
            onClick={fetchMerchants}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-sky-700"
          >
            Refresh
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border p-6 shadow-sm">
              <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-5 w-28 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-5 w-56 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded border p-4 text-sm text-rose-700">
          Could not load merchants.
        </div>
      ) : merchants.length === 0 ? (
        <div className="rounded border border-dashed p-8 text-center text-sm text-slate-600">
          No shared merchants found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {merchants.map((m) => (
            <article
              key={m._id}
              className="rounded-xl border bg-white p-6 shadow-md hover:shadow-lg transition"
            >
              <h2 className="text-lg font-semibold text-slate-800">
                {m.businessName}
              </h2>
              <p className="text-sm text-slate-600">
                {m.businessType} • {m.mode}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-700">
                <p>
                  <span className="font-medium">Address:</span> {m.address}
                </p>
                {m.status && (
                  <p>
                    <span className="font-medium">Status:</span> {m.status}
                  </p>
                )}
                {m.createdAt && (
                  <p>
                    <span className="font-medium">Created:</span>{" "}
                    {new Date(m.createdAt).toLocaleString()}
                  </p>
                )}
              </div>

              {m.userId && (
                <div className="mt-5 rounded-lg bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">
                    Shared By
                  </h3>
                  <p className="text-sm">
                    <span className="font-medium">Name:</span> {m.userId.name}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Email:</span>{" "}
                    {m.userId.email}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Phone:</span> {m.userId.phone}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
