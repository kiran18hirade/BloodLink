import Organization from "../models/Organization.js";
import AuditLog from "../models/AuditLog.js";

export async function pendingOrganizations(req, res) {
  const organizations = await Organization.find({
    verificationStatus: "pending",
  })
    .populate("user", "name email phone")
    .sort({ createdAt: 1 });
  res.json({ organizations });
}

export async function verifyOrganization(req, res) {
  const { decision, note } = req.body;
  if (!["verified", "rejected"].includes(decision))
    return res
      .status(400)
      .json({ message: "Decision must be verified or rejected" });
  const organization = await Organization.findById(req.params.id);
  if (!organization)
    return res.status(404).json({ message: "Organization not found" });
  organization.verificationStatus = decision;
  organization.verificationNote = note || "";
  organization.verifiedBy = req.user._id;
  organization.verifiedAt = new Date();
  await organization.save();

  await AuditLog.create({
    actor: req.user._id,
    action: `ORGANIZATION_${decision.toUpperCase()}`,
    entityType: "Organization",
    entityId: organization._id,
    details: { note },
  });
  res.json({ organization });
}
