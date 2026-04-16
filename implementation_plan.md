# SDG One-Stop Platform — Full Migration & Feature Expansion

## Goal

Decouple the existing SDG platform from Replit, make it fully runnable locally, refactor into production-grade architecture, and implement a Proof-of-Impact system with verification + gamification.

## Current State Audit

The existing codebase is a **monorepo** with:
- **Frontend**: React 18 + Vite + TypeScript, Tailwind CSS + Shadcn UI (47 components), TanStack Query, Wouter routing
- **Backend**: Express.js + TypeScript (single `routes.ts`, single `storage.ts`)
- **Database**: PostgreSQL via Drizzle ORM (13 tables, full relations)
- **Auth**: Replit Auth (OpenID Connect) with fallback demo auth
- **Existing features**: SDG Repository, Projects, Gamification (XP/levels/missions/skills/challenges/streaks/leaderboards), Profiles, Collaborations, Matchmaking

### Replit Dependencies Found

| Dependency | Location | Action |
|---|---|---|
| `@replit/vite-plugin-cartographer` | `vite.config.ts`, `package.json` | Remove |
| `@replit/vite-plugin-dev-banner` | `vite.config.ts`, `package.json` | Remove |
| `@replit/vite-plugin-runtime-error-modal` | `vite.config.ts`, `package.json` | Remove |
| `openid-client` | `replitAuth.ts`, `package.json` | Remove |
| `memoizee` / `@types/memoizee` | `replitAuth.ts`, `package.json` | Remove |
| `connect-pg-simple` / `@types/connect-pg-simple` | `replitAuth.ts`, `package.json` | Remove |
| `passport` / `passport-local` / `@types/passport*` | `replitAuth.ts`, `package.json` | Remove |
| `.replit` | Root | Delete |
| `replit.md` | Root | Delete |
| `server/replit_integrations/` | Entire directory (6 files) | Replace |
| `shared/models/auth.ts` | Replit Auth schema comments | Rewrite |
| `REPL_ID` env check | `vite.config.ts` | Remove |

---

## User Review Required

> [!IMPORTANT]
> **Database Choice: Keep PostgreSQL instead of MongoDB**
> 
> The brief suggests MongoDB, but the existing codebase has an extensive PostgreSQL + Drizzle ORM setup with **13 tables**, full relations, migration support, and complex queries. PostgreSQL is **not** Replit-specific — it's standard and production-ready. Migrating to MongoDB would require a complete data layer rewrite with no clear benefit.
> 
> **Recommendation**: Keep PostgreSQL + Drizzle ORM. Replace the Replit-provisioned database with a local PostgreSQL instance (via Docker or local install). This is far more practical and preserves all existing functionality.

> [!IMPORTANT]
> **Auth Strategy: JWT + bcrypt (local registration)**
> 
> Replacing Replit Auth with a self-contained JWT + bcrypt system. Users will register with email/password. No external OAuth dependency. The `users` table will be extended with a `passwordHash` field and an `isAdmin` role field.

> [!WARNING]
> **Tailwind CSS**
> 
> The existing codebase uses Tailwind CSS + Shadcn UI extensively (47 UI components, custom design system). The brief doesn't mention Tailwind, but rewriting to vanilla CSS would mean rebuilding the entire UI from scratch (9 pages, 50+ components). I will **keep Tailwind + Shadcn** as-is and focus on the architectural migration + new features. This preserves the existing premium UI.

---

## Proposed Changes

The work is organized into 5 phases. Each phase is independently testable.

---

### Phase 1: Replit Decoupling & Auth Replacement

Remove all Replit dependencies and replace the auth system with JWT + bcrypt.

---

#### [DELETE] [.replit](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/.replit)
Remove Replit configuration file.

#### [DELETE] [replit.md](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/replit.md)
Remove Replit documentation.

#### [DELETE] [.env.local](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/.env.local)
Contains misplaced code, not env vars. Will be replaced by `.env`.

#### [DELETE] `server/replit_integrations/` (entire directory)
Remove all 6 files: `index.ts`, `localAuth.ts`, `productionAuth.ts`, `replitAuth.ts`, `routes.ts`, `storage.ts`.

---

#### [MODIFY] [package.json](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/package.json)
- Remove: `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`, `@replit/vite-plugin-runtime-error-modal`, `openid-client`, `memoizee`, `@types/memoizee`, `connect-pg-simple`, `@types/connect-pg-simple`, `passport`, `passport-local`, `@types/passport`, `@types/passport-local`
- Add: `bcrypt`, `@types/bcrypt`, `multer`, `@types/multer`, `qrcode`, `@types/qrcode`, `pdfkit`, `express-rate-limit`, `sharp`, `crypto` (built-in)
- Update scripts for clarity

