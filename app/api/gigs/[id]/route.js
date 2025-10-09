import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import Gig from "@/models/Gig.js";
import User from "@/models/User.js";

export async function GET(request, { params }) {
  await connectDb();
  const { id } = params;

  // Find the specific gig by its ID and populate user details
  const gig = await Gig.findById(id).populate("postedBy");

  if (!gig) {
    return NextResponse.json({ success: false, message: "Gig not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, gig });
}