import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";

export interface ChallengeSpec {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  description: string;
  starterCode: string;
  testCases: Array<{
    id: string;
    name: string;
    input: string;
    expectedOutput: string;
    requiredTokens: string[];
  }>;
}

const PLAYGROUND_CHALLENGES: ChallengeSpec[] = [
  {
    id: "pg-1",
    title: "XP Multiplier Calculator",
    difficulty: "easy",
    description:
      "Write a Dart function `calculateXp(int base, {bool isStreak = false})` that doubles `base` when `isStreak` is true, and prints the result in `main()`.",
    starterCode: `int calculateXp(int base, {bool isStreak = false}) {\n  return isStreak ? base * 2 : base;\n}\n\nvoid main() {\n  print(calculateXp(100, isStreak: true));\n}`,
    testCases: [
      {
        id: "tc-1",
        name: "Doubles XP when isStreak is true",
        input: "calculateXp(100, isStreak: true)",
        expectedOutput: "200",
        requiredTokens: ["calculateXp", "isStreak"],
      },
      {
        id: "tc-2",
        name: "Prints 200 in main()",
        input: "main()",
        expectedOutput: "200",
        requiredTokens: ["void main", "print("],
      },
    ],
  },
  {
    id: "pg-2",
    title: "Null-Safe Player Tag",
    difficulty: "medium",
    description:
      "Write `formatTag(String? handle)` returning `'@guest'` if `handle` is null or empty, otherwise `'@\$handle'`.",
    starterCode: `String formatTag(String? handle) {\n  if (handle == null || handle.isEmpty) return '@guest';\n  return '@\$handle';\n}\n\nvoid main() {\n  print(formatTag(null));\n  print(formatTag('aria'));\n}`,
    testCases: [
      {
        id: "tc-3",
        name: "Handles null safely",
        input: "formatTag(null)",
        expectedOutput: "@guest",
        requiredTokens: ["String? handle", "@guest"],
      },
      {
        id: "tc-4",
        name: "Formats non-empty handle",
        input: "formatTag('aria')",
        expectedOutput: "@aria",
        requiredTokens: ["isEmpty"],
      },
    ],
  },
];

@Injectable()
export class SubmissionsService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService
  ) {}

  getChallenges() {
    return PLAYGROUND_CHALLENGES;
  }

  async submitCode(userId: string, challengeId: string, code: string) {
    const challenge = PLAYGROUND_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) throw new NotFoundException("Challenge not found");

    const submission = await this.prisma.codeSubmission.create({
      data: {
        userId,
        challengeId,
        code,
        status: "queued",
      },
    });

    // Dispatch asynchronously to isolated code-runner container
    void this.dispatchToRunner(submission.id, challenge, code);

    return { submissionId: submission.id, status: submission.status };
  }

  private async dispatchToRunner(
    submissionId: string,
    challenge: ChallengeSpec,
    code: string
  ) {
    const runnerUrl =
      this.config.get<string>("CODE_RUNNER_URL") ?? "http://localhost:4001";

    await this.prisma.codeSubmission.update({
      where: { id: submissionId },
      data: { status: "running" },
    });

    try {
      const res = await fetch(`${runnerUrl}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          expectedOutputs: challenge.testCases.map((tc) => tc.expectedOutput),
        }),
      });

      if (!res.ok) {
        throw new Error(`Runner HTTP ${res.status}`);
      }

      const data = (await res.json()) as {
        ok: boolean;
        stdout: string;
        stderr: string;
        exitCode: number;
      };

      const stdoutLines = data.stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const results = challenge.testCases.map((tc, idx) => {
        const actual = stdoutLines[idx] ?? data.stdout.trim();
        const passed =
          data.ok &&
          (actual === tc.expectedOutput ||
            data.stdout.includes(tc.expectedOutput));
        return {
          testCaseId: tc.id,
          name: tc.name,
          passed,
          actualOutput: passed
            ? tc.expectedOutput
            : data.stderr || actual || "(empty)",
          expectedOutput: tc.expectedOutput,
        };
      });

      const allPassed = results.every((r) => r.passed);
      await this.prisma.codeSubmission.update({
        where: { id: submissionId },
        data: {
          status: "completed",
          passed: allPassed,
          resultsJson: results,
          consoleLog: data.stderr
            ? `[dartvm] ${data.stderr.trim()}`
            : `[dartvm] ${stdoutLines.join(" | ") || "Execution complete."}`,
          completedAt: new Date(),
        },
      });
    } catch (err) {
      await this.prisma.codeSubmission.update({
        where: { id: submissionId },
        data: {
          status: "failed",
          passed: false,
          resultsJson: [],
          consoleLog:
            err instanceof Error
              ? `Code runner unavailable: ${err.message}`
              : "Code runner error",
          completedAt: new Date(),
        },
      });
    }
  }

  async getSubmissionResult(userId: string, submissionId: string) {
    const sub = await this.prisma.codeSubmission.findUnique({
      where: { id: submissionId },
    });
    if (!sub) throw new NotFoundException("Submission not found");
    if (sub.userId !== userId) {
      throw new ForbiddenException("Cannot view another user's submission");
    }

    return {
      id: sub.id,
      status: sub.status,
      passed: Boolean(sub.passed),
      results: (sub.resultsJson as unknown[]) ?? [],
      consoleLog: sub.consoleLog ?? "Running...",
    };
  }
}
