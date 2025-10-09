import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import Gig from "@/models/Gig.js";
import User from "@/models/User.js";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";

export async function POST(request, { params }) {
  await connectDb();
  const session = await getServerSession(authOptions);

  // Protect the route
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const currentUser = await User.findOne({ email: session.user.email });

  // Find the gig to be claimed
  const gig = await Gig.findById(id);

  if (!gig) {
    return NextResponse.json({ success: false, message: "Gig not found" }, { status: 404 });
  }

  // Check if the gig is already claimed or if the user is claiming their own gig
  if (gig.status !== 'open' || gig.postedBy.equals(currentUser._id)) {
    return NextResponse.json({ success: false, message: "Cannot claim this gig" }, { status: 400 });
  }

  // Update the gig
  const updatedGig = await Gig.findByIdAndUpdate(
    id,
    {
      $set: {
        status: 'claimed',
        claimedBy: currentUser._id,
      },
    },
    { new: true } // Return the updated document
  );

  return NextResponse.json({ success: true, gig: updatedGig });
}