# Campus Connect

A full-stack university community platform — profiles, social feed, events,
marketplace (no payments in v1), Lost & Found, and an admin dashboard.

- **Frontend:** React + Vite + Tailwind CSS (JavaScript only)
- **Backend:** Node.js + Express + MongoDB / Mongoose (JavaScript only)
- **Auth:** JWT in an HTTP-only cookie — register, login, logout, `GET /me`,
  protected routes, admin-only routes

Design is clean and minimal (off-white `#FAFAF7`, deep indigo `#4F46E5`,
Inter, small radii, borders over shadows).

> No Notification feature in v1 — there is no Notification model.

## What you need first

- **Node.js 18+** (check with `node -v`)
- **MongoDB running locally** — the easy way on Windows:
  open PowerShell **as Administrator** and run
  `winget install MongoDB.Server` (it installs as a Windows service called
  `MongoDB`). No Atlas account needed.

## 1. Install

Open a terminal in the project folder, then install both parts:

```bash
cd server
npm install

cd ../client
npm install
```

## 2. Set up `.env`

In the `server/` folder, copy the example file and fill in a secret:

```bash
cd server
copy .env.example .env        # Windows
# cp .env.example .env       # Mac / Linux
```

`server/.env.example` already points at local MongoDB:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campus-connect
JWT_SECRET=your_long_random_secret_here_change_this
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7
NODE_ENV=development
COLLEGE_EMAIL_DOMAIN=
```

Change `JWT_SECRET` to a long random value. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 3. Run it

Two terminals (or two tabs):

**Terminal 1 — backend (port 5000):**

```bash
cd server
npm run dev
```

You should see:

```
MongoDB Connected: 127.0.0.1
Server running on port 5000
```

**Terminal 2 — frontend (port 5173):**

```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

## Seed data (sample users, posts, events, items)

With MongoDB running, from the `server/` folder:

```bash
npm run seed
```

This creates sample posts, events, marketplace items and lost & found items,
plus the two test accounts below. Running it again clears and re-creates
everything.

## Test accounts

| Role    | Email              | Username      | Password    |
| ------- | ------------------ | ------------- | ----------- |
| Admin   | admin@campus.edu   | admin         | admin123    |
| Student | test@college.edu   | teststudent   | password123 |

Log in as the admin to see the **Admin** page (user list, suspend, stats).

## API quick reference

Base URL: `http://localhost:5000/api/v1`

| Method | Route                              | What it does              |
| ------ | ---------------------------------- | ------------------------- |
| GET    | `/health`                          | Server health check       |
| POST   | `/auth/register`                   | Register a student        |
| POST   | `/auth/login`                      | Login (email or username) |
| POST   | `/auth/logout`                     | Logout (clears cookie)    |
| GET    | `/auth/me`                         | Current logged-in user    |
| GET/POST | `/posts`                         | Feed posts                |
| POST   | `/posts/:id/like`                  | Like / unlike a post      |
| POST   | `/posts/:id/comments`              | Comment on a post         |
| GET/POST | `/events`                        | Events                    |
| POST   | `/events/:id/register`             | Register for an event     |
| GET/POST | `/marketplace`                   | Marketplace items         |
| PATCH  | `/marketplace/:id/sold`            | Mark an item sold         |
| GET/POST | `/lostfound`                     | Lost & found items        |
| PATCH  | `/lostfound/:id/resolve`           | Mark an item resolved     |
| GET    | `/profile/:username`               | Public profile            |
| PUT    | `/profile`                         | Update your profile       |
| GET    | `/admin/stats`, `/admin/users`     | Admin only                |
| PATCH  | `/admin/users/:id/suspend`         | Suspend / unsuspend user  |

## Switching back to Atlas later

If you want to use MongoDB Atlas instead of local MongoDB:

1. In Atlas, go to **Network Access** and add your current IP (or `0.0.0.0/0`
   to allow any IP while testing).
2. In Atlas, go to **Database > Connect > Drivers** and copy your connection
   string. Replace `<password>` with your database user's password.
3. In `server/.env`, replace the `MONGO_URI` line with the Atlas one:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/campus-connect
   ```
4. Restart the server (`npm run dev`). No code changes needed — only that
   one line changes. Anything created in the local database will need to be
   created again on Atlas (seed with `npm run seed`).

## Project structure

```
campus-connect/
├── README.md
├── server/                  # Express + Mongoose API (port 5000)
│   ├── server.js            # Starts the server
│   ├── app.js               # Express app, routes, rate limit, error handler
│   ├── .env.example         # Copy to .env and fill in JWT_SECRET
│   ├── config/db.js         # MongoDB connection
│   ├── models/              # User, Post, Comment, Event, EventRegistration,
│   │                        # MarketplaceItem, LostFoundItem (7 models only)
│   ├── controllers/         # auth, posts, events, marketplace, lostfound,
│   │                        # profile, admin
│   ├── routes/              # auth, posts, events, marketplace, lostfound,
│   │                        # profile, admin
│   ├── middleware/          # auth (protect/authorize), errorHandler
│   ├── utils/sendToken.js   # JWT + cookie helper
│   ├── validators/          # authValidator
│   └── seed.js              # Sample data (npm run seed)
└── client/                  # React + Vite + Tailwind (port 5173)
    ├── src/
    │   ├── api.js           # Axios (baseURL + withCredentials)
    │   ├── context/AuthContext.jsx
    │   ├── components/Layout.jsx
    │   └── pages/           # Login, Register, Feed, Events, Marketplace,
    │                        # LostFound, Profile, Admin
    └── vite.config.js
```

## Troubleshooting

- **`MongoDB Error` / server crashes on start** — MongoDB is not running.
  Start the MongoDB service (Windows Services > MongoDB), or check that
  `MONGO_URI` in `server/.env` is correct.
- **`querySrv ECONNREFUSED ... mongodb.net`** — this is an Atlas DNS error,
  not a code error. It means your Wi-Fi/DNS cannot look up Atlas. Either
  switch Wi-Fi / phone hotspot, change your DNS to `8.8.8.8`, or just use
  local MongoDB (the default in this project).
- **`OverwriteModelError: Cannot overwrite User model`** — fixed in this
  project: every model export uses the
  `mongoose.models.X || mongoose.model('X', ...)` guard.
- **Login works but pages show logged out** — make sure the frontend is on
  `http://localhost:5173` (the backend only allows that origin) and the
  server is running on port 5000.
- **`Cannot find module` / missing packages** — run `npm install` again in
  that folder (`server/` or `client/`).
