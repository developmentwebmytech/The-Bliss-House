import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { Order, OrderDocument } from '@/models/Order'; // Adjust path to your Order model
import { connectDB } from '@/lib/mongodb'; // Utility to connect to MongoDB

// GET handler for /api/users/[id]/admin-order
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Connect to MongoDB
    await connectDB();

    // Extract query parameters (page and limit)
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    // Validate userId
    const userId = params.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { error: 'Invalid user ID' },
        { status: 400 }
      );
    }

    // Pagination settings
    const skip = (page - 1) * limit;

    // Fetch orders for the user
    const [orders, total] = await Promise.all([
      Order.find({ user_id: new mongoose.Types.ObjectId(userId) })
        .skip(skip)
        .limit(limit)
        .lean(), // Convert to plain JavaScript objects for better performance
      Order.countDocuments({ user_id: new mongoose.Types.ObjectId(userId) }),
    ]);

    // Return paginated orders
    return NextResponse.json({
      orders,
      total,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}