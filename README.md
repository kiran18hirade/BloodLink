# BloodLink — MERN Blood Donor & Availability Platform

A runnable MVP built with React + Vite + Bootstrap 5, Express, MongoDB, and Mongoose.

## Features
- Roles: donor, individual, hospital, blood bank, admin
- JWT authentication and bcrypt password hashing
- Organization registration with admin verification
- Donor profile and availability
- Verified hospitals/blood banks publish blood requests
- Individuals browse nearby organizations and view inventory; submit private enquiries
- Organization inventory management with units + derived status
- Donor request responses
- In-app notifications
- Admin verification dashboard
- Seeded demo admin

## Requirements
- Node.js 18+
- MongoDB local or MongoDB Atlas

## Run locally

### 1. Backend
```bash
cd server
cp .env.example .env
# Set MONGODB_URI and JWT_SECRET in .env
npm install
npm run seed:admin
npm run dev
```
Backend: http://localhost:5000
Health: http://localhost:5000/api/health

Demo admin (change after first login):
- Email: admin@bloodlink.local
- Password: ChangeMe123!

### 2. Frontend
In another terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Frontend: http://localhost:5173

## Notes
- This is an educational MVP, not a certified medical or blood-bank system.
- Inventory is entered by organizations and may become stale. The UI displays the last-updated timestamp; users must call the organization to confirm availability.
- Blood group matching in this MVP is a discovery filter only. It does not establish transfusion compatibility or donor eligibility. Qualified medical staff must make those decisions.
- Individual users cannot publish donor-facing requests. They can view verified organizations and submit private enquiries. Only verified organizations can publish donor requests.
- Organization registration can optionally capture one browser location fix with the Geolocation API. Verified organizations with saved GeoJSON locations appear in distance-sorted nearby searches (5, 10, 25 or 50 km); city search remains available when location access is denied or unavailable.
- For production: add email/phone verification, private document storage and review, secure admin provisioning, stricter request validation, automated tests, audit retention, monitoring, inventory batch/expiry tracking, and compliance/security review.
