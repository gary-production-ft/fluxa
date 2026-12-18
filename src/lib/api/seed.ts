import type {
  ActivityItem,
  Badge,
  BossBattle,
  CourseLevel,
  LeaderboardEntry,
  Lesson,
  Mission,
  MistakeEntry,
  PlaygroundChallenge,
  ProjectTask,
  Question,
  Tournament,
  User,
} from "@/lib/schemas";

export const INITIAL_USER: User = {
  id: "usr-aria-01",
  name: "Aria Vance",
  handle: "@aria_dart",
  email: "aria@flutterarena.dev",
  avatarInitials: "AV",
  level: 1,
  xp: 420,
  xpToNextLevel: 1000,
  rankTitle: "Widget Apprentice",
  streakDays: 5,
  masteryPercent: 28,
  experienceLevel: "some_programming",
  learningGoal: "build_apps",
  onboardingCompleted: true,
  completedLessons: ["dart-variables-types"],
  masteredTopics: [],
  unlockedBadges: ["badge-first-step"],
  certificates: [
    {
      id: "cert-0",
      title: "Level 0: Developer Foundation",
      issuedAt: "2026-12-10",
      levelNumber: 0,
    },
  ],
};

export const INITIAL_BADGES: Badge[] = [
  {
    id: "badge-first-step",
    name: "First Step",
    description: "Complete your very first lesson or practice round in the Arena.",
    rarity: "common",
    iconName: "Sparkles",
    unlocked: true,
    unlockedAt: "2026-12-12",
  },
  {
    id: "badge-problem-solver",
    name: "Problem Solver",
    description: "Score 80%+ on any Dart Fundamentals practice arena.",
    rarity: "rare",
    iconName: "Cpu",
    unlocked: false,
  },
  {
    id: "badge-sharp-mind",
    name: "Sharp Mind",
    description: "Answer 5 questions in a row without triggering a hint.",
    rarity: "rare",
    iconName: "Zap",
    unlocked: false,
  },
  {
    id: "badge-debug-master",
    name: "Debug Master",
    description: "Resolve 3 debugging or find-the-error challenges.",
    rarity: "epic",
    iconName: "Bug",
    unlocked: false,
  },
  {
    id: "badge-function-expert",
    name: "Function Expert",
    description: "Master Dart Functions & Null Safety with 90%+ accuracy.",
    rarity: "epic",
    iconName: "Code2",
    unlocked: false,
  },
  {
    id: "badge-dart-guardian",
    name: "Dart Guardian Slayer",
    description: "Defeat The Dart Guardian Boss Battle with 85%+ accuracy.",
    rarity: "legendary",
    iconName: "Crown",
    unlocked: false,
  },
];

export const INITIAL_COURSE_LEVELS: CourseLevel[] = [
  {
    id: "lvl-0",
    levelNumber: 0,
    title: "Developer Foundation",
    subtitle: "SDK setup, CLI tooling, Git workflow, and IDE mastery",
    badgeName: "Foundation Initiate",
    isUnlocked: true,
    chapters: [
      {
        id: "ch-0-1",
        levelNumber: 0,
        title: "Toolchain & Environment",
        topics: [
          {
            id: "dev-flutter-doctor",
            chapterId: "ch-0-1",
            levelNumber: 0,
            title: "Flutter SDK & Doctor",
            description: "Verify toolchain health and understand project anatomy.",
            estimatedMinutes: 10,
            xpReward: 100,
            prerequisites: [],
            status: "mastered",
            questionCount: 4,
            masteryPercent: 100,
          },
        ],
      },
    ],
  },
  {
    id: "lvl-1",
    levelNumber: 1,
    title: "Dart Fundamentals",
    subtitle: "Sound type system, control flow, functions, and null safety",
    badgeName: "Dart Tactician",
    isUnlocked: true,
    bossBattleId: "boss-dart-guardian",
    chapters: [
      {
        id: "ch-1-1",
        levelNumber: 1,
        title: "Core Syntax & Memory",
        topics: [
          {
            id: "dart-variables-types",
            chapterId: "ch-1-1",
            levelNumber: 1,
            title: "Variables, Types & Immutability",
            description: "Master var, final, const, num, String, and type inference.",
            estimatedMinutes: 15,
            xpReward: 150,
            prerequisites: ["dev-flutter-doctor"],
            status: "in_progress",
            questionCount: 9,
            masteryPercent: 55,
          },
          {
            id: "dart-control-flow",
            chapterId: "ch-1-1",
            levelNumber: 1,
            title: "Control Flow & Collections",
            description: "Branching, switch expressions, Lists, Sets, and Maps.",
            estimatedMinutes: 18,
            xpReward: 180,
            prerequisites: ["dart-variables-types"],
            status: "unlocked",
            questionCount: 9,
            masteryPercent: 0,
          },
        ],
      },
      {
        id: "ch-1-2",
        levelNumber: 1,
        title: "Functions & Null Safety",
        topics: [
          {
            id: "dart-functions-null-safety",
            chapterId: "ch-1-2",
            levelNumber: 1,
            title: "Functions & Sound Null Safety",
            description: "Arrow syntax, named parameters, ?, ??, !, and late.",
            estimatedMinutes: 20,
            xpReward: 220,
            prerequisites: ["dart-control-flow"],
            status: "unlocked",
            questionCount: 9,
            masteryPercent: 0,
          },
        ],
      },
    ],
  },
  {
    id: "lvl-2",
    levelNumber: 2,
    title: "Object-Oriented Dart",
    subtitle: "Classes, mixins, sealed classes, and extension methods",
    badgeName: "OOP Architect",
    isUnlocked: false,
    chapters: [
      {
        id: "ch-2-1",
        levelNumber: 2,
        title: "Classes & Constructors",
        topics: [
          {
            id: "dart-classes-mixins",
            chapterId: "ch-2-1",
            levelNumber: 2,
            title: "Constructors, Mixins & Sealed Types",
            description: "Factory constructors, pattern matching, and composition.",
            estimatedMinutes: 25,
            xpReward: 250,
            prerequisites: ["dart-functions-null-safety"],
            status: "locked",
            questionCount: 8,
            masteryPercent: 0,
          },
        ],
      },
    ],
  },
  {
    id: "lvl-3",
    levelNumber: 3,
    title: "Async & Streams",
    subtitle: "Futures, async/await, Isolates, and reactive Streams",
    badgeName: "Async Runner",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-4",
    levelNumber: 4,
    title: "Flutter Widget Tree",
    subtitle: "Stateless vs Stateful, BuildContext, and Element tree",
    badgeName: "Tree Crafter",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-5",
    levelNumber: 5,
    title: "Layouts & Responsive UI",
    subtitle: "Constraints go down, sizes go up, Flex, Slivers, LayoutBuilder",
    badgeName: "Layout Maestro",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-6",
    levelNumber: 6,
    title: "Navigation & Routing",
    subtitle: "GoRouter, deep links, nested navigators, and guards",
    badgeName: "Route Pathfinder",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-7",
    levelNumber: 7,
    title: "State Management",
    subtitle: "Provider, Riverpod, Bloc/Cubit, and immutable app state",
    badgeName: "State Commander",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-8",
    levelNumber: 8,
    title: "Networking & Persistence",
    subtitle: "Dio, JSON serialization, Hive/Drift, and offline caching",
    badgeName: "Data Conduit",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-9",
    levelNumber: 9,
    title: "Animations & CustomPaint",
    subtitle: "Implicit/explicit animations, Hero, and Canvas shaders",
    badgeName: "Motion Artist",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-10",
    levelNumber: 10,
    title: "Platform Channels & Native",
    subtitle: "MethodChannel, Pigeon, permissions, and camera/sensors",
    badgeName: "Bridge Engineer",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-11",
    levelNumber: 11,
    title: "Testing & Quality",
    subtitle: "Unit, widget, golden, and integration test suites",
    badgeName: "Quality Sentinel",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-12",
    levelNumber: 12,
    title: "Performance & DevTools",
    subtitle: "Frame budgeting, shader warm-up, memory leak profiling",
    badgeName: "60fps Optimizer",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-13",
    levelNumber: 13,
    title: "CI/CD & Store Release",
    subtitle: "Fastlane, Shorebird code push, App Store & Play Console",
    badgeName: "Release Captain",
    isUnlocked: false,
    chapters: [],
  },
  {
    id: "lvl-14",
    levelNumber: 14,
    title: "Professional Projects",
    subtitle: "Clean architecture, monorepos, and production capstone",
    badgeName: "Flutter Grandmaster",
    isUnlocked: false,
    chapters: [],
  },
];

