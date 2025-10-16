// import { type NextRequest, NextResponse } from "next/server"
// import { connectDB } from "@/lib/mongodb"
// import { Category } from "@/lib/models/Category"
// import mongoose from "mongoose"

// export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
//   try {
//     await connectDB()
//     const category = await Category.findById(params.id).populate("parentCategory")
//     if (!category) {
//       return NextResponse.json({ error: "Category not found" }, { status: 404 })
//     }
//     return NextResponse.json(category)
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to fetch category" }, { status: 500 })
//   }
// }


// export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
//   try {
//     await connectDB()
//     const body = await request.json()
//     console.log("📥 Updating category:", params.id, body)

//     if (!mongoose.Types.ObjectId.isValid(params.id)) {
//       return NextResponse.json({ error: "Invalid category ID" }, { status: 400 })
//     }

//     // normalize parentCategory
//     if (!body.parentCategory || body.parentCategory === "none" || body.parentCategory === "") {
//       body.parentCategory = null
//     }

//     // check duplicate name (exclude current category)
//     const existing = await Category.findOne({ name: body.name, _id: { $ne: params.id } })
//     if (existing) {
//       return NextResponse.json(
//         { error: "Category name already exists" },
//         { status: 400 }
//       )
//     }

//     const updatedCategory = await Category.findByIdAndUpdate(params.id, body, {
//       new: true,
//       runValidators: true,
//     })

//     if (!updatedCategory) {
//       return NextResponse.json({ error: "Category not found" }, { status: 404 })
//     }

//     return NextResponse.json(updatedCategory, { status: 200 })
//   } catch (error: any) {
//     console.error("❌ Error updating category:", error)
//     return NextResponse.json(
//       { error: error.message || "Failed to update category" },
//       { status: 500 }
//     )
//   }
// }

// export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
//   try {
//     await connectDB()

//     if (!mongoose.Types.ObjectId.isValid(params.id)) {
//       return NextResponse.json({ error: "Invalid category ID" }, { status: 400 })
//     }

//     const deleted = await Category.findByIdAndDelete(params.id)

//     if (!deleted) {
//       return NextResponse.json({ error: "Category not found" }, { status: 404 })
//     }

//     return NextResponse.json({ message: "Category deleted successfully" }, { status: 200 })
//   } catch (error: any) {
//     console.error("❌ Error deleting category:", error)
//     return NextResponse.json(
//       { error: error.message || "Failed to delete category" },
//       { status: 500 }
//     )
//   }
// }

// import { type NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/lib/mongodb";
// import { Category, ICategory } from "@/lib/models/Category"; // make sure ICategory interface exists
// import mongoose from "mongoose";

// // GET category by ID
// export async function GET(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     await connectDB();
//     const category = await Category.findById(params.id).populate("parentCategory") as ICategory | null;

//     if (!category) {
//       return NextResponse.json({ error: "Category not found" }, { status: 404 });
//     }

//     return NextResponse.json(category);
//   } catch (err) {
//     console.error("❌ Failed to fetch category:", err);
//     return NextResponse.json({ error: "Failed to fetch category" }, { status: 500 });
//   }
// }

// // UPDATE category
// export async function PUT(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     await connectDB();

//     // Explicit type for request body
//     const body: Partial<ICategory> = await request.json();
//     console.log("📥 Updating category:", params.id, body);

//     if (!mongoose.Types.ObjectId.isValid(params.id)) {
//       return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
//     }

//     // Normalize parentCategory
//     if (!body.parentCategory || body.parentCategory === "none" || body.parentCategory === "") {
//       body.parentCategory = null;
//     }

//     // Check duplicate name (exclude current category)
//     const existing = await Category.findOne({ name: body.name, _id: { $ne: params.id } });
//     if (existing) {
//       return NextResponse.json({ error: "Category name already exists" }, { status: 400 });
//     }

//     const updatedCategory = await Category.findByIdAndUpdate(params.id, body, {
//       new: true,
//       runValidators: true,
//     }) as ICategory | null;

//     if (!updatedCategory) {
//       return NextResponse.json({ error: "Category not found" }, { status: 404 });
//     }

//     return NextResponse.json(updatedCategory, { status: 200 });
//   } catch (err) {
//     console.error("❌ Error updating category:", err);
//     return NextResponse.json(
//       { error: err instanceof Error ? err.message : "Failed to update category" },
//       { status: 500 }
//     );
//   }
// }

// // DELETE category
// export async function DELETE(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     await connectDB();

//     if (!mongoose.Types.ObjectId.isValid(params.id)) {
//       return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
//     }

//     const deleted = await Category.findByIdAndDelete(params.id);

//     if (!deleted) {
//       return NextResponse.json({ error: "Category not found" }, { status: 404 });
//     }

//     return NextResponse.json({ message: "Category deleted successfully" }, { status: 200 });
//   } catch (err) {
//     console.error("❌ Error deleting category:", err);
//     return NextResponse.json(
//       { error: err instanceof Error ? err.message : "Failed to delete category" },
//       { status: 500 }
//     );
//   }
// }


import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { Category } from "@/lib/models/Category"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const category = await Category.findById(params.id).populate("parentCategory")
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }
    return NextResponse.json(category)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch category" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const body = await request.json()

    // Handle parentCategory - convert empty string or "none" to null
    if (body.parentCategory === "" || body.parentCategory === "none" || body.parentCategory === undefined) {
      body.parentCategory = null
    }

    const category = await Category.findByIdAndUpdate(params.id, body, { new: true })
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }
    return NextResponse.json(category)
  } catch (error) {
    console.error("Error updating category:", error)
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const category = await Category.findByIdAndDelete(params.id)
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }
    return NextResponse.json({ message: "Category deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 })
  }
}


