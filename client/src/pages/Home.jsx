import React from "react";
import { Link } from "react-router-dom";
export default function Home() {
  return <>
    <section className="hero-section">
      <div className="container py-5">
        <div className="row align-items-center g-4 py-lg-5">
          <div className="col-lg-7">
            <span className="eyebrow"><i className="bi bi-heart-pulse me-2"></i>Donate. Connect. Save lives.</span>
            <h1 className="display-4 fw-bold mt-3">Every drop can make <span className="text-danger">a difference.</span></h1>
            <p className="lead text-secondary my-4">Find verified blood banks, explore reported blood availability, and connect donors with organizations coordinating blood requests.</p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/organizations" className="btn btn-danger btn-lg">Find blood nearby</Link>
              <Link to="/register" className="btn btn-outline-dark btn-lg">Become a donor</Link>
            </div>
          </div>
          <div className="col-lg-5"><div className="hero-card">
            <div className="drop-icon"><i className="bi bi-droplet-fill"></i></div>
            <h3 className="fw-bold">A connected community</h3>
            <p className="text-secondary mb-0">Individuals discover verified organizations. Donors respond to requests published by verified hospitals and blood banks.</p>
          </div></div>
        </div>
      </div>
    </section>
    <section className="container py-5">
      <div className="text-center mb-4"><span className="eyebrow">How it works</span><h2 className="fw-bold mt-2">One platform, connected care</h2></div>
      <div className="row g-3">
        {[["bi-search-heart","Find availability","Explore verified hospitals and blood banks and review their reported stock."],["bi-hospital","Verified requests","Organizations publish requests after their account is verified."],["bi-people","Donor network","Registered donors can view requests and respond to organizations."]].map(x=><div className="col-md-4" key={x[1]}><div className="feature-card h-100"><i className={`bi ${x[0]} feature-icon`}></i><h5 className="fw-bold mt-3">{x[1]}</h5><p className="text-secondary mb-0">{x[2]}</p></div></div>)}
      </div>
    </section>
    <div className="container pb-5"><div className="alert alert-warning small mb-0"><strong>Important:</strong> Inventory information is provided by organizations and may change. Call the organization to confirm stock. Blood compatibility and donor eligibility must be determined by qualified medical professionals.</div></div>
  </>;
}