export const INITIAL_LESSONS: Record<string, Lesson> = {
  "dart-variables-types": {
    id: "les-1-1",
    topicId: "dart-variables-types",
    title: "Variables, Types & Immutability",
    subtitle: "How Dart stores values, infers types, and enforces immutability",
    estimatedMinutes: 15,
    xpReward: 150,
    sections: [
      {
        id: "sec-1",
        heading: "1. Type Inference vs. Explicit Types",
        body: "Dart is statically typed. When you declare a variable with `var`, Dart infers its type from the initial value and locks that type for the variable's lifetime. Use `Object` or `dynamic` only when flexibility is intentionally required.",
        codeLanguage: "dart",
        codeSnippet: `var arenaName = 'Flutter Arena'; // inferred as String
int playerLevel = 1;           // explicit int
double winRate = 0.85;         // 64-bit floating point
num flexScore = 100;           // can hold int or double`,
        callout: {
          type: "tip",
          text: "Prefer `var` for local variables when the type is obvious from the right-hand side, and explicit types on public APIs.",
        },
      },
      {
        id: "sec-2",
        heading: "2. final vs. const",
        body: "Both `final` and `const` prevent reassignment, but they differ in *when* the value is determined. A `final` variable is set once at runtime. A `const` variable must be a compile-time constant — making Flutter widget trees dramatically faster via canonicalized instances.",
        codeLanguage: "dart",
        codeSnippet: `final loginTime = DateTime.now(); // runtime constant
const maxPlayers = 15;            // compile-time constant
const badgeColors = ['violet', 'cyan'];`,
        diagramLabel: "Immutability Lifecycle",
        diagramNodes: [
          "const -> Evaluated at Compile Time (Canonicalized)",
          "final -> Evaluated Once at Runtime (Immutable Ref)",
          "var -> Mutable Reference (Fixed Static Type)",
        ],
        callout: {
          type: "arena",
          text: "In Flutter, marking static widgets as `const` lets the framework skip rebuilding them completely!",
        },
      },
    ],
    predictExample: {
      prompt: "What happens when this Dart snippet is compiled?",
      code: `void main() {
  var score = 10;
  score = 10.5;
  print(score);
}`,
      options: [
        "Prints 10.5",
        "Prints 10",
        "Compile-time error: double cannot be assigned to int",
        "Runtime exception",
      ],
      correctIndex: 2,
      explanation:
        "Because `score` was initialized with `10`, `var` inferred its static type as `int`. Assigning `10.5` (a `double`) fails at compile time.",
    },
  },
  "dart-control-flow": {
    id: "les-1-2",
    topicId: "dart-control-flow",
    title: "Control Flow & Collections",
    subtitle: "Collection-if, spread operators, switch expressions, and Dart collections",
    estimatedMinutes: 18,
    xpReward: 180,
    sections: [
      {
        id: "sec-cf-1",
        heading: "1. Lists, Sets, and Maps",
        body: "Dart has first-class literal syntax for `List` (`[]`), `Set` (`{}`), and `Map` (`{key: value}`). Even better, Dart supports `collection-if`, `collection-for`, and spread (`...`) directly inside literals — a superpower for building Flutter widget lists.",
        codeLanguage: "dart",
        codeSnippet: `final baseBadges = ['First Step', 'Sharp Mind'];
final isBossDefeated = true;

final allBadges = [
  ...baseBadges,
  if (isBossDefeated) 'Dart Guardian Slayer',
];`,
        callout: {
          type: "tip",
          text: "An empty `{}` literal creates a `Map<dynamic, dynamic>`, not a `Set`. Use `<String>{}` for an empty Set.",
        },
      },
      {
        id: "sec-cf-2",
        heading: "2. Modern Switch Expressions (Dart 3)",
        body: "Dart 3 introduced exhaustive `switch` expressions that return values directly without `break` boilerplate.",
        codeLanguage: "dart",
        codeSnippet: `String rankLabel(int level) => switch (level) {
  0 => 'Initiate',
  1 || 2 => 'Widget Apprentice',
  >= 10 => 'Grandmaster',
  _ => 'Arena Challenger',
};`,
        diagramLabel: "Collection Decision Matrix",
        diagramNodes: [
          "List<T> -> Ordered, duplicates allowed",
          "Set<T> -> Unordered/linked, unique items only",
          "Map<K, V> -> Key-value lookup in O(1) avg",
        ],
      },
    ],
    predictExample: {
      prompt: "What is the length of `items` after this code runs?",
      code: `void main() {
  final items = <String>{'dart', 'flutter', 'dart'};
  print(items.length);
}`,
      options: ["3", "2", "1", "Compile error"],
      correctIndex: 1,
      explanation:
        "A `Set<String>` automatically deduplicates elements, so `'dart'` is stored only once. Length is 2.",
    },
  },
  "dart-functions-null-safety": {
    id: "les-1-3",
    topicId: "dart-functions-null-safety",
    title: "Functions & Sound Null Safety",
    subtitle: "Named parameters, arrow functions, nullable types, and null-aware operators",
    estimatedMinutes: 20,
    xpReward: 220,
    sections: [
      {
        id: "sec-fn-1",
        heading: "1. Named & Required Parameters",
        body: "Flutter widget constructors rely heavily on named parameters `{}`. Mark mandatory named parameters with `required` and optional ones with default values or nullable types.",
        codeLanguage: "dart",
        codeSnippet: `String formatXp({
  required int xp,
  String suffix = 'XP',
}) => '+\$xp \$suffix';`,
      },
      {
        id: "sec-fn-2",
        heading: "2. Null Safety Operators (?, ??, ?., !)",
        body: "Types in Dart are non-nullable by default. Append `?` to allow `null`. Use `??` to provide a fallback value, `?.` for safe member access, and avoid `!` unless you are 100% certain the value cannot be null.",
        codeLanguage: "dart",
        codeSnippet: `String? nickname;
final display = nickname ?? 'Anonymous Coder';
final length = nickname?.length ?? 0;`,
        callout: {
          type: "warning",
          text: "Overusing the bang operator `!` defeats compile-time null safety and causes runtime crashes.",
        },
      },
    ],
    predictExample: {
      prompt: "What does `print(result)` output?",
      code: `void main() {
  String? title;
  final result = title?.toUpperCase() ?? 'NO TITLE';
  print(result);
}`,
      options: ["null", "NO TITLE", "Throws NoSuchMethodError", "EMPTY"],
      correctIndex: 1,
      explanation:
        "`title?.toUpperCase()` short-circuits to `null` because `title` is null, and `??` falls back to `'NO TITLE'`.",
    },
  },
};

