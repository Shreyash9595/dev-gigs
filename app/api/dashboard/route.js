import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import Gig from "@/models/Gig.js";
import User from "@/models/User.js";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(request) {
  await connectDb();
  const session = await getServerSession(authOptions);

  // Protect the route
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  // Find the current user in the database
  const currentUser = await User.findOne({ email: session.user.email });
  if (!currentUser) {
    return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
  }

  // Find all gigs where the 'postedBy' field matches the current user's ID
  const gigs = await Gig.find({ postedBy: currentUser._id });

  return NextResponse.json({ success: true, gigs });
}