import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(form);
      navigate(
        u.role === "admin"
          ? "/admin"
          : u.role === "hospital" || u.role === "bloodbank"
            ? "/organization-dashboard"
            : u.role === "donor"
              ? "/donor-dashboard"
              : "/",
      );
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="container auth-wrap">
      <div className="auth-card">
        <span className="eyebrow">Welcome back</span>
        <h2 className="fw-bold mt-2">Login to BloodLink</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={submit}>
          <label className="form-label">Email</label>
          <input
            className="form-control mb-3"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <label className="form-label">Password</label>
          <input
            className="form-control mb-3"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn btn-danger w-100" disabled={busy}>
            {busy ? "Signing in..." : "Login"}
          </button>
        </form>
        <p className="text-secondary mt-3 mb-0">
          New to BloodLink? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
