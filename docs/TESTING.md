# DevTrack — Testing & Verification Report

This document records the automated API integration tests, production build checks, end-to-end smoke verification, bugs identified and fixed, and remaining manual UI checks for **DevTrack**.

---

## 1. Test Environment

- **Runtime:** Node.js `v22.20.0`, npm `10.9.3`
- **Database:** Local MongoDB (`mongodb://localhost:27017/devtrack_test` — isolated test database; development data in `devtrack` is never modified by tests)
- **Test Runner & HTTP Client:** Node.js built-in test runner (`node --test`) + Supertest (`^7.1.0`)
- **Frontend Build Tool:** Vite (`^6.2.0`)

---

## 2. Automated API Integration Tests (`server/tests/issues.test.js`)

Executed with:

```bash
cd server
npm test
```

| ID | Test Case | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| API-01 | `GET /api/health` | Returns `200` with `success: true`, `status: "ok"`, `database: "connected"` | Returned `200` with `database: "connected"` | Passed |
| API-02 | `POST /api/issues` (valid payload) | Returns `201`, persists document in MongoDB, sets `createdAt` & `updatedAt` | Returned `201` with `_id` and timestamps | Passed |
| API-03 | `GET /api/issues` & `sort=oldest` | Returns all issues sorted newest first by default; oldest first when `sort=oldest` | Returned 2 issues in expected sort order for both queries | Passed |
| API-04 | `GET /api/issues/:id` | Returns `200` with matching issue details | Returned `200` with expected title and status | Passed |
| API-05 | `PUT /api/issues/:id` (partial & full) | Supports partial status/priority updates and full edits while preserving unmodified fields | Returned `200` for both partial and full updates | Passed |
| API-06 | `DELETE /api/issues/:id` | Deletes record from MongoDB and subsequent `GET` returns `404` | Returned `200` on delete and `404` on subsequent `GET` | Passed |
| API-07 | Input validation (empty title, invalid priority, invalid status) | Rejects requests with `400` and `success: false` | Returned `400` for whitespace title, `Urgent` priority, and `Closed` status | Passed |
| API-08 | Invalid & nonexistent ObjectId handling | Returns `400` for malformed ObjectId; `404` for valid nonexistent ObjectId (`GET`/`PUT`/`DELETE`) | Returned `400` and `404` as expected | Passed |
| API-09 | Search & filtering (`search`, `priority`, `status`) | Matches title/description case-insensitively (including regex characters like `C++`) and combines filters | Matched `C++ native module crash` and `429` description query cleanly | Passed |
| API-10 | `GET /api/issues/stats` | Computes `total`, `open`, `inProgress`, `resolved`, `resolutionRate`, `priorityDistribution`, and `recentIssues` from MongoDB | Returned exact counts (`4` total, `1` open, `1` inProgress, `2` resolved, `50%` rate, `{ High: 2, Medium: 1, Low: 1 }`) | Passed |
| API-11 | Unknown API route (`GET /api/nonexistent-route`) | Returns structured `404` JSON instead of HTML | Returned `404` with `success: false` | Passed |
| DB-01 | Unreachable MongoDB URI (`connectDB`) | Rejects with connection error rather than hanging silently | Rejected with `ECONNREFUSED` after server selection timeout | Passed |

**Suite Summary:** `12 passed, 0 failed, 0 skipped` (2 suites).

---

## 3. Production Build & End-to-End Server Verification

### Frontend Production Build

Executed with:

```bash
cd client
npm run build
```

- **Result:** Passed (`vite build` transformed 1607 modules and generated `client/dist/index.html`, CSS, and JS bundles in `8.24s` with zero errors after adding inline SVG favicon).

### Full-Stack Production Server & Persistence Smoke Test

Started `server/index.js` in `production` mode on port `5055` connected to `devtrack_test` and executed live HTTP requests:

| Check | Endpoint / Flow | Expected | Observed Output | Status |
| --- | --- | --- | --- | --- |
| E2E-01 | `GET /` (SPA fallback) | Serves built `client/dist/index.html` (`200`) | `SPA_STATUS 200 true` | Passed |
| E2E-02 | `GET /api/health` | `200`, `connected` | `HEALTH 200 connected` | Passed |
| E2E-03 | `POST /api/issues` | `201` with created `_id` | `CREATE 201 6b23df99ecac8d300bf6d3f0` | Passed |
| E2E-04 | `GET /api/issues?search=Smoke` | `200`, `count: 1` | `LIST_SEARCH 200 1` | Passed |
| E2E-05 | `PUT /api/issues/:id` (`{ status: "Resolved" }`) | `200`, status updated to `Resolved` | `UPDATE 200 Resolved` | Passed |
| E2E-06 | `GET /api/issues/stats` | `200`, `total: 1, resolved: 1, resolutionRate: 100` | `STATS 200 1 1 100` | Passed |
| E2E-07 | `DELETE /api/issues/:id` | `200` | `DELETE 200` | Passed |

