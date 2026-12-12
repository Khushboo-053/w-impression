# WIMPRESSION Technologies — Unified Studio Website & Backend-Ready CRM Platform

Complete, responsive web application and backend-ready architecture for **WIMPRESSION Technologies** (`W[IMPRESSION]`), built from the attached **Wimpression Technologies Service Catalogue.xlsx** and **Website and CRM Connection Plan.pdf**.

> **Status:** Staged for review and testing. **Not deployed to live production.**

---

## Architecture Overview

- **Frontend (`client/`)**: React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router.
  - Zero CRM secrets or private credentials ever shipped to client code.
  - Responsive across desktop, tablet, and mobile viewports.
- **Backend (`server/`)**: Node.js + Express + TypeScript.
  - Serves unified public catalogue, portfolio, structured enquiry intake (with validated file uploads), secure customer order lookup (`POST /api/orders/lookup`) with sliding-window rate limiting, and cookie-authenticated Admin Portal (`/api/admin/*`).
  - **Configurable CRM Adapter (`server/src/adapters/crmAdapter.ts`)**: Currently defaults to `MockCrmAdapter` (clearly labelled demonstration mode with sample data). Ready to switch to `WebhookRestCrmAdapter` via server-side `.env` variables once CRM details and credentials are provided.

---

## Excel Catalogue Reconciliation

- Both sheets (`Read Me` and `Service Catalogue`) were parsed from `Wimpression Technologies Service Catalogue.xlsx`.
- All **9 service groups** are represented as unified categories inside one integrated company (no separate division pages).
- Note: The `Service Catalogue` sheet contains **78 active service rows** (rows 2–79), all marked `Active` in the `Status` column. Every listed service name has been preserved verbatim in `server/src/data/catalogue-seed.json`.

---

## Running Locally for Review & Testing

```bash
# 1. Install dependencies (already installed if reviewing workspace)
npm run install:all

# 2. Run API + Vite client concurrently in development
npm run dev
# Frontend: http://localhost:5173
# Backend:  http://localhost:4000

# 3. Build production bundles and serve unified app on port 4000
npm run build
npm start

# 4. Run automated backend integration tests
npm test
```

### Review Credentials (Local Development Only)

- **Admin Portal (`/admin`)**:
  - Email: `admin@wimpression.in`
  - Password: `WimpressionAdmin#2026` (override via `.env` `ADMIN_PASSWORD`)
- **CRM — Check My Order (`/crm` & `/check-my-order`) Sample Demo Orders**:
  - `WIMP-2026-1001` / Phone: `9876543210` (`In Production`)
  - `WIMP-2026-1002` / Phone: `9123456789` (`Ready`)
  - `WIMP-2026-1003` / Phone: `9988776655` (`Delivered`)

---

## Items Requiring Company Approval / Access Before Live Deployment

1. **CRM Platform & API Access** *(from Website & CRM Connection Plan)*:
   - Exact CRM software name and API documentation or data schema.
   - Server-side `CRM_API_BASE_URL` and private `CRM_API_KEY` credentials.
2. **Customer Order Field Policy**:
   - Confirmation on which fields customers may view online.
   - Approval on whether `Amount Paid` and `Amount Due` should be displayed (`ORDER_SHOW_PAYMENT_AMOUNTS` / Admin CRM toggle; currently hidden by default).
   - Confirmation on secondary verification method (`Registered Phone Number` vs `Email`).
3. **Structured Project Delivery Engagement Model**:
   - Currently marked **Proposed Option — Subject to Management Confirmation** alongside the existing **Managed Monthly Consultation Retainer**.
4. **Approved Service Copy & Studio Photography**:
   - Service introductions, scope of work lists, deliverables, and service images (editable via Admin Console without inventing unverified capabilities).
5. **Portfolio Case Studies**:
   - Approved project narratives/deliverables for verified references (**Welkin Farmstead**, **Emec Holidays**, and any additional clients).
6. **Production Environment Secrets & Hosting**:
   - Strong `SESSION_SECRET`, rotated `ADMIN_PASSWORD`, HTTPS, domain (`www.wimpression.in`), and hosting details.
