# 🌍 SDG One-Stop Platform

A production-grade platform for tracking, verifying, and gamifying contributions to the UN Sustainable Development Goals (SDGs).

## Features

### Architecture
- **100% Replit-Free** — Independent JWT-based auth, no external auth dependencies
- **PostgreSQL Database** — Full Drizzle ORM with proper schema relations
- **Type-Safe** — Full TypeScript coverage across frontend and backend

### Core
- **SDG Repository** — Browse all 17 SDGs with detailed information
- **Projects** — Create, discover, and collaborate on SDG-aligned projects
- **Profiles** — User profiles with points, badges, and contribution history

### Proof-of-Impact System
- **QR-Based Activities** — Admins create geo-fenced activities with auto-generated QR codes
- **Verification Pipeline** — Users scan QR → upload proof image → GPS auto-captured → AI-validated → admin reviewed
- **Geo-Fencing** — Haversine-based location validation ensures users are at the activity site
- **Image Validation** — Heuristic AI scoring validates uploaded proof images
- **Certificates** — PDF certificates with SHA-256 integrity hashes auto-generated on approval
- **Trust Scores** — User trust scores (0–100) update based on submission history

### Gamification
- **XP & Levels** — Earn experience points across all platform activities
- **SDG Identities** — Choose your primary SDG identity (Climate Guardian, Ocean Steward, etc.)
- **Missions** — Join community missions with GPS-verified proof of completion
- **Skills** — Unlock SDG-related skills as you level up
- **Weekly Challenges** — Community challenges with voting and rewards
- **Streaks** — Daily engagement tracking with streak bonuses
- **Leaderboards** — Multiple leaderboard types (points, impact, reputation, influence)

### Admin Dashboard
- **Activity Management** — Create activities, set geo-radius, view QR codes
- **Submission Review** — Approve/reject submissions with image + geo data
- **User Management** — View all users with trust scores and points
- **Platform Statistics** — Total submissions, approval rates, user counts

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Shadcn UI |
| Backend | Express.js 5, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| Auth | JWT + bcrypt (HTTP-only cookies) |
| File Upload | Multer |
| QR Codes | `qrcode` library |
| Certificates | PDFKit |
| State Management | TanStack Query |
| Routing | Wouter |

---

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 (or Docker)
- **JWT_SECRET** — Must be set for authentication (will fail fast if missing)

---

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd SDG-One-Stop
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env with your database credentials AND a strong JWT_SECRET
# Example JWT_SECRET: openssl rand -base64 32
```

### 3. Start PostgreSQL

**Option A: Docker**
```bash
docker-compose up -d
```

**Option B: Local PostgreSQL**
```bash
createdb sdg_onestop
```

### 4. Push database schema

```bash
npm run db:push
```

### 5. Run development server

```bash
npm run dev
```

The app will be available at `http://localhost:5000`.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `UPLOAD_PATH` | Directory for uploaded files | `./uploads` |
| `NODE_ENV` | Environment mode | `development` |
| `BASE_URL` | Public URL for QR codes/certs | `http://localhost:5000` |

---

## API Endpoints

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/logout` | Clear JWT cookie |
| GET | `/api/auth/me` | Get current user |

### Activities (Proof-of-Impact)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/activities` | List all activities |
| GET | `/api/activities/:id` | Get activity details |
| POST | `/api/activities` | Create activity (admin) |
| PATCH | `/api/activities/:id/close` | Close activity (admin) |

### Submissions
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/submissions` | Submit proof (multipart) |
| GET | `/api/submissions` | Get user's submissions |
| GET | `/api/submissions/all` | Get all submissions (admin) |
| PATCH | `/api/submissions/:id/review` | Approve/reject (admin) |

### Certificates
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/certificates` | Get user's certificates |
| GET | `/api/certificates/:id/download` | Download PDF certificate |
| GET | `/api/certificates/:certId/verify` | Public verification |

### Feed
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/feed` | Paginated approved submissions |
| POST | `/api/feed/:id/like` | Like/unlike a submission |

### Admin
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | All users with scores |

### Projects, Gamification, etc.
See `shared/routes.ts` for the full API contract.

---

## Project Structure

```
SDG-One-Stop/
├── client/                  # React frontend
│   └── src/
│       ├── components/      # UI components (Shadcn + custom)
│       ├── hooks/           # Custom React hooks
│       ├── lib/             # Utilities
│       └── pages/           # Route pages
├── server/                  # Express backend
│   ├── controllers/         # Route handlers
│   ├── middleware/           # JWT auth, file upload, rate limiting
│   ├── routes/              # Route definitions
│   ├── services/            # Business logic (geo, QR, cert, image, trust)
│   ├── db.ts                # Database connection
│   ├── index.ts             # Server entry point
│   ├── routes.ts            # Route aggregator
│   └── storage.ts           # Database access layer
├── shared/                  # Shared types and schemas
│   ├── models/auth.ts       # User schema
│   ├── schema.ts            # All database tables
│   └── routes.ts            # API contract
├── uploads/                 # File storage (gitignored)
│   ├── images/
│   ├── qr/
│   └── certificates/
├── .env.example
├── docker-compose.yml
└── package.json
```

---

## Docker

```bash
docker-compose up -d        # Start PostgreSQL
npm run db:push              # Initialize schema
npm run dev                  # Start dev server
```

---

## Building for Production

```bash
npm run build
npm start
```

---

## License

MIT
