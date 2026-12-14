import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return <nav className="navbar navbar-expand-lg navbar-dark brand-nav">
    <div className="container">
      <Link className="navbar-brand fw-bold" to="/"><i className="bi bi-droplet-fill me-2"></i>BloodLink</Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"><span className="navbar-toggler-icon"></span></button>
      <div className="collapse navbar-collapse" id="mainNav">
        <div className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
          <NavLink className="nav-link" to="/organizations">Find blood</NavLink>
          <NavLink className="nav-link" to="/requests">Blood requests</NavLink>
          {user ? <>
            <span className="nav-link small text-white-50">{user.name} · {user.role}</span>
            <button className="btn btn-sm btn-light" onClick={logout}>Logout</button>
          </> : <>
            <NavLink className="nav-link" to="/login">Login</NavLink>
            <Link className="btn btn-light btn-sm px-3" to="/register">Join BloodLink</Link>
          </>}
        </div>
      </div>
    </div>
  </nav>;
}
