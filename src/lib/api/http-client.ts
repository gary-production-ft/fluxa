import type {
  ApiClient,
  BossBattleResult,
  BossBattleSubmission,
  LeaderboardScope,
  PlaygroundRunResult,
  SubmitAnswerInput,
  SubmitAnswerResult,
} from "@/lib/api/client";
import { INITIAL_PROJECTS, INITIAL_TOURNAMENTS } from "@/lib/api/seed";
import type {
  ActivityItem,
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

const TOKEN_STORAGE_KEY = "fa_tokens_v1";

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export class HttpApiClient implements ApiClient {
  private baseUrl: string;
  private projects: ProjectTask[] = structuredClone(INITIAL_PROJECTS);
  private tournaments: Tournament[] = structuredClone(INITIAL_TOURNAMENTS);

  constructor(
    baseUrl: string = process.env.NEXT_PUBLIC_API_URL ??
      "http://localhost:4000/api"
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  private getTokens(): TokenPair | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as TokenPair) : null;
    } catch {
      return null;
    }
  }

  private setTokens(tokens: TokenPair | null) {
    if (typeof window === "undefined") return;
    if (!tokens) {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
    }
  }

  private async refreshAccessToken(): Promise<string | null> {
    const tokens = this.getTokens();
    if (!tokens?.refreshToken) return null;

    const res = await fetch(`${this.baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    if (!res.ok) {
      this.setTokens(null);
      return null;
    }
    const data = (await res.json()) as TokenPair;
    this.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return data.accessToken;
  }

  private async request<T>(
    path: string,
    init: RequestInit = {},
    retryOn401 = true
  ): Promise<T> {
    const tokens = this.getTokens();
    const headers = new Headers(init.headers);
    if (!headers.has("Content-Type") && init.body) {
      headers.set("Content-Type", "application/json");
    }
    if (tokens?.accessToken) {
      headers.set("Authorization", `Bearer ${tokens.accessToken}`);
    }

    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, { ...init, headers });
    } catch {
      throw new Error(
        "Unable to reach Flutter Arena API. Check your network connection."
      );
    }

    if (res.status === 401 && retryOn401) {
      const nextToken = await this.refreshAccessToken();
      if (nextToken) {
        return this.request<T>(path, init, false);
      }
    }

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(errBody || `API error (${res.status})`);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>("/auth/me");
  }

  async signIn(email: string, name?: string, password = "ArenaPass123!"): Promise<User> {
    const endpoint = name ? "/auth/signup" : "/auth/login";
    const data = await this.request<{
      accessToken: string;
      refreshToken: string;
      user: User;
    }>(
      endpoint,
      {
        method: "POST",
        body: JSON.stringify(name ? { email, name, password } : { email, password }),
      },
      false
    );
    this.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return data.user;
  }

  async completeOnboarding(input: {
    experienceLevel: ExperienceLevel;
    learningGoal: LearningGoal;
    assessmentScore: number;
  }): Promise<User> {
    return this.request<User>("/auth/onboarding", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async getRoadmap(): Promise<CourseLevel[]> {
    return this.request<CourseLevel[]>("/roadmap");
  }

  async getTopic(topicId: string): Promise<TopicSummary | null> {
    return this.request<TopicSummary | null>(`/topics/${topicId}`);
  }

  async getLesson(topicId: string): Promise<Lesson | null> {
    return this.request<Lesson | null>(`/topics/${topicId}/lesson`);
  }

  async completeLesson(
    topicId: string
  ): Promise<{ user: User; xpEarned: number }> {
    return this.request<{ user: User; xpEarned: number }>(
      `/topics/${topicId}/lesson/complete`,
      { method: "POST" }
    );
  }

  async getQuestionsForTopic(topicId: string): Promise<Question[]> {
    return this.request<Question[]>(`/topics/${topicId}/questions`);
  }

  async submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult> {
    return this.request<SubmitAnswerResult>("/practice/submit", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async getBossBattle(battleId: string): Promise<BossBattle | null> {
    return this.request<BossBattle | null>(`/boss/${battleId}`);
  }

  async submitBossBattle(
    input: BossBattleSubmission
  ): Promise<BossBattleResult> {
    return this.request<BossBattleResult>(`/boss/${input.battleId}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers: input.answers }),
    });
  }

  async getDailyMissions(): Promise<Mission[]> {
    return this.request<Mission[]>("/missions");
  }

  async getRecentActivity(): Promise<ActivityItem[]> {
    return this.request<ActivityItem[]>("/activity");
  }

  async getBadges(): Promise<Badge[]> {
    return this.request<Badge[]>("/badges");
  }

  async getLeaderboard(scope: LeaderboardScope): Promise<LeaderboardEntry[]> {
    return this.request<LeaderboardEntry[]>(`/leaderboard?scope=${scope}`);
  }

  async getTournaments(): Promise<Tournament[]> {
    return structuredClone(this.tournaments);
  }

  async joinTournament(tournamentId: string): Promise<Tournament> {
    const trn = this.tournaments.find((t) => t.id === tournamentId);
    if (!trn) throw new Error("Tournament not found");
    trn.joined = true;
    return structuredClone(trn);
  }

  async getMistakes(): Promise<MistakeEntry[]> {
    return this.request<MistakeEntry[]>("/mistakes");
  }

  async resolveMistake(mistakeId: string): Promise<void> {
    await this.request(`/mistakes/${mistakeId}/resolve`, { method: "POST" });
  }

  async getPlaygroundChallenges(): Promise<PlaygroundChallenge[]> {
    return this.request<PlaygroundChallenge[]>("/playground/challenges");
  }

  async runPlaygroundCode(
    challengeId: string,
    code: string
  ): Promise<PlaygroundRunResult> {
    const { submissionId } = await this.request<{ submissionId: string }>(
      "/playground/submit",
      {
        method: "POST",
        body: JSON.stringify({ challengeId, code }),
      }
    );

    // Poll isolated code-runner result
    for (let attempt = 0; attempt < 20; attempt++) {
      await new Promise((r) => setTimeout(r, 350));
      const poll = await this.request<{
        status: string;
        passed: boolean;
        results: PlaygroundRunResult["results"];
        consoleLog: string;
      }>(`/playground/submissions/${submissionId}`);
      if (poll.status === "completed" || poll.status === "failed") {
        return {
          passed: poll.passed,
          results: poll.results,
          consoleLog: poll.consoleLog,
        };
      }
    }

    return {
      passed: false,
      results: [],
      consoleLog: "Code execution timed out while polling.",
    };
  }

  async getProjects(): Promise<ProjectTask[]> {
    return structuredClone(this.projects);
  }

  async toggleProjectMilestone(
    projectId: string,
    milestoneId: string
  ): Promise<ProjectTask> {
    const prj = this.projects.find((p) => p.id === projectId);
    if (!prj) throw new Error("Project not found");
    const m = prj.milestones.find((ms) => ms.id === milestoneId);
    if (m) m.completed = !m.completed;
    return structuredClone(prj);
  }

  async getAllLessons(): Promise<Lesson[]> {
    return this.request<Lesson[]>("/admin/lessons");
  }

  async getAllQuestions(): Promise<Question[]> {
    return this.request<Question[]>("/admin/questions");
  }

  async upsertQuestion(question: Question): Promise<Question> {
    const payloadJson: Record<string, unknown> = {};
    const answerKeyJson: Record<string, unknown> = {};

    if ("options" in question) payloadJson.options = question.options;
    if ("correctIndex" in question) answerKeyJson.correctIndex = question.correctIndex;
    if ("codeTemplate" in question) payloadJson.codeTemplate = question.codeTemplate;
    if ("blanks" in question) answerKeyJson.blanks = question.blanks;
    if ("starterCode" in question) payloadJson.starterCode = question.starterCode;
    if ("requiredTokens" in question) answerKeyJson.requiredTokens = question.requiredTokens;
    if ("requiredWidgets" in question) answerKeyJson.requiredWidgets = question.requiredWidgets;

    return this.request<Question>("/admin/questions", {
      method: "POST",
      body: JSON.stringify({
        id: question.id,
        topicId: question.topicId,
        type: question.type,
        difficulty: question.difficulty,
        prompt: question.prompt,
        code: question.code,
        payloadJson,
        answerKeyJson,
        hint: question.hint,
        explanation: question.explanation,
        xpValue: question.xpValue,
        published: true,
      }),
    });
  }
}
