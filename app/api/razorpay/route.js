import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import User from "@/models/User.js";
import Gig from "@/models/Gig.js";
import Payment from "@/models/Payment.js";
import Razorpay from "razorpay";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";

export async function POST(request) {
    // This function creates the order (already done)
    await connectDb();
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, message: "Unauthorized" });

    const body = await request.json();
    const { gigId } = body;

    const gig = await Gig.findById(gigId).populate("claimedBy");
    const recipient = gig.claimedBy;

    if (!recipient || !recipient.razorpayid || !recipient.razorpaysecret) {
        return NextResponse.json({ success: false, message: "Recipient payment details not configured" });
    }

    const instance = new Razorpay({ key_id: recipient.razorpayid, key_secret: recipient.razorpaysecret });
    const options = { amount: gig.price * 100, currency: "INR" };
    const order = await instance.orders.create(options);

    await Payment.create({
        oid: order.id,
        amount: gig.price,
        to_user: recipient.username,
        from_user: session.user.name,
        gig_id: gigId,
    });

    return NextResponse.json({ success: true, order, key_id: recipient.razorpayid });
}

export async function PUT(request) {
    // This new function verifies the payment
    await connectDb();
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    // Find the payment record in our database
    const payment = await Payment.findOne({ oid: razorpay_order_id });
    if (!payment) return NextResponse.json({ success: false, message: "Order ID not found" });

    // Find the recipient to get their secret key
    const recipient = await User.findOne({ username: payment.to_user });
    const secret = recipient.razorpaysecret;

    // Verify the signature
    const isVerified = validatePaymentVerification(
        { order_id: razorpay_order_id, payment_id: razorpay_payment_id },
        razorpay_signature,
        secret
    );

    if (isVerified) {
        // Update the payment record and the gig status
        await Payment.findOneAndUpdate({ oid: razorpay_order_id }, { done: true });
        await Gig.findByIdAndUpdate(payment.gig_id, { status: 'completed' });
        return NextResponse.json({ success: true, message: "Payment Verified" });
    } else {
        return NextResponse.json({ success: false, message: "Payment Verification Failed" });
    }
}