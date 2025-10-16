import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { connectDB } from "@/lib/mongodb"
import { User } from "@/models/User"

export async function PATCH(req: NextRequest) {
  await connectDB()

  const session = await getServerSession(authOptions)
  console.log("Session in PATCH:", session)

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    console.log("Request body:", body)
    const { name, email, phone } = body

    if (!name && !email && !phone) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 })
    }

    // Choose identifier: email first, otherwise phone
    const identifier: Record<string, any> = {}
    if (session.user.email) {
      identifier.email = session.user.email
    } else if (session.user.phone) {
      identifier.phone = session.user.phone
    } else {
      return NextResponse.json({ error: "No identifier available" }, { status: 400 })
    }

    const updatedUser = await User.findOneAndUpdate(
      identifier, // use email OR phone
      {
        $set: {
          ...(name && { name }),
          ...(email && { email }),
          ...(phone && { phone }),
        },
      },
      { new: true },
    )

    console.log("Database update result:", updatedUser)

    if (!updatedUser) {
      return NextResponse.json(
        { error: "User not found or update failed" },
        { status: 404 },
      )
    }

    console.log("Updated user:", updatedUser)
    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}
