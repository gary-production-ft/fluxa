/// Centralized product copy and brand voice constants for Fluxa.
/// Tone: Clear, confident, encouraging, developer-literate, never shaming.
class BrandVoice {
  // Splash & First Win
  static const splashTagline = 'Learn. Code. Compete.';
  static const splashSkip = 'Tap anywhere to skip';
  static String returningStreak(int days) =>
      'Day $days streak — momentum intact.';
  static String returningWelcome(String name) => 'Ready for today, $name.';

  // Guest Onboarding
  static const quickWinEyebrow = 'FIRST COMPILE · 60 SECONDS';
  static const quickWinTitle = 'Predict the Output';
  static const quickWinPrompt = 'What does this Dart snippet print?';
  static const quickWinSuccess =
      'Clean compile. You just earned +50 XP toward your track.';
  static const quickWinRetry =
      'Not quite — check how `const base = 25` evaluates before `base * 2`.';
  static const dailyPaceTitle = 'Set Your Daily Pace';
  static const dailyPaceSubtitle =
      'Choose a realistic cadence you can sustain all week.';

  // Auth & Profile Setup
  static const authTitle = 'Create Your Learner Profile';
  static const authSubtitle =
      'Save your progress, sync across devices, and unlock mastery tracking.';
  static const authValidationError =
      'Enter a valid email address and a password of at least 8 characters.';

  // Dashboard
  static const missionsEyebrow = 'TODAY\'S MISSIONS';
  static const milestoneEyebrow = 'DAILY MILESTONE';
  static const restDayActive =
      'Rest day active — your streak is safely banked until tomorrow.';
  static const chestTitle = 'Daily Goal Reward';
  static const chestSubtitle = 'Fixed milestone bonus: +100 XP';
  static const bossCardTitle = 'Chapter Boss: The Dart Guardian';
  static const bossCardMeta = '85% accuracy · 20-minute timer · +500 XP';

  // Roadmap
  static const roadmapTitle = 'Learning Path';
  static const roadmapSubtitle =
      'Master core Dart syntax before advancing to Flutter UI engineering.';
  static const roadmapLockedToast =
      'Pass the previous chapter\'s Boss Gate to unlock this level.';

  // Lesson & Practice
  static const conceptBriefEyebrow = 'CONCEPT BRIEF';
  static const quickCheckEyebrow = 'QUICK CHECK · PREDICT THE OUTPUT';
  static const wrongFeedbackTitle = 'Not quite — review the rule below';

  // Boss Battle
  static const bossIntroEyebrow = 'CHAPTER BOSS';
  static const bossIntroRules =
      'Score 85% or higher within 20 minutes to earn +500 XP.';
  static const bossResultPass = 'Guardian Defeated';
  static String bossResultClose(int pct) => 'Close Attempt · $pct%';

  // Playground
  static const playgroundTitle = 'Dart Sandbox';
  static const playgroundSubtitle =
      'Write, test, and verify isolated Dart functions against test cases.';

  // Mistakes & Revision
  static const mistakesEmptyTitle = 'No Mistakes Queued';
  static const mistakesEmptyBody =
      'Every concept you practiced is clear so far. Missed questions appear here automatically for spaced review.';

  // Compete / Rankings
  static const rankingsTitle = 'Skill Rankings';
  static const rankingsSubtitle =
      'Scored by accuracy, difficulty, daily consistency, and practical coding.';

  // Profile & Privacy
  static const dataExportReady = 'Your GDPR data archive is ready to download.';
  static const deleteAccountTitle = 'Permanently delete account?';
  static const deleteAccountBody =
      'This removes your local progress, streak history, and queued attempts. This action cannot be undone.';
}