export const INITIAL_QUESTIONS: Question[] = [
  // =========================================================================
  // TOPIC 1: dart-variables-types (9 questions covering all 9 types!)
  // =========================================================================
  {
    id: "q-vt-1",
    topicId: "dart-variables-types",
    type: "mcq",
    difficulty: "easy",
    prompt: "Which keyword creates a variable whose value is fixed at compile time?",
    options: ["var", "final", "const", "late"],
    correctIndex: 2,
    hint: "Flutter uses this keyword to canonicalize immutable widgets before runtime.",
    explanation: "`const` creates a compile-time constant, whereas `final` is evaluated at runtime.",
    xpValue: 20,
  },
  {
    id: "q-vt-2",
    topicId: "dart-variables-types",
    type: "predict_output",
    difficulty: "easy",
    prompt: "What will this Dart program print to the console?",
    code: `void main() {
  const xp = 50;
  final bonus = xp * 2;
  print('Total: \$bonus');
}`,
    options: ["Total: 50", "Total: 100", "Total: $bonus", "Compile error"],
    correctIndex: 1,
    hint: "String interpolation with `$variable` evaluates the expression.",
    explanation: "`xp` is 50, `bonus` is 100, and `'$bonus'` interpolates 100 into `'Total: 100'`.",
    xpValue: 25,
  },
  {
    id: "q-vt-3",
    topicId: "dart-variables-types",
    type: "find_error",
    difficulty: "medium",
    prompt: "Tap the line that causes a compile-time error in Dart:",
    code: `void main() {
  final currentYear = 2026;
  const buildTime = DateTime.now();
  print(currentYear);
}`,
    errorLines: [
      { lineNumber: 1, label: "Line 1: void main() {" },
      { lineNumber: 2, label: "Line 2: final currentYear = 2026;" },
      { lineNumber: 3, label: "Line 3: const buildTime = DateTime.now();" },
      { lineNumber: 4, label: "Line 4: print(currentYear);" },
    ],
    correctLineNumber: 3,
    hint: "Can `DateTime.now()` be known before the program runs?",
    explanation: "`DateTime.now()` is a runtime call, so it cannot be assigned to a `const` variable. Use `final` instead.",
    xpValue: 30,
  },
  {
    id: "q-vt-4",
    topicId: "dart-variables-types",
    type: "fill_code",
    difficulty: "easy",
    prompt: "Complete the variable declarations so `pi` is a compile-time constant and `score` is inferred as a double.",
    codeTemplate: `___ double pi = 3.14159;
___ score = 98.5;`,
    blanks: [
      { id: "b1", placeholder: "keyword 1", acceptedAnswers: ["const"] },
      { id: "b2", placeholder: "keyword 2", acceptedAnswers: ["var", "final", "double"] },
    ],
    hint: "Use `const` for `pi` and `var` (or `final`) for `score`.",
    explanation: "`const double pi = 3.14159;` makes `pi` a compile-time constant, and `var score = 98.5;` infers `double`.",
    xpValue: 25,
  },
  {
    id: "q-vt-5",
    topicId: "dart-variables-types",
    type: "debugging",
    difficulty: "medium",
    prompt: "Fix the bug so `points` can hold both integer and decimal values without a type error.",
    starterCode: `void main() {
  int points = 10;
  points = 12.5;
  print(points);
}`,
    expectedOutput: "12.5",
    requiredTokens: ["num", "points", "12.5"],
    hint: "Which supertype of `int` and `double` accepts both?",
    explanation: "Changing `int points` to `num points` (or `double`) allows both `10` and `12.5`.",
    xpValue: 35,
  },
  {
    id: "q-vt-6",
    topicId: "dart-variables-types",
    type: "code_writing",
    difficulty: "medium",
    prompt: "Write a `const` String named `arenaTitle` with value `'Flutter Arena'` and print it.",
    starterCode: `void main() {
  // Write your code here
}`,
    expectedOutput: "Flutter Arena",
    requiredTokens: ["const", "arenaTitle", "Flutter Arena", "print"],
    hint: "Use `const String arenaTitle = 'Flutter Arena';` and `print(arenaTitle);`.",
    explanation: "Declaring `const arenaTitle = 'Flutter Arena';` and calling `print(arenaTitle);` outputs `Flutter Arena`.",
    xpValue: 35,
  },
  {
    id: "q-vt-7",
    topicId: "dart-variables-types",
    type: "ui_challenge",
    difficulty: "medium",
    prompt: "Update the Flutter snippet to use `const` on the `Text` widget for optimal rebuild performance.",
    targetSpec: "Return a `Center` widget containing a `const Text('Ready')`.",
    starterCode: `Widget build(BuildContext context) {
  return Center(
    child: Text('Ready'),
  );
}`,
    requiredWidgets: ["const", "Center", "Text"],
    hint: "Add `const` before `Text('Ready')` or `Center(...)`.",
    explanation: "Adding `const` to `const Center(child: Text('Ready'))` prevents unnecessary widget rebuilds.",
    xpValue: 40,
  },
  {
    id: "q-vt-8",
    topicId: "dart-variables-types",
    type: "practical_task",
    difficulty: "hard",
    prompt: "Refactor this user profile block using `final` for runtime fields and `const` for static limits.",
    checklist: [
      "Declare `maxStreak` as `const` with value `365`",
      "Declare `userName` as `final`",
      "Print a formatted summary using string interpolation",
    ],
    starterCode: `void main() {
  var maxStreak = 365;
  var userName = 'Aria';
  print(userName);
}`,
    requiredTokens: ["const", "365", "final", "userName", "$"],
    hint: "Replace `var` with `const` on `maxStreak` and `final` on `userName`, then interpolate in `print`.",
    explanation: "Using `const` for compile-time limits and `final` for runtime values communicates intent and prevents accidental mutation.",
    xpValue: 45,
  },
  {
    id: "q-vt-9",
    topicId: "dart-variables-types",
    type: "conceptual",
    difficulty: "medium",
    prompt: "Why does Dart distinguish between `final` and `const` instead of having only one immutability keyword?",
    options: [
      "`const` allows compile-time canonicalization and memory sharing; `final` allows single-assignment runtime values.",
      "`final` variables can be reassigned inside async functions, while `const` cannot.",
      "`const` only works with numbers, while `final` works with Strings.",
      "There is no difference; they are aliases.",
    ],
    correctIndex: 0,
    hint: "Think about widget tree optimization and when the value is known.",
    explanation: "`const` values are computed at compile time and canonicalized (reused in memory), while `final` values are computed once at runtime.",
    xpValue: 25,
  },

  // =========================================================================
  // TOPIC 2: dart-control-flow (9 questions)
  // =========================================================================
  {
    id: "q-cf-1",
    topicId: "dart-control-flow",
    type: "mcq",
    difficulty: "easy",
    prompt: "What does `final empty = {};` create in Dart?",
    options: [
      "An empty Set<dynamic>",
      "An empty List<dynamic>",
      "An empty Map<dynamic, dynamic>",
      "A compile-time error",
    ],
    correctIndex: 2,
    hint: "Map literals came first in Dart syntax.",
    explanation: "Without a type argument like `<String>{}`, `{}` defaults to `Map<dynamic, dynamic>`.",
    xpValue: 20,
  },
  {
    id: "q-cf-2",
    topicId: "dart-control-flow",
    type: "predict_output",
    difficulty: "easy",
    prompt: "What does this collection-if snippet print?",
    code: `void main() {
  final isPro = false;
  final perks = ['Arena', if (isPro) 'Double XP', 'Leaderboard'];
  print(perks.length);
}`,
    options: ["3", "2", "1", "null"],
    correctIndex: 1,
    hint: "`isPro` is false, so the middle item is omitted.",
    explanation: "Only `'Arena'` and `'Leaderboard'` are included, so `perks.length` is 2.",
    xpValue: 25,
  },
  {
    id: "q-cf-3",
    topicId: "dart-control-flow",
    type: "find_error",
    difficulty: "medium",
    prompt: "Find the line with a syntax/type error in this Dart collection:",
    code: `void main() {
  final scores = <int>[10, 20, 30];
  scores.add(40);
  scores.add('50');
  print(scores);
}`,
    errorLines: [
      { lineNumber: 2, label: "Line 2: final scores = <int>[10, 20, 30];" },
      { lineNumber: 3, label: "Line 3: scores.add(40);" },
      { lineNumber: 4, label: "Line 4: scores.add('50');" },
      { lineNumber: 5, label: "Line 5: print(scores);" },
    ],
    correctLineNumber: 4,
    hint: "Check the generic type `<int>` of `scores`.",
    explanation: "`scores` is a `List<int>`, so adding a `String` `'50'` fails at compile time.",
    xpValue: 30,
  },
  {
    id: "q-cf-4",
    topicId: "dart-control-flow",
    type: "fill_code",
    difficulty: "medium",
    prompt: "Use the spread operator and collection-if to merge `core` and conditionally add `'Boss'`.",
    codeTemplate: `final core = ['Intro', 'Practice'];
final menu = [___core, ___ (unlocked) 'Boss'];`,
    blanks: [
      { id: "b1", placeholder: "spread", acceptedAnswers: ["..."] },
      { id: "b2", placeholder: "branch", acceptedAnswers: ["if"] },
    ],
    hint: "Three dots `...` spreads a list; `if` conditionally inserts an element.",
    explanation: "`...core` unpacks all items from `core`, and `if (unlocked) 'Boss'` adds `'Boss'` when true.",
    xpValue: 25,
  },
  {
    id: "q-cf-5",
    topicId: "dart-control-flow",
    type: "debugging",
    difficulty: "medium",
    prompt: "Fix the `Set` declaration so `tags` is an empty `Set<String>`, not a `Map`.",
    starterCode: `void main() {
  final tags = {};
  tags.add('flutter');
  print(tags);
}`,
    expectedOutput: "{flutter}",
    requiredTokens: ["<String>{}", "tags.add"],
    hint: "Prefix `{}` with `<String>` or use `Set<String>()`.",
    explanation: "`final tags = <String>{};` creates a typed `Set<String>` that supports `.add('flutter')`.",
    xpValue: 35,
  },
  {
    id: "q-cf-6",
    topicId: "dart-control-flow",
    type: "code_writing",
    difficulty: "medium",
    prompt: "Write a Dart `switch` expression returning `'Pass'` for `>= 85` and `'Retry'` otherwise.",
    starterCode: `String grade(int score) => switch (score) {
  // complete cases
};`,
    expectedOutput: "Pass",
    requiredTokens: ["switch", ">= 85", "Pass", "_", "Retry"],
    hint: "Use `>= 85 => 'Pass', _ => 'Retry'`.",
    explanation: "Dart 3 switch expressions support relational patterns like `>= 85` and wildcard `_`.",
    xpValue: 35,
  },
  {
    id: "q-cf-7",
    topicId: "dart-control-flow",
    type: "ui_challenge",
    difficulty: "medium",
    prompt: "Use collection-if inside `Column.children` to render `Text('VIP')` only when `isVip` is true.",
    targetSpec: "Column with Text('Player') and conditional Text('VIP').",
    starterCode: `Column(
  children: [
    Text('Player'),
    // add conditional VIP text
  ],
)`,
    requiredWidgets: ["Column", "if", "isVip", "Text"],
    hint: "Write `if (isVip) const Text('VIP'),` inside `children`.",
    explanation: "Collection-if eliminates ternary `SizedBox.shrink()` boilerplate in Flutter widget trees.",
    xpValue: 40,
  },
  {
    id: "q-cf-8",
    topicId: "dart-control-flow",
    type: "practical_task",
    difficulty: "hard",
    prompt: "Build a `Map<String, int>` of XP rewards and loop over its entries.",
    checklist: [
      "Create `rewards` as `Map<String, int>`",
      "Include `'lesson': 150` and `'boss': 500`",
      "Iterate with `for (final entry in rewards.entries)`",
    ],
    starterCode: `void main() {
  // define rewards map and loop
}`,
    requiredTokens: ["Map", "150", "500", "for", ".entries"],
    hint: "Use `final rewards = <String, int>{'lesson': 150, 'boss': 500};`.",
    explanation: "Iterating `.entries` gives type-safe `key` and `value` access without extra lookups.",
    xpValue: 45,
  },
  {
    id: "q-cf-9",
    topicId: "dart-control-flow",
    type: "conceptual",
    difficulty: "easy",
    prompt: "Why are `switch` expressions in Dart 3 safer than classic `switch` statements?",
    options: [
      "They enforce exhaustiveness at compile time and cannot accidentally fall through.",
      "They run on a separate Isolate automatically.",
      "They only work with `int` values.",
      "They mutate the switched variable in place.",
    ],
    correctIndex: 0,
    hint: "Think about missing cases and `break` statements.",
    explanation: "Switch expressions guarantee every possible input is handled and return a value cleanly.",
    xpValue: 25,
  },

  // =========================================================================
  // TOPIC 3: dart-functions-null-safety (9 questions)
  // =========================================================================
  {
    id: "q-fn-1",
    topicId: "dart-functions-null-safety",
    type: "mcq",
    difficulty: "easy",
    prompt: "Which operator returns the right-hand operand only when the left-hand operand is `null`?",
    options: ["?.", "??", "!", "=>"],
    correctIndex: 1,
    hint: "It's called the if-null (null-coalescing) operator.",
    explanation: "`a ?? b` evaluates to `a` if non-null, otherwise `b`.",
    xpValue: 20,
  },
  {
    id: "q-fn-2",
    topicId: "dart-functions-null-safety",
    type: "predict_output",
    difficulty: "medium",
    prompt: "What does this null-aware snippet print?",
    code: `void main() {
  String? rank;
  rank ??= 'Initiate';
  rank ??= 'Grandmaster';
  print(rank);
}`,
    options: ["null", "Initiate", "Grandmaster", "Compile error"],
    correctIndex: 1,
    hint: "`??=` assigns only if the variable is currently `null`.",
    explanation: "The first `??=` sets `rank` to `'Initiate'`. Since it's no longer null, the second `??=` does nothing.",
    xpValue: 25,
  },
  {
    id: "q-fn-3",
    topicId: "dart-functions-null-safety",
    type: "find_error",
    difficulty: "medium",
    prompt: "Identify the line that violates Sound Null Safety:",
    code: `void greet(String name) {
  print('Hello, \$name');
}
void main() {
  String? user;
  greet(user);
}`,
    errorLines: [
      { lineNumber: 1, label: "Line 1: void greet(String name) {" },
      { lineNumber: 5, label: "Line 5: String? user;" },
      { lineNumber: 6, label: "Line 6: greet(user);" },
    ],
    correctLineNumber: 6,
    hint: "`greet` expects a non-nullable `String`, but `user` is `String?`.",
    explanation: "Passing nullable `String? user` into `greet(String name)` is rejected at compile time.",
    xpValue: 30,
  },
  {
    id: "q-fn-4",
    topicId: "dart-functions-null-safety",
    type: "fill_code",
    difficulty: "easy",
    prompt: "Make `xp` a mandatory named parameter and use arrow syntax.",
    codeTemplate: `String badge({___ int xp}) ___ '+\$xp XP';`,
    blanks: [
      { id: "b1", placeholder: "modifier", acceptedAnswers: ["required"] },
      { id: "b2", placeholder: "arrow", acceptedAnswers: ["=>"] },
    ],
    hint: "Named parameters use `required` when mandatory, and single-expression functions use `=>`.",
    explanation: "`required int xp` enforces passing `xp` by name, and `=>` returns the expression.",
    xpValue: 25,
  },
  {
    id: "q-fn-5",
    topicId: "dart-functions-null-safety",
    type: "debugging",
    difficulty: "medium",
    prompt: "Fix the crash-prone `!` operator by safely providing `'Guest'` when `handle` is null.",
    starterCode: `void main() {
  String? handle;
  print(handle!.toUpperCase());
}`,
    expectedOutput: "GUEST",
    requiredTokens: ["??", "Guest", "toUpperCase"],
    hint: "Replace `handle!` with `(handle ?? 'Guest')`.",
    explanation: "`(handle ?? 'Guest').toUpperCase()` avoids a null-check runtime crash.",
    xpValue: 35,
  },
  {
    id: "q-fn-6",
    topicId: "dart-functions-null-safety",
    type: "code_writing",
    difficulty: "medium",
    prompt: "Write a function `calcXp` taking `required int base` and optional `int multiplier = 1` returning `base * multiplier`.",
    starterCode: `int calcXp(/* parameters */) {
  // return result
}`,
    expectedOutput: "300",
    requiredTokens: ["required", "int base", "multiplier", "1", "return"],
    hint: "Use `{required int base, int multiplier = 1}`.",
    explanation: "Combining `required` and default values gives clean, self-documenting call sites.",
    xpValue: 35,
  },
  {
    id: "q-fn-7",
    topicId: "dart-functions-null-safety",
    type: "ui_challenge",
    difficulty: "medium",
    prompt: "Create a `StatelessWidget` constructor accepting `required this.title` and optional `this.subtitle`.",
    targetSpec: "Immutable `ArenaHeader` widget with `super.key`, `required this.title`, and `String? subtitle`.",
    starterCode: `class ArenaHeader extends StatelessWidget {
  final String title;
  final String? subtitle;
  // add const constructor
}`,
    requiredWidgets: ["const", "ArenaHeader", "super.key", "required"],
    hint: "`const ArenaHeader({super.key, required this.title, this.subtitle});`",
    explanation: "Every modern Flutter widget uses `super.key` and `const` constructors with `required` named args.",
    xpValue: 40,
  },
  {
    id: "q-fn-8",
    topicId: "dart-functions-null-safety",
    type: "practical_task",
    difficulty: "hard",
    prompt: "Implement a safe parser `parseLevel(String? raw)` that returns `0` if `raw` is null or invalid.",
    checklist: [
      "Accept nullable `String? raw`",
      "Use `int.tryParse`",
      "Fallback to `0` using `??`",
    ],
    starterCode: `int parseLevel(String? raw) {
  // implement safely
}`,
    requiredTokens: ["int.tryParse", "??", "0"],
    hint: "Check `raw == null ? 0 : (int.tryParse(raw) ?? 0)`.",
    explanation: "Combining null-check with `int.tryParse` and `?? 0` guarantees a valid `int` without exceptions.",
    xpValue: 45,
  },
  {
    id: "q-fn-9",
    topicId: "dart-functions-null-safety",
    type: "conceptual",
    difficulty: "medium",
    prompt: "What is the main benefit of *Sound* Null Safety in Dart compared to optional/unsound null checks?",
    options: [
      "If the type system says a variable is non-nullable, the compiler and runtime guarantee it can never be null, enabling smaller & faster AOT code.",
      "It automatically converts all nulls into empty strings at runtime.",
      "It disables null checks in release builds for speed.",
      "It only checks nullability in unit tests.",
    ],
    correctIndex: 0,
    hint: "Soundness is a mathematical guarantee for the compiler.",
    explanation: "Soundness lets the Dart AOT compiler skip redundant null checks and produce faster native machine code.",
    xpValue: 25,
  },
];

