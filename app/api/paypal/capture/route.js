import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import Gig from "@/models/Gig.js";
import Payment from "@/models/Payment.js";
import User from "@/models/User.js";

// Helper function to get PayPal access token
const getPayPalAccessToken = async () => {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const response = await fetch(`${process.env.PAYPAL_API_BASE}/v1/oauth2/token`, {
        method: "POST",
        body: "grant_type=client_credentials",
        headers: {
            Authorization: `Basic ${auth}`,
        },
    });

    const data = await response.json();
    return data.access_token;
};

export async function POST(request) {
    await connectDb();
    const { orderID, gigId } = await request.json();

    // --- FINAL SIMULATION LOGIC ---
    // If this is a simulated order, just update the database and finish.
    if (orderID === 'SIMULATED_ORDER') {
        await Gig.findByIdAndUpdate(gigId, { status: 'completed' });
        // Optionally create a payment record for the simulation
        const gig = await Gig.findById(gigId).populate("postedBy").populate("claimedBy");
        await Payment.create({
            oid: `sim_${Date.now()}`,
            amount: gig.price,
            to_user: gig.claimedBy.username,
            from_user: gig.postedBy.username,
            gig_id: gigId,
            done: true,
        });
        return NextResponse.json({ success: true, message: "Payment simulated successfully" });
    }
    // -----------------------------

    // If it's a real order, proceed with capturing it from PayPal
    try {
        const accessToken = await getPayPalAccessToken();
        
        const response = await fetch(`${process.env.PAYPAL_API_BASE}/v2/checkout/orders/${orderID}/capture`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
        });

        const data = await response.json();

        if (data.status === "COMPLETED") {
            const gig = await Gig.findById(gigId).populate("postedBy").populate("claimedBy");
            await Payment.create({
                oid: orderID,
                amount: gig.price,
                to_user: gig.claimedBy.username,
                from_user: gig.postedBy.username,
                gig_id: gigId,
                done: true,
            });
            await Gig.findByIdAndUpdate(gigId, { status: 'completed' });
            return NextResponse.json({ success: true, message: "Payment successful and captured" });
        }
        
        return NextResponse.json({ success: false, message: "Payment not completed", data });

    } catch (error) {
        console.error("Failed to capture order:", error);
        return NextResponse.json({ success: false, message: "Failed to capture order" }, { status: 500 });
    }
}
