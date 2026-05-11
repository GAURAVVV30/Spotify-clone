# Music Collaboration Platform (MERN-ish)

This project is a music collaboration/workstation app:
- Independent musicians register/login
- Create projects and invite collaborators
- Upload stem versions (via S3 presigned URLs)
- Play track versions
- Post timestamped comments

## Tech
- Backend: Node.js + Express + MongoDB (Mongoose)
- Frontend: React + Vite + React Router

## Prerequisites
- MongoDB running and reachable at `mongodb://127.0.0.1:27017`
  - Default DB name is `music_collab`
  - Verify: `ss -ltnp | rg ':27017'`
- Node.js installed
- (For uploading audio) AWS S3 credentials + bucket configured

## Install
From repo root:

```bash
npm run install:all
```

## Configure backend
Copy and edit:
`server/.env.example` → `server/.env`

Important vars:
- `MONGO_URI` (defaults to `mongodb://127.0.0.1:27017/music_collab`)
- `JWT_SECRET`
- `AWS_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`

## Run
Backend (API on `http://localhost:5000`):

```bash
npm run dev:server
```

Frontend (UI on `http://localhost:5173`):

```bash
npm run dev:client
```

## UI layout + colors
The app uses your requested palette + DAW-style fixed layout:
- Background: `#121212` (main workspace)
- Surface: `#181818` (track headers/surfaces)
- Accent: `#1DB954` (active play indicators)
- Fixed layout: top navigation (File/Save), left sidebar (Instruments), bottom-docked Mixer panel

## Notes
- “Save” in the top nav is currently a stub.
- Track uploading requires S3 (presigned PUT URLs). If you skip AWS config, the upload flow will fail, but the UI structure + comments still work once you have `s3_url`s.

