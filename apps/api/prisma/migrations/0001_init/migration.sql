-- Initial PostgreSQL schema migration for FLUTTER ARENA Phase 2
CREATE TYPE "Role" AS ENUM ('STUDENT', 'ADMIN');
CREATE TYPE "Difficulty" AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE "QuestionType" AS ENUM (
  'mcq', 'predict_output', 'find_error', 'fill_code',
  'debugging', 'code_writing', 'ui_challenge', 'practical_task', 'conceptual'
);
CREATE TYPE "SubmissionStatus" AS ENUM ('queued', 'running', 'completed', 'failed');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "handle" TEXT NOT NULL,
  "avatarInitials" TEXT NOT NULL DEFAULT 'FA',
  "role" "Role" NOT NULL DEFAULT 'STUDENT',
  "level" INTEGER NOT NULL DEFAULT 0,
  "totalXp" INTEGER NOT NULL DEFAULT 0,
  "rankTitle" TEXT NOT NULL DEFAULT 'Foundation Initiate',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_handle_key" ON "User"("handle");

CREATE TABLE "RefreshToken" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

CREATE TABLE "OnboardingProfile" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "experienceLevel" TEXT NOT NULL,
  "learningGoal" TEXT NOT NULL,
  "startingDifficulty" "Difficulty" NOT NULL DEFAULT 'easy',
  "assessmentScore" INTEGER NOT NULL DEFAULT 0,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OnboardingProfile_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "OnboardingProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "OnboardingProfile_userId_key" ON "OnboardingProfile"("userId");

