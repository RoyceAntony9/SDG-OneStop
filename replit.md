# SDG One-Stop Platform

## Overview
A gamified Sustainable Development Goals (SDG) platform — the "Duolingo + LinkedIn + GitHub of sustainability." Users explore all 17 SDGs, collaborate on projects, join live missions, and earn XP, levels, badges, and skills.

## Architecture
- **Frontend**: React + Vite + TypeScript, Tailwind CSS + Shadcn UI, TanStack Query, Wouter routing
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Replit Auth (OpenID Connect)
- **Fonts**: Plus Jakarta Sans (body), Outfit (display)

## Features
- **Replit Auth** — login with role selection (Student/Researcher, Government Body, General Public)
- **SDG Repository** — browse all 17 SDGs and associated projects
- **Projects** — create, discover, upvote, and collaborate on SDG-aligned projects
- **Gamification / Impact Zone**:
  - SDG Identity system (8 identities: Climate Hacker, Poverty Slayer, etc.) with XP and levels
  - 3-score system: Impact, Reputation, Influence
  - Live Missions with countdown timers and proof submission
  - Weekly SDG Challenges with voting
  - SDG Skill Tree (10 skills, level-gated)
  - Multi-tab Leaderboard (Points, Impact, Reputation, Influence)
  - Badges system (earned + locked)
  - Day Streak tracking with sidebar indicator
- **Dashboard** — XP progress bar, identity banner, stats, weekly activity chart
- **Profile** — identity display, skill badges, score breakdown

## Database Tables
- `users`, `sessions` — Replit Auth
- `user_profiles` — role, points, badges
- `projects`, `collaboration_requests`, `bookmarks` — project ecosystem
- `user_identities` — SDG identity, XP, level
- `user_scores` — impact, reputation, influence scores
- `missions`, `mission_participants` — live missions
- `skills`, `user_skills` — skill tree
- `weekly_challenges`, `challenge_submissions` — challenges
- `user_streaks` — engagement streaks

## Key Files
- `shared/schema.ts` — all Drizzle schemas and types
- `shared/routes.ts` — API contract types
- `server/routes.ts` — all Express routes + seed data
- `server/storage.ts` — DatabaseStorage class with all CRUD
- `client/src/hooks/use-gamification.ts` — all gamification hooks + helpers
- `client/src/pages/Gamification.tsx` — full gamification UI (5 tabs)
- `client/src/pages/Dashboard.tsx` — gamified dashboard
- `client/src/components/AppSidebar.tsx` — sidebar with XP widget + streak

## Commands
- `npm run dev` — start dev server (Express + Vite on port 5000)
- `npm run db:push` — push schema to PostgreSQL
- `npm run build` — production build
