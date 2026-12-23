# Future Clay Labs Management System (FCLMS)

A role-based, full-stack ERP/CRM web application built for **Future Clay Labs** to manage admissions, student enquiries, employee records, HR operations, and internal portal access.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** Auth.js v5 (JWT + Credentials Provider, Edge-safe middleware split)
- **Validation:** Zod + React Hook Form
- **Charts & Icons:** Recharts, Lucide React
- **Password Hashing:** `bcryptjs`

---

## Key Features Implemented

### 1. Authentication & Role-Based Access Control (RBAC)
- `/` redirects unauthenticated users directly to **`/login`**.
- Six system roles enforced at the middleware, server-component, and API route layers:
  - `SUPER_ADMIN`
  - `ADMIN`
  - `HR_MANAGER`
  - `ADMISSION_EXECUTIVE`
  - `TRAINER`
  - `ACCOUNTANT`
- **Controlled Account Provisioning:** Only **Super Admin**, **Admin**, and **HR Manager** can create employee login IDs and passwords. HR Managers cannot create `SUPER_ADMIN` or `ADMIN` accounts.
- **Audit Logging:** Important operations (user creation, lead updates, conversions, employee onboarding) are recorded in the `activities` collection.

### 2. Dashboard & Navigation
- Responsive, RBAC-filtered sidebar and topbar (`src/components/layout/Sidebar.tsx`, `DashboardShell.tsx`).
- Live MongoDB counts for active employees and recent audit log activities.
- Revenue and Admission Funnel visualizations using Recharts (development placeholders are clearly badged as **Demo Data**).

### 3. Admission CRM (`/admissions`)
- Full lead lifecycle management (`New Enquiry` → `Contacted` → `Follow-up` → `Interested` → `Admitted` / `Not Interested` / `Lost` / `On Hold`).
- **Table View** and **Kanban Board View** toggle.
- Search and filter by status and lead source (`School Seminar`, `College Seminar`, `Website`, `Social Media`, `Referral`, `Walk-in`, `Other Campaigns`).
- Follow-ups view (`/admissions/follow-ups`) and Admitted Students view (`/admissions/admitted`).
- **Atomic Lead-to-Student Conversion:** Converts a lead into a `Student` record (`FCL-STU-YYYY-XXXX`), updates the lead status, appends an interaction note, and logs an audit entry inside a single MongoDB transaction.

### 4. Employee & HR Management (`/employees`)
- Employee directory with search and department filtering.
- Auto-generated unique Employee IDs (`FCL-EMP-XXXX`) checked across both `employees` and `users` collections to prevent collisions.
- **Add Employee** modal with optional one-step login ID & password creation.
- Standalone **Create Login ID** modal for Admin and HR.
- Detailed Employee Profile view (`/employees/[id]`) displaying role, department, salary, and portal login status.

---

## RBAC Permission Matrix

| Module | Super Admin | Admin | HR Manager | Admission Exec | Trainer | Accountant |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Create Login IDs** | All roles | HR & below | Exec/Trainer/Acc | — | — | — |
| **Admissions CRM** | Full | Full | — | Full | — | — |
| **Students** | Full | Full | — | View/Write | View | View |
| **Employees & HR** | Full | Full | Full | — | — | — |
| **Finance & Payroll** | Full | View/Edit | Payroll View | — | — | Full |
| **Settings & Logs** | Full | — | — | — | — | — |

---

## Project Structure

```text
src/
├── app/
│   ├── (auth)/login/page.tsx          # Entry login page
│   ├── (dashboard)/
│   │   ├── layout.tsx                 # Protected shell with RBAC sidebar
│   │   ├── dashboard/page.tsx         # Role-aware dashboard
│   │   ├── admissions/                # All Leads, New Enquiry, Follow-ups, Admitted
│   │   └── employees/                 # Directory + [id] profile
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       ├── users/route.ts             # Admin/HR credential creation
│       ├── leads/                     # CRUD + /convert transaction
│       ├── employees/                 # CRUD + optional login creation
│       └── departments/route.ts
├── components/
│   ├── layout/                        # Sidebar, DashboardShell
│   └── modules/                       # AdmissionsBoard, EmployeesDirectory, DashboardCharts
├── lib/
│   ├── auth.config.ts                 # Edge-safe Auth.js config (for middleware)
│   ├── auth.ts                        # Full Node.js Auth.js config (DB + bcrypt)
│   ├── db.ts                          # Cached Mongoose connection
│   ├── permissions.ts                 # Centralized RBAC helpers
│   ├── navigation.ts                  # Sidebar nav config
│   ├── audit.ts                       # Activity logger
│   ├── utils.ts                       # INR formatting, IST dates, cn()
│   └── validations/                   # Zod schemas
├── models/                            # User, Activity, Lead, Student, Employee, Department
├── scripts/seed.ts                    # Initial Super Admin seed script
├── types/                             # Shared roles, admissions, next-auth types
└── middleware.ts                      # Edge route protection
