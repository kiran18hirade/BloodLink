import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
  bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], required: true },
  componentType: { type: String, enum: ["whole_blood", "red_cells", "platelets", "plasma"], default: "whole_blood" },
  unitsAvailable: { type: Number, min: 0, required: true, default: 0 },
  availabilityStatus: { type: String, enum: ["unavailable", "low", "available"], default: "unavailable" },
  lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

inventorySchema.index({ organization: 1, bloodGroup: 1, componentType: 1 }, { unique: true });

inventorySchema.pre("validate", function () {
  this.availabilityStatus = this.unitsAvailable === 0 ? "unavailable" : this.unitsAvailable <= 3 ? "low" : "available";
});

export default mongoose.model("BloodInventory", inventorySchema);
