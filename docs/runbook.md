# FLUTTER ARENA — Operations Runbook

## 1. Database Migrations (Zero-Downtime Expand/Contract)
1. Always add nullable columns / new tables first (`expand`), deploy API, backfill, then enforce constraints (`contract`).
2. Run migrations: `cd apps/api && npx prisma migrate deploy`.

## 2. Backup & Restore (PostgreSQL 16)
```bash
# Backup
docker compose exec postgres pg_dump -U flutter_arena flutter_arena > backup_$(date +%F).sql
# Restore
docker compose exec -T postgres psql -U flutter_arena flutter_arena < backup_YYYY-MM-DD.sql
```

## 3. Failure & Degradation Modes
- **Redis Down:** API automatically falls back to PostgreSQL `LeaderboardSnapshot` and bypasses cache without crashing (`/api/ready` reports `redis: degraded_fallback`).
- **Code Runner Saturated:** Runner returns HTTP `429` with `Retry-After: 5`; API marks submission failed cleanly with retry guidance.
