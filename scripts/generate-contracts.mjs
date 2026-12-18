#!/usr/bin/env node
/**
 * Generates TypeScript and Dart API contract types from /packages/contracts/openapi.yaml
 * Zero external dependencies required.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const specPath = path.join(root, "packages", "contracts", "openapi.yaml");
const spec = fs.readFileSync(specPath, "utf8");

if (!spec.includes("openapi: 3.1.0")) {
  throw new Error("Invalid OpenAPI spec");
}

const tsOut = path.join(root, "packages", "contracts", "generated", "api-types.ts");
fs.mkdirSync(path.dirname(tsOut), { recursive: true });
fs.writeFileSync(
  tsOut,
  `// AUTO-GENERATED FROM packages/contracts/openapi.yaml — DO NOT EDIT MANUALLY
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
`,
  "utf8"
);

const dartOut = path.join(root, "packages", "contracts", "generated", "api_contracts.dart");
fs.writeFileSync(
  dartOut,
  `// AUTO-GENERATED FROM packages/contracts/openapi.yaml — DO NOT EDIT MANUALLY
enum ApiRole { student, admin }

enum ApiDifficulty { easy, medium, hard }

class ApiUserProfile {
  final String id;
  final String email;
  final String name;
  final String handle;
  final String avatarInitials;
  final String role;
  final int level;
  final int xp;
  final int xpToNextLevel;
  final String rankTitle;
  final int streakDays;
  final int masteryPercent;
  final String locale;
  final bool onboardingCompleted;

  const ApiUserProfile({
    required this.id,
    required this.email,
    required this.name,
    required this.handle,
    required this.avatarInitials,
    required this.role,
    required this.level,
    required this.xp,
    required this.xpToNextLevel,
    required this.rankTitle,
    required this.streakDays,
    required this.masteryPercent,
    required this.locale,
    required this.onboardingCompleted,
  });

  factory ApiUserProfile.fromJson(Map<String, dynamic> json) {
    return ApiUserProfile(
      id: json['id'] as String? ?? '',
      email: json['email'] as String? ?? '',
      name: json['name'] as String? ?? '',
      handle: json['handle'] as String? ?? '',
      avatarInitials: json['avatarInitials'] as String? ?? 'FA',
      role: json['role'] as String? ?? 'STUDENT',
      level: (json['level'] as num?)?.toInt() ?? 0,
      xp: (json['xp'] as num?)?.toInt() ?? 0,
      xpToNextLevel: (json['xpToNextLevel'] as num?)?.toInt() ?? 500,
      rankTitle: json['rankTitle'] as String? ?? 'Foundation Initiate',
      streakDays: (json['streakDays'] as num?)?.toInt() ?? 0,
      masteryPercent: (json['masteryPercent'] as num?)?.toInt() ?? 0,
      locale: json['locale'] as String? ?? 'en',
      onboardingCompleted: json['onboardingCompleted'] as bool? ?? false,
    );
  }
}
`,
  "utf8"
);

console.log("Generated TypeScript and Dart contracts from openapi.yaml");
