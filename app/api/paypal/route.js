import { NextResponse } from "next/server";
import connectDb from "@/db/connectDb";
import Gig from "@/models/Gig.js";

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
    const { gig } = await request.json();

    try {
        const accessToken = await getPayPalAccessToken();
        
        // Create a PayPal order
        const response = await fetch(`${process.env.PAYPAL_API_BASE}/v2/checkout/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
                intent: 'CAPTURE',
                purchase_units: [{
                    amount: {
                        currency_code: 'USD', // Or your desired currency
                        value: gig.price.toString(),
                    }
                }]
            })
        });
        
        const data = await response.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error("Failed to create order:", error);
        return NextResponse.json({ success: false, message: "Failed to create order" }, { status: 500 });
    }
}