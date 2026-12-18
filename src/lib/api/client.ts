import type {
  ActivityItem,
  Attempt,
  Badge,
  BossBattle,
  CourseLevel,
  ExperienceLevel,
  LeaderboardEntry,
  LearningGoal,
  Lesson,
  Mission,
  MistakeEntry,
  PlaygroundChallenge,
  ProjectTask,
  Question,
  TopicSummary,
  Tournament,
  User,
} from "@/lib/schemas";

export interface SubmitAnswerInput {
  questionId: string;
  topicId: string;
  submittedAnswer: string;
  selectedIndex?: number;
  selectedLine?: number;
  blankAnswers?: Record<string, string>;
}

export interface SubmitAnswerResult {
  attempt: Attempt;
  isCorrect: boolean;
  xpEarned: number;
  correctAnswerDisplay: string;
  explanation: string;
  mistakeSaved?: MistakeEntry;
  unlockedBadges: Badge[];
  updatedUser: User;
}

export interface BossBattleSubmission {
  battleId: string;
  answers: Record<string, SubmitAnswerInput>;
  timeRemainingSeconds: number;
}

export interface BossBattleResult {
  battleId: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  xpEarned: number;
  unlockedBadges: Badge[];
  updatedUser: User;
}

export interface PlaygroundRunResult {
  passed: boolean;
  results: Array<{
    testCaseId: string;
    name: string;
    passed: boolean;
    actualOutput: string;
    expectedOutput: string;
  }>;
  consoleLog: string;
}

export type LeaderboardScope = "global" | "weekly" | "friends" | "topic";

/**
 * Backend-agnostic API contract for Flutter Arena.
 * Phase 1 uses MockApiClient; Phase 2 swaps in HttpApiClient without touching screens.
 */
export interface ApiClient {
  // Auth & User
  getCurrentUser(): Promise<User>;
  signIn(email: string, name?: string, password?: string): Promise<User>;
  completeOnboarding(input: {
    experienceLevel: ExperienceLevel;
    learningGoal: LearningGoal;
    assessmentScore: number;
  }): Promise<User>;

  // Roadmap & Curriculum
  getRoadmap(): Promise<CourseLevel[]>;
  getTopic(topicId: string): Promise<TopicSummary | null>;
  getLesson(topicId: string): Promise<Lesson | null>;
  completeLesson(topicId: string): Promise<{ user: User; xpEarned: number }>;

  // Practice & Questions
  getQuestionsForTopic(topicId: string): Promise<Question[]>;
  submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult>;

  // Boss Battles
  getBossBattle(battleId: string): Promise<BossBattle | null>;
  submitBossBattle(input: BossBattleSubmission): Promise<BossBattleResult>;

  // Dashboard, Missions & Activity
  getDailyMissions(): Promise<Mission[]>;
  getRecentActivity(): Promise<ActivityItem[]>;
  getBadges(): Promise<Badge[]>;

  // Competition
  getLeaderboard(scope: LeaderboardScope): Promise<LeaderboardEntry[]>;
  getTournaments(): Promise<Tournament[]>;
  joinTournament(tournamentId: string): Promise<Tournament>;

  // Mistakes
  getMistakes(): Promise<MistakeEntry[]>;
  resolveMistake(mistakeId: string): Promise<void>;

  // Playground & Projects
  getPlaygroundChallenges(): Promise<PlaygroundChallenge[]>;
  runPlaygroundCode(
    challengeId: string,
    code: string
  ): Promise<PlaygroundRunResult>;
  getProjects(): Promise<ProjectTask[]>;
  toggleProjectMilestone(
    projectId: string,
    milestoneId: string
  ): Promise<ProjectTask>;

  // Admin (UI shell)
  getAllLessons(): Promise<Lesson[]>;
  getAllQuestions(): Promise<Question[]>;
  upsertQuestion(question: Question): Promise<Question>;
}
