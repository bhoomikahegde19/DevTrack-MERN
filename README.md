# DevTrack — Developer Bug & Issue Tracking System

DevTrack is a centralized full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built to help software development teams log, prioritize, monitor, search, and resolve software bugs and engineering tasks from a clean, developer-focused dashboard.

---

## 1. Problem Statement

Software development teams frequently struggle with scattered bug reports tracked across chat messages, spreadsheets, or ad-hoc notes. Unstructured issue tracking leads to:

- Lost or forgotten bug reports.
- Poor visibility into high-priority blockers vs. low-priority tasks.
- Difficulty measuring overall resolution progress across a sprint or release.
- Slow triage workflows when engineers cannot quickly search, filter, or update issue status.

---

## 2. Proposed Solution

**DevTrack** provides a unified, persistent full-stack issue management platform backed by MongoDB and a RESTful Express API, paired with a dark-mode React dashboard inspired by modern developer tools. Teams can track real-time issue metrics, manage full CRUD workflows, filter and sort backlogs, and monitor resolution progress from a single interface.

---

## 3. Core Features & Functionality

### Dashboard Overview
- **Live Metrics:** Total issues, Open, In Progress, and Resolved counts derived directly from MongoDB records.
- **Resolution Percentage:** Dynamic completion progress bar and percentage indicator.
- **Priority Distribution:** Breakdown of High, Medium, and Low priority issues with counts and percentages.
- **Recent Issues Feed:** Quick view of the latest 5 issues with one-click detail inspection.

### Issue Management (Full CRUD)
- **Create Issue:** Modal form with client- and server-side validation, character counters, and default values.
- **View & Inspect:** Dedicated issue detail modal showing full description, MongoDB `_id` (with copy button), and formatted `createdAt` / `updatedAt` timestamps.
- **Edit & Quick-Update:** Edit all issue fields via modal or change Priority (`Low`, `Medium`, `High`) and Status (`Open`, `In Progress`, `Resolved`) inline.
- **Delete with Confirmation:** Safe deletion protected by an explicit confirmation dialog.

### Search, Filtering & UX
- **Debounced Search:** Case-insensitive search across issue titles and descriptions (with regex escaping for special characters like `C++`).
- **Multi-Criteria Filtering:** Filter by Priority and Status, sort by Newest or Oldest, and reset with a single **Clear** button.
- **Responsive UI & Feedback:** Desktop table + mobile card layout, collapsible mobile sidebar, loading indicators, meaningful empty states, toast notifications, and API/MongoDB health indicator.

---

## 4. Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React 18, Vite, React Router, Lucide React, CSS3 | Responsive SPA, routing, icons, and dark navy/slate/blue UI |
| **Backend** | Node.js, Express.js | REST API server, routing, validation, centralized error handling |
| **Database** | MongoDB, Mongoose | Persistent document storage, schema validation, timestamps, aggregation |
| **Validation** | `express-validator`, Mongoose schema enums | Request payload & ObjectId validation |
| **Testing** | Node.js Test Runner (`node --test`), Supertest | Automated REST API & MongoDB integration testing |

---

## 5. Application Architecture

```mermaid
flowchart LR
    User["Developer Browser (React + Vite SPA)"] -->|"REST JSON (/api/*)"| Express["Express.js Server (server/src/app.js)"]
    Express -->|"Validation & Error Middleware"| Controller["IssueController.js"]
    Controller -->|"Mongoose ODM"| MongoDB[("MongoDB Database (devtrack)")]
    Express -->|"Production Static Build"| Dist["client/dist/index.html"]
```

---

## 6. Project Directory Structure

```text
DevTrack/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Badges.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── IssueDetailModal.jsx
│   │   │   ├── IssueFormModal.jsx
│   │   │   ├── IssueList.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── StatsCard.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   └── IssueContext.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   └── IssuesPage.jsx
│   │   ├── services/
│   │   │   └── issueService.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── formatDate.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── IssueController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validation.js
│   │   ├── models/
│   │   │   └── Issue.js
│   │   ├── routes/
│   │   │   └── issues.js
│   │   └── app.js
│   ├── tests/
│   │   └── issues.test.js
│   ├── .env.example
│   ├── .gitignore
│   ├── index.js
│   └── package.json
├── docs/
│   ├── demo/
│   │   └── devtrack-demo.mp4
│   ├── screenshots/
│   │   ├── all-issues.png
│   │   ├── create-issue.png
│   │   ├── dashboard.png
│   │   ├── delete-confirmation.png
│   │   ├── edit-issue.png
│   │   ├── issue-details.png
│   │   ├── mobile-view.png
│   │   └── search-filters.png
│   └── TESTING.md
├── .gitignore
└── README.md
```

