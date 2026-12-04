# DailyTrack — MERN Daily Task Manager

A multi-user daily task tracker built with MongoDB, Express, React and Node.js.

## Features

- Register, login, logout and delete account
- JWT-protected API routes and bcrypt password hashing
- User-owned task categories
- Daily tasks with independent completion status per date
- Recurring tasks appear on subsequent dates automatically
- One-time tasks
- Date selector, task filters and search
- Date-wise task history
- Responsive modern dashboard

## Requirements

- Node.js 20.19+ recommended
- npm
- MongoDB Atlas account or local MongoDB
- VS Code (recommended)

## 1. Configure backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill in your MongoDB connection string and a long random JWT secret.

Example:

```env
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/DailyTrack?retryWrites=true&w=majority
JWT_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

Do not commit `.env`.

Start the API:

```bash
npm run dev
```

API health check: http://localhost:5000/

## 2. Configure frontend

Open a second terminal from the project root:

```bash
cd client
npm install
```

Optionally copy `.env.example` to `.env` (the default API URL is already localhost:5000):

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open http://localhost:5173/

## Task recurrence behaviour

A recurring task is stored as a task template. The API creates that task's daily instance the first time a user opens a date on or after its start date. Completion is stored on the daily instance, not on the template, so checking a task today does not check it tomorrow. New tasks repeat by default; uncheck "Repeat every day" to create a one-day task.

The application uses date strings (`YYYY-MM-DD`) for daily records. The date picker uses the browser's local date.

## API routes

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `DELETE /api/auth/delete-account` (Bearer token)

### Tasks (all require Bearer token)
- `GET /api/tasks/day?date=YYYY-MM-DD`
- `GET /api/tasks/history`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Categories (all require Bearer token)
- `GET /api/categories`
- `POST /api/categories`
- `DELETE /api/categories/:id`

## Notes before production

This is a starter application. Before public production deployment, add email verification, password reset delivery, rate limiting, stricter request validation, secure cookie-based token storage or an appropriate token strategy, automated tests, backups and production CORS configuration. Account deletion permanently removes all user-owned data.

## Productivity upgrade API additions

Existing `/api/tasks`, `/api/categories`, and `/api/auth` routes remain in place. Added endpoints:

- `GET /api/tasks/range?start=YYYY-MM-DD&end=YYYY-MM-DD`
- `GET /api/tasks/series` and `PATCH /api/tasks/series/:id` (pause, resume, end a routine)
- `GET /api/exercises/plans`, `POST /api/exercises/plans`
- `GET /api/exercises/occurrences?date=YYYY-MM-DD`, `PATCH /api/exercises/occurrences/:id`
- `GET /api/exercises/progress`
- `PATCH /api/auth/settings`

Recurring templates and dated task occurrences stay in their existing collections. Exercise plans and date-specific exercise performance use the added models. Occurrences are inserted idempotently by unique indexes; no collection replacement or data migration is required. Existing task records and legacy daily recurrence remain supported.

## Existing deployment configuration

Keep the current Vercel project and Render service. Set the existing Vercel project to root directory `client`, build command `npm run build`, and output directory `dist`. Set `VITE_API_URL` to `https://<existing-render-service>.onrender.com/api`.

Set the existing Render service to root directory `server`, build command `npm install`, and start command `npm start`. Keep the current `MONGO_URI` and `JWT_SECRET` values. Set `CLIENT_URL` to the exact production Vercel origin, such as `https://<existing-project>.vercel.app`; comma-separated origins are supported. Do not include a trailing slash. The SPA rewrite in `client/vercel.json` remains enabled. Production URLs and secret values are not present in this workspace.

Notification preferences and browser permission status can be stored, but reminders are not delivered by this version. Background reminders still need a delivery provider and a configured Render scheduler or worker; the app does not claim delivery without that mechanism.
