# PLAMS — Public Land Management System
### DENR National Capital Region

A full-stack web application for managing public land applications (RFPA, MSA, IGPSA) through a 30-stage workflow. Built with **Laravel 11 + Inertia.js + React + Tailwind CSS + shadcn/ui**.

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Laravel 11, Inertia.js              |
| Frontend  | React 18, Tailwind CSS, shadcn/ui   |
| Database  | MySQL (local: `plamsv2`)            |
| Auth      | SSO via SSH tunnel → `denr_ncr` DB  |

---

## Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+ & npm
- MySQL (local server running)
- `sshpass` installed (for SSH tunnel to SSO DB)

Install sshpass:
```bash
# Ubuntu/Debian
sudo apt install sshpass

# macOS
brew install hudochenkov/sshpass/sshpass
```

---

## Installation

### 1. Clone & install dependencies

```bash
git clone <repo-url> plams
cd plams

composer install
npm install
```

### 2. Environment setup

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env` — the critical values are already pre-filled in `.env.example`:

```dotenv
# Local database (plamsv2)
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=plamsv2
DB_USERNAME=root
DB_PASSWORD=

# SSH Tunnel — opens port 3307 locally tunneled to remote MySQL
SSH_TUNNEL_HOST=161.49.118.58
SSH_TUNNEL_PORT=22
SSH_TUNNEL_USER=kymcarabeo
SSH_TUNNEL_PASSWORD=DENRncr2026!
SSH_TUNNEL_LOCAL_PORT=3307

# SSO DB accessed through the tunnel
SSO_DB_HOST=127.0.0.1
SSO_DB_PORT=3307
SSO_DB_DATABASE=denr_ncr
SSO_DB_USERNAME=root
SSO_DB_PASSWORD=
```

### 3. Create the local database

```sql
CREATE DATABASE plamsv2 CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

### 4. Run migrations + seed stages

```bash
# Run the application_history migration
php artisan migrate

# Seed the 30 RFPA stages
php artisan db:seed --class=StageSeeder
```

> **Note:** The `user`, `user_assignment_stage`, `stages`, `application`, and `applicant_joint`
> tables already exist in your `plamsv2` database. Only `application_history` is new.

### 5. Build frontend assets

```bash
# Development (with hot reload)
npm run dev

# Production build
npm run build
```

### 6. Start the server

```bash
php artisan serve
```

---

## Authentication Flow

PLAMS uses **SSO** — it does **not** have its own login page.

1. User logs in through the DENR NCR portal and receives a `session_id`.
2. They access PLAMS via: `http://localhost:8000/?session_id=<their_session_id>`
3. The middleware:
   - Opens an SSH tunnel to `161.49.118.58` (port 3307 locally)
   - Queries `denr_ncr.core_session` for that `session_id`
   - Matches `core_session.userid` → `plamsv2.user.user_id`
   - Stores the local user ID in the PHP session
4. Subsequent requests use the stored session — no `?session_id` needed.

---

## User Roles & Permissions

| Role              | Level | Capabilities                                                   |
|-------------------|-------|----------------------------------------------------------------|
| `admin`           | 10    | Full access to everything                                      |
| `red`             | 9     | Everything + approve at Stage 27, activate users               |
| `ard-ts`          | 8     | All stages, user mgmt, reject, activate users                  |
| `division_chief`  | 7     | Stages, user mgmt, reject, activate, assign section_chief/unit_head |
| `section_chief`   | 6     | Stages, user mgmt, reject, assign unit_head                    |
| `unit_head`       | 5     | Assign applications to examiners, reject                       |
| `examiner`        | 4     | Process applications bound to their examiner_id, reject        |
| `investigator`    | 4     | Process applications, reject                                   |
| `geodetic_engineer`| 4   | Endorse to SMD (Stage 9), reject                               |
| `employee`        | 1     | View and process assigned stages only                          |

All roles can file ADR (protest) for any application.

---

## Application Workflow (RFPA — 30 Stages)

```
Stage 1  → Application Entry (data input here only)
Stage 2  → LRU Unit Head Approval
Stage 3  → Examiner Assignment (assign examiner_id)
Stage 4  → Initial Records Verification
Stage 5  → Document Completeness Check
Stage 6  → Patent Processing ★ TAT COUNTING STARTS (120 days)
Stage 7  → Technical Evaluation
Stage 8  → Survey Records Review
Stage 9  → Geodetic Endorsement to SMD ★ TIME STOP if endorsed
Stage 10 → Map Verification
Stage 11 → Area Computation Review
Stage 12 → Secondary Examiner Assignment (assign examiner_id again)
Stage 13 → Legal Clearance
Stage 14 → Conflict of Interest Check
Stage 15 → Serial Number Assignment ★ input serial_no
Stage 16 → Title Preparation
Stage 17 → Initial Title Review
Stage 18 → Section Chief Review
Stage 19 → Division Chief Review
Stage 20 → ARD-TS Review
Stage 21 → RED Pre-Approval Review
Stage 22 → Compliance Verification
Stage 23 → Final Technical Review
Stage 24 → Transmittal Preparation
Stage 25 → Pre-CENRO Completion Check
Stage 26 → CENRO Completion ★ isCENROCompleted = true, TAT ends
Stage 27 → RED Approval ★ isApproved = true (by RED only)
Stage 28 → Post-Approval Processing
Stage 29 → Title Registration Preparation
Stage 30 → Application Completed ★ isCompleted = true
```

