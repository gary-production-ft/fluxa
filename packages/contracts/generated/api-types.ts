// AUTO-GENERATED FROM packages/contracts/openapi.yaml — DO NOT EDIT MANUALLY
export type Role = "STUDENT" | "ADMIN";
export type Difficulty = "easy" | "medium" | "hard";
export type QuestionType =
  | "mcq"
  | "predict_output"
  | "find_error"
  | "fill_code"
  | "debugging"
  | "code_writing"
  | "ui_challenge"
  | "practical_task"
  | "conceptual";

export interface ApiUserProfile {
  id: string;
  email: string;
  name: string;
  handle: string;
  avatarInitials: string;
  role: Role;
  level: number;
  xp: number;
  xpToNextLevel: number;
  rankTitle: string;
  streakDays: number;
  masteryPercent: number;
  locale?: string;
  onboardingCompleted: boolean;
}

export interface ApiAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: ApiUserProfile;
}
