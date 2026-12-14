import PatientEnquiry from "../models/PatientEnquiry.js";
import Organization from "../models/Organization.js";

export async function createEnquiry(req, res) {
  const { patientName, bloodGroup, componentType = "whole_blood", unitsRequired, city, state, organizationId, message } = req.body;
  if (!Number.isInteger(unitsRequired) || unitsRequired < 1) return res.status(400).json({ message: "unitsRequired must be a positive integer" });
  let organization = null;
  if (organizationId) {
    organization = await Organization.findOne({ _id: organizationId, verificationStatus: "verified" });
    if (!organization) return res.status(400).json({ message: "Select a verified organization" });
  }
  const enquiry = await PatientEnquiry.create({
    individual: req.user._id, patientName, bloodGroup, componentType,
    unitsRequired, city, state, organization: organization?._id, message
  });
  res.status(201).json({ enquiry });
}

export async function myEnquiries(req, res) {
  const enquiries = await PatientEnquiry.find({ individual: req.user._id }).populate("organization", "name city contactPhone").sort({ createdAt: -1 });
  res.json({ enquiries });
}
