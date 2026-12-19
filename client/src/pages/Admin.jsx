import React from "react";
import { useEffect, useState } from "react";
import api from "../api";

export default function Admin() {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const load = () =>
    api
      .get("/admin/organizations/pending")
      .then((r) => setItems(r.data.organizations))
      .catch((e) =>
        setMessage(e.response?.data?.message || "Could not load queue"),
      );
  useEffect(() => {
    load();
  }, []);
  const decide = async (id, decision) => {
    try {
      await api.patch(`/admin/organizations/${id}/verify`, { decision });
      setMessage(`Organization ${decision}.`);
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Action failed");
    }
  };
  return (
    <div className="container py-5">
      <span className="eyebrow">Platform administration</span>
      <h2 className="fw-bold mt-2">Organization verification</h2>
      {message && <div className="alert alert-info">{message}</div>}
      <div className="row g-3">
        {items.map((x) => (
          <div className="col-lg-6" key={x._id}>
            <div className="org-card">
              <span className="badge text-bg-warning">Pending</span>
              <h5 className="fw-bold mt-2">{x.name}</h5>
              <p className="text-secondary small mb-1">
                {x.organizationType} · {x.city}, {x.state}
              </p>
              <p className="small">
                {x.address}
                <br />
                Registration: {x.registrationNumber}
              </p>
              <p className="small mb-3">
                Account: {x.user?.name} · {x.user?.email}
              </p>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => decide(x._id, "verified")}
                >
                  Verify
                </button>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => decide(x._id, "rejected")}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <div className="empty-state">No pending organizations.</div>
      )}
    </div>
  );
}