#### [MODIFY] [vite.config.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/vite.config.ts)
- Remove all `@replit/*` plugin imports and usage
- Remove `REPL_ID` environment check
- Clean config to standard Vite + React

---

#### [NEW] `server/middleware/auth.ts`
JWT-based authentication middleware:
- `authenticateToken` — verify JWT from `Authorization: Bearer <token>` header or HTTP-only cookie
- `isAdmin` — check admin role
- `optionalAuth` — attach user if token present, don't block

#### [NEW] `server/controllers/authController.ts`
- `POST /api/auth/register` — hash password with bcrypt, create user, return JWT
- `POST /api/auth/login` — verify credentials, return JWT
- `POST /api/auth/logout` — clear cookie
- `GET /api/auth/me` — return current user from token

#### [MODIFY] [auth.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/shared/models/auth.ts)
- Remove Replit Auth comments
- Add `passwordHash` field to `users` table
- Add `role` field (`'user' | 'admin'`) to `users` table
- Keep `sessions` table for backward compat (optional, may remove)

#### [MODIFY] [use-auth.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/hooks/use-auth.ts)
- Replace Replit auth flow with JWT-based login/register
- Store token in HTTP-only cookie (set by server)
- Update `fetchUser` to call `/api/auth/me`
- Update `logout` to call `/api/auth/logout`

#### [MODIFY] [auth-utils.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/lib/auth-utils.ts)
- Update `redirectToLogin` to navigate to `/login` route instead of `/api/login`

#### [NEW] `client/src/pages/Login.tsx`
- Login form (email + password)
- Link to register page
- Premium UI with glassmorphism, gradients

#### [NEW] `client/src/pages/Register.tsx`
- Registration form (name, email, password)
- Link to login page
- Matching premium design

#### [MODIFY] [Landing.tsx](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/pages/Landing.tsx)
- Replace `href="/api/login"` links with `href="/login"` and `href="/register"`

#### [MODIFY] [AppSidebar.tsx](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/components/AppSidebar.tsx)
- Replace `href="/api/logout"` with logout mutation call

#### [MODIFY] [App.tsx](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/App.tsx)
- Add `/login` and `/register` routes
- Update auth flow for JWT

---

### Phase 2: Server Architecture Refactoring

Restructure the flat server into a modular architecture.

---

#### Target structure:
```
server/
  index.ts              — app bootstrap (cleaned)
  db.ts                 — database connection (unchanged)
  vite.ts               — Vite dev middleware (unchanged)
  static.ts             — production static serve (unchanged)
  middleware/
    auth.ts             — JWT auth middleware
    upload.ts           — multer file upload middleware
    rateLimiter.ts      — express-rate-limit config
    validation.ts       — input validation helpers
  controllers/
    authController.ts   — register, login, logout, me
    projectController.ts — project CRUD + upvote
    profileController.ts — profile get/update
    activityController.ts — QR activity management (NEW)
    submissionController.ts — submission + verification (NEW)
    certificateController.ts — certificate generation (NEW)
    gamificationController.ts — scores, streaks, skills, challenges
    adminController.ts  — admin operations (NEW)
    feedController.ts   — activity feed (NEW)
  routes/
    index.ts            — route aggregator
    authRoutes.ts
    projectRoutes.ts
    profileRoutes.ts
    activityRoutes.ts   (NEW)
    submissionRoutes.ts (NEW)
    certificateRoutes.ts (NEW)
    gamificationRoutes.ts
    adminRoutes.ts      (NEW)
    feedRoutes.ts       (NEW)
  services/
    geoService.ts       — Haversine distance calculation (NEW)
    imageService.ts     — image validation + processing (NEW)
    qrService.ts        — QR code generation (NEW)
    certificateService.ts — PDF certificate generation (NEW)
    trustScoreService.ts — trust score calculation (NEW)
  storage.ts            — refactored, split by domain
```

#### [MODIFY] [routes.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/server/routes.ts)
- Extract all route handlers into controller files
- Extract seed logic into a separate `server/seed.ts`
- Replace monolithic `registerRoutes` with route aggregator

#### [MODIFY] [storage.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/server/storage.ts)
- Add new methods for: activities, submissions, certificates, trust scores, admin operations, feed
- Keep `IStorage` interface pattern

#### [MODIFY] [index.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/server/index.ts)
- Remove Replit-specific comments ("Other ports are firewalled")
- Add `/uploads` static serving
- Add rate limiting middleware
- Clean up bootstrap

---

### Phase 3: New Feature Implementation (Proof-of-Impact)

---

#### 3.1 Database Schema Extensions

#### [MODIFY] [schema.ts](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/shared/schema.ts)

