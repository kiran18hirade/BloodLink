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
  if (req.query.city) {
    const escapedCity = String(req.query.city).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.city = new RegExp(`^${escapedCity}$`, "i");
  }
  if (req.query.type) {
    if (!["hospital", "bloodbank"].includes(req.query.type)) {
      return res.status(400).json({ message: "Invalid organization type" });
    }
    filter.organizationType = req.query.type;
  }

  let coordinates;
  let radiusKm;
  const hasLatitude = req.query.latitude !== undefined;
  const hasLongitude = req.query.longitude !== undefined;
  if (hasLatitude !== hasLongitude) {
    return res.status(400).json({ message: "Latitude and longitude must be provided together" });
  }
  if (hasLatitude) {
    if (
      typeof req.query.latitude !== "string"
      || typeof req.query.longitude !== "string"
      || !req.query.latitude.trim()
      || !req.query.longitude.trim()
    ) {
      return res.status(400).json({ message: "Coordinates must be valid latitude and longitude values" });
    }
    const latitude = Number(req.query.latitude);
    const longitude = Number(req.query.longitude);
    radiusKm = req.query.radiusKm === undefined ? 10 : Number(req.query.radiusKm);
    if (
      !Number.isFinite(latitude)
      || !Number.isFinite(longitude)
      || latitude < -90
      || latitude > 90
      || longitude < -180
      || longitude > 180
    ) {
      return res.status(400).json({ message: "Coordinates must be valid latitude and longitude values" });
    }
    if (![5, 10, 25, 50].includes(radiusKm)) {
      return res.status(400).json({ message: "Radius must be 5, 10, 25 or 50 km" });
    }
    coordinates = [longitude, latitude];
    filter.location = {
      $near: {
        $geometry: { type: "Point", coordinates },
        $maxDistance: radiusKm * 1000
      }
    };
  }

  let organizationQuery = Organization.find(filter)
    .select("name organizationType address city state location");
  if (!coordinates) organizationQuery = organizationQuery.sort({ name: 1 });
  const organizations = await organizationQuery.lean();
  const ids = organizations.map(o => o._id);
  const inventory = await BloodInventory.find({ organization: { $in: ids } })
    .select("organization bloodGroup componentType unitsAvailable availabilityStatus updatedAt")
    .lean();
  const byOrg = new Map();
  for (const item of inventory) {
    const key = item.organization.toString();
    const publicItem = {
      _id: item._id,
      bloodGroup: item.bloodGroup,
      componentType: item.componentType,
      unitsAvailable: item.unitsAvailable,
      availabilityStatus: item.availabilityStatus,
      updatedAt: item.updatedAt
    };
    byOrg.set(key, [...(byOrg.get(key) || []), publicItem]);
  }
  const toRadians = degrees => degrees * Math.PI / 180;
  const results = organizations.map(organization => {
    const result = { ...organization, inventory: byOrg.get(organization._id.toString()) || [] };
    if (coordinates && organization.location?.coordinates) {
      const [longitude, latitude] = organization.location.coordinates;
      const [originLongitude, originLatitude] = coordinates;
      const latitudeDelta = toRadians(latitude - originLatitude);
      const longitudeDelta = toRadians(longitude - originLongitude);
      const haversine = Math.sin(latitudeDelta / 2) ** 2
        + Math.cos(toRadians(originLatitude))
        * Math.cos(toRadians(latitude))
        * Math.sin(longitudeDelta / 2) ** 2;
      result.distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
    }
    delete result.location;
    return result;
  });

  res.json({ organizations: results });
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
