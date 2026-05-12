# MerchantGuard KB

**Internal Knowledge Base + Dashboard for Merchant Account Compliance**

A production-ready compliance management system for fintech and merchant services companies. Built with React 19, Express, SQLite, and Drizzle ORM.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ installed
- npm 9+

### Backend Setup
```bash
cd backend
npm install
npm run db:seed    # Creates tables and seeds demo data
npm run dev        # Starts API on http://localhost:3001
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev        # Starts UI on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@paymenthelp.com | admin123 |
| **Compliance** | compliance@paymenthelp.com | compliance123 |
| **Sales** | sales@paymenthelp.com | sales123 |

---

## 📋 Features

### Dashboard
- Real-time metrics: Total Merchants, Pending Reviews, Industries Covered, Active Policies, Active Merchants, High Risk count
- Recent activity feed with audit trail

### Knowledge Base
- Left sidebar with 8 industry categories: Tobacco, Gambling, CBD, Nutraceuticals, Adult, Firearms, Crypto, Others
- Per-category compliance checklists with required/optional indicators
- Expandable policy documents with severity badges (Critical, High, Medium, Low)
- Downloadable policy templates

### Merchant Management
- Searchable merchant list with status and risk filters
- Add new merchants with auto-assignment of industry policies
- Merchant detail view with compliance score donut chart
- Inline policy approval/rejection workflow for compliance officers

### Admin Panel
- Create, edit, and archive compliance policies
- Policy versioning with change notes (full version history)
- Version history viewer

### Global Search
- Search across policies, merchants, categories, and templates
- Grouped results with type indicators

### Authentication & Authorization
- JWT-based authentication
- Role-based access control:
  - **Admin**: Full access to all features
  - **Compliance**: Can review and approve/reject merchant policies
  - **Sales**: Can create and manage merchants

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| Data Fetching | TanStack Query (React Query) |
| Routing | React Router v7 |
| Validation | Zod |
| Backend | Node.js + Express + TypeScript |
| Database | SQLite via @libsql/client |
| ORM | Drizzle ORM |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |

---

## 📁 Folder Structure

```
MerchantGuard KB/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── db/              # Schema, connection, seed
│   │   ├── middleware/      # Auth & validation
│   │   ├── routes/          # Express route definitions
│   │   └── utils/           # JWT helpers
│   ├── data/                # SQLite database file
│   ├── uploads/             # Document storage
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Layout components
│   │   ├── lib/             # API client, utilities
│   │   ├── pages/           # Page components
│   │   └── providers/       # Auth context
│   └── package.json
│
├── claude.md                # Project context
└── README.md
```

---

## 🗃️ Database Schema

| Table | Purpose |
|-------|---------|
| `users` | Auth accounts with roles (admin/compliance/sales) |
| `categories` | 8 industry verticals |
| `policies` | Compliance policies with severity |
| `policy_versions` | Version history for all policy changes |
| `policy_templates` | Downloadable document templates |
| `checklist_items` | Per-category compliance checklists |
| `merchants` | Merchant accounts with status & risk level |
| `merchant_policies` | Policy → Merchant assignments with approval status |
| `activity_log` | Full audit trail |

---

## 🔌 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/dashboard/metrics` | Dashboard statistics |
| GET | `/api/dashboard/activity` | Recent activity |
| GET | `/api/categories` | List categories |
| GET | `/api/categories/:id` | Category detail with checklist |
| GET/POST | `/api/policies` | List/create policies |
| PUT/DELETE | `/api/policies/:id` | Update/archive policy |
| GET | `/api/policies/:id/versions` | Version history |
| GET/POST | `/api/merchants` | List/create merchants |
| GET/PUT | `/api/merchants/:id` | Get/update merchant |
| PUT | `/api/merchants/:id/policies/:policyId` | Review policy |
| GET | `/api/search?q=` | Global search |
| GET/POST | `/api/templates` | List/upload templates |

---

## License

Internal use only. © 2026 MerchantGuard.
