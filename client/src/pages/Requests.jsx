import React from "react";
import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function Requests() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const load = () =>
    api
      .get("/requests")
      .then((r) => setItems(r.data.requests))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load requests"),
      );
  useEffect(() => {
    load();
  }, []);
  const respond = async (id, status) => {
    try {
      await api.post(`/requests/${id}/respond`, { status });
      alert("Your response was recorded.");
      load();
    } catch (e) {
      alert(e.response?.data?.message || "Could not respond");
    }
  };
  return (
    <div className="container py-5">
      <span className="eyebrow">Organization-published</span>
      <h2 className="fw-bold mt-2">Active blood requests</h2>
      <p className="text-secondary">
        Only verified organizations can publish donor-facing requests.
      </p>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3">
        {items.map((r) => (
          <div className="col-md-6" key={r._id}>
            <div className="org-card">
              <div className="d-flex justify-content-between">
                <span className="badge text-bg-danger">{r.urgency}</span>
                <span className="badge text-bg-light">{r.status}</span>
              </div>
              <h4 className="fw-bold mt-3">
                {r.bloodGroup} · {r.unitsRequired} units
              </h4>
              <p className="mb-1">{r.organization?.name}</p>
              <p className="text-secondary small">
                {r.city} · {r.componentType.replace("_", " ")}
              </p>
              {r.details && <p>{r.details}</p>}
              {user?.role === "donor" && (
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => respond(r._id, "interested")}
                  >
                    I'm interested
                  </button>
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => respond(r._id, "declined")}
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <div className="empty-state">No active requests at the moment.</div>
      )}
    </div>
  );
}
