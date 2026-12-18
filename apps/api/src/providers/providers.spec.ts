import { ConsolePushProvider, DeterministicMentorProvider } from "./providers";

describe("Deterministic AI & Notification Providers", () => {
  it("generates deterministic output-prediction questions with valid options", () => {
    const mentor = new DeterministicMentorProvider();
    const q1 = mentor.generateDeterministicQuestion("dart-variables-types", 7);
    const q2 = mentor.generateDeterministicQuestion("dart-variables-types", 7);
    expect(q1).toEqual(q2);
    expect(q1.options.length).toBe(4);
    expect(q1.correctIndex).toBeGreaterThanOrEqual(0);
    expect(q1.correctIndex).toBeLessThan(4);
  });

  it("detects weak topics below 70% mastery", () => {
    const mentor = new DeterministicMentorProvider();
    const weaknesses = mentor.detectWeaknesses([
      { topicId: "t1", title: "Variables", masteryPercent: 88 },
      { topicId: "t2", title: "Loops", masteryPercent: 25 },
      { topicId: "t3", title: "Null Safety", masteryPercent: 55 },
    ]);
    expect(weaknesses.map((w) => w.topicId)).toEqual(["t2", "t3"]);
  });

  it("suppresses push notifications during user quiet hours", async () => {
    const push = new ConsolePushProvider();
    const suppressed = await push.sendPush("u1", "Streak", "Keep going!", {
      start: 22,
      end: 23,
      currentHour: 22,
    });
    expect(suppressed.delivered).toBe(false);

    const allowed = await push.sendPush("u1", "Streak", "Keep going!", {
      start: 22,
      end: 23,
      currentHour: 14,
    });
    expect(allowed.delivered).toBe(true);
  });
});
