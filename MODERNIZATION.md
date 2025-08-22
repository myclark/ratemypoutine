# Rate My Poutine Modernization

## Overview
This repository originally contained a Meteor 1.2.1 prototype (Blaze, Semantic UI). I preserved the original code and introduced a modern, separated stack:

- Frontend: Vue 3 + TypeScript + Vite + Quasar UI
- Backend: Node.js + TypeScript + Express + SQLite (better-sqlite3) + Multer

The goal is a simple social app where users upload poutine photos with details and others can rate them.

## What’s new
### Frontend (`frontend/`)
- Vite Vue 3 + TS app scaffolded
- Quasar integrated via Vite plugin with SASS variables in `src/quasar-variables.sass`
- Vue Router configured with 3 pages:
  - `HomeFeed.vue` – lists poutines with thumbnail, title, restaurant, average rating
  - `SubmitPoutine.vue` – form to upload details + image
  - `PoutineDetail.vue` – shows one poutine, list of ratings, add rating form
- Axios API client (`src/api.ts`) pointing to `/api`. Vite dev proxy forwards to backend at `http://localhost:5175`.

### Backend (`backend/`)
- Express + TypeScript server in `src/index.ts`
- SQLite schema and persistence using `better-sqlite3`
- Multer for image uploads to `backend/uploads/` with static serving at `/uploads`
- REST endpoints:
  - `GET /api/poutines` – list with average rating + count
  - `GET /api/poutines/:id` – detail with ratings
  - `POST /api/poutines` – multipart form (title, description?, restaurant?, image?)
  - `POST /api/poutines/:id/ratings` – JSON body `{ stars: 1..5, comment? }`
  - `DELETE /api/poutines/:id`
  - `GET /api/health`

## Current status
- Frontend builds successfully on a prior run; new routes/pages added. Package installs for `vue-router` and `axios` may still be pending in some environments; run `npm i` inside `frontend/` if needed.
- Backend server code is complete with TS config. Add npm scripts and run `npm run build && npm start` after installing deps in `backend/`.
- Original Meteor code remains under `client/`, `lib/`, `server/` and `public/`.

## Local development
### Prerequisites
- Node.js 18+

### Backend
- cd `backend/`
- `npm install`
- Suggested scripts (add if missing in `package.json`):
  - `"dev": "ts-node-dev --respawn src/index.ts"`
  - `"build": "tsc -p tsconfig.json"`
  - `"start": "node dist/index.js"`
- Run dev API: `npm run dev` (listens on `http://localhost:5175`)

### Frontend
- cd `frontend/`
- `npm install`
- `npm run dev` (Vite dev server at `http://localhost:5173`, proxied to API on `/api`)

### Production builds
- Backend: `cd backend && npm run build`
- Frontend: `cd frontend && npm run build`

## Next steps
- Wire FE/BE fully:
  - Ensure `vue-router` and `axios` are installed and `frontend` app runs (environment timeouts previously blocked installs).
  - Verify Vite dev proxy reaches the backend (`/api/health`).
- Add ESLint + Prettier to both `frontend/` and `backend/` with scripts:
  - `"lint": "eslint ."`, `"format": "prettier -w ."`
- Auth & users (optional): integrate a lightweight auth (e.g., Clerk/Auth0/Supabase) or email/pass if needed.
- Image hosting (optional): move uploads to object storage (S3/Cloudflare R2) for durability.
- CI: GitHub Actions for lint, type-check, and build on PRs.
- Docker (optional): containerize frontend and backend for consistent deploys.

## Notes on legacy Meteor code
The Meteor 1.2.1 app is left untouched for reference. It can be removed once the new stack fully replaces it.