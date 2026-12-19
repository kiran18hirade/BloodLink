import React from "react";
import { useEffect, useRef, useState } from "react";
import api from "../api";

export default function Organizations() {
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [radiusKm, setRadiusKm] = useState(10);
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("detecting");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const locationRequested = useRef(false);
  const loadOrganizations = async (params) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/organizations", { params });
      setItems(data.organizations);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load organizations");
    } finally {
      setLoading(false);
    }
  };
  const search = (e) => {
    e?.preventDefault();
    const params = { type };
    if (location && !city.trim()) {
      Object.assign(params, {
        latitude: location.latitude,
        longitude: location.longitude,
        radiusKm,
      });
    } else if (city.trim()) {
      params.city = city.trim();
    }
    loadOrganizations(params);
  };
  useEffect(() => {
    if (locationRequested.current) return;
    locationRequested.current = true;
    if (!navigator.geolocation) {
      setLocationStatus("Location isn't supported by this browser. Search by city instead.");
      loadOrganizations({});
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const currentLocation = {
          latitude: coords.latitude,
          longitude: coords.longitude,
        };
        setLocation(currentLocation);
        setLocationStatus("Location detected. Clear the city field to search nearby.");
        loadOrganizations({ ...currentLocation, radiusKm: 10 });
      },
      (geoError) => {
        const message = geoError.code === 1
          ? "Location permission was denied. Search by city instead."
          : geoError.code === 2
            ? "Your location is unavailable. Search by city instead."
            : "Location detection timed out. Search by city instead.";
        setLocationStatus(message);
        loadOrganizations({});
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }, []);
  return (
    <div className="container py-5">
      <span className="eyebrow">Verified network</span>
      <h2 className="fw-bold mt-2">Find hospitals & blood banks</h2>
      <p className="text-secondary">
        Browse reported inventory from verified organizations. Confirm stock by
        phone before travelling.
      </p>
      {locationStatus && (
        <div
          className={`small mb-3 ${location ? "text-success" : "text-secondary"}`}
          role="status"
        >
          {locationStatus}
        </div>
      )}
      <form className="row g-2 my-4" onSubmit={search}>
        <div className="col-md-6">
          <input
            className="form-control"
            placeholder="Search by city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All organizations</option>
            <option value="hospital">Hospitals</option>
            <option value="bloodbank">Blood banks</option>
          </select>
        </div>
        <div className="col-md-2">
          <select
            className="form-select"
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            aria-label="Nearby search radius"
          >
            {[5, 10, 25, 50].map((radius) => (
              <option key={radius} value={radius}>
                {radius} km
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-1">
          <button className="btn btn-danger w-100">Search</button>
        </div>
      </form>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="row g-3">
          {items.map((org) => (
            <div className="col-lg-6" key={org._id}>
              <div className="org-card h-100">
                <div className="d-flex justify-content-between gap-2">
                  <div>
                    <span className="badge text-bg-success">Verified</span>
                    <h5 className="fw-bold mt-2 mb-1">{org.name}</h5>
                    <div className="text-secondary small text-capitalize">
                      {org.organizationType} · {org.city}, {org.state}
                    </div>
                    {Number.isFinite(org.distanceKm) && (
                      <div className="small text-danger mt-1">
                        {org.distanceKm.toFixed(1)} km away
                      </div>
                    )}
                  </div>
                  <i className="bi bi-hospital fs-2 text-danger"></i>
                </div>
                <p className="small text-secondary mt-3 mb-2">{org.address}</p>
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Group</th>
                        <th>Component</th>
                        <th>Units</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {org.inventory.map((inv) => (
                        <tr key={inv._id}>
                          <td className="fw-bold">{inv.bloodGroup}</td>
                          <td>{inv.componentType.replace("_", " ")}</td>
                          <td>{inv.unitsAvailable}</td>
                          <td>
                            <span
                              className={`badge ${inv.availabilityStatus === "available" ? "text-bg-success" : inv.availabilityStatus === "low" ? "text-bg-warning" : "text-bg-secondary"}`}
                            >
                              {inv.availabilityStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="small text-secondary">
                  Stock last updated:{" "}
                  {org.inventory.length
                    ? new Date(
                        Math.max(
                          ...org.inventory.map((x) =>
                            new Date(x.updatedAt).getTime(),
                          ),
                        ),
                      ).toLocaleString()
                    : "Not reported"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && items.length === 0 && !error && (
        <div className="empty-state">
          No verified organizations found. Try another city.
        </div>
      )}
    </div>
  );
}