Add new tables:

```typescript
// Activities — QR-based events
activities = pgTable("activities", {
  id, title, description,
  location: { lat, lng },  // stored as numeric columns
  radius,                   // meters for geo-fencing
  date,
  createdBy,                // admin user ID
  qrCodeUrl,                // path to stored QR image
  sdgGoal,
  status                    // 'active' | 'closed'
});

// Submissions — user proof submissions
submissions = pgTable("submissions", {
  id, userId, activityId,
  imageUrl,                 // path to uploaded image
  geoLat, geoLng,           // user's GPS at submission
  timestamp,
  aiScore,                  // 0-100 from validation
  geoValid,                 // boolean: within radius?
  status                    // 'pending' | 'approved' | 'rejected'
});

// Certificates — issued on approval
certificates = pgTable("certificates", {
  id, userId, activityId,
  certificateUrl,           // path to PDF
  certificateHash,          // SHA-256 for integrity
  issuedAt
});
```

Also modify `users` table:
- Add `trustScore` (integer, default 50)
- Add `totalPoints` (integer, default 0)

---

#### 3.2 QR-Based Activity System

#### [NEW] `server/services/qrService.ts`
- Generate QR code image using `qrcode` library
- QR encodes URL: `{BASE_URL}/verify/{activityId}`
- Save QR image to `/uploads/qr/`
- Return stored path

#### [NEW] `server/controllers/activityController.ts`
- `POST /api/activities` (admin) — create activity + generate QR
- `GET /api/activities` — list all activities
- `GET /api/activities/:id` — get single activity
- `GET /api/activities/:id/qr` — serve QR image

---

#### 3.3 Verification Page & Submission Flow

#### [NEW] `client/src/pages/Verify.tsx`
Verification page shown when user scans QR:
1. Display activity details
2. Request GPS permission → capture coordinates via `navigator.geolocation`
3. Show geo-validation status (within radius or not)
4. Image upload interface
5. Submit button → `POST /api/submissions`

#### [NEW] `server/controllers/submissionController.ts`
- `POST /api/submissions` — create submission with image + geo data
- `GET /api/submissions` — list user's submissions
- `GET /api/submissions/:id` — get single submission
- `PATCH /api/submissions/:id/review` (admin) — approve/reject

---

#### 3.4 Geo-Fencing Validation

#### [NEW] `server/services/geoService.ts`
- `haversineDistance(lat1, lng1, lat2, lng2)` → distance in meters
- `isWithinRadius(userLat, userLng, activityLat, activityLng, radiusMeters)` → boolean
- Called during submission creation to set `geoValid` flag

---

#### 3.5 Image Upload System

#### [NEW] `server/middleware/upload.ts`
- Multer configuration for image uploads
- Accept: JPEG, PNG, WebP only
- Max file size: 5MB
- Sanitize filenames (timestamp + random suffix)
- Store in `/uploads/images/`

---

#### 3.6 AI-Based Image Validation

#### [NEW] `server/services/imageService.ts`

**Phase 1 (mandatory)**:
- Check file exists and is readable
- Verify minimum dimensions (not blank/corrupt) via `sharp`
- Check file is actual image (magic bytes)
- Calculate basic heuristic score (0-100)

**Phase 2 (optional)**:
- Placeholder for external API integration
- Score stored as `aiScore` on submission

---

#### 3.7 Verification Pipeline

When a submission is created:
1. **Geo validation** → `geoValid` boolean set
2. **AI validation** → `aiScore` number set
3. **Status** → set to `'pending'`
4. Admin reviews in dashboard
5. On approve → trigger certificate generation + trust score update
6. On reject → trust score penalty

---

#### 3.8 Certificate Generation

#### [NEW] `server/services/certificateService.ts`
- Generate PDF certificate using `pdfkit`:
  - User name, activity title, date
  - Unique certificate ID
  - QR code linking to verification URL (`/api/certificates/:id/verify`)
- Save to `/uploads/certificates/`
- Compute SHA-256 hash of PDF for integrity
- Store certificate record in DB

#### [NEW] `server/controllers/certificateController.ts`
- `GET /api/certificates` — list user's certificates
- `GET /api/certificates/:id` — get certificate details
- `GET /api/certificates/:id/download` — download PDF
- `GET /api/certificates/:id/verify` — public verification endpoint

---

#### 3.9 Trust Score System

#### [NEW] `server/services/trustScoreService.ts`
- `updateTrustScore(userId, action)`:
  - Approved submission: **+10**
  - Rejected submission: **-5**
  - Consistency bonus (3+ approved in a row): **+5**
  - Geo-valid submission bonus: **+3**
