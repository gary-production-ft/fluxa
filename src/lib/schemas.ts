import { z } from "zod";

export const ExperienceLevelSchema = z.enum([
  "complete_beginner",
  "some_programming",
  "mobile_dev",
  "flutter_intermediate",
]);
export type ExperienceLevel = z.infer<typeof ExperienceLevelSchema>;

export const LearningGoalSchema = z.enum([
  "build_apps",
  "get_job",
  "win_competitions",
  "master_architecture",
]);
export type LearningGoal = z.infer<typeof LearningGoalSchema>;

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  handle: z.string(),
  email: z.string().email(),
  avatarInitials: z.string(),
  level: z.number().int().min(0),
  xp: z.number().int().min(0),
  xpToNextLevel: z.number().int().min(1),
  rankTitle: z.string(),
  streakDays: z.number().int().min(0),
  masteryPercent: z.number().min(0).max(100),
  experienceLevel: ExperienceLevelSchema,
  learningGoal: LearningGoalSchema,
  onboardingCompleted: z.boolean(),
  completedLessons: z.array(z.string()),
  masteredTopics: z.array(z.string()),
  unlockedBadges: z.array(z.string()),
  certificates: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      issuedAt: z.string(),
      levelNumber: z.number().int(),
    })
  ),
});
export type User = z.infer<typeof UserSchema>;

export const TopicStatusSchema = z.enum([
  "locked",
  "unlocked",
  "in_progress",
  "mastered",
]);
export type TopicStatus = z.infer<typeof TopicStatusSchema>;

export const TopicSummarySchema = z.object({
  id: z.string(),
  chapterId: z.string(),
  levelNumber: z.number().int().min(0).max(14),
  title: z.string(),
  description: z.string(),
  estimatedMinutes: z.number().int().positive(),
  xpReward: z.number().int().positive(),
  prerequisites: z.array(z.string()),
  status: TopicStatusSchema,
  questionCount: z.number().int().min(0),
  masteryPercent: z.number().min(0).max(100),
});
export type TopicSummary = z.infer<typeof TopicSummarySchema>;

export const ChapterSchema = z.object({
  id: z.string(),
  levelNumber: z.number().int().min(0).max(14),
  title: z.string(),
  topics: z.array(TopicSummarySchema),
});
export type Chapter = z.infer<typeof ChapterSchema>;

export const CourseLevelSchema = z.object({
  id: z.string(),
  levelNumber: z.number().int().min(0).max(14),
  title: z.string(),
  subtitle: z.string(),
  badgeName: z.string(),
  isUnlocked: z.boolean(),
  bossBattleId: z.string().optional(),
  chapters: z.array(ChapterSchema),
});
export type CourseLevel = z.infer<typeof CourseLevelSchema>;

export const LessonSectionSchema = z.object({
  id: z.string(),
  heading: z.string(),
  body: z.string(),
  codeSnippet: z.string().optional(),
  codeLanguage: z.literal("dart").optional(),
  diagramLabel: z.string().optional(),
  diagramNodes: z.array(z.string()).optional(),
  callout: z
    .object({
      type: z.enum(["tip", "warning", "arena"]),
      text: z.string(),
    })
    .optional(),
});
export type LessonSection = z.infer<typeof LessonSectionSchema>;

export const LessonSchema = z.object({
  id: z.string(),
  topicId: z.string(),
  title: z.string(),
  subtitle: z.string(),
  estimatedMinutes: z.number().int().positive(),
  xpReward: z.number().int().positive(),
  sections: z.array(LessonSectionSchema),
  predictExample: z.object({
    prompt: z.string(),
    code: z.string(),
    options: z.array(z.string()),
    correctIndex: z.number().int().min(0),
    explanation: z.string(),
  }),
});
export type Lesson = z.infer<typeof LessonSchema>;

const BaseQuestionFields = {
  id: z.string(),
  topicId: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  prompt: z.string(),
  code: z.string().optional(),
  hint: z.string(),
  explanation: z.string(),
  xpValue: z.number().int().positive(),
};

export const McqQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("mcq"),
  options: z.array(z.string()).min(2),
  correctIndex: z.number().int().min(0),
});

export const PredictOutputQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("predict_output"),
  code: z.string(),
  options: z.array(z.string()).min(2),
  correctIndex: z.number().int().min(0),
});

export const FindErrorQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("find_error"),
  code: z.string(),
  errorLines: z.array(
    z.object({
      lineNumber: z.number().int().positive(),
      label: z.string(),
    })
  ),
  correctLineNumber: z.number().int().positive(),
});

export const FillCodeQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("fill_code"),
  codeTemplate: z.string(), // uses ___ for blanks
  blanks: z.array(
    z.object({
      id: z.string(),
      placeholder: z.string(),
      acceptedAnswers: z.array(z.string()),
    })
  ),
});