// Boss Battle: 15 questions (reuses core Level 1 questions + 6 boss-specific questions)
export const BOSS_GUARDIAN_QUESTIONS: Question[] = [
  ...INITIAL_QUESTIONS.slice(0, 9),
  {
    id: "q-boss-10",
    topicId: "dart-control-flow",
    type: "mcq",
    difficulty: "hard",
    prompt: "[BOSS] Which operator chains multiple method calls on the same object without repeating its name?",
    options: ["Cascade (`..`)", "Spread (`...`)", "Null-aware (`?.`)", "Arrow (`=>`)"],
    correctIndex: 0,
    hint: "Used heavily with `Paint()` and `List` builders.",
    explanation: "The cascade operator (`..`) returns the original receiver so you can chain operations fluently.",
    xpValue: 40,
  },
  {
    id: "q-boss-11",
    topicId: "dart-functions-null-safety",
    type: "predict_output",
    difficulty: "hard",
    prompt: "[BOSS] What does this cascade + null-aware snippet output?",
    code: `void main() {
  final list = [1, 2]
    ..add(3)
    ..remove(1);
  print(list);
}`,
    options: ["[1, 2, 3]", "[2, 3]", "[3]", "Compile error"],
    correctIndex: 1,
    hint: "First 3 is added, then 1 is removed.",
    explanation: "`[1, 2]` becomes `[1, 2, 3]`, then `1` is removed, leaving `[2, 3]`.",
    xpValue: 40,
  },
  {
    id: "q-boss-12",
    topicId: "dart-variables-types",
    type: "conceptual",
    difficulty: "hard",
    prompt: "[BOSS] When should you use `late final` in a Flutter `State` class?",
    options: [
      "When a non-nullable field is initialized in `initState()` rather than at declaration.",
      "Whenever you want a mutable global variable.",
      "Instead of `const` on StatelessWidgets.",
      "To make a variable nullable.",
    ],
    correctIndex: 0,
    hint: "Think about `AnimationController` or `TabController` in `State.initState`.",
    explanation: "`late final` promises Dart the field will be assigned exactly once before it is read, such as in `initState()`.",
    xpValue: 40,
  },
  {
    id: "q-boss-13",
    topicId: "dart-control-flow",
    type: "mcq",
    difficulty: "medium",
    prompt: "[BOSS] Which Dart collection preserves insertion order AND guarantees unique elements?",
    options: ["List", "LinkedHashSet (default Set)", "HashMap", "Queue"],
    correctIndex: 1,
    hint: "Dart's default `{}` Set literal is backed by `LinkedHashSet`.",
    explanation: "Dart's default `Set` implementation (`LinkedHashSet`) maintains insertion order and uniqueness.",
    xpValue: 35,
  },
  {
    id: "q-boss-14",
    topicId: "dart-functions-null-safety",
    type: "mcq",
    difficulty: "medium",
    prompt: "[BOSS] What is the return type of a Dart function that omits an explicit return type?",
    options: ["void", "Object?", "dynamic", "Never"],
    correctIndex: 2,
    hint: "Dart defaults omitted return types to the most permissive type.",
    explanation: "Omitting a return type defaults to `dynamic`, so always annotate `void` or a concrete type.",
    xpValue: 35,
  },
  {
    id: "q-boss-15",
    topicId: "dart-variables-types",
    type: "conceptual",
    difficulty: "hard",
    prompt: "[BOSS] Which statement about `const` constructors in Flutter is TRUE?",
    options: [
      "Two `const Text('Hi')` widgets with identical arguments share the exact same memory instance.",
      "`const` widgets can hold mutable `int` fields.",
      "`const` widgets cannot be used inside a `ListView`.",
      "`const` slows down release builds.",
    ],
    correctIndex: 0,
    hint: "Canonicalization!",
    explanation: "Dart canonicalizes identical `const` instances, reducing GC pressure and speeding up Flutter's element reconciliation.",
    xpValue: 45,
  },
];

