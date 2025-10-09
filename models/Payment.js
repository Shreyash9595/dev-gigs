import mongoose from "mongoose";
const { Schema, model } = mongoose;

const PaymentSchema = new Schema({
    oid: { type: String, required: true }, // Order ID from Razorpay
    amount: { type: Number, required: true },
    to_user: { type: String, required: true }, // Username of the recipient
    from_user: { type: String, required: true }, // Username of the sender
    gig_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig' },
    done: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Payment || model("Payment", PaymentSchema);