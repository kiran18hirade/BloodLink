import Organization from "../models/Organization.js";
import BloodRequest from "../models/BloodRequest.js";
import DonorProfile from "../models/DonorProfile.js";
import Notification from "../models/Notification.js";

export async function createBloodRequest(req, res) {
  const organization = await Organization.findOne({ user: req.user._id, verificationStatus: "verified" });
  if (!organization) return res.status(403).json({ message: "Only verified hospitals and blood banks can publish requests" });

  const { bloodGroup, componentType = "whole_blood", unitsRequired, urgency = "normal", details, expiresAt } = req.body;
  if (!Number.isInteger(unitsRequired) || unitsRequired < 1) return res.status(400).json({ message: "unitsRequired must be a positive integer" });

  const request = await BloodRequest.create({
    organization: organization._id, bloodGroup, componentType, unitsRequired,
    urgency, city: organization.city, details, expiresAt
  });

  const donors = await DonorProfile.find({ bloodGroup, city: new RegExp(`^${organization.city}$`, "i"), isAvailable: true }).select("user");
  if (donors.length) {
    await Notification.insertMany(donors.map(d => ({
      user: d.user, title: "New blood request",
      message: `${bloodGroup} blood requested in ${organization.city}. Please review the request.`,
      type: "blood_request", relatedRequest: request._id
    })));
  }
  res.status(201).json({ request, notifiedDonors: donors.length });
}

export async function listBloodRequests(req, res) {
  const filter = { status: "active" };
  if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
  if (req.query.city) filter.city = new RegExp(req.query.city, "i");
  const requests = await BloodRequest.find(filter).populate("organization", "name organizationType city contactPhone").sort({ createdAt: -1 });
  res.json({ requests });
}

export async function respondToRequest(req, res) {
  if (req.user.role !== "donor") return res.status(403).json({ message: "Only donors can respond" });
  const request = await BloodRequest.findById(req.params.id);
  if (!request || request.status !== "active") return res.status(404).json({ message: "Active request not found" });

  const existing = request.responses.find(r => r.donor.toString() === req.user._id.toString());
  if (existing) return res.status(409).json({ message: "You have already responded to this request" });

  request.responses.push({ donor: req.user._id, status: req.body.status === "declined" ? "declined" : "interested" });
  await request.save();
  res.json({ message: "Response recorded", request });
}