export const BOSS_BATTLE_GUARDIAN: BossBattle = {
  id: "boss-dart-guardian",
  title: "The Dart Guardian",
  subtitle: "Level 1 Gatekeeper — Prove your mastery of Dart Fundamentals",
  levelNumber: 1,
  durationSeconds: 20 * 60, // 20 minutes
  passScorePercent: 85,
  xpReward: 500,
  badgeId: "badge-dart-guardian",
  questions: BOSS_GUARDIAN_QUESTIONS,
};

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: "mis-1",
    title: "Complete 1 Lesson",
    description: "Finish any unread concept lesson in the roadmap.",
    progress: 1,
    target: 1,
    xpReward: 50,
    completed: true,
  },
  {
    id: "mis-2",
    title: "Practice Streak",
    description: "Answer 5 practice questions in the Arena today.",
    progress: 2,
    target: 5,
    xpReward: 100,
    completed: false,
  },
  {
    id: "mis-3",
    title: "Zero-Mistake Review",
    description: "Retry and resolve 1 item in your Mistake Notebook.",
    progress: 0,
    target: 1,
    xpReward: 75,
    completed: false,
  },
];

export const INITIAL_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    label: "Completed Lesson: Variables, Types & Immutability",
    xpDelta: 150,
    timestamp: "2 hours ago",
    category: "lesson",
  },
  {
    id: "act-2",
    label: "Unlocked Badge: First Step",
    xpDelta: 50,
    timestamp: "2 hours ago",
    category: "badge",
  },
  {
    id: "act-3",
    label: "5-Day Arena Streak Maintained",
    xpDelta: 25,
    timestamp: "Yesterday",
    category: "streak",
  },
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    userId: "usr-kai",
    name: "Kai Takahashi",
    handle: "@kai_flutter",
    avatarInitials: "KT",
    level: 11,
    rankTitle: "Quality Sentinel",
    xp: 14820,
    streakDays: 34,
  },
  {
    rank: 2,
    userId: "usr-elena",
    name: "Elena Rostova",
    handle: "@elena_ui",
    avatarInitials: "ER",
    level: 9,
    rankTitle: "Motion Artist",
    xp: 12190,
    streakDays: 21,
  },
  {
    rank: 3,
    userId: "usr-marcus",
    name: "Marcus Chen",
    handle: "@mchen_dev",
    avatarInitials: "MC",
    level: 7,
    rankTitle: "State Commander",
    xp: 9450,
    streakDays: 14,
  },
  {
    rank: 4,
    userId: "usr-sara",
    name: "Sara Al-Mansoor",
    handle: "@sara_dart",
    avatarInitials: "SA",
    level: 4,
    rankTitle: "Tree Crafter",
    xp: 4820,
    streakDays: 9,
  },
  {
    rank: 5,
    userId: "usr-aria-01",
    name: "Aria Vance",
    handle: "@aria_dart",
    avatarInitials: "AV",
    level: 1,
    rankTitle: "Widget Apprentice",
    xp: 420,
    streakDays: 5,
    isCurrentUser: true,
  },
];

