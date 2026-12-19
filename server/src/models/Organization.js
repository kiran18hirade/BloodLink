import mongoose from "mongoose";

const locationSchema = new mongoose.Schema({
  type: { type: String, enum: ["Point"], required: true },
  coordinates: {
    type: [Number],
    required: true,
    validate: {
      validator(coordinates) {
        return coordinates.length === 2
          && Number.isFinite(coordinates[0])
          && Number.isFinite(coordinates[1])
          && coordinates[0] >= -180
          && coordinates[0] <= 180
          && coordinates[1] >= -90
          && coordinates[1] <= 90;
      },
      message: "Location must contain valid [longitude, latitude] coordinates"
    }
  }
}, { _id: false });

const organizationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  organizationType: { type: String, enum: ["hospital", "bloodbank"], required: true },
  name: { type: String, required: true, trim: true },
  registrationNumber: { type: String, required: true, trim: true },
  contactEmail: { type: String, required: true, lowercase: true, trim: true },
  contactPhone: { type: String, required: true, trim: true },
  address: { type: String, required: true },
  city: { type: String, required: true, index: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  location: { type: locationSchema, default: undefined },
  verificationStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
  verificationNote: String,
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  verifiedAt: Date
}, { timestamps: true });

organizationSchema.index({ location: "2dsphere" });
organizationSchema.index({ verificationStatus: 1, city: 1 });

export default mongoose.model("Organization", organizationSchema);
