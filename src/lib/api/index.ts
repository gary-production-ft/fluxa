import type { ApiClient } from "@/lib/api/client";
import { HttpApiClient } from "@/lib/api/http-client";
import { MockApiClient } from "@/lib/api/mock-client";

export type {
  ApiClient,
  BossBattleResult,
  BossBattleSubmission,
  LeaderboardScope,
  PlaygroundRunResult,
  SubmitAnswerInput,
  SubmitAnswerResult,
} from "@/lib/api/client";

const useHttpApi = process.env.NEXT_PUBLIC_API_MODE === "http";

/**
 * Single entry point for all screens and stores.
 * Set NEXT_PUBLIC_API_MODE=http to use the real NestJS backend.
 */
export const apiClient: ApiClient = useHttpApi
  ? new HttpApiClient()
  : new MockApiClient();
