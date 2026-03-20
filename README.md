# todo-app

A full-stack todo application built with Vite + React (frontend) and Fastify + Prisma (backend).

## Quick Start

### Prerequisites

- Node.js 22 LTS
- Docker (for local PostgreSQL)

### 1. Start the databases

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port `5432` (database: `todoapp`)
- PostgreSQL test instance on port `5433` (database: `todoapp_test`)

### 2. Configure environment

```bash
cp .env.example backend/.env
```

### 3. Start the backend

```bash
cd backend
npm install
npm run dev
```

Server starts on [http://localhost:3000](http://localhost:3000)

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

App available at [http://localhost:5173](http://localhost:5173)

## Port Reference

| Service         | Port |
|----------------|------|
| Vite dev server | 5173 |
| Fastify backend | 3000 |
| PostgreSQL      | 5432 |
| PostgreSQL test | 5433 |

## Project Structure

```
todo-app/
├── frontend/      # Vite + React + TypeScript
├── backend/       # Fastify + Prisma + TypeScript
├── e2e/           # Playwright end-to-end tests
└── docker-compose.yml
```
