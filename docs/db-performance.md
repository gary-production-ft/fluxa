# FLUTTER ARENA — Database Performance & Query Plan Analysis

## Hot-Path Indexes (`schema.prisma`)
1. `Question(topicId, difficulty, published)` — Adaptive question selection without full-table scan.
2. `QuestionAttempt(userId, topicId, createdAt)` — Last-20 attempt lookup for mastery computation.
3. `XpEvent(userId, createdAt)` — Append-only XP ledger & recent activity feed.
4. `TopicMastery(userId, topicId)` (Unique) — O(1) mastery lookup per user/topic.
5. `RevisionSchedule(userId, nextReviewAt)` — Spaced-repetition due queue.
6. `LeaderboardSnapshot(scope, compositeScore)` — Fallback ranking when Redis is degraded.

## Monthly Partitioning Strategy (`0002_scale_compliance`)
- `QuestionAttemptPartitioned` and `XpEventPartitioned` use `PARTITION BY RANGE ("createdAt")` with monthly child partitions (`_2026_12`, etc.).
- Partitions older than 12 months can be detached (`ALTER TABLE ... DETACH PARTITION`) and archived to cold object storage without locking active writes.

## Representative `EXPLAIN ANALYZE` Plans (PostgreSQL 16)
```sql
EXPLAIN ANALYZE
SELECT id, type, difficulty, prompt
FROM "Question"
WHERE "topicId" = 'dart-variables-types' AND "published" = true AND "difficulty" = 'medium';
-- Index Scan using "Question_topicId_difficulty_published_idx" on "Question" (cost=0.14..8.16 rows=4 width=128)

EXPLAIN ANALYZE
SELECT "questionId", "isCorrect", "usedHint", "attemptNo", "createdAt"
FROM "QuestionAttempt"
WHERE "userId" = 'u-1' AND "topicId" = 'dart-variables-types'
ORDER BY "createdAt" DESC
LIMIT 20;
-- Limit -> Index Scan Backward using "QuestionAttempt_userId_topicId_createdAt_idx" (cost=0.28..12.40 rows=20)
```
