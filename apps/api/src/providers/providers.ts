import { Injectable, Logger } from "@nestjs/common";

export interface EmailProvider {
  send(to: string, subject: string, body: string): Promise<void>;
}

export interface PushProvider {
  sendPush(
    userId: string,
    title: string,
    body: string,
    quietHours?: { start: number | null; end: number | null; currentHour: number }
  ): Promise<{ delivered: boolean; reason?: string }>;
}

export interface GeneratedQuestionSpec {
  id: string;
  topicId: string;
  type: "predict_output";
  difficulty: "easy" | "medium";
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  xpValue: number;
}

export interface AiMentorProvider {
  explainMistake(input: {
    questionPrompt: string;
    userAnswer: string;
    correctAnswer: string;
    baseExplanation: string;
    topicId: string;
  }): { explanation: string; lessonLink: string; tip: string };

  detectWeaknesses(
    masteries: Array<{ topicId: string; title: string; masteryPercent: number }>
  ): Array<{ topicId: string; title: string; masteryPercent: number; recommendation: string }>;

  generateDeterministicQuestion(topicId: string, seed: number): GeneratedQuestionSpec;
}

@Injectable()
export class LocalEmailProvider implements EmailProvider {
  private readonly logger = new Logger(LocalEmailProvider.name);
  async send(to: string, subject: string, body: string): Promise<void> {
    // Zero-key local default (logs cleanly; Mailpit SMTP can be wired when SMTP_HOST is active)
    this.logger.log(`[Email->${to}] ${subject}: ${body.slice(0, 120)}`);
  }
}

@Injectable()
export class ConsolePushProvider implements PushProvider {
  private readonly logger = new Logger(ConsolePushProvider.name);
  async sendPush(
    userId: string,
    title: string,
    body: string,
    quietHours?: { start: number | null; end: number | null; currentHour: number }
  ): Promise<{ delivered: boolean; reason?: string }> {
    if (
      quietHours &&
      quietHours.start !== null &&
      quietHours.end !== null &&
      quietHours.currentHour >= quietHours.start &&
      quietHours.currentHour <= quietHours.end
    ) {
      return { delivered: false, reason: "Suppressed during user quiet hours" };
    }
    this.logger.log(`[Push->${userId}] ${title}: ${body}`);
    return { delivered: true };
  }
}

@Injectable()
export class DeterministicMentorProvider implements AiMentorProvider {
  explainMistake(input: {
    questionPrompt: string;
    userAnswer: string;
    correctAnswer: string;
    baseExplanation: string;
    topicId: string;
  }) {
    return {
      explanation: `${input.baseExplanation} You answered "${input.userAnswer}", whereas "${input.correctAnswer}" satisfies Dart's static rules.`,
      lessonLink: `/learn/${input.topicId}`,
      tip: "Review the lesson's Predict-the-Output section before retrying.",
    };
  }

  detectWeaknesses(
    masteries: Array<{ topicId: string; title: string; masteryPercent: number }>
  ) {
    return masteries
      .filter((m) => m.masteryPercent < 70)
      .sort((a, b) => a.masteryPercent - b.masteryPercent)
      .map((m) => ({
        ...m,
        recommendation:
          m.masteryPercent < 35
            ? `Re-read the ${m.title} lesson and solve 5 beginner questions.`
            : `Practice medium/debugging questions in ${m.title} to cross 80% mastery.`,
      }));
  }

  generateDeterministicQuestion(topicId: string, seed: number): GeneratedQuestionSpec {
    const varNames = ["score", "xp", "level", "points", "streak"];
    const name = varNames[Math.abs(seed) % varNames.length];
    const a = (Math.abs(seed) % 9) + 2;
    const b = ((Math.abs(seed) * 3) % 7) + 2;
    const op = seed % 2 === 0 ? "+" : "*";
    const expected = op === "+" ? a + b : a * b;

    const wrong1 = expected + 1;
    const wrong2 = Math.max(0, expected - 2);
    const wrong3 = op === "+" ? a * b : a + b;
    const rawOptions = [String(expected), String(wrong1), String(wrong2), String(wrong3)];
    const unique = Array.from(new Set(rawOptions));
    while (unique.length < 4) unique.push(String(expected + unique.length + 3));

    const rotate = Math.abs(seed) % 4;
    const options = unique.map((_, idx) => unique[(idx + rotate) % 4]);
    const correctIndex = options.indexOf(String(expected));

    return {
      id: `q-gen-${topicId}-${seed}`,
      topicId,
      type: "predict_output",
      difficulty: seed % 2 === 0 ? "easy" : "medium",
      prompt: "What does this dynamically generated Dart snippet print?",
      code: `void main() {\n  const ${name} = ${a};\n  final total = ${name} ${op} ${b};\n  print(total);\n}`,
      options,
      correctIndex,
      hint: `Evaluate ${a} ${op} ${b}.`,
      explanation: `${name} is ${a}, so ${a} ${op} ${b} evaluates to ${expected}.`,
      xpValue: 25,
    };
  }
}
