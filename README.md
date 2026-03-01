# Week 8 Assignment (Auth + Authorization)

This is my week 8 backend assignment using Express.
The main goal was to add login with JWT, hash passwords with bcrypt, and protect routes with correct authorization rules.

## What I used

- Express
- SQLite
- JWT (`jsonwebtoken`)
- bcrypt
- express-validator

## How to run

1. Install packages:
   - `npm install`
2. Create env file:
   - copy `.env.example` and rename it to `.env`
   - set your own `JWT_SECRET`
3. Start server:
   - `npm start`

Server runs on port `3000` by default (or the value from `.env`).

## Default users (seeded automatically first run)

- Admin account:
  - username: `admin`
  - password: `admin123`
- Regular account:
  - username: `alice`
  - password: `alice123`

## Endpoints I implemented

## Validation and error handling

- Added centralized error handler middleware (one place for API errors)
- Replaced hard-coded error responses in route handlers with `next(error)`
- Added request validation/sanitization using `express-validator`
- Validation rules are applied to request bodies for:
  - `POST /api/auth/login`
  - `PUT /api/entries/:id`
  - `PUT /api/users/:id`

### Authentication

- `POST /api/auth/login`
  - takes `username` and `password`
  - verifies password using bcrypt compare
  - returns JWT token if credentials are correct

### Protected routes + authorization rules

- `PUT /api/entries/:id`
  - user can update only their own entry
  - admin can update any entry

- `DELETE /api/entries/:id`
  - user can delete only their own entry
  - admin can delete any entry

- `PUT /api/users/:id`
  - user can update only their own user data
  - admin can update any user

### Extra endpoints

- `GET /api/entries`
  - user gets only their own entries from token user id
  - admin gets all entries

- `GET /api/entries/stats`
  - returns simple stats:
    - total entries
    - average sleep hours
    - min sleep hours
    - max sleep hours
  - user sees their own stats
  - admin sees overall stats

## Quick login example

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "alice",
  "password": "alice123"
}
```

Then use the token in protected routes:

`Authorization: Bearer <token>`