---

## 4. Browser-Based UI Verification (Playwright + Headless Chrome)

Executed directly against the running Express backend (`http://localhost:5000`), React Vite frontend (`http://localhost:5173`), and MongoDB (`localhost:27017/devtrack`):

| ID | Browser Test Scenario | Expected Behavior | Actual Observed Result | Status |
| --- | --- | --- | --- | --- |
| UI-01 | Dashboard KPI cards & priority bars | Displays live counts, resolution progress bar, and health status | KPIs `9/3/2/4`, Health `"API & MongoDB Online"` | Passed |
| UI-02a | Create Issue empty-title validation | Submitting blank title shows inline validation error | Displayed `"Issue title is required."` | Passed |
| UI-02b | Create Issue submission & live stats update | Valid submit persists to MongoDB, shows toast, updates KPIs | Toast `"Issue created successfully."`, KPIs `10/3/3/4`, Resolution `40%` | Passed |
| UI-03 | Issue Detail modal & inline status update | Opening issue shows details/timestamps; changing status updates DB | Inline status update toast `"Issue updated successfully."` | Passed |
| UI-04 | Delete confirmation dialog & removal | Confirming delete removes record from MongoDB and updates count | Deleted temporary CI issue; table rows dropped from `10` to `9` | Passed |
| UI-05 | Search, filter, empty state & clear filters | Nonexistent search shows empty state; `MongoDB` + `High` filters cleanly | Empty state `"No matching issues found"`, Clear restored `10`, filtered match `"Resolve MongoDB connection pool timeout during cold starts"` | Passed |
| UI-06 | Page refresh persistence | Reloading `/issues` retains all records from MongoDB | `10` rows rendered immediately after full `page.reload()` | Passed |
| UI-07a | Mobile responsive dashboard (`390x844`) | Cards stack cleanly with zero horizontal overflow | `scrollWidth=390`, `innerWidth=390` (no horizontal overflow) | Passed |
| UI-07b | Mobile navigation drawer & issue cards | Hamburger drawer opens; `/issues` renders responsive mobile cards | Drawer opened and `9` `.mobile-issue-card` elements rendered | Passed |
| UI-08 | Offline backend error handling | Unreachable API displays error banner with Retry and offline indicator | Banner `"Unable to reach the DevTrack server..."` + `"Server / DB Disconnected"` | Passed |

Note: During `UI-07` mobile checks, Chrome reported a single `404` console error for `/favicon.ico`; an inline SVG favicon was added to `client/index.html` and the production build was re-verified.

### Captured Application Screenshots

All 8 screenshots are stored in `docs/screenshots/`:
- `dashboard.png`, `all-issues.png`, `search-filters.png`, `create-issue.png`, `edit-issue.png`, `issue-details.png`, `delete-confirmation.png`, `mobile-view.png`.

---

## 5. Bugs Identified & Fixed During Inspection

1. **Missing Backend Dependencies (`server/package.json`):** Only `express-validator` was installed; `express`, `mongoose`, `cors`, `dotenv`, `nodemon`, and `supertest` were missing. Installed all required packages.
2. **Partial `PUT` Validation Bug (`server/src/routes/issues.js` & `validation.js`):** `PUT /api/issues/:id` previously reused creation rules requiring `title` to be non-empty, which broke partial status/priority updates. Split validation into `createIssueValidationRules` and `updateIssueValidationRules`.
3. **Missing MongoDB ObjectId Validation (`server/src/middleware/validation.js`):** Invalid `:id` parameters caused Mongoose `CastError` and returned `500` on `GET`/`DELETE`. Added `validateObjectId` middleware returning `400`.
4. **Unescaped Regex Search Vulnerability (`server/src/controllers/IssueController.js`):** Raw `$regex` threw database errors on special characters like `C++` or `[`. Added `escapeRegex()` sanitization and `sort=newest|oldest` support.
5. **Missing `/api/health` & `/api/issues/stats` Endpoints:** Added `GET /api/health` (reporting DB readiness) and `GET /api/issues/stats` (real MongoDB aggregation for dashboard KPIs).
6. **Unconditional Catch-All SPA Route (`server/index.js`):** `app.get('*')` intercepted unknown `/api/*` routes and failed when `client/dist` was absent. Added `/api` 404 JSON middleware and guarded static serving behind `fs.existsSync(clientIndexPath)`.
7. **Startup Port Binding on Import:** Separated `server/src/app.js` from `server/index.js` (`if (require.main === module)`) so Supertest can import `app` cleanly without port collisions.

---

## 6. Known Limitations

- Single-workspace scope: No user authentication or multi-tenant project separation (intentionally scoped out to keep the core workflow focused and verifiable).
- Pagination is not implemented for very large issue volumes (thousands of records); suitable for small-to-medium team backlogs.
- Browser UI verification was executed locally via Playwright against the running Express + Vite + MongoDB stack rather than configured as a CI pipeline job.