export const INITIAL_TOURNAMENTS: Tournament[] = [
  {
    id: "trn-1",
    title: "Dart 3 Speedrun Cup",
    theme: "Pattern Matching & Null Safety",
    status: "live",
    participants: 342,
    prizeXp: 1200,
    endsIn: "14h 22m",
    joined: false,
  },
  {
    id: "trn-2",
    title: "Widget Tree Jam",
    theme: "Responsive Layouts under 100 Lines",
    status: "upcoming",
    participants: 189,
    prizeXp: 1500,
    endsIn: "Starts in 2d",
    joined: false,
  },
  {
    id: "trn-3",
    title: "Foundation Sprint #12",
    theme: "Dart Core & Collections",
    status: "completed",
    participants: 512,
    prizeXp: 800,
    endsIn: "Ended",
    joined: true,
  },
];

export const INITIAL_MISTAKES: MistakeEntry[] = [
  {
    id: "mst-1",
    questionId: "q-vt-3",
    topicId: "dart-variables-types",
    topicTitle: "Variables, Types & Immutability",
    questionPrompt: "Tap the line that causes a compile-time error in Dart:",
    questionType: "find_error",
    userAnswer: "Line 2",
    correctAnswer: "Line 3",
    explanation:
      "`DateTime.now()` is evaluated at runtime, so it cannot be assigned to `const`.",
    createdAt: "2026-12-17",
    resolved: false,
  },
];

