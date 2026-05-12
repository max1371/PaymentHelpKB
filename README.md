# Ai PaymentHelp MerchantGuard KB

**An advanced, AI-assisted Knowledge Base & Dashboard for Merchant Account Compliance**

Ai PaymentHelp MerchantGuard is a production-ready, full-stack compliance management system designed specifically for fintech companies and merchant services providers. It serves as a central hub for managing high-risk merchant applications, tracking compliance policies, and maintaining a comprehensive audit trail of all merchant onboarding activities. Built with modern web technologies, it features a sleek "Neon" aesthetic design, robust role-based access control, and a streamlined pre-qualification workflow.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ installed
- npm 9+

### Backend Setup
```bash
cd backend
npm install
npm run db:seed    # Creates tables and seeds demo data (Admin, Compliance, and Sales users)
npm run dev        # Starts API on http://localhost:3001
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev        # Starts UI on http://localhost:5173
```

Open **http://localhost:5173** in your browser to access the application.

---

## 🔐 Default Demo Credentials

Upon seeding the database, the following accounts are created automatically for testing purposes:

| Role | Email | Password | Permissions |
|------|-------|----------|-------------|
| **Admin** | admin@paymenthelp.com | admin123 | Full system access. Can manage users, create policies, and delete merchants. |
| **Compliance** | compliance@paymenthelp.com | compliance123 | Can review, approve, or reject merchant policies. |
| **Sales** | sales@paymenthelp.com | sales123 | Can onboard and manage new Pre-qualify Merchants. |

---

## 📋 Core Features & Functionality

### Interactive Dashboard
- **Real-Time Analytics**: Monitor key metrics such as Total Pre-qualify Merchants, Pending Reviews, Active Policies, and High-Risk Merchants at a glance.
- **Action Required Alerts**: Intelligent alert boxes automatically flag incomplete merchants or pending reviews and provide direct links for immediate action.
- **Activity Feed**: A transparent, system-wide audit log tracking every action (who did what and when).

### High-Risk Knowledge Base
- **Categorized Navigation**: Left sidebar organized into specialized industry verticals: Tobacco, Gambling, CBD, Nutraceuticals, Adult, Firearms, Crypto, and Others.
- **Compliance Checklists**: Each category features specific, actionable compliance checklists with required/optional indicators.
- **Policy Management**: Expandable, detailed policy documents graded by severity (Critical, High, Medium, Low) ensuring staff are aware of high-priority rules.
- **Resource Center**: Downloadable policy templates and necessary documentation for specific merchant types.

### Pre-qualify Merchant Workflow
- **Streamlined Onboarding**: A flexible "Add Pre-qualify Merchant" wizard that automatically assigns industry-specific policies based on the merchant's category.
- **Checklist Notes**: Allows sales representatives to append specific context (e.g., license numbers, state information) directly to checklist items during creation.
- **Policy Approval Pipeline**: Compliance officers can review merchant policy assignments, approving or rejecting them with inline review notes.
- **Secure Deletion**: An Admin-only "Delete" capability secured by a master PIN (`1234`) ensuring that sensitive merchant data cannot be accidentally removed.

### Advanced Admin Panel
- **User Manager**: Full CRUD capabilities for system access. Admins can create new user accounts, assign roles, and securely delete users (with built-in safeguards preventing the deletion of the primary administrator).
- **Policy Builder**: Create, edit, and safely archive compliance rules. 
- **Version Control**: Every change to a policy is tracked in a "Version History" viewer, maintaining strict compliance with internal audit requirements.

### Intelligent Global Search
- **Omni-Search**: Search seamlessly across policies, merchants, categories, and templates from a single, unified command bar.
- **Contextual Results**: Results are intelligently grouped by their data type for quick navigation.

---

## 🏗️ Technology Stack

Ai PaymentHelp MerchantGuard leverages a robust, modern technology stack ensuring high performance and developer velocity:

| Layer | Technology |
|-------|-----------|
| **Frontend Framework** | React 19 + TypeScript + Vite |
| **Styling & UI** | Tailwind CSS v4 (Custom "Glass Dark" & Neon UI themes) |
| **State & Data Fetching** | TanStack Query (React Query) |
| **Routing** | React Router v7 |
| **Form Validation** | Zod |
| **Backend Environment** | Node.js + Express + TypeScript |
| **Database** | SQLite via `@libsql/client` |
| **ORM** | Drizzle ORM |
| **Security & Auth** | JWT (jsonwebtoken + bcryptjs) |
| **File Handling** | Multer |

---

## 🗃️ Database Architecture

The SQLite schema is designed for data integrity and strict auditability:

| Table | Description |
|-------|---------|
| `users` | Core accounts containing authentication details, roles, and status flags. |
| `categories` | The overarching industry verticals (e.g., CBD, Crypto). |
| `policies` | The active compliance rules tied to specific categories. |
| `policy_versions` | Immutable snapshots of policy changes for historical auditing. |
| `policy_templates` | Metadata and paths for downloadable file assets. |
| `checklist_items` | Specific, actionable checklist requirements for merchant onboarding. |
| `merchants` | Core Pre-qualify Merchant data (contact info, assigned risk levels, notes). |
| `merchant_policies` | Junction table tracking the specific approval status of policies assigned to a merchant. |
| `activity_log` | The central audit trail recording all system mutations. |

---

## 🔌 Core API Endpoints

The Express backend provides a RESTful interface protected by JWT middleware:

| Method | Endpoint | Purpose | Access Level |
|--------|-------|-------------|--------------|
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | Public |
| `GET` | `/api/dashboard/metrics` | Retrieve dashboard KPI counts | Authenticated |
| `GET` | `/api/categories` | List all industry categories | Authenticated |
| `POST` | `/api/policies` | Create a new compliance policy | Admin |
| `GET` | `/api/policies/:id/versions` | Retrieve policy history | Authenticated |
| `POST` | `/api/merchants` | Add a new Pre-qualify Merchant | Admin, Sales |
| `DELETE`| `/api/merchants/:id` | Hard delete a merchant (Requires PIN) | Admin |
| `PUT` | `/api/merchants/:id/policies/:policyId` | Update policy review status | Admin, Compliance |
| `POST` | `/api/users` | Provision a new system user | Admin |
| `DELETE`| `/api/users/:id` | Safely remove a user account | Admin |
| `GET` | `/api/search?q=` | Global text search | Authenticated |

---

## License

Internal Enterprise Use Only. © 2026 Ai PaymentHelp. All rights reserved.
