// components/ui/ConditionalNav.tsx
"use client"

import Navbar from "@/components/Navbar"
import Navtop from "@/components/Navtop"
import { usePathname } from "next/navigation"

export default function ConditionalNav() {
  const pathname = usePathname()
  const isDashboard = pathname.startsWith("/dashboard")

  if (isDashboard) return null
  return (
    <>
      <Navtop />
      <Navbar />
    </>
  )
}