CREATE TABLE "Level" (
  "id" TEXT NOT NULL,
  "levelNumber" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT NOT NULL,
  "badgeName" TEXT NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "Level_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Level_levelNumber_key" ON "Level"("levelNumber");

CREATE TABLE "Chapter" (
  "id" TEXT NOT NULL,
  "levelId" TEXT NOT NULL,
  "levelNumber" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "orderIndex" INTEGER NOT NULL DEFAULT 0,
  "published" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "Chapter_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Chapter_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Topic" (
  "id" TEXT NOT NULL,
  "chapterId" TEXT NOT NULL,
  "levelNumber" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "estimatedMinutes" INTEGER NOT NULL DEFAULT 15,
  "xpReward" INTEGER NOT NULL DEFAULT 150,
  "prerequisites" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "orderIndex" INTEGER NOT NULL DEFAULT 0,
  "published" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "Topic_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Topic_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Lesson" (
  "id" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT NOT NULL,
  "estimatedMinutes" INTEGER NOT NULL DEFAULT 15,
  "xpReward" INTEGER NOT NULL DEFAULT 120,
  "sectionsJson" JSONB NOT NULL,
  "predictJson" JSONB NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT true,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Lesson_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Lesson_topicId_key" ON "Lesson"("topicId");

CREATE TABLE "LessonCompletion" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LessonCompletion_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "LessonCompletion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "LessonCompletion_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "LessonCompletion_userId_topicId_key" ON "LessonCompletion"("userId", "topicId");

CREATE TABLE "Question" (
  "id" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "type" "QuestionType" NOT NULL,
  "difficulty" "Difficulty" NOT NULL,
  "prompt" TEXT NOT NULL,
  "code" TEXT,
  "payloadJson" JSONB NOT NULL,
  "answerKeyJson" JSONB NOT NULL,
  "hint" TEXT NOT NULL,
  "explanation" TEXT NOT NULL,
  "xpValue" INTEGER NOT NULL DEFAULT 25,
  "published" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Question_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Question_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Question_topicId_difficulty_published_idx" ON "Question"("topicId", "difficulty", "published");

CREATE TABLE "QuestionAttempt" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "submittedJson" JSONB NOT NULL,
  "isCorrect" BOOLEAN NOT NULL,
  "responseTimeMs" INTEGER NOT NULL DEFAULT 0,
  "attemptNo" INTEGER NOT NULL DEFAULT 1,
  "usedHint" BOOLEAN NOT NULL DEFAULT false,
  "xpEarned" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QuestionAttempt_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "QuestionAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "QuestionAttempt_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "QuestionAttempt_userId_topicId_createdAt_idx" ON "QuestionAttempt"("userId", "topicId", "createdAt");

CREATE TABLE "TopicMastery" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "masteryPercent" INTEGER NOT NULL DEFAULT 0,
  "accuracyRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "correctCount" INTEGER NOT NULL DEFAULT 0,
  "attemptCount" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'unlocked',
  "lastPracticed" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TopicMastery_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "TopicMastery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "TopicMastery_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "TopicMastery_userId_topicId_key" ON "TopicMastery"("userId", "topicId");

CREATE TABLE "XpEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "category" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "refId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "XpEvent_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "XpEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "XpEvent_userId_createdAt_idx" ON "XpEvent"("userId", "createdAt");

CREATE TABLE "Badge" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "rarity" TEXT NOT NULL,
  "iconName" TEXT NOT NULL,
  "ruleCode" TEXT NOT NULL,
  CONSTRAINT "Badge_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UserBadge" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "badgeId" TEXT NOT NULL,
  "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserBadge_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "UserBadge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "UserBadge_badgeId_fkey" FOREIGN KEY ("badgeId") REFERENCES "Badge"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "UserBadge_userId_badgeId_key" ON "UserBadge"("userId", "badgeId");

CREATE TABLE "Streak" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "currentDays" INTEGER NOT NULL DEFAULT 0,
  "longestDays" INTEGER NOT NULL DEFAULT 0,
  "timezone" TEXT NOT NULL DEFAULT 'UTC',
  "freezeCount" INTEGER NOT NULL DEFAULT 1,
  "restDaysPerWeek" INTEGER NOT NULL DEFAULT 1,
  "dailyGoalXp" INTEGER NOT NULL DEFAULT 50,
  "todayXp" INTEGER NOT NULL DEFAULT 0,
  "lastActiveDate" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Streak_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Streak_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Streak_userId_key" ON "Streak"("userId");

CREATE TABLE "DailyMission" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "target" INTEGER NOT NULL,
  "xpReward" INTEGER NOT NULL,
  CONSTRAINT "DailyMission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DailyMission_code_key" ON "DailyMission"("code");

CREATE TABLE "UserDailyMission" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "missionId" TEXT NOT NULL,
  "dateKey" TEXT NOT NULL,
  "progress" INTEGER NOT NULL DEFAULT 0,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "UserDailyMission_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "UserDailyMission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "UserDailyMission_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "DailyMission"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "UserDailyMission_userId_missionId_dateKey_key" ON "UserDailyMission"("userId", "missionId", "dateKey");

CREATE TABLE "BossBattle" (
  "id" TEXT NOT NULL,
  "levelId" TEXT NOT NULL,
  "levelNumber" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT NOT NULL,
  "durationSeconds" INTEGER NOT NULL DEFAULT 1200,
  "passScorePercent" INTEGER NOT NULL DEFAULT 85,
  "xpReward" INTEGER NOT NULL DEFAULT 500,
  "badgeId" TEXT NOT NULL,
  "questionCount" INTEGER NOT NULL DEFAULT 15,
  "published" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "BossBattle_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "BossBattle_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "BossAttempt" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "bossBattleId" TEXT NOT NULL,
  "questionIds" TEXT[],
  "status" TEXT NOT NULL DEFAULT 'active',
  "scorePercent" INTEGER,
  "correctCount" INTEGER,
  "xpEarned" INTEGER NOT NULL DEFAULT 0,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "BossAttempt_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "BossAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "BossAttempt_bossBattleId_fkey" FOREIGN KEY ("bossBattleId") REFERENCES "BossBattle"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "BossAttempt_userId_bossBattleId_status_idx" ON "BossAttempt"("userId", "bossBattleId", "status");

CREATE TABLE "MistakeNotebook" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "topicTitle" TEXT NOT NULL,
  "questionPrompt" TEXT NOT NULL,
  "questionType" TEXT NOT NULL,
  "userAnswer" TEXT NOT NULL,
  "correctAnswer" TEXT NOT NULL,
  "explanation" TEXT NOT NULL,
  "resolved" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MistakeNotebook_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MistakeNotebook_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "MistakeNotebook_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "MistakeNotebook_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "MistakeNotebook_userId_resolved_idx" ON "MistakeNotebook"("userId", "resolved");

CREATE TABLE "RevisionSchedule" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "box" INTEGER NOT NULL DEFAULT 1,
  "easeFactor" DOUBLE PRECISION NOT NULL DEFAULT 2.5,
  "intervalDays" INTEGER NOT NULL DEFAULT 1,
  "nextReviewAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastReviewAt" TIMESTAMP(3),
  CONSTRAINT "RevisionSchedule_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "RevisionSchedule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "RevisionSchedule_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "RevisionSchedule_userId_topicId_key" ON "RevisionSchedule"("userId", "topicId");
CREATE INDEX "RevisionSchedule_userId_nextReviewAt_idx" ON "RevisionSchedule"("userId", "nextReviewAt");

CREATE TABLE "LeaderboardSnapshot" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "scope" TEXT NOT NULL,
  "topicId" TEXT,
  "compositeScore" INTEGER NOT NULL DEFAULT 0,
  "accuracyScore" INTEGER NOT NULL DEFAULT 0,
  "difficultyScore" INTEGER NOT NULL DEFAULT 0,
  "consistencyScore" INTEGER NOT NULL DEFAULT 0,
  "practicalScore" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LeaderboardSnapshot_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "LeaderboardSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "LeaderboardSnapshot_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "LeaderboardSnapshot_userId_scope_key" ON "LeaderboardSnapshot"("userId", "scope");
CREATE INDEX "LeaderboardSnapshot_scope_compositeScore_idx" ON "LeaderboardSnapshot"("scope", "compositeScore");

CREATE TABLE "CodeSubmission" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "challengeId" TEXT,
  "questionId" TEXT,
  "code" TEXT NOT NULL,
  "status" "SubmissionStatus" NOT NULL DEFAULT 'queued',
  "passed" BOOLEAN,
  "resultsJson" JSONB,
  "consoleLog" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "CodeSubmission_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "CodeSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "CodeSubmission_userId_createdAt_idx" ON "CodeSubmission"("userId", "createdAt");