---

## 7. Prerequisites

- **Node.js** v18+ (verified on v22.20.0)
- **npm** v9+ (verified on 10.9.3)
- **MongoDB** (local MongoDB Community Server running on port `27017` OR a MongoDB Atlas cluster URI)
- **Git**

---

## 8. Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/bhoomikahegde19/DevTrack-MERN.git
   cd DevTrack-MERN
   ```

2. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../client
   npm install
   ```

---

## 9. MongoDB Configuration

Create a `.env` file inside `server/` based on `server/.env.example`:

```bash
cd server
cp .env.example .env
```

### Option A: Local MongoDB Instance
Ensure MongoDB is running locally on port `27017`, then set in `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/devtrack
FRONTEND_URL=http://localhost:5173
```

### Option B: MongoDB Atlas (Cloud)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allowlist your IP address (`0.0.0.0/0` for development if needed).
3. Copy your connection string and set `MONGODB_URI` in `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/devtrack?retryWrites=true&w=majority
   ```

> **Security Note:** Never commit `server/.env` or hardcode database credentials in source files. `.env` is excluded in `.gitignore`.

---

## 10. Running the Application

Open two terminal windows from the project root:

**Terminal 1 — Start Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend Dev Server (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Vite automatically proxies `/api/*` requests to `http://localhost:5000` in development.

### Production Build & Single-Server Mode
To build the React frontend and serve both the API and static UI from Express:

```bash
cd client
npm run build
cd ../server
npm start
```

---

## 11. REST API Documentation

All endpoints return consistent JSON responses (`{ success: true, ... }` or `{ success: false, message: "..." }`).

| Method | Endpoint | Description | Request Body / Query Params |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Server & MongoDB health status | — |
| `GET` | `/api/issues/stats` | Aggregated counts, resolution %, priority breakdown, recent 5 issues | — |
| `GET` | `/api/issues` | Retrieve filtered & sorted issues | `?search=&priority=&status=&sort=newest\|oldest` |
| `GET` | `/api/issues/:id` | Retrieve a single issue by MongoDB ID | `:id` (valid ObjectId) |
| `POST` | `/api/issues` | Create a new issue | `{ title, description?, priority?, status? }` |
| `PUT` | `/api/issues/:id` | Update full or partial issue fields | `{ title?, description?, priority?, status? }` |
| `DELETE` | `/api/issues/:id` | Permanently delete an issue | `:id` (valid ObjectId) |

### Validation Rules
- `title`: Required on creation, non-empty string after trimming, max `120` characters.
- `description`: Optional string, trimmed, max `2000` characters.
- `priority`: Enum `Low` | `Medium` | `High` (default `Medium`).
- `status`: Enum `Open` | `In Progress` | `Resolved` (default `Open`).

---

## 12. Application User Workflows

1. **Triage from Dashboard:** Open `/` to review Open, In Progress, Resolved counts, Resolution %, and Priority Distribution. Click any entry under **Recent Issues** to inspect or update its status immediately.
2. **Report a Bug:** Click **Create Issue** in the sidebar or header, enter a title, reproduction steps, priority, and initial status, and submit.
3. **Search & Filter Backlog:** Navigate to **All Issues** (`/issues`), search by keyword in title/description, filter by Priority or Status, and toggle sorting between Newest and Oldest.
4. **Update & Resolve:** Use inline dropdowns in the issue table or open the **Issue Detail Modal** to edit details or mark an issue `Resolved`.
5. **Delete Obsolete Issues:** Click the delete icon, confirm inside the confirmation dialog, and verify dashboard statistics recalculate automatically.

---

## 13. Testing Instructions & Verified Results

Run the automated backend integration tests against the isolated `devtrack_test` database:

```bash
cd server
npm test
```

Verify the frontend production build:

```bash
cd client
npm run build
```

### Verified Results
- **Backend API Integration Suite (`server/tests/issues.test.js`):** `12 passed, 0 failed, 0 skipped` (2 suites) covering health checks, CRUD operations, partial updates, ObjectId & payload validation, regex-safe search, filtering/sorting, stats aggregation, 404 handling, and unreachable MongoDB rejection.
- **Frontend Production Build (`vite build`):** Passed (`1607 modules transformed`, generated `client/dist/` bundle in `8.24s`).
- **End-to-End Server & Persistence Smoke Check:** Verified `GET /`, `GET /api/health`, `POST /api/issues`, `GET /api/issues?search=...`, `PUT /api/issues/:id`, `GET /api/issues/stats`, and `DELETE /api/issues/:id` against live MongoDB.
- **Browser UI Verification (Playwright + Headless Chrome):** Verified dashboard KPIs, form validation, issue creation/editing/deletion, detail modal quick-updates, search/filtering/empty states, refresh persistence, responsive mobile layout (`390x844`), and offline API error handling against the live Express + Vite + MongoDB stack.

For the full test matrix, bug fixes, and browser UI verification results, see [`docs/TESTING.md`](docs/TESTING.md).

---

## 14. Screenshots / Demonstration

All screenshots below were captured directly from the running DevTrack application connected to MongoDB (`localhost:27017/devtrack`).

### 1. Dashboard Overview
Real-time KPI metrics (Total, Open, In Progress, Resolved), completion progress bar, issue priority distribution, recent issues feed, and live API/MongoDB health indicator.

![DevTrack Dashboard Overview](docs/screenshots/dashboard.png)

### 2. All Issues Page
Full issue backlog table with short MongoDB identifiers, description previews, inline Priority and Status selectors, relative timestamps, and quick View/Edit/Delete actions.

![DevTrack All Issues Page](docs/screenshots/all-issues.png)

### 3. Search and Filtering
Case-insensitive debounced search across issue titles and descriptions paired with Priority, Status, Sort, and Clear filter controls.

![DevTrack Search and Filters](docs/screenshots/search-filters.png)

### 4. Create Issue Modal
Accessible issue creation modal featuring real-time character counters (`120` title / `2000` description), client- and server-side validation, and Priority/Status selectors.

![DevTrack Create Issue Modal](docs/screenshots/create-issue.png)

### 5. Edit Issue Modal
Pre-populated modal form for updating an existing issue's title, description, priority, or status with immediate persistence and toast feedback.

![DevTrack Edit Issue Modal](docs/screenshots/edit-issue.png)

### 6. Issue Details Modal
Full issue inspector displaying the complete MongoDB `_id` (with copy-to-clipboard button), status and priority badges, description, inline status/priority dropdowns, and formatted `createdAt` / `updatedAt` timestamps.

![DevTrack Issue Details Modal](docs/screenshots/issue-details.png)

### 7. Delete Confirmation Dialog
Explicit confirmation dialog displaying the target issue title before permanently removing a record from MongoDB.

![DevTrack Delete Confirmation Dialog](docs/screenshots/delete-confirmation.png)

### 8. Mobile Responsive Dashboard
Responsive `390x844` mobile layout with collapsible sidebar navigation drawer, top action bar, and stacked KPI cards without horizontal overflow.

![DevTrack Mobile Responsive Dashboard](docs/screenshots/mobile-view.png)

### Application Video Demonstration

A full screen recording of the running DevTrack application (`1:00`, `3.04 MB`) demonstrating navigation between the **Dashboard Overview** and **All Issues** views, refreshing issue data, creating a new **High** priority (`In Progress`) issue through the **Create New Issue** modal, live recalculation of dashboard KPIs and resolution percentage with toast feedback, and confirming the newly persisted record in the issues table.

[![Watch DevTrack Video Demonstration](docs/screenshots/dashboard.png)](docs/demo/devtrack-demo.mp4)

**Direct Video Link:** [Watch or download `docs/demo/devtrack-demo.mp4` (MP4, 3.04 MB)](docs/demo/devtrack-demo.mp4)

---

## 15. AI-Assisted Development Using Code0

During the initial phase of the project, the **Code0** VS Code extension (powered by OpenRouter free-tier models) was used as an AI pair-programming assistant before its daily free request limit was reached. Code0 contributed to early technical planning, workspace scaffolding, backend configuration, and initial CRUD API routes, while all generated outputs were independently reviewed, verified, and refined through manual code inspection and automated backend tests (`npm test`, 12/12 passing).

### Summary of Code0 Development Activities

| Development Activity | Code0 Assistance | Independent Verification | Outcome |
| --- | --- | --- | --- |
| **1. Application Architecture & Technical Planning** | Translated the DevTrack problem statement and feature requirements into a structured 23-task implementation roadmap spanning backend foundation, REST APIs, React/Vite UI, validation, styling, and testing. | Inspected the planned architecture against MERN assessment criteria and verified directory/layer alignment across `client/` and `server/`. | Established a clear, phased execution blueprint that guided both the initial backend scaffolding and subsequent completion of the full-stack application. |
| **2. Project Scaffolding & Backend Dependency Management** | Created the separated `client/` and `server/` directory skeleton (`client/src/{assets,components,context,pages,services}` and `server/src/{config,controllers,middleware,models,routes}`), initialized `server/package.json`, and initiated dependency installation (`express-validator`). | Audited workspace folders and `server/package.json` with `node -v` (`v22.20.0`) and `npm` checks; identified that `express`, `mongoose`, `cors`, `dotenv`, `nodemon`, and `supertest` were not yet installed when the OpenRouter request quota ran out. | Core workspace hierarchy was preserved without nested duplication; missing runtime/test dependencies were later identified and installed cleanly. |
| **3. Backend Configuration & Maintainable Architecture** | Generated `server/.env.example`, `server/.gitignore`, `server/index.js`, the Mongoose `Issue` schema (`server/src/models/Issue.js`), request validation rules (`server/src/middleware/validation.js`), and `IssueController.js` separating models, controllers, routes, and middleware. | Reviewed every generated file line by line and executed integration tests (`node --test tests/*.test.js`). Verified Mongoose schema validation (`title`, `priority` / `status` enums, `timestamps: true`) and `.env.example` variables; caught a typo (`npm-degrain.lock.yaml`) in `server/.gitignore`, missing `ObjectId` checks, and `PUT` partial-update validation failures. | Modular MVC-style backend layout was retained; identified configuration gaps and edge-case bugs were corrected and verified with 12 passing automated API/DB tests. |
| **4. RESTful API Route Development** | Generated initial Express issue routes in `server/src/routes/issues.js` (`GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`) wired to `IssueController` and validation middleware. | Tested route behavior using Supertest against an isolated `devtrack_test` MongoDB database. Verified CRUD persistence, `400` validation responses, and `404` missing-record responses; identified missing `/api/health`, `/api/issues/stats`, regex escaping in search, and `sort` support. | Provided a working CRUD route foundation that, once completed with `/health`, `/stats`, and `ObjectId` validation, passed all REST API integration checks; interactive browser UI walkthroughs remain a manual verification step. |

### Detailed Breakdown of Code0 Activities

1. **Application Architecture and Technical Planning**
   - **Development Objective:** Define a clean, interview-ready MERN architecture and step-by-step build sequence before writing application code.
   - **How Code0 Assisted:** Decomposed the DevTrack specification into a 23-task implementation plan covering project setup, MongoDB modeling, Express middleware/routes, React context/components, responsive CSS, and end-to-end verification.
   - **Technical Contribution:** Mapped separation of concerns across `server/src/` (models, controllers, routes, middleware, config) and `client/src/` (pages, components, context, services, styles).
   - **Independent Verification Performed:** Reviewed the 23-task plan against the functional requirements (dashboard stats, CRUD, search/filtering, validation, testing) and confirmed no over-engineered dependencies (such as TypeScript or external state libraries) were introduced.
   - **Final Outcome:** Verified and adopted as the project roadmap; frontend UI tasks remained unimplemented by Code0 when its OpenRouter daily limit was exhausted and were completed afterward.

2. **Project Scaffolding and Backend Dependency Management**
   - **Development Objective:** Initialize the root client-server workspace structure and Node.js backend package configuration without nesting duplicate directories.
   - **How Code0 Assisted:** Generated the `client/src/` feature subdirectories and `server/src/` backend directories, along with `server/package.json` (`start` and `dev` scripts) and `express-validator` (`^7.3.2`).
   - **Technical Contribution:** Established predictable file paths matching standard MERN conventions so frontend and backend modules remain decoupled.
   - **Independent Verification Performed:** Listed all workspace directories and inspected `server/package.json` and `server/node_modules/`. Confirmed `express-validator` was installed, while `express`, `mongoose`, `cors`, `dotenv`, `nodemon`, and `supertest` were absent.
   - **Final Outcome:** Directory structure was verified and preserved; missing backend and frontend packages were subsequently installed and verified via `npm test` and `vite build`.

3. **Backend Configuration and Maintainable Architecture**
   - **Development Objective:** Configure environment variables, Git exclusions, Mongoose data modeling, and modular Express middleware.
   - **How Code0 Assisted:** Produced `server/.env.example` (`PORT`, `NODE_ENV`, `MONGODB_URI`, `FRONTEND_URL`), `server/.gitignore`, `server/index.js`, `server/src/models/Issue.js`, `server/src/middleware/validation.js`, and `server/src/controllers/IssueController.js`.
   - **Technical Contribution:** Enforced schema-level validation (`Low`/`Medium`/`High` priorities, `Open`/`In Progress`/`Resolved` statuses, automatic `createdAt`/`updatedAt` timestamps) and separated controller logic from route definitions.
   - **Independent Verification Performed:** Inspected all configuration and middleware files and ran automated integration tests against `mongodb://localhost:27017/devtrack_test`. Code inspection revealed an empty `server/src/config/` directory, a `.gitignore` entry typo (`npm-degrain.lock.yaml`), unescaped `$regex` search input, and unconditional `app.get('*')` routing before `client/dist` existed.
   - **Final Outcome:** Verified the Mongoose schema and environment variable structure; fixed the identified bugs, added `server/src/config/db.js` and `errorHandler.js`, and confirmed `connectDB` failure handling and schema validation in automated tests.

4. **RESTful API Route Development**
   - **Development Objective:** Expose clean REST endpoints for creating, reading, updating, deleting, searching, and filtering issues.
   - **How Code0 Assisted:** Authored `server/src/routes/issues.js` mapping `GET /`, `GET /:id`, `POST /`, `PUT /:id`, and `DELETE /:id` to `IssueController` handlers and `express-validator` middleware.
   - **Technical Contribution:** Established consistent `/api/issues` endpoint paths and connected validation middleware on write operations (`POST` and `PUT`).
   - **Independent Verification Performed:** Verified all route handlers via Supertest (`server/tests/issues.test.js`, 12/12 passing tests). Inspection caught that `PUT /api/issues/:id` reused creation rules requiring `title` (blocking partial status/priority updates) and lacked `ObjectId` validation (returning `500` instead of `400`), while `GET /api/health` and `GET /api/issues/stats` were not yet implemented.
   - **Final Outcome:** Verified core CRUD route structure and fixed partial-update validation, `ObjectId` checks, sorting, and stats endpoints; full UI flows were subsequently verified in headless Chrome via Playwright against the live Express + Vite + MongoDB stack (recorded in [`docs/TESTING.md`](docs/TESTING.md)).

Using Code0 accelerated early architectural planning and eliminated repetitive boilerplate across the initial backend setup, giving the project a clean modular structure from the outset. Retaining manual engineering oversight—inspecting every generated file, verifying behavior against real MongoDB integration tests, and catching validation and configuration edge cases—ensured that AI assistance improved productivity without compromising correctness, security, or code maintainability.

---

## 16. Known Limitations

- Single-team workspace without authentication or role-based access control.
- Client and API load all matching issues without server-side pagination (intended for small-to-medium backlogs).
- Browser UI verification was run locally with Playwright rather than wired into a continuous integration (CI) pipeline.

---

## 17. Future Enhancements

- User authentication (JWT) with issue reporter and assignee fields.
- Server-side pagination and CSV/JSON backlog export.
- Issue activity log / comment threads for developer collaboration.
- Automated Playwright end-to-end UI test suite in CI.
