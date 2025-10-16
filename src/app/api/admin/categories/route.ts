import mongoose from "mongoose"
import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { Category } from "@/lib/models/Category"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const parentCategory = searchParams.get("parentCategory")
    const skip = (page - 1) * limit

    const filter: any = {}
    if (parentCategory && parentCategory !== "none") {
      try {
        filter.parentCategory = new mongoose.Types.ObjectId(parentCategory)
      } catch {
        return NextResponse.json(
          { error: "Invalid parentCategory ID" },
          { status: 400 }
        )
      }
    }

    const categories = await Category.find(filter)
      .populate("parentCategory", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const allCategories = await Category.find()
      .populate("parentCategory", "name")
      .sort({ createdAt: -1 })

    const total = await Category.countDocuments(filter)
    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      categories,
      total,
      totalPages,
      page,
      limit,
      allCategories,
    })
  } catch (error: any) {
    console.error("🔥 Error in /api/admin/categories GET:", error)
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()
    console.log("📥 Incoming category body:", body)

    if (!body.name || body.name.trim() === "") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    if (!body.parentCategory || body.parentCategory === "none" || body.parentCategory === "") {
      body.parentCategory = null
    }

    const existing = await Category.findOne({ name: body.name })
    if (existing) {
      return NextResponse.json({ error: "Category already exists" }, { status: 400 })
    }

    const category = new Category(body)
    await category.save()

    return NextResponse.json(category, { status: 201 })
  } catch (error: any) {
    console.error("❌ Error creating category:", error.message, error.stack)
    return NextResponse.json(
      { error: error.message || "Failed to create category" },
      { status: 500 }
    )
  }
}

