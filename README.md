# Dost Foundation API

Minimal Express, MongoDB, and JWT backend for the Expo app. Node.js 20.19 or newer and a reachable MongoDB instance are required.

## Setup

From this directory:

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB connection string.
3. Replace `JWT_SECRET` with a random value of at least 32 characters (for example, generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`).
4. Install and start: `npm install`, then `npm start`. For development with reload: `npm run dev`. Run checks with `npm test`.

Startup fails with a clear message if required configuration is missing or the JWT secret is too short. `.env` is ignored by git. The configured demo login is `demo@dostfoundation.org` / `Dost1234!`; configure it using `DEMO_EMAIL` and `DEMO_PASSWORD` in `.env`.

`CORS_ORIGIN` is a comma-separated allowlist. Expo's local web origins are included in the example; add the origin used by your deployment. Requests without an `Origin` header (for example, native mobile requests) are allowed. The API also applies Helmet headers, a 32 KB JSON limit, input validation, and rate limiting on login.

## Deploy to Vercel

1. Import the GitHub repository into Vercel and set **Root Directory** to `backend`.
2. Keep the Framework Preset as **Other** and leave the build/output directory fields blank; `vercel.json` routes all requests to the Express function.
3. Add `MONGODB_URI`, `JWT_SECRET` (at least 32 characters), `DEMO_EMAIL`, and `DEMO_PASSWORD` as Vercel environment variables for Preview and Production. Add `CORS_ORIGIN` if the Expo web app will call this API.
4. Deploy. The API routes will be available under the deployment URL, for example `/api/auth/login` and `/api/members`.
5. Set the Expo app's `EXPO_PUBLIC_API_URL` to `https://<your-vercel-domain>/api`.

Do not commit `.env` or paste database credentials into source files. Ensure your MongoDB Atlas network access rules allow connections from your deployment environment.

## API contract

All resource endpoints other than login and health require `Authorization: Bearer <token>`. JSON errors use `{ "message": "..." }`. Mongo IDs are returned as `id`; ownership fields are never exposed. Every member, fund, and personal-record query/write is scoped to the authenticated demo email.

| Method and path | Request | Success response |
| --- | --- | --- |
| `GET /health` | — | `{ "status": "ok", "database": true }` (`database` reflects MongoDB connection state) |
| `POST /api/auth/login` | `{ "email": "...", "password": "..." }` | `{ "token": "...", "user": { "email": "..." } }` |
| `GET /api/auth/me` | — | `{ "user": { "email": "..." } }` |
| `GET /api/members` | — | `{ "data": [Member] }` |
| `GET /api/members/:id` | — | `{ "data": Member }` |
| `POST /api/members` | `Member` fields | `201 { "data": Member }` |
| `PATCH /api/members/:id` | Any supplied member fields | `{ "data": Member }` |
| `PUT /api/members/:id` | Alias for PATCH | `{ "data": Member }` |
| `DELETE /api/members/:id` | — | `204`; associated fund records are deleted too |
| `GET /api/funds?memberId=:id` | `memberId` optional | `{ "data": [FundRecord] }` |
| `POST /api/funds` | `FundRecord` fields | `201 { "data": FundRecord }` |
| `DELETE /api/funds/:id` | — | `204` |
| `GET /api/personal-records` | — | `{ "data": [PersonalRecord] }` |
| `GET /api/personal-records/:id` | — | `{ "data": PersonalRecord }` |
| `POST /api/personal-records` | `PersonalRecord` fields | `201 { "data": PersonalRecord }` |
| `PATCH /api/personal-records/:id` | Any supplied personal-record fields, including `{ "status": "done" }` | `{ "data": PersonalRecord }` |
| `PATCH /api/personal-records/:id/status` | `{ "status": "pending" \| "done" }` | `{ "data": PersonalRecord }` |
| `PUT /api/personal-records/:id` | Alias for PATCH | `{ "data": PersonalRecord }` |
| `DELETE /api/personal-records/:id` | — | `204` |

`Member`: `{ name, fatherName, cnic, phone, role, createdAt, id }`. `name` is required. `fatherName`, `cnic`, and `phone` default to empty strings; CNIC, when provided, must be 13 digits, and phone must contain 7–15 digits (optional `+`, spaces, parentheses, or hyphens are accepted). `role` is `president`, `vice-president`, or `member` (defaults to `member`).

`FundRecord`: `{ memberId, year, month, amount, note, date, createdAt, id }`. `memberId` must refer to a member owned by the authenticated account; year is 1900–2200, month 1–12, and amount non-negative.

`PersonalRecord`: `{ recordName, description, amount, date, status, createdAt, updatedAt, id }`. Only `recordName` is required. `description` defaults to an empty string, `amount` to `0`, `date` to the current time, and `status` to `pending`. Image uploads are not supported.
