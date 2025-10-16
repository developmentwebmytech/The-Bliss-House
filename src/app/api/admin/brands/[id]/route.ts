import { type NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Brand } from "@/lib/models/Brand";

// GET brand by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const brand = await Brand.findById(params.id);
    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }
    return NextResponse.json(brand);
  } catch (err) {
    console.error("❌ Failed to fetch brand:", err);
    return NextResponse.json(
      { error: "Failed to fetch brand" },
      { status: 500 }
    );
  }
}

// UPDATE brand
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }   // ✅ fixed: no Promise
) {
  try {
    await connectDB();
    const { id } = params;
    const body = await request.json();
    const brand = await Brand.findByIdAndUpdate(id, body, { new: true });
    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }
    return NextResponse.json(brand);
  } catch (err) {
    console.error("❌ Failed to update brand:", err);
    return NextResponse.json(
      { error: "Failed to update brand" },
      { status: 500 }
    );
  }
}

// DELETE brand
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const brand = await Brand.findByIdAndDelete(params.id);
    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Brand deleted successfully" });
  } catch (err) {
    console.error("❌ Failed to delete brand:", err);
    return NextResponse.json(
      { error: "Failed to delete brand" },
      { status: 500 }
    );
  }
}