export const DebuggingQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("debugging"),
  starterCode: z.string(),
  expectedOutput: z.string(),
  requiredTokens: z.array(z.string()),
});

export const CodeWritingQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("code_writing"),
  starterCode: z.string(),
  expectedOutput: z.string(),
  requiredTokens: z.array(z.string()),
});

export const UiChallengeQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("ui_challenge"),
  targetSpec: z.string(),
  starterCode: z.string(),
  requiredWidgets: z.array(z.string()),
});

export const PracticalTaskQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("practical_task"),
  checklist: z.array(z.string()).min(1),
  starterCode: z.string(),
  requiredTokens: z.array(z.string()),
});

export const ConceptualQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal("conceptual"),
  options: z.array(z.string()).min(2),
  correctIndex: z.number().int().min(0),
});

export const QuestionSchema = z.discriminatedUnion("type", [
  McqQuestionSchema,
  PredictOutputQuestionSchema,
  FindErrorQuestionSchema,
  FillCodeQuestionSchema,
  DebuggingQuestionSchema,
  CodeWritingQuestionSchema,
  UiChallengeQuestionSchema,
  PracticalTaskQuestionSchema,
  ConceptualQuestionSchema,
]);
export type Question = z.infer<typeof QuestionSchema>;
export type QuestionType = Question["type"];

export const AttemptSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  topicId: z.string(),
  submittedAnswer: z.string(),
  isCorrect: z.boolean(),
  xpEarned: z.number().int().min(0),
  createdAt: z.string(),
});
export type Attempt = z.infer<typeof AttemptSchema>;

export const MissionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  progress: z.number().int().min(0),
  target: z.number().int().positive(),
  xpReward: z.number().int().positive(),
  completed: z.boolean(),
});
export type Mission = z.infer<typeof MissionSchema>;

export const BadgeSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  rarity: z.enum(["common", "rare", "epic", "legendary"]),
  iconName: z.string(),
  unlocked: z.boolean(),
  unlockedAt: z.string().optional(),
});
export type Badge = z.infer<typeof BadgeSchema>;

export const LeaderboardEntrySchema = z.object({
  rank: z.number().int().positive(),
  userId: z.string(),
  name: z.string(),
  handle: z.string(),
  avatarInitials: z.string(),
  level: z.number().int().min(0),
  rankTitle: z.string(),
  xp: z.number().int().min(0),
  streakDays: z.number().int().min(0),
  isCurrentUser: z.boolean().optional(),
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

export const BossBattleSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  levelNumber: z.number().int().min(0),
  durationSeconds: z.number().int().positive(),
  passScorePercent: z.number().min(1).max(100),
  xpReward: z.number().int().positive(),
  badgeId: z.string(),
  questions: z.array(QuestionSchema),
});
export type BossBattle = z.infer<typeof BossBattleSchema>;

export const MistakeEntrySchema = z.object({
  id: z.string(),
  questionId: z.string(),
  topicId: z.string(),
  topicTitle: z.string(),
  questionPrompt: z.string(),
  questionType: z.string(),
  userAnswer: z.string(),
  correctAnswer: z.string(),
  explanation: z.string(),
  createdAt: z.string(),
  resolved: z.boolean(),
});
export type MistakeEntry = z.infer<typeof MistakeEntrySchema>;

export const PlaygroundChallengeSchema = z.object({
  id: z.string(),
  title: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  description: z.string(),
  starterCode: z.string(),
  testCases: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      input: z.string(),
      expectedOutput: z.string(),
      requiredTokens: z.array(z.string()),
    })
  ),
});
export type PlaygroundChallenge = z.infer<typeof PlaygroundChallengeSchema>;

export const ProjectTaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  levelRange: z.string(),
  description: z.string(),
  xpReward: z.number().int().positive(),
  tags: z.array(z.string()),
  milestones: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      completed: z.boolean(),
    })
  ),
});
export type ProjectTask = z.infer<typeof ProjectTaskSchema>;

export const TournamentSchema = z.object({
  id: z.string(),
  title: z.string(),
  theme: z.string(),
  status: z.enum(["live", "upcoming", "completed"]),
  participants: z.number().int().nonnegative(),
  prizeXp: z.number().int().positive(),
  endsIn: z.string(),
  joined: z.boolean(),
});
export type Tournament = z.infer<typeof TournamentSchema>;

export const ActivityItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  xpDelta: z.number().int(),
  timestamp: z.string(),
  category: z.enum(["lesson", "practice", "boss", "badge", "streak"]),
});
export type ActivityItem = z.infer<typeof ActivityItemSchema>;
