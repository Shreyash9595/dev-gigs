import mongoose from "mongoose";
const { Schema, model } = mongoose;

const GigSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  status: {
    type: String,
    enum: ['open', 'claimed', 'completed'],
    default: 'open'
  },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.models.Gig || model("Gig", GigSchema);