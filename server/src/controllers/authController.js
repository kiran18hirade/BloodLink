import User from "../models/User.js";
import DonorProfile from "../models/DonorProfile.js";
import Organization from "../models/Organization.js";
import { signToken } from "../utils/token.js";

export async function register(req, res) {
  const { name, email, phone, password, role, bloodGroup, city, state, organizationName, organizationType, registrationNumber, address, pincode, latitude, longitude } = req.body;
  if (!["donor", "individual", "hospital", "bloodbank"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }
  if (!name || !email || !phone || !password || password.length < 8) {
    return res.status(400).json({ message: "Name, email, phone and password (min 8 chars) are required" });
  }

  let location;
  if (role === "hospital" || role === "bloodbank") {
    if (!organizationName || !registrationNumber || !address || !city || !state || !pincode) {
      return res.status(400).json({ message: "Organization details are required" });
    }
    const hasLatitude = latitude !== undefined && latitude !== null && latitude !== "";
    const hasLongitude = longitude !== undefined && longitude !== null && longitude !== "";
    if (hasLatitude !== hasLongitude) {
      return res.status(400).json({ message: "Latitude and longitude must be provided together" });
    }
    if (hasLatitude) {
      if (
        typeof latitude !== "number"
        || typeof longitude !== "number"
        || !Number.isFinite(latitude)
        || !Number.isFinite(longitude)
        || latitude < -90
        || latitude > 90
        || longitude < -180
        || longitude > 180
      ) {
        return res.status(400).json({ message: "Coordinates must be valid latitude and longitude values" });
      }
      location = { type: "Point", coordinates: [longitude, latitude] };
    }
  }

  const user = await User.create({ name, email, phone, password, role });
  try {
    if (role === "donor") {
      if (!bloodGroup || !city || !state) throw new Error("Donor blood group, city and state are required");
      await DonorProfile.create({ user: user._id, bloodGroup, city, state });
    }
    if (role === "hospital" || role === "bloodbank") {
      await Organization.create({
        user: user._id, organizationType: role, name: organizationName,
        registrationNumber, contactEmail: email, contactPhone: phone,
        address, city, state, pincode, ...(location ? { location } : {})
      });
    }
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }

  res.status(201).json({
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password || ""))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  if (!user.isActive) return res.status(403).json({ message: "Account is disabled" });
  res.json({
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
}

export async function me(req, res) {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone, role: req.user.role } });
}