- Score clamped to 0-100 range
- Stored on `users.trustScore`

---

#### 3.10 Gamification Enhancements

Update existing gamification to integrate with new features:
- Points awarded on submission approval
- Badge unlocks for milestones (first submission, 5 approved, etc.)
- Leaderboards include global + per-organization views

---

#### 3.11 Admin Dashboard

#### [NEW] `client/src/pages/AdminDashboard.tsx`
Admin-only page with:
- **Activity Management**: Create activities, set geo radius, view generated QR
- **Submission Review**: List pending submissions, view image + geo data, approve/reject
- **User Management**: View user list with trust scores
- Stats overview (total submissions, approval rate)

#### [NEW] `server/controllers/adminController.ts`
- `GET /api/admin/stats` — dashboard statistics
- `GET /api/admin/submissions` — all submissions (with filters)
- `GET /api/admin/users` — user list with scores

---

#### 3.12 User Dashboard Updates

#### [MODIFY] [Dashboard.tsx](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/pages/Dashboard.tsx)
- Add trust score display
- Add recent submissions section
- Add certificates section

---

#### 3.13 Activity Feed

#### [NEW] `client/src/pages/Feed.tsx`
- Show approved submissions as a social feed
- Each entry: user avatar, activity name, image, timestamp
- Optional like button

#### [NEW] `server/controllers/feedController.ts`
- `GET /api/feed` — paginated approved submissions
- `POST /api/feed/:id/like` — like a submission

---

### Phase 4: Environment & Configuration

---

#### [NEW] `.env`
```bash
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/sdg_onestop
JWT_SECRET=your-jwt-secret-key-change-in-production
UPLOAD_PATH=./uploads
NODE_ENV=development
BASE_URL=http://localhost:5000
```

#### [MODIFY] [.env.example](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/.env.example)
Update to match new env vars above.

#### [MODIFY] [.gitignore](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/.gitignore)
Add: `.env`, `uploads/`, `*.pem`

#### [MODIFY] [docker-compose.yml](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/docker-compose.yml)
- Add volumes for uploads
- Update env vars to match new config

---

### Phase 5: Documentation & Polish

---

#### [MODIFY] [README.md](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/README.md)
Complete rewrite:
- Architecture overview with diagram
- Setup steps (prerequisites, install, DB setup, run)
- Environment variables documentation
- API endpoint reference
- Feature overview
- Docker instructions

#### [MODIFY] [App.tsx](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/App.tsx)
Add routes for all new pages:
- `/login`, `/register`
- `/verify/:activityId`
- `/feed`
- `/admin` (admin-only)
- `/certificates`

#### [MODIFY] [AppSidebar.tsx](file:///Users/Shared/Files%20From%20i.localized/SE/TISD/SDG-One-Stop/client/src/components/AppSidebar.tsx)
Add navigation items for: Feed, Certificates, Admin (conditional)

---

## Open Questions

> [!IMPORTANT]
> **1. PostgreSQL vs MongoDB**: As detailed above, I strongly recommend keeping PostgreSQL. The existing 13-table Drizzle ORM setup is production-ready and not Replit-specific. Switching to MongoDB would require rewriting the entire data layer for no clear benefit. **Do you agree to keep PostgreSQL?**

> [!IMPORTANT]  
> **2. Scope Prioritization**: This is a very large project. Would you like me to implement everything in one go, or prioritize phases? I'd suggest:
> - **Priority 1** (essential): Phases 1 + 2 (Replit decoupling + refactoring) — makes everything runnable locally
> - **Priority 2** (core feature): Phase 3.1–3.8 (QR → submission → approval → certificate pipeline)
> - **Priority 3** (polish): Phase 3.9–3.13 (trust score, admin dashboard, feed)
> - **Priority 4** (docs): Phases 4 + 5

> [!WARNING]
> **3. Local PostgreSQL Requirement**: To run locally, you'll need PostgreSQL installed (or use the provided Docker Compose). Do you have PostgreSQL available, or should I ensure the Docker path is the primary setup method?

---

## Verification Plan

### Automated Tests
1. `npm run dev` starts without errors (no Replit dependencies)
2. Registration → Login → JWT flow works end-to-end
3. Create activity → Generate QR → Scan → Submit → Admin approve → Certificate generated
4. Trust score updates correctly on approve/reject
5. All existing features (projects, gamification, missions) still work
6. `npm run build` produces production bundle successfully

### Manual Verification
- Browser test: Full QR → submission → approval → certificate flow
- Verify no Replit references remain: `grep -r "replit" --include="*.ts" --include="*.tsx" --include="*.json"`
- Verify all pages render correctly
- Test geo-fencing with mock coordinates
- Download and verify generated certificate PDF
