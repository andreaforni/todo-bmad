---
status: in-progress
execution_mode: one-shot
created: 2026-03-23
---

# Tech Spec: Remap Docker Compose PostgreSQL Host Ports

## Intent

Port 5432 is already in use on the host machine. Remap Docker Compose PostgreSQL host-side ports to avoid conflicts:

- Dev DB: `5432` → `5532` (host port; container still uses 5432 internally)
- Test DB: `5433` → `5533` (host port; container still uses 5432 internally)

## Files to Update

| File | Change |
|------|--------|
| `docker-compose.yml` | Host port `5432:5432` → `5532:5432`; `5433:5432` → `5533:5432` |
| `.env.example` | `DATABASE_URL` port `5432` → `5532`; `TEST_DATABASE_URL` port `5433` → `5533` |
| `backend/.env` | `DATABASE_URL` port `5432` → `5532` |
| `README.md` | Port reference table and quick-start text |
| `_bmad-output/planning-artifacts/epics.md` | Port mentions in story ACs |
| `_bmad-output/implementation-artifacts/1-1-*.md` | Port mentions in ACs |
| `_bmad-output/implementation-artifacts/1-2-*.md` | Port mentions in narrative |
