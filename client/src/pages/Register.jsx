import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const initial = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "individual",
  bloodGroup: "",
  city: "",
  state: "",
  organizationName: "",
  organizationType: "hospital",
  registrationNumber: "",
  address: "",
  pincode: "",
};
export default function Register() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const detectLocation = () => {
    setLocation(null);
    setLocationStatus("detecting");
    if (!navigator.geolocation) {
      setLocationStatus("Location detection isn't supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        });
        setLocationStatus("success");
      },
      (geoError) => {
        const messages = {
          1: "Location permission was denied. You can still register without sharing your location.",
          2: "Your location is unavailable. Check that location services are enabled and try again.",
          3: "Location detection timed out. Please try again.",
        };
        setLocationStatus(
          messages[geoError.code] || "Could not detect your location. Please try again.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await register({
        ...form,
        ...(org && location
          ? { latitude: location.latitude, longitude: location.longitude }
          : {}),
      });
      navigate(
        u.role === "hospital" || u.role === "bloodbank"
          ? "/organization-dashboard"
          : u.role === "donor"
            ? "/donor-dashboard"
            : "/",
      );
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };
  const org = ["hospital", "bloodbank"].includes(form.role);
  return (
    <div className="container auth-wrap">
      <div className="auth-card auth-wide">
        <span className="eyebrow">Join the network</span>
        <h2 className="fw-bold mt-2">Create your account</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Full name / Contact person</label>
              <input
                className="form-control"
                name="name"
                required
                value={form.name}
                onChange={change}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Account type</label>
              <select
                className="form-select"
                name="role"
                value={form.role}
                onChange={change}
              >
                <option value="individual">Individual</option>
                <option value="donor">Donor</option>
                <option value="hospital">Hospital</option>
                <option value="bloodbank">Blood bank</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input
                className="form-control"
                type="email"
                name="email"
                required
                value={form.email}
                onChange={change}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Phone</label>
              <input
                className="form-control"
                name="phone"
                required
                value={form.phone}
                onChange={change}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">
                Password (minimum 8 characters)
              </label>
              <input
                className="form-control"
                type="password"
                name="password"
                minLength="8"
                required
                value={form.password}
                onChange={change}
              />
            </div>
            {form.role === "donor" && (
              <>
                <div className="col-md-6">
                  <label className="form-label">Blood group</label>
                  <select
                    className="form-select"
                    name="bloodGroup"
                    required
                    value={form.bloodGroup}
                    onChange={change}
                  >
                    <option value="">Select</option>
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      ),
                    )}
                  </select>
                </div>
              </>
            )}
            {org && (
              <>
                <div className="col-12">
                  <hr />
                  <h6 className="fw-bold">Organization details</h6>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Organization name</label>
                  <input
                    className="form-control"
                    name="organizationName"
                    required
                    value={form.organizationName}
                    onChange={change}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Registration number</label>
                  <input
                    className="form-control"
                    name="registrationNumber"
                    required
                    value={form.registrationNumber}
                    onChange={change}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Address</label>
                  <input
                    className="form-control"
                    name="address"
                    required
                    value={form.address}
                    onChange={change}
                  />
                </div>
                <div className="col-12">
                  <h6 className="fw-bold mb-2">Organization Location</h6>
                  <button
                    className="btn btn-outline-danger"
                    type="button"
                    onClick={detectLocation}
                    disabled={locationStatus === "detecting"}
                  >
                    {locationStatus === "detecting"
                      ? "Detecting location..."
                      : "Detect My Current Location"}
                  </button>
                  {locationStatus === "success" && location && (
                    <div className="small text-success mt-2" role="status">
                      <div>Location detected successfully.</div>
                      <div>
                        Latitude: {location.latitude.toFixed(6)} · Longitude:{" "}
                        {location.longitude.toFixed(6)} · Accuracy:{" "}
                        {Math.round(location.accuracy)} m
                      </div>
                    </div>
                  )}
                  {locationStatus && locationStatus !== "success" && locationStatus !== "detecting" && (
                    <div className="small text-danger mt-2" role="status">
                      {locationStatus}
                    </div>
                  )}
                </div>
              </>
            )}
            <div className="col-md-4">
              <label className="form-label">City</label>
              <input
                className="form-control"
                name="city"
                required
                value={form.city}
                onChange={change}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">State</label>
              <input
                className="form-control"
                name="state"
                required
                value={form.state}
                onChange={change}
              />
            </div>
            {org && (
              <div className="col-md-4">
                <label className="form-label">PIN code</label>
                <input
                  className="form-control"
                  name="pincode"
                  required
                  value={form.pincode}
                  onChange={change}
                />
              </div>
            )}
          </div>
          <button className="btn btn-danger w-100 mt-4" disabled={busy}>
            {busy ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="text-secondary mt-3 mb-0">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
