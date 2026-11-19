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

## Demo Login Users

These users are automatically created when the database is empty:

```txt
Admin:  admin@gmail.com  / 123456
Mentor: mentor@gmail.com / 123456
Intern: intern@gmail.com / 123456
```

## Run Backend

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

For Mac/Linux:

```bash
cp .env.example .env
npm run dev
```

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
