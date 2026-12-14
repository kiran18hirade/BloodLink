import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Organizations from "./pages/Organizations";
import Requests from "./pages/Requests";
import Admin from "./pages/Admin";
import { OrganizationDashboard, DonorDashboard, IndividualDashboard } from "./pages/Dashboard";

function RoleHome() {
  const { user } = useAuth();
  if (!user) return <Home />;
  if (user.role === "admin") return <Navigate to="/admin" />;
  if (["hospital","bloodbank"].includes(user.role)) return <Navigate to="/organization-dashboard" />;
  if (user.role === "donor") return <Navigate to="/donor-dashboard" />;
  if (user.role === "individual") return <Navigate to="/individual-dashboard" />;
  return <Home />;
}

function Layout() {
  return <><Navbar/><Routes>
    <Route path="/" element={<RoleHome/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/organizations" element={<Organizations/>}/>
    <Route path="/requests" element={<Requests/>}/>
    <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><Admin/></ProtectedRoute>}/>
    <Route path="/organization-dashboard" element={<ProtectedRoute roles={["hospital","bloodbank"]}><OrganizationDashboard/></ProtectedRoute>}/>
    <Route path="/donor-dashboard" element={<ProtectedRoute roles={["donor"]}><DonorDashboard/></ProtectedRoute>}/>
    <Route path="/individual-dashboard" element={<ProtectedRoute roles={["individual"]}><IndividualDashboard/></ProtectedRoute>}/>
    <Route path="*" element={<div className="container py-5">Page not found.</div>}/>
  </Routes><footer className="footer"><div className="container d-flex flex-wrap justify-content-between gap-2"><span>© {new Date().getFullYear()} BloodLink</span><span>Community coordination platform · Not a medical service</span></div></footer></>;
}
export default function App() { return <AuthProvider><Layout/></AuthProvider>; }