### Stage Return
Any stage can be returned to a previous stage. Each return:
- Increments `application.returnCounter`
- Adds days elapsed on current stage to `time_elapsed`
- Logs the action in `application_history`

### TAT Color Legend (per-stage `working_days`)
| Color  | Threshold          |
|--------|--------------------|
| 🟢 Green  | < 20% of deadline  |
| 🔵 Blue   | 20% – 60%          |
| 🟡 Yellow | 60% – 80%          |
| 🔴 Red    | 80% – 100%         |
| ⚡ Overdue (pulsing) | > 100%  |

---

## Navigation

| Page              | URL                          | Who can see          |
|-------------------|------------------------------|----------------------|
| Dashboard         | `/`                          | Everyone             |
| Stages            | `/stages`                    | Everyone             |
| All Applications  | `/applications`              | Everyone             |
| Inbox             | `/applications/inbox`        | Everyone (own stages)|
| Completed         | `/applications/completed`    | Everyone             |
| Rejected          | `/applications/rejected`     | Everyone             |
| Endorsed to SMD   | `/applications/endorsed-smd` | Everyone             |
| ADR               | `/applications/adr`          | Everyone             |
| User Management   | `/users`                     | division_chief+      |

---

## Project Structure

```
plams/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── ApplicationController.php   # Full CRUD + workflow actions
│   │   │   ├── DashboardController.php
│   │   │   ├── StageController.php
│   │   │   └── UserController.php
│   │   └── Middleware/
│   │       ├── SsoAuthenticate.php         # SSO session validation
│   │       ├── BindAuthUser.php            # Attaches User to request
│   │       └── HandleInertiaRequests.php   # Shares auth data to React
│   ├── Models/
│   │   ├── Application.php
│   │   ├── ApplicantJoint.php
│   │   ├── ApplicationHistory.php
│   │   ├── Stage.php
│   │   ├── User.php
│   │   └── UserAssignmentStage.php
│   └── Services/
│       ├── SsoAuthService.php              # Queries remote core_session
│       └── SshTunnelService.php            # Opens SSH tunnel via sshpass
├── config/
│   └── database.php                        # mysql + sso connections
├── database/
│   ├── migrations/
│   │   └── ..._create_application_history_table.php
│   └── seeders/
│       └── StageSeeder.php                 # Seeds all 30 RFPA stages
├── resources/
│   ├── css/app.css
│   └── js/
│       ├── app.jsx
│       ├── lib/utils.js
│       ├── Layouts/AppLayout.jsx
│       ├── Components/
│       │   ├── ApplicationTable.jsx
│       │   ├── Pagination.jsx
│       │   └── Modals/AddApplicationModal.jsx
│       └── Pages/
│           ├── Dashboard/Index.jsx
│           ├── Applications/
│           │   ├── All.jsx
│           │   ├── Show.jsx
│           │   ├── Inbox.jsx
│           │   ├── Completed.jsx
│           │   ├── Rejected.jsx
│           │   ├── EndorsedSmd.jsx
│           │   └── Adr.jsx
│           ├── Stages/
│           │   ├── Index.jsx
│           │   └── Show.jsx
│           ├── Users/Index.jsx
│           └── Errors/Unauthorized.jsx
└── routes/web.php
```

---

## Daily Operations

### Open SSH Tunnel manually (for testing)
```bash
sshpass -p 'DENRncr2026!' ssh -o StrictHostKeyChecking=no \
  -N -L 3307:127.0.0.1:3306 kymcarabeo@161.49.118.58 -p 22 &
```

### Artisan commands
```bash
php artisan migrate          # Run new migrations
php artisan db:seed          # Seed all seeders
php artisan db:seed --class=StageSeeder  # Seed stages only
php artisan route:list       # List all routes
php artisan optimize:clear   # Clear all caches
```

---

## Known Notes

- **MSA and IGPSA workflows** are scaffolded in the data model but their stage sequences are not yet defined. They follow the same code path as RFPA once stages are seeded.
- The SSH tunnel is opened per-request in `SsoAuthService`. For production, consider a persistent tunnel managed by `supervisord` or a system service.
- `sshpass` must be installed on the server. If unavailable, switch to SSH key-based authentication and remove the `-p` flag from `SshTunnelService`.