export const INITIAL_PLAYGROUND_CHALLENGES: PlaygroundChallenge[] = [
  {
    id: "pg-1",
    title: "XP Multiplier Calculator",
    difficulty: "easy",
    description:
      "Write a Dart function `calculateXp(int base, {bool isStreak = false})` that doubles `base` when `isStreak` is true, and prints the result in `main()`.",
    starterCode: `int calculateXp(int base, {bool isStreak = false}) {
  // TODO: return base * 2 if isStreak is true
  return base;
}

void main() {
  print(calculateXp(100, isStreak: true));
}`,
    testCases: [
      {
        id: "tc-1",
        name: "Defines calculateXp with named isStreak",
        input: "calculateXp(100, isStreak: true)",
        expectedOutput: "200",
        requiredTokens: ["calculateXp", "isStreak", "* 2"],
      },
      {
        id: "tc-2",
        name: "Prints result in main()",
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
    starterCode: `String formatTag(String? handle) {
  // TODO: handle null or empty string safely
  return '@guest';
}

void main() {
  print(formatTag(null));
  print(formatTag('aria'));
}`,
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
        name: "Interpolates non-empty handle",
        input: "formatTag('aria')",
        expectedOutput: "@aria",
        requiredTokens: ["isEmpty", "@$"],
      },
    ],
  },
];

export const INITIAL_PROJECTS: ProjectTask[] = [
  {
    id: "prj-1",
    title: "Arena XP Tracker CLI",
    levelRange: "Level 1 • Dart",
    description:
      "Build a pure-Dart command-line XP and streak tracker using Maps, Sets, and null-safe parsers.",
    xpReward: 400,
    tags: ["Dart 3", "Collections", "Null Safety"],
    milestones: [
      { id: "m-1", label: "Model Player class with final/const fields", completed: true },
      { id: "m-2", label: "Implement switch expression for rank titles", completed: false },
      { id: "m-3", label: "Add null-safe command parser", completed: false },
    ],
  },
  {
    id: "prj-2",
    title: "Neon Counter & Mission Card",
    levelRange: "Level 4–5 • Flutter UI",
    description:
      "Craft a responsive dark-mode Flutter widget tree with const optimization and stateful animations.",
    xpReward: 600,
    tags: ["StatelessWidget", "StatefulWidget", "LayoutBuilder"],
    milestones: [
      { id: "m-4", label: "Build const MissionTile widget", completed: false },
      { id: "m-5", label: "Wire animated progress bar", completed: false },
    ],
  },
];
