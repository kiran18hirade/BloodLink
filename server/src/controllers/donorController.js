import DonorProfile from "../models/DonorProfile.js";

export async function getMyDonorProfile(req, res) {
  const profile = await DonorProfile.findOne({ user: req.user._id });
  if (!profile) return res.status(404).json({ message: "Donor profile not found" });
  res.json({ profile });
}

export async function updateAvailability(req, res) {
  const profile = await DonorProfile.findOneAndUpdate(
    { user: req.user._id }, { isAvailable: Boolean(req.body.isAvailable) },
    { new: true, runValidators: true }
  );
  if (!profile) return res.status(404).json({ message: "Donor profile not found" });
  res.json({ profile });
}

export async function searchDonors(req, res) {
  const filter = { isAvailable: true };
  if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
  if (req.query.city) filter.city = new RegExp(req.query.city, "i");
  const donors = await DonorProfile.find(filter).populate("user", "name").select("bloodGroup city state isAvailable user");
  res.json({ donors });
}
