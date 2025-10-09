import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import User from "@/models/User.js";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(request) {
  await connectDb();
  const session = await getServerSession(authOptions);

  // Protect the route
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { razorpayid, razorpaysecret } = body;

  // Find the current user and update their payment details
  const updatedUser = await User.findOneAndUpdate(
    { email: session.user.email },
    { razorpayid, razorpaysecret },
    { new: true } // This option returns the updated document
  );

  if (!updatedUser) {
    return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, user: updatedUser });
}