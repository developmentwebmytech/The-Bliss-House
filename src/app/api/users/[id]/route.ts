// import { NextResponse } from "next/server"
// import { connectDB } from "@/lib/mongodb"
// import { User } from "@/models/User"
// import { getServerSession } from "next-auth"
// import { isValidObjectId } from "mongoose"

// export async function GET(req: Request, { params }: { params: Promise<{ id: string }>}) {
//   try {
//     const session = await getServerSession()

//     if (!session) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//     }

//    const { id } = await params

//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
//     }

//     await connectDB()

//     const user = await User.findById(id).select("-password").lean()

//     if (!user) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 })
//     }

//     return NextResponse.json({ user })
//   } catch (error) {
//     console.error("Error fetching user:", error)
//     return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 })
//   }
// }

// export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }>}) {
//   try {
//     const session = await getServerSession()

//     if (!session) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//     }

//    const { id } = await params

//     if (!isValidObjectId(id)) {
//       return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
//     }

//     await connectDB()

//     // Check if user exists
//     const user = await User.findById(id)

//     if (!user) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 })
//     }

//     // Prevent deleting the current user
//     if (user.email === session.user?.email) {
//       return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 })
//     }

//     // Delete user
//     await User.findByIdAndDelete(id)

//     return NextResponse.json({
//       message: "User deleted successfully",
//     })
//   } catch (error) {
//     console.error("Error deleting user:", error)
//     return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
//   }
// }


import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { User } from "@/models/User"
import { getServerSession } from "next-auth"
import { isValidObjectId } from "mongoose"
import bcrypt from "bcryptjs"

// ================= GET (Already Exists) =================
export async function GET(req: Request, { params }: { params: Promise<{ id: string }>}) {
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

// ================= DELETE (Already Exists) =================
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }>}) {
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

    const user = await User.findById(id)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.email === session.user?.email) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 })
    }

    await User.findByIdAndDelete(id)

    return NextResponse.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
  }
}

// ================= PUT (Update Profile) =================
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }>}) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const { name, email } = await req.json()
    await connectDB()

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, email },
      { new: true }
    ).select("-password")

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}

// ================= PATCH (Change Password) =================
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }>}) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const { password } = await req.json()
    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 })
    }

    await connectDB()
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.findByIdAndUpdate(id, { password: hashedPassword })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Password updated successfully" })
  } catch (error) {
    console.error("Error updating password:", error)
    return NextResponse.json({ error: "Failed to update password" }, { status: 500 })
  }
}

