# 🗳️ Real-Time Polling API

A backend REST API built with **Node.js**, **Express**, **PostgreSQL**, **Prisma ORM**, and **Socket.IO** for realtime communication.  
Supports creating polls, casting votes, and streaming live poll results instantly.

---

## Table of contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Environment variables](#environment-variables)
- [Setup & run](#setup--run)
- [Database schema](#database-schema)
- [Available scripts](#available-scripts)
- [API Endpoints & examples](#api-endpoints--examples)
- [Realtime events](#realtime-events)
- [Error handling](#error-handling)
- [Notes & recommendations](#notes--recommendations)

---

## Features

- **User Management**  
  - Register new users  
  - Fetch user details  

- **Poll Management**  
  - Create new polls with multiple options  
  - Retrieve poll with options and current vote counts  

- **Voting**  
  - Submit a vote for a poll option  
  - Unique constraint prevents duplicate voting by same user  

- **Realtime Updates**  
  - Live poll results broadcast via **Socket.IO rooms**  

- **Architecture**  
  - MVC structure (controllers, routes, prisma client)  
  - Prisma migrations for database schema  

---

## Prerequisites

- Node.js v16+ (recommended v18+)  
- PostgreSQL server  
- `npm`  

---

## Environment variables

Copy `.env.example` and set values:

```env
PORT=4000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/pollsdb?schema=public"
```
## Setup & run

1. Clone the repo and `cd` into it:

```bash
git clone <your-repo-url>
cd realtime-polls-api
```

2. Install dependencies:

```bash
npm install
```

3. Run Prisma migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. (Optional) Seed data:

```bash
npm run seed
```

5. Start the server:

```bash 
npm run dev   # development with nodemon
npm start     # production
```

6. Health check:

```
GET http://localhost:4000/
```

## Database schema (summary)

* users — `id, name, email(unique), passwordHash`

* polls — `id, question, isPublished, createdAt, updatedAt, creatorId(fk users.id)`

* pollOptions — `id, text, pollId(fk polls.id)`

* votes — `id, userId(fk users.id), pollId(fk polls.id), optionId(fk pollOptions.id)`

  * `UNIQUE(userId, pollId)` ensures a user votes only once per poll

## Available scripts

* `npm run dev` — start with `nodemon` (development)

* `npm start` — run production server

* `npm run seed` — insert sample data

## API Endpoints & examples

👤 User

* `POST /users` → create user

* `GET /users/:id` → get user

Request:

```json
{ "name": "Alice", "email": "alice@example.com", "password": "secret" }
```

Response:
```json
{ "id": 1, "name": "Alice", "email": "alice@example.com" }
```

🗳️ Poll

* `POST /polls` → create a poll with options

* `GET /polls/:id` → get poll with options + votes

Request:
```json 
{
  "question": "Favorite language?",
  "creatorId": 1,
  "options": ["Python", "Go", "JavaScript"],
  "isPublished": true
}
```

Response:
```json {
  "id": 1,
  "question": "Favorite language?",
  "options": [
    { "id": 2, "text": "Python", "votes": 0 },
    { "id": 3, "text": "Go", "votes": 0 },
    { "id": 4, "text": "JavaScript", "votes": 0 }
  ]
}
```
✅ Vote

* `POST /polls/:id/vote` → cast vote

* `GET /polls/:id/results` → poll results

Request:
```json 
{ "userId": 1, "optionId": 2 }
```

Response:
```json
{ "success": true, "pollId": 1, "optionId": 2 }
```

## Realtime events

* Join poll room:
```js 
socket.emit("joinPoll", pollId)
```

* Server emits live results on new vote:
```js
socket.on("voteUpdate", (data) => console.log(data))
```

Example payload:

```json {
  "pollId": 1,
  "options": [
    { "id": 2, "text": "Python", "votes": 3 },
    { "id": 3, "text": "Go", "votes": 2 },
    { "id": 4, "text": "JavaScript", "votes": 5 }
  ]
}
```

## Error handling

* `400` → Bad Request (missing params, invalid input)

* `404` → Not Found (poll/user doesn’t exist)

* `409` → Conflict (user already voted in this poll)

* `500` → Internal Server Error

## Notes & recommendations

* Add JWT authentication if extending beyond assignment

* Add validation (e.g., `express-validator` or Zod)

* Deploy with Docker + Render / Railway (Postgres add-on)

* Use Prisma migrations for production safety (`prisma migrate deploy`)