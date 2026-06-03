<div align="center">

# StoreSphere

### Premium Store Rating Platform

A modern full-stack application for discovering stores, managing ratings, and providing role-based dashboards with secure authentication and scalable architecture.

Built using **React • Express • PostgreSQL • Prisma • TypeScript**

</div>

---

## Overview

StoreSphere is a production-style full-stack web platform where:

* Users can explore stores and submit ratings
* Store owners can track store performance
* Admins can manage users, stores, and analytics

The project follows a scalable architecture with authentication, database integration, validation, and clean API design.

---

## Features

### Admin Dashboard

* Manage users and stores
* View platform statistics
* Search and sort records
* Monitor rating activity

### User Portal

* Register and login securely
* Browse and search stores
* Submit and update ratings
* View store information

### Store Owner Dashboard

* Track average ratings
* Monitor customer feedback
* View store performance

---

## Tech Stack

| Layer            | Technologies                                                       |
| ---------------- | ------------------------------------------------------------------ |
| Frontend         | React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router |
| Backend          | Express.js, TypeScript, JWT, Zod                                   |
| Database         | PostgreSQL, Prisma ORM                                             |
| Containerization | Docker                                                             |

---

## Project Structure

```text
storesphere/
├── frontend/              # React SPA (Port 5173)
├── backend/               # Express API (Port 4000)
├── docker-compose.yml     # PostgreSQL Container
├── .env.example
└── README.md
```

---

## Local Setup

### Prerequisites

Install:

* Node.js 20+
* Docker Desktop

---

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/storesphere.git

cd storesphere
```

Replace:

```text
YOUR_USERNAME
```

with your GitHub username.

---

## Database Setup

### Option A — Docker (Recommended)

```bash
docker compose up -d
```

### Option B — Local PostgreSQL

```sql
CREATE USER storesphere
WITH PASSWORD 'storesphere'
CREATEDB;

CREATE DATABASE storesphere
OWNER storesphere;
```

---

## Backend Setup

```bash
cd backend

cp ../.env.example .env

npm install

npx prisma generate

npx prisma db push

npm run db:seed

npm run dev
```

Backend URL:

```text
http://localhost:4000
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Environment Variables

Create:

```text
backend/.env
frontend/.env
```

Add:

```env
DATABASE_URL=

JWT_SECRET=

VITE_API_URL=
```

---

## API Routes

| Method       | Endpoint                      | Description             |
| ------------ | ----------------------------- | ----------------------- |
| POST         | `/api/auth/register`          | Register user           |
| POST         | `/api/auth/login`             | Login                   |
| GET          | `/api/auth/me`                | Current user            |
| POST         | `/api/auth/change-password`   | Change password         |
| GET          | `/api/dashboard`              | Admin analytics         |
| GET / POST   | `/api/users`                  | User management         |
| GET / POST   | `/api/stores`                 | Store management        |
| GET          | `/api/stores/public`          | Public store listing    |
| GET          | `/api/stores/owner/dashboard` | Owner dashboard         |
| POST / PATCH | `/api/ratings/:storeId`       | Submit or update rating |

---

## Validation Rules

| Field    | Rule                                            |
| -------- | ----------------------------------------------- |
| Name     | 20–60 characters                                |
| Address  | Maximum 400 characters                          |
| Password | 8–16 characters + uppercase + special character |
| Email    | Valid email format                              |
| Rating   | 1–5                                             |

---

## Demo Credentials

Password for all demo accounts:

```text
Admin@12345
```

| Role        | Email                                                   |
| ----------- | ------------------------------------------------------- |
| Admin       | [admin@storesphere.com](mailto:admin@storesphere.com)   |
| Store Owner | [owner1@storesphere.com](mailto:owner1@storesphere.com) |
| User        | [user@storesphere.com](mailto:user@storesphere.com)     |

Additional seeded accounts:

```text
owner2@storesphere.com
user2@storesphere.com
```

---

## Production Build

Backend:

```bash
cd backend
npm run build
npm start
```

Frontend:

```bash
cd frontend
npm run build
npm run preview
```

---

## Future Improvements

* Cloud deployment
* CI/CD integration
* Notifications
* Advanced analytics
* Performance optimization


---

## Author

**Aryaraj Bhosale**

Built with modern full-stack architecture and scalable engineering practices.
