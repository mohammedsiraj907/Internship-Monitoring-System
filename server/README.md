# Backend - Intern Mentorship & Tracking Platform

This backend is created inside your existing React project folder.

## Features

- JWT login
- Role-based access: Admin, Mentor, Intern
- Admin APIs for mentors, interns, assignments, stats, task creation
- Mentor APIs for assigned interns, tasks, stats, meetings
- Intern APIs for assigned tasks, mentor, stats, announcements
- Task Management APIs
- Feedback APIs
- MongoDB + Mongoose models

## Run Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env`.

Update `MONGO_URI` in `server/.env` to your MongoDB connection string and
replace `JWT_SECRET` with a randomly generated secret of at least 32 characters.
Do not commit `.env` or share its contents. Public registration supports Mentor
and Intern accounts only. To seed an administrator, optionally set `ADMIN_NAME`,
`ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`. `npm run seed` runs the
same optional seeding operation manually. No demo accounts or passwords are
created automatically.

Backend runs on:

```txt
http://localhost:5000
```

## Run Frontend

Open another terminal from project root:

```bash
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

The root `.env` should set `VITE_API_URL=http://localhost:5000/api`.

## Deploy frontend and backend to Render

The root `render.yaml` defines a backend web service and a static frontend.
In Render, create or sync a Blueprint using this repository and provide the
requested `MONGO_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` values. Render
generates `JWT_SECRET` automatically. The MongoDB Atlas network access rules
must allow connections from Render. Keep these values in Render's Environment
settings; do not put production credentials in `.env` files or commit them.

The frontend is built with `VITE_API_URL=https://backend-7aax.onrender.com/api`.
If your backend service uses a different Render hostname, update this value in
`render.yaml` and sync the Blueprint before deploying the frontend.
