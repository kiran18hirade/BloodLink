import mongoose from "mongoose";

const donorProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], required: true },
  dateOfBirth: Date,
  gender: { type: String, enum: ["female", "male", "other", "prefer_not_to_say"] },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], default: undefined } },
  isAvailable: { type: Boolean, default: true },
  lastDonationDate: Date
}, { timestamps: true });

donorProfileSchema.index({ location: "2dsphere" });
donorProfileSchema.index({ bloodGroup: 1, city: 1, isAvailable: 1 });

export default mongoose.model("DonorProfile", donorProfileSchema);
