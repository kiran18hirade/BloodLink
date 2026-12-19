import React from "react";
import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";

const groups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
export function OrganizationDashboard() {
  const [org, setOrg] = useState(null);
  const [inventory, setInventory] = useState({
    bloodGroup: "A+",
    componentType: "whole_blood",
    unitsAvailable: 0,
  });
  const [request, setRequest] = useState({
    bloodGroup: "A+",
    componentType: "whole_blood",
    unitsRequired: 1,
    urgency: "normal",
    details: "",
  });
  const [message, setMessage] = useState("");
  const load = () =>
    api
      .get("/organizations/me")
      .then((r) => setOrg(r.data.organization))
      .catch((e) =>
        setMessage(e.response?.data?.message || "Could not load profile"),
      );
  useEffect(() => {
    load();
  }, []);
  const save = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.put("/organizations/inventory", {
        ...inventory,
        unitsAvailable: Number(inventory.unitsAvailable),
      });
      setMessage("Inventory saved.");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not save inventory");
    }
  };
  const publish = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const { data } = await api.post("/requests", {
        ...request,
        unitsRequired: Number(request.unitsRequired),
      });
      setMessage(
        `Request published. ${data.notifiedDonors} matching city-based donors notified.`,
      );
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not publish request");
    }
  };
  return (
    <div className="container py-5">
      <span className="eyebrow">Organization workspace</span>
      <h2 className="fw-bold mt-2">Organization dashboard</h2>
      {message && <div className="alert alert-info">{message}</div>}
      {org && (
        <>
          <div className="org-card mb-4">
            <span
              className={`badge ${org.verificationStatus === "verified" ? "text-bg-success" : org.verificationStatus === "rejected" ? "text-bg-danger" : "text-bg-warning"}`}
            >
              {org.verificationStatus}
            </span>
            <h4 className="fw-bold mt-2">{org.name}</h4>
            <p className="text-secondary mb-0">
              {org.organizationType} · {org.city}
            </p>
          </div>
          {org.verificationStatus === "verified" ? (
            <>
              <div className="auth-card auth-wide mb-4">
                <h5 className="fw-bold">Update blood inventory</h5>
                <form onSubmit={save} className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Blood group</label>
                    <select
                      className="form-select"
                      value={inventory.bloodGroup}
                      onChange={(e) =>
                        setInventory({
                          ...inventory,
                          bloodGroup: e.target.value,
                        })
                      }
                    >
                      {groups.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Component</label>
                    <select
                      className="form-select"
                      value={inventory.componentType}
                      onChange={(e) =>
                        setInventory({
                          ...inventory,
                          componentType: e.target.value,
                        })
                      }
                    >
                      {["whole_blood", "red_cells", "platelets", "plasma"].map(
                        (g) => (
                          <option key={g} value={g}>
                            {g.replace("_", " ")}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Units available</label>
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      required
                      value={inventory.unitsAvailable}
                      onChange={(e) =>
                        setInventory({
                          ...inventory,
                          unitsAvailable: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-12">
                    <button className="btn btn-danger">Save inventory</button>
                  </div>
                </form>
              </div>
              <div className="auth-card auth-wide">
                <h5 className="fw-bold">Publish a blood request</h5>
                <p className="text-secondary small">
                  This request will be visible to donors. Only verified
                  organizations can publish it.
                </p>
                <form onSubmit={publish} className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label">Blood group</label>
                    <select
                      className="form-select"
                      value={request.bloodGroup}
                      onChange={(e) =>
                        setRequest({ ...request, bloodGroup: e.target.value })
                      }
                    >
                      {groups.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Component</label>
                    <select
                      className="form-select"
                      value={request.componentType}
                      onChange={(e) =>
                        setRequest({
                          ...request,
                          componentType: e.target.value,
                        })
                      }
                    >
                      {["whole_blood", "red_cells", "platelets", "plasma"].map(
                        (g) => (
                          <option key={g} value={g}>
                            {g.replace("_", " ")}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Units needed</label>
                    <input
                      className="form-control"
                      type="number"
                      min="1"
                      required
                      value={request.unitsRequired}
                      onChange={(e) =>
                        setRequest({
                          ...request,
                          unitsRequired: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Urgency</label>
                    <select
                      className="form-select"
                      value={request.urgency}
                      onChange={(e) =>
                        setRequest({ ...request, urgency: e.target.value })
                      }
                    >
                      <option value="normal">Normal</option>
                      <option value="urgent">Urgent</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Additional details</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={request.details}
                      onChange={(e) =>
                        setRequest({ ...request, details: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-12">
                    <button className="btn btn-danger">Publish request</button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="alert alert-warning">
              Your organization must be verified by an administrator before
              publishing inventory or blood requests.
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function DonorDashboard() {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    api
      .get("/donors/me")
      .then((r) => setProfile(r.data.profile))
      .catch((e) =>
        setMessage(e.response?.data?.message || "Could not load profile"),
      );
  }, []);
  const toggle = async () => {
    try {
      const { data } = await api.patch("/donors/availability", {
        isAvailable: !profile.isAvailable,
      });
      setProfile(data.profile);
    } catch (e) {
      setMessage(e.response?.data?.message || "Update failed");
    }
  };
  return (
    <div className="container py-5">
      <span className="eyebrow">Donor workspace</span>
      <h2 className="fw-bold mt-2">Donor dashboard</h2>
      {message && <div className="alert alert-info">{message}</div>}
      {profile && (
        <div className="org-card">
          <h4 className="fw-bold">{profile.bloodGroup} donor</h4>
          <p>
            {profile.city}, {profile.state}
          </p>
          <p>
            Availability:{" "}
            <strong>{profile.isAvailable ? "Available" : "Unavailable"}</strong>
          </p>
          <button className="btn btn-danger" onClick={toggle}>
            Set as {profile.isAvailable ? "unavailable" : "available"}
          </button>
        </div>
      )}
    </div>
  );
}

export function IndividualDashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    patientName: "",
    bloodGroup: "A+",
    componentType: "whole_blood",
    unitsRequired: 1,
    city: "",
    state: "",
    message: "",
  });
  const [message, setMessage] = useState("");
  const load = () =>
    api
      .get("/enquiries/mine")
      .then((r) => setItems(r.data.enquiries))
      .catch(() => {});
  useEffect(() => {
    load();
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/enquiries", {
        ...form,
        unitsRequired: Number(form.unitsRequired),
      });
      setMessage(
        "Enquiry submitted. It is private and does not create a donor-facing request.",
      );
      setForm({ ...form, patientName: "", message: "" });
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not submit enquiry");
    }
  };
  return (
    <div className="container py-5">
      <span className="eyebrow">Individual workspace</span>
      <h2 className="fw-bold mt-2">Submit a blood enquiry</h2>
      <p className="text-secondary">
        Browse verified organizations on Find blood. An individual enquiry is
        private; only a verified organization can publish a donor request.
      </p>
      {message && <div className="alert alert-info">{message}</div>}
      <div className="auth-card auth-wide">
        <form onSubmit={submit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Patient name</label>
            <input
              className="form-control"
              required
              value={form.patientName}
              onChange={(e) =>
                setForm({ ...form, patientName: e.target.value })
              }
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Blood group</label>
            <select
              className="form-select"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            >
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Units needed</label>
            <input
              className="form-control"
              type="number"
              min="1"
              required
              value={form.unitsRequired}
              onChange={(e) =>
                setForm({ ...form, unitsRequired: e.target.value })
              }
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">City</label>
            <input
              className="form-control"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">State</label>
            <input
              className="form-control"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
          <div className="col-12">
            <label className="form-label">Additional details</label>
            <textarea
              className="form-control"
              rows="3"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>
          <div className="col-12">
            <button className="btn btn-danger">Submit enquiry</button>
          </div>
        </form>
      </div>
      <h4 className="fw-bold mt-5">My enquiries</h4>
      <div className="row g-3">
        {items.map((x) => (
          <div className="col-md-6" key={x._id}>
            <div className="org-card">
              <strong>
                {x.bloodGroup} · {x.unitsRequired} units
              </strong>
              <div>
                {x.patientName} · {x.city}
              </div>
              <span className="badge text-bg-secondary mt-2">{x.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
