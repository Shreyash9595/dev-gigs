import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import Gig from "@/models/Gig.js";
import User from "@/models/User.js";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(request) {
  await connectDb();
  // Find all gigs and populate the 'postedBy' field with user details
  const gigs = await Gig.find({}).populate("postedBy");
  return NextResponse.json({ success: true, gigs });
}

export async function POST(request) {
  await connectDb();
  const session = await getServerSession(authOptions);

  // Check if the user is logged in
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  // Get the current user from the database
  const currentUser = await User.findOne({ email: session.user.email });

  if (!currentUser) {
    console.error("CRITICAL ERROR: User from session was not found in the database.");
    return NextResponse.json({ success: false, message: "Authenticated user not found in database" }, { status: 500 });
  }
  
  // Get the form data from the request
  const body = await request.json();

  // Create a new gig document in the database
  const newGig = await Gig.create({
    ...body,
    postedBy: currentUser._id, // Link the gig to the logged-in user
  });

  return NextResponse.json({ success: true, gig: newGig });
}