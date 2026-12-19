import assert from "node:assert/strict";
import test from "node:test";
import Organization from "../src/models/Organization.js";
import User from "../src/models/User.js";
import BloodInventory from "../src/models/BloodInventory.js";
import { register } from "../src/controllers/authController.js";
import { listOrganizations } from "../src/controllers/organizationController.js";

const response = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

const registrationBody = {
  name: "Contact",
  email: "contact@example.org",
  phone: "123",
  password: "password123",
  role: "hospital",
  organizationName: "City Hospital",
  registrationNumber: "R-1",
  address: "1 Main Street",
  city: "Springfield",
  state: "State",
  pincode: "12345"
};

test("registration saves valid GeoJSON and allows location to be omitted", async () => {
  const originalCreateUser = User.create;
  const originalDeleteUser = User.findByIdAndDelete;
  const originalCreateOrganization = Organization.create;
  const savedOrganizations = [];
  process.env.JWT_SECRET = "test-secret";
  User.create = async (data) => ({ ...data, _id: { toString: () => "user-id" } });
  User.findByIdAndDelete = async () => {};
  Organization.create = async (data) => {
    savedOrganizations.push(data);
    return data;
  };

  try {
    const granted = response();
    await register({
      body: { ...registrationBody, latitude: 40.7, longitude: -73.9 }
    }, granted);
    assert.equal(granted.statusCode, 201);
    assert.deepEqual(savedOrganizations[0].location, {
      type: "Point",
      coordinates: [-73.9, 40.7]
    });

    for (let attempt = 0; attempt < 2; attempt++) {
      const noLocation = response();
      await register({ body: registrationBody }, noLocation);
      assert.equal(noLocation.statusCode, 201);
      assert.equal(Object.hasOwn(savedOrganizations.at(-1), "location"), false);
    }

    const modelFields = {
      user: "507f1f77bcf86cd799439011",
      organizationType: "hospital",
      name: "Model Hospital",
      registrationNumber: "R-2",
      contactEmail: "model@example.org",
      contactPhone: "123",
      address: "A",
      city: "C",
      state: "S",
      pincode: "1"
    };
    await new Organization(modelFields).validate();
    await new Organization({
      ...modelFields,
      location: { type: "Point", coordinates: [-73.9, 40.7] }
    }).validate();
    await assert.rejects(new Organization({
      ...modelFields,
      location: { type: "Point", coordinates: [40.7, -200] }
    }).validate());
    await assert.rejects(new Organization({
      ...modelFields,
      location: { type: "Point" }
    }).validate());
  } finally {
    User.create = originalCreateUser;
    User.findByIdAndDelete = originalDeleteUser;
    Organization.create = originalCreateOrganization;
  }
});

test("registration rejects invalid coordinates before creating a user", async () => {
  const originalCreateUser = User.create;
  let userCreateCount = 0;
  User.create = async () => {
    userCreateCount++;
    return { _id: { toString: () => "user-id" } };
  };

  try {
    for (const coordinates of [
      { latitude: 91, longitude: 10 },
      { latitude: 20, longitude: 181 },
      { latitude: "20", longitude: 10 },
      { latitude: 20 }
    ]) {
      const res = response();
      await register({ body: { ...registrationBody, ...coordinates } }, res);
      assert.equal(res.statusCode, 400);
    }
    assert.equal(userCreateCount, 0);
  } finally {
    User.create = originalCreateUser;
  }
});

test("organization search is verified-only, nearby or city-based, and limits public fields", async () => {
  const originalOrganizationFind = Organization.find;
  const originalInventoryFind = BloodInventory.find;
  const organizations = [
    {
      _id: "hospital-id",
      name: "Hospital",
      organizationType: "hospital",
      address: "A",
      city: "Springfield",
      state: "State",
      location: { type: "Point", coordinates: [-73.9, 40.7] }
    },
    {
      _id: "bank-id",
      name: "Blood Bank",
      organizationType: "bloodbank",
      address: "B",
      city: "Springfield",
      state: "State",
      location: { type: "Point", coordinates: [-73.91, 40.7] }
    }
  ];
  let lastFilter;
  Organization.find = (filter) => {
    lastFilter = filter;
    return {
      select() { return this; },
      sort() { return this; },
      lean: async () => organizations.filter(
        (organization) => !filter.organizationType
          || organization.organizationType === filter.organizationType
      )
    };
  };
  BloodInventory.find = (filter) => ({
    select() { return this; },
    lean: async () => organizations
      .filter((organization) => filter.organization.$in.includes(organization._id))
      .map((organization) => ({
        _id: `${organization._id}-inventory`,
        organization: organization._id,
        bloodGroup: "O+",
        componentType: "whole_blood",
        unitsAvailable: 4,
        availabilityStatus: "available",
        updatedAt: new Date(),
        lastUpdatedBy: "private-user"
      }))
  });

  try {
    for (const radiusKm of [5, 10, 25, 50]) {
      const res = response();
      await listOrganizations({
        query: {
          latitude: "40.7",
          longitude: "-73.9",
          radiusKm: String(radiusKm),
          type: "hospital"
        }
      }, res);
      assert.equal(lastFilter.verificationStatus, "verified");
      assert.equal(lastFilter.organizationType, "hospital");
      assert.deepEqual(lastFilter.location.$near.$geometry.coordinates, [-73.9, 40.7]);
      assert.equal(lastFilter.location.$near.$maxDistance, radiusKm * 1000);
      assert.equal(Object.hasOwn(res.body.organizations[0], "location"), false);
      assert.equal(Object.hasOwn(res.body.organizations[0].inventory[0], "lastUpdatedBy"), false);
      assert.equal(typeof res.body.organizations[0].distanceKm, "number");
    }

    const bankSearch = response();
    await listOrganizations({
      query: {
        latitude: "40.7",
        longitude: "-73.9",
        radiusKm: "10",
        type: "bloodbank"
      }
    }, bankSearch);
    assert.equal(bankSearch.body.organizations[0].organizationType, "bloodbank");

    const citySearch = response();
    await listOrganizations({ query: { city: "New.York" } }, citySearch);
    assert.equal(lastFilter.verificationStatus, "verified");
    assert.equal(lastFilter.location, undefined);
    assert.equal(lastFilter.city.test("New.York"), true);
    assert.equal(lastFilter.city.test("NewXYork"), false);

    const invalidCoordinates = response();
    await listOrganizations({
      query: { latitude: "", longitude: "-73.9" }
    }, invalidCoordinates);
    assert.equal(invalidCoordinates.statusCode, 400);
  } finally {
    Organization.find = originalOrganizationFind;
    BloodInventory.find = originalInventoryFind;
  }
});
