import Organization from "../models/Organization.js";
import BloodInventory from "../models/BloodInventory.js";
import AuditLog from "../models/AuditLog.js";

export async function myOrganization(req, res) {
  const organization = await Organization.findOne({ user: req.user._id });
  if (!organization) return res.status(404).json({ message: "Organization profile not found" });
  res.json({ organization });
}

export async function listOrganizations(req, res) {
  const filter = { verificationStatus: "verified" };
  if (req.query.city) filter.city = new RegExp(`^${req.query.city}$`, "i");
  if (req.query.type && ["hospital", "bloodbank"].includes(req.query.type)) filter.organizationType = req.query.type;
  const organizations = await Organization.find(filter).select("-registrationNumber -verifiedBy -verificationNote").sort({ name: 1 });
  const ids = organizations.map(o => o._id);
  const inventory = await BloodInventory.find({ organization: { $in: ids } });
  const byOrg = new Map();
  for (const item of inventory) {
    const key = item.organization.toString();
    byOrg.set(key, [...(byOrg.get(key) || []), item]);
  }
  res.json({ organizations: organizations.map(o => ({ ...o.toObject(), inventory: byOrg.get(o._id.toString()) || [] })) });
}

export async function updateInventory(req, res) {
  const organization = await Organization.findOne({ user: req.user._id, verificationStatus: "verified" });
  if (!organization) return res.status(403).json({ message: "Only verified organizations can manage inventory" });

  const { bloodGroup, componentType = "whole_blood", unitsAvailable } = req.body;
  if (!Number.isInteger(unitsAvailable) || unitsAvailable < 0) {
    return res.status(400).json({ message: "unitsAvailable must be a non-negative integer" });
  }

  const availabilityStatus = unitsAvailable === 0 ? "unavailable" : unitsAvailable <= 3 ? "low" : "available";
  const inventory = await BloodInventory.findOneAndUpdate(
    { organization: organization._id, bloodGroup, componentType },
    { $set: { unitsAvailable, availabilityStatus, lastUpdatedBy: req.user._id } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await AuditLog.create({
    actor: req.user._id, action: "INVENTORY_UPDATED",
    entityType: "BloodInventory", entityId: inventory._id,
    details: { bloodGroup, componentType, unitsAvailable, availabilityStatus: inventory.availabilityStatus }
  });
  res.json({ inventory });
}
