import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { User } from "@/models/User"
import { getServerSession } from "next-auth"
import { isValidObjectId } from "mongoose"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    await connectDB()

    const user = await User.findById(id).select("-password").lean()

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const { name, email, phone } = await req.json()

    // Basic input validation
    if (!name || (!email && !phone)) {
      return NextResponse.json({ error: "Name and either email or phone are required" }, { status: 400 })
    }

    // Email format validation if provided
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
      }
    }

    // Phone format validation if provided (basic example, adjust as needed)
    if (phone) {
      const phoneRegex = /^\+?[1-9]\d{1,14}$/
      if (!phoneRegex.test(phone)) {
        return NextResponse.json({ error: "Invalid phone format" }, { status: 400 })
      }
    }

    await connectDB()

    // Check if user exists
    const user = await User.findById(id)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Check for duplicate email or phone
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } })
      if (existingUser) {
        return NextResponse.json({ error: "Email already in use" }, { status: 400 })
      }
    }
    if (phone && phone !== user.phone) {
      const existingUser = await User.findOne({ phone, _id: { $ne: id } })
      if (existingUser) {
        return NextResponse.json({ error: "Phone already in use" }, { status: 400 })
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, email, phone },
      { new: true, runValidators: true }
    ).select("-password").lean()

    return NextResponse.json({
      message: "User updated successfully",
      user: updatedUser
    })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    await connectDB()

    // Check if user exists
    const user = await User.findById(id)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Prevent deleting the current user
    if (user.email === session.user?.email) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 })
    }

    // Delete user
    await User.findByIdAndDelete(id)

    return NextResponse.json({
      message: "User deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
  }
}

// New POST endpoint for Google login handling
export async function POST(req: Request) {
  try {
    const session = await getServerSession()

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { email, name } = session.user

    if (!email || !name) {
      return NextResponse.json({ error: "Invalid Google user data" }, { status: 400 })
    }

    await connectDB()

    // Check if user already exists
    let user = await User.findOne({ email })

    if (user) {
      // Update existing user if needed
      if (!user.isOAuthUser) {
        user = await User.findOneAndUpdate(
          { email },
          { isOAuthUser: true, name },
          { new: true, runValidators: true }
        ).select("-password").lean()
      }
    } else {
      // Create new user for Google login
      user = await User.create({
        email,
        name,
        isOAuthUser: true,
        role: "user",
        isActive: true,
      })
      user = await User.findById(user._id).select("-password").lean()
    }

    return NextResponse.json({
      message: "User authenticated successfully",
      user
    })
  } catch (error) {
    console.error("Error handling Google login:", error)
    return NextResponse.json({ error: "Failed to process Google login" }, { status: 500 })
  }
}