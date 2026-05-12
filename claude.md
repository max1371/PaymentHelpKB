# MerchantGuard KB — Project Context

## Overview
MerchantGuard KB is an internal Knowledge Base + Dashboard for merchant account compliance. It helps compliance, sales, and admin teams manage high-risk merchant onboarding, track industry-specific regulatory policies, and maintain approval workflows.

## Tech Stack

### Frontend (`/frontend`)
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **State/Data**: TanStack Query (React Query)
- **Routing**: React Router v7 (library mode)
- **Validation**: Zod
- **Design**: Finance-professional aesthetic, Inter font, slate/emerald palette

### Backend (`/backend`)
- **Runtime**: Node.js + TypeScript (ESM)
- **Framework**: Express
- **Database**: SQLite via `@libsql/client` + Drizzle ORM
- **Auth**: JWT with role-based access (admin, compliance, sales)
- **File Uploads**: Multer (10MB limit, PDF/DOCX/XLSX/CSV/TXT)
- **Dev Runner**: tsx (watch mode)

## Architecture

### Database Schema (9 tables)
- `users` — Auth accounts with roles (admin, compliance, sales)
- `categories` — Industry verticals (Tobacco, Gambling, CBD, Nutraceuticals, Adult, Firearms, Crypto, Others)
- `policies` — Compliance policies per category with severity levels
- `policy_versions` — Version history tracking all policy changes
- `policy_templates` — Downloadable document templates (PDFs, DOCXs)
- `checklist_items` — Per-category compliance checklists
- `merchants` — Merchant accounts with status and risk level
- `merchant_policies` — Junction table with approval workflow (pending → approved/rejected/requires_update)
- `activity_log` — Full audit trail of all actions

### API Structure
All routes prefixed with `/api/`. Auth via Bearer JWT token.

| Area | Routes | Auth |
|------|--------|------|
| Auth | `POST /auth/login`, `GET /auth/me` | Public / All |
| Dashboard | `GET /dashboard/metrics`, `GET /dashboard/activity` | All |
| Categories | `GET /categories`, `GET /categories/:id` | All |
| Policies | CRUD at `/policies`, `GET /policies/:id/versions` | Read: All, Write: Admin |
| Merchants | CRUD at `/merchants`, `PUT /merchants/:id/policies/:policyId` | Create/Edit: Admin+Sales, Review: Admin+Compliance |
| Search | `GET /search?q=` | All |
| Templates | `GET /templates`, `GET /templates/:id/download`, `POST /templates` | Read: All, Upload: Admin |

### Frontend Pages
| Route | Component | Access |
|-------|-----------|--------|
| `/login` | LoginPage | Public |
| `/` | DashboardPage | All authenticated |
| `/knowledge-base` | KnowledgeBasePage | All authenticated |
| `/knowledge-base/:categoryId` | KnowledgeBasePage | All authenticated |
| `/merchants` | MerchantsPage | All authenticated |
| `/merchants/:id` | MerchantDetailPage | All authenticated |
| `/admin` | AdminPage | Admin only |
| `/search` | SearchResultsPage | All authenticated |

## Key Design Decisions
1. **Policy versioning**: Every policy update creates a new version record — content is never overwritten
2. **Auto-assignment**: When a merchant is created, all active policies for their industry category are auto-assigned with `pending` status
3. **Soft deletes**: Policies are archived (not deleted) to preserve audit history
4. **Activity logging**: All mutations (create, update, approve, reject) are logged to `activity_log`
5. **Role separation**: Sales creates merchants, Compliance reviews policies, Admin manages everything

## Default Credentials (Dev Only)
```
Admin:      admin@paymenthelp.com / admin123
Compliance: compliance@paymenthelp.com / compliance123
Sales:      sales@paymenthelp.com / sales123
```

## Running Locally
```bash
# Backend
cd backend
npm install
npm run db:seed    # Creates tables and seeds data
npm run dev        # Starts on http://localhost:3001

# Frontend
cd frontend
npm install
npm run dev        # Starts on http://localhost:5173
```

## Conventions
- Backend uses ESM (`"type": "module"`) with `.js` extensions in imports
- All API responses return JSON
- Error responses follow `{ error: "message" }` format
- Dates stored as ISO 8601 text strings in SQLite
- File uploads stored in `/backend/uploads/`
- Frontend uses `@/` path alias mapped to `./src/`
