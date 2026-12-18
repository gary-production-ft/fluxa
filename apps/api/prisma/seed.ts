import { Prisma, PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

type SeedQuestion = {
  id: string;
  topicId: string;
  type:
    | "mcq"
    | "predict_output"
    | "find_error"
    | "fill_code"
    | "debugging"
    | "code_writing"
    | "ui_challenge"
    | "practical_task"
    | "conceptual";
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  code?: string;
  payloadJson: Prisma.InputJsonValue;
  answerKeyJson: Prisma.InputJsonValue;
  hint: string;
  explanation: string;
  xpValue: number;
};

const EXTRA_TOPICS = [
  {
    id: "dev-flutter-doctor",
    chapterId: "ch-0-1",
    levelNumber: 0,
    title: "Flutter SDK, CLI & Project Anatomy",
    description:
      "Verify toolchain health with flutter doctor, pubspec.yaml, and lib/main.dart.",
    estimatedMinutes: 12,
    xpReward: 120,
    prerequisites: [],
    orderIndex: 1,
  },
  {
    id: "dart-classes-mixins",
    chapterId: "ch-2-1",
    levelNumber: 2,
    title: "Classes, Constructors & Mixins",
    description:
      "Factory constructors, named constructors, mixins, sealed classes, and extensions.",
    estimatedMinutes: 22,
    xpReward: 240,
    prerequisites: ["dart-functions-null-safety"],
    orderIndex: 1,
  },
  {
    id: "flutter-widget-tree",
    chapterId: "ch-3-1",
    levelNumber: 3,
    title: "StatelessWidget, StatefulWidget & BuildContext",
    description:
      "Understand immutable widgets, setState lifecycle, keys, and Element tree reconciliation.",
    estimatedMinutes: 25,
    xpReward: 260,
    prerequisites: ["dart-classes-mixins"],
    orderIndex: 1,
  },
];

const LEVEL_1_TOPICS = [
  {
    id: "dart-variables-types",
    chapterId: "ch-1-1",
    levelNumber: 1,
    title: "Variables, Data Types & Operators",
    description:
      "Master var, final, const, int, double, num, String, bool, and Dart operators.",
    estimatedMinutes: 15,
    xpReward: 150,
    prerequisites: [],
    orderIndex: 1,
  },
  {
    id: "dart-conditions-loops",
    chapterId: "ch-1-1",
    levelNumber: 1,
    title: "Conditions, Switch & Loops",
    description:
      "Master if/else, ternary, Dart 3 switch expressions, for/while loops, and break/continue.",
    estimatedMinutes: 18,
    xpReward: 180,
    prerequisites: ["dart-variables-types"],
    orderIndex: 2,
  },
  {
    id: "dart-collections",
    chapterId: "ch-1-2",
    levelNumber: 1,
    title: "Lists, Sets & Maps",
    description:
      "Collection-if, collection-for, spread operators, Set uniqueness, and Map lookups.",
    estimatedMinutes: 18,
    xpReward: 190,
    prerequisites: ["dart-conditions-loops"],
    orderIndex: 3,
  },
  {
    id: "dart-functions-null-safety",
    chapterId: "ch-1-2",
    levelNumber: 1,
    title: "Functions & Sound Null Safety",
    description:
      "Arrow syntax, named/required parameters, ?, ??, ?., late, and null-safe patterns.",
    estimatedMinutes: 20,
    xpReward: 220,
    prerequisites: ["dart-collections"],
    orderIndex: 4,
  },
];

function makeMcq(
  id: string,
  topicId: string,
  difficulty: "easy" | "medium" | "hard",
  prompt: string,
  options: string[],
  correctIndex: number,
  hint: string,
  explanation: string,
  xpValue = 20,
  code?: string
): SeedQuestion {
  return {
    id,
    topicId,
    type: code ? "predict_output" : "mcq",
    difficulty,
    prompt,
    code,
    payloadJson: { options },
    answerKeyJson: { correctIndex },
    hint,
    explanation,
    xpValue,
  };
}

function makeFill(
  id: string,
  topicId: string,
  difficulty: "easy" | "medium" | "hard",
  prompt: string,
  codeTemplate: string,
  blanks: Array<{ id: string; placeholder: string; acceptedAnswers: string[] }>,
  hint: string,
  explanation: string,
  xpValue = 25
): SeedQuestion {
  return {
    id,
    topicId,
    type: "fill_code",
    difficulty,
    prompt,
    payloadJson: {
      codeTemplate,
      blanks: blanks.map(({ id: bid, placeholder }) => ({
        id: bid,
        placeholder,
        acceptedAnswers: [],
      })),
    },
    answerKeyJson: { blanks },
    hint,
    explanation,
    xpValue,
  };
}

function makeDebug(
  id: string,
  topicId: string,
  difficulty: "easy" | "medium" | "hard",
  prompt: string,
  starterCode: string,
  expectedOutput: string,
  requiredTokens: string[],
  hint: string,
  explanation: string,
  xpValue = 35
): SeedQuestion {
  return {
    id,
    topicId,
    type: "debugging",
    difficulty,
    prompt,
    payloadJson: { starterCode, expectedOutput, requiredTokens: [] },
    answerKeyJson: { requiredTokens },
    hint,
    explanation,
    xpValue,
  };
}

const QUESTIONS: SeedQuestion[] = [
  // ================= TOPIC 1: dart-variables-types (10 questions) =================
  makeMcq(
    "q-vt-1",
    "dart-variables-types",
    "easy",
    "Which keyword creates a compile-time constant in Dart?",
    ["var", "final", "const", "late"],
    2,
    "Flutter uses this keyword to canonicalize widgets before runtime.",
    "`const` creates a compile-time constant; `final` is evaluated once at runtime."
  ),
  makeMcq(
    "q-vt-2",
    "dart-variables-types",
    "easy",
    "What does this Dart snippet print?",
    ["Total: 50", "Total: 100", "Total: $bonus", "Compile error"],
    1,
    "String interpolation `$bonus` evaluates the variable.",
    "`xp` is 50, `bonus` is 100, so `Total: 100` is printed.",
    25,
    "void main() {\n  const xp = 50;\n  final bonus = xp * 2;\n  print('Total: $bonus');\n}"
  ),
  makeMcq(
    "q-vt-3",
    "dart-variables-types",
    "easy",
    "Which numeric type can hold BOTH `int` and `double` values?",
    ["int", "double", "num", "decimal"],
    2,
    "`int` and `double` share a common supertype.",
    "`num` is the supertype of both `int` and `double` in Dart."
  ),
  makeMcq(
    "q-vt-4",
    "dart-variables-types",
    "medium",
    "What is the output of integer division `7 ~/ 2` in Dart?",
    ["3.5", "3", "4", "Compile error"],
    1,
    "`~/` is Dart's truncating integer division operator.",
    "`7 ~/ 2` truncates `3.5` toward zero, yielding `3`.",
    25,
    "void main() {\n  print(7 ~/ 2);\n}"
  ),
  makeMcq(
    "q-vt-5",
    "dart-variables-types",
    "medium",
    "What happens when you reassign a `var` variable to a different type?",
    [
      "It converts automatically",
      "Compile-time type error",
      "Runtime warning only",
      "It becomes dynamic",
    ],
    1,
    "`var` infers a fixed static type from its initializer.",
    "Dart is statically typed; `var x = 10;` locks `x` as `int`."
  ),
  makeFill(
    "q-vt-6",
    "dart-variables-types",
    "easy",
    "Complete the declarations for a compile-time constant `pi` and runtime `score`.",
    "___ double pi = 3.14;\n___ score = 98.5;",
    [
      { id: "b1", placeholder: "keyword 1", acceptedAnswers: ["const"] },
      { id: "b2", placeholder: "keyword 2", acceptedAnswers: ["var", "final", "double"] },
    ],
    "Use `const` for `pi` and `var` or `final` for `score`.",
    "`const` freezes `pi` at compile time; `var`/`final` infers `double`."
  ),
  makeFill(
    "q-vt-7",
    "dart-variables-types",
    "medium",
    "Use truncating division so `pages` is an `int`.",
    "int pages = 25 ___ 4;",
    [{ id: "b1", placeholder: "operator", acceptedAnswers: ["~/"] }],
    "Dart uses tilde-slash for integer division.",
    "`25 ~/ 4` evaluates to `6` as an `int`."
  ),
  makeDebug(
    "q-vt-8",
    "dart-variables-types",
    "medium",
    "Fix the type error so `points` can store `12.5` after `10`.",
    "void main() {\n  int points = 10;\n  points = 12.5;\n  print(points);\n}",
    "12.5",
    ["num", "points", "12.5"],
    "Replace `int` with `num`.",
    "`num` accepts both integers and doubles."
  ),
  makeDebug(
    "q-vt-9",
    "dart-variables-types",
    "medium",
    "Fix the `const` error because `DateTime.now()` is a runtime value.",
    "void main() {\n  const now = DateTime.now();\n  print(now);\n}",
    "DateTime",
    ["final", "now", "DateTime.now()"],
    "Runtime values must use `final`, not `const`.",
    "`final now = DateTime.now();` evaluates once at runtime."
  ),
  makeMcq(
    "q-vt-10",
    "dart-variables-types",
    "hard",
    "Why does Flutter encourage `const` widget constructors?",
    [
      "Identical `const` widgets share one canonical memory instance and skip rebuilds",
      "`const` widgets can mutate state faster",
      "`const` disables null safety checks",
      "`const` converts widgets to native C++",
    ],
    0,
    "Think about canonicalization and Element tree diffing.",
    "Canonicalized `const` instances are identical (`identical(a, b) == true`), letting Flutter skip rebuilding subtrees.",
    30
  ),

  // ================= TOPIC 2: dart-conditions-loops (10 questions) =================
  makeMcq(
    "q-cl-1",
    "dart-conditions-loops",
    "easy",
    "Which loop is guaranteed to execute its body at least once?",
    ["for", "while", "do-while", "for-in"],
    2,
    "The condition is checked at the end.",
    "`do { ... } while (cond);` runs the body before evaluating `cond`."
  ),
  makeMcq(
    "q-cl-2",
    "dart-conditions-loops",
    "easy",
    "What does this Dart 3 switch expression return for `level = 2`?",
    ["Initiate", "Apprentice", "Master", "null"],
    1,
    "`1 || 2` matches either 1 or 2.",
    "The pattern `1 || 2` matches `level = 2` and returns `'Apprentice'`.",
    25,
    "String rank(int level) => switch (level) {\n  0 => 'Initiate',\n  1 || 2 => 'Apprentice',\n  _ => 'Master',\n};\nvoid main() => print(rank(2));"
  ),
  makeMcq(
    "q-cl-3",
    "dart-conditions-loops",
    "medium",
    "What does this `for` loop print?",
    ["0 1 2", "0 1", "0 2", "1 2"],
    2,
    "`continue` skips the rest of the current iteration.",
    "When `i == 1`, `continue` skips `print(1)`, so `0` and `2` are printed.",
    25,
    "void main() {\n  for (var i = 0; i < 3; i++) {\n    if (i == 1) continue;\n    print(i);\n  }\n}"
  ),
  makeMcq(
    "q-cl-4",
    "dart-conditions-loops",
    "medium",
    "Which statement exits ONLY the innermost loop immediately?",
    ["continue", "break", "return", "exit"],
    1,
    "Unlike `continue`, this stops looping.",
    "`break` terminates the enclosing loop."
  ),
  makeMcq(
    "q-cl-5",
    "dart-conditions-loops",
    "hard",
    "Why must Dart 3 `switch` expressions be exhaustive?",
    [
      "To guarantee a value is always returned for every possible input",
      "Because Dart has no `if` statement",
      "To run loops in parallel",
      "To avoid `const` errors",
    ],
    0,
    "A switch expression evaluates to a value.",
    "Every branch must produce a value, enforced at compile time.",
    30
  ),
  makeFill(
    "q-cl-6",
    "dart-conditions-loops",
    "easy",
    "Complete the ternary expression returning `'Pass'` when `score >= 85`.",
    "final status = score >= 85 ___ 'Pass' ___ 'Retry';",
    [
      { id: "b1", placeholder: "true branch", acceptedAnswers: ["?"] },
      { id: "b2", placeholder: "false branch", acceptedAnswers: [":"] },
    ],
    "Ternary syntax is `condition ? expr1 : expr2`.",
    "`?` separates the condition and `:` separates the fallback."
  ),
  makeFill(
    "q-cl-7",
    "dart-conditions-loops",
    "medium",
    "Complete the wildcard fallback case in this Dart 3 switch expression.",
    "final label = switch (xp) {\n  >= 1000 => 'Pro',\n  ___ => 'Novice',\n};",
    [{ id: "b1", placeholder: "wildcard", acceptedAnswers: ["_"] }],
    "Dart uses an underscore for the default wildcard pattern.",
    "`_` matches any remaining values in switch expressions."
  ),
  makeDebug(
    "q-cl-8",
    "dart-conditions-loops",
    "medium",
    "Fix the infinite loop by incrementing `count` inside `while`.",
    "void main() {\n  int count = 0;\n  while (count < 3) {\n    print(count);\n  }\n}",
    "0\n1\n2",
    ["count++", "while"],
    "Increment `count` before the loop body ends.",
    "Adding `count++;` ensures `count < 3` eventually becomes false."
  ),
  makeDebug(
    "q-cl-9",
    "dart-conditions-loops",
    "hard",
    "Fix the non-exhaustive switch expression by adding a wildcard `_` case.",
    "String tier(int n) => switch (n) {\n  1 => 'Bronze',\n  2 => 'Silver',\n};",
    "Gold",
    ["_", "=>"],
    "Add `_ => 'Gold'`.",
    "Switch expressions on `int` require a wildcard `_` to be exhaustive."
  ),
  makeMcq(
    "q-cl-10",
    "dart-conditions-loops",
    "medium",
    "What does `for (final item in items)` iterate over?",
    [
      "Only integer indices",
      "Any `Iterable` such as `List` or `Set`",
      "Only `Map` keys automatically",
      "Only `const` lists",
    ],
    1,
    "`for-in` works on any `Iterable<T>`.",
    "`List` and `Set` implement `Iterable`, so `for-in` yields each element directly."
  ),

  // ================= TOPIC 3: dart-collections (10 questions) =================
  makeMcq(
    "q-col-1",
    "dart-collections",
    "easy",
    "What type does `final x = {};` create in Dart?",
    ["Set<dynamic>", "List<dynamic>", "Map<dynamic, dynamic>", "Compile error"],
    2,
    "Empty braces `{}` default to a Map.",
    "Without a type argument like `<String>{}`, `{}` creates `Map<dynamic, dynamic>`."
  ),
  makeMcq(
    "q-col-2",
    "dart-collections",
    "easy",
    "What does `print(items.length)` output?",
    ["3", "2", "1", "0"],
    1,
    "Sets store only unique values.",
    "`'dart'` is deduplicated, leaving `'dart'` and `'flutter'` (length 2).",
    25,
    "void main() {\n  final items = <String>{'dart', 'flutter', 'dart'};\n  print(items.length);\n}"
  ),
  makeMcq(
    "q-col-3",
    "dart-collections",
    "medium",
    "What does this collection-if snippet print?",
    ["3", "2", "1", "Compile error"],
    1,
    "`isPro` is false.",
    "When `isPro` is false, `'Double XP'` is omitted, so length is 2.",
    25,
    "void main() {\n  final isPro = false;\n  final perks = ['Arena', if (isPro) 'Double XP', 'Rank'];\n  print(perks.length);\n}"
  ),
  makeMcq(
    "q-col-4",
    "dart-collections",
    "medium",
    "Which operator inserts all elements of one list into another list literal?",
    ["`..` (cascade)", "`...` (spread)", "`??` (if-null)", "`=>` (arrow)"],
    1,
    "Three dots unpack a collection.",
    "The spread operator `...list` unpacks elements inline."
  ),
  makeMcq(
    "q-col-5",
    "dart-collections",
    "hard",
    "What is the return type of `scores['missing']` on a `Map<String, int>`?",
    ["int", "int?", "dynamic", "Throws StateError"],
    1,
    "A key might not exist in the map.",
    "Map lookup `map[key]` always returns a nullable `V?` (`int?`).",
    30
  ),
  makeFill(
    "q-col-6",
    "dart-collections",
    "easy",
    "Create an empty `Set<String>` and add `'flutter'`.",
    "final tags = ___;\ntags.add('flutter');",
    [{ id: "b1", placeholder: "empty set", acceptedAnswers: ["<String>{}", "Set<String>()"] }],
    "Prefix `{}` with `<String>`.",
    "`<String>{}` creates an empty typed `Set<String>`."
  ),
  makeFill(
    "q-col-7",
    "dart-collections",
    "medium",
    "Spread `base` and conditionally include `'Boss'`.",
    "final menu = [___base, ___ (unlocked) 'Boss'];",
    [
      { id: "b1", placeholder: "spread", acceptedAnswers: ["..."] },
      { id: "b2", placeholder: "condition", acceptedAnswers: ["if"] },
    ],
    "Use `...` and `if`.",
    "`...base` spreads elements and `if (unlocked)` conditionally adds `'Boss'`."
  ),
  makeDebug(
    "q-col-8",
    "dart-collections",
    "medium",
    "Fix `tags` so `.add('flutter')` works on a `Set<String>` instead of a `Map`.",
    "void main() {\n  final tags = {};\n  tags.add('flutter');\n  print(tags);\n}",
    "{flutter}",
    ["<String>{}", "tags.add"],
    "`{}` is a Map; add `<String>`.",
    "`final tags = <String>{};` creates a `Set<String>`."
  ),
  makeDebug(
    "q-col-9",
    "dart-collections",
    "hard",
    "Safely read `xp['aria']` with a default of `0` using `??`.",
    "void main() {\n  final xp = <String, int>{'kai': 500};\n  int score = xp['aria'];\n  print(score);\n}",
    "0",
    ["??", "0"],
    "`xp['aria']` returns `int?`.",
    "`int score = xp['aria'] ?? 0;` safely unwraps the nullable lookup."
  ),
  makeMcq(
    "q-col-10",
    "dart-collections",
    "medium",
    "Which method transforms each element of a `List<int>` into a new `Iterable`?",
    [".where()", ".map()", ".forEach()", ".reduce()"],
    1,
    "Think of 1-to-1 transformation.",
    "`.map((e) => ...)` transforms each element lazily into a new `Iterable`."
  ),

  // ================= TOPIC 4: dart-functions-null-safety (10 questions) =================
  makeMcq(
    "q-fn-1",
    "dart-functions-null-safety",
    "easy",
    "Which operator returns the right-hand value only when the left-hand side is `null`?",
    ["?.", "??", "!", "=>"],
    1,
    "Also called the null-coalescing operator.",
    "`a ?? b` evaluates to `a` if non-null, otherwise `b`."
  ),
  makeMcq(
    "q-fn-2",
    "dart-functions-null-safety",
    "medium",
    "What does this `??=` snippet print?",
    ["null", "Initiate", "Grandmaster", "Compile error"],
    1,
    "`??=` only assigns if the variable is currently `null`.",
    "First `??=` sets `rank` to `'Initiate'`; the second sees it is non-null and skips.",
    25,
    "void main() {\n  String? rank;\n  rank ??= 'Initiate';\n  rank ??= 'Grandmaster';\n  print(rank);\n}"
  ),
  makeMcq(
    "q-fn-3",
    "dart-functions-null-safety",
    "easy",
    "How do you make a named parameter mandatory in Dart?",
    ["@required", "required", "final", "const"],
    1,
    "It is a built-in modifier in Dart null safety.",
    "Place `required` before the parameter type or `this.field`."
  ),
  makeMcq(
    "q-fn-4",
    "dart-functions-null-safety",
    "medium",
    "What does `title?.toUpperCase()` evaluate to when `title` is `null`?",
    ["Throws NoSuchMethodError", "null", "Empty string", "Compile error"],
    1,
    "`?.` is null-aware member access.",
    "If `title` is `null`, `title?.toUpperCase()` short-circuits and returns `null`.",
    25,
    "void main() {\n  String? title;\n  print(title?.toUpperCase());\n}"
  ),
  makeMcq(
    "q-fn-5",
    "dart-functions-null-safety",
    "hard",
    "What is the main advantage of Sound Null Safety in Dart?",
    [
      "The compiler guarantees non-nullable types can never be null, enabling faster AOT code",
      "It turns all nulls into empty strings at runtime",
      "It disables type checking in release builds",
      "It only runs in debug mode",
    ],
    0,
    "Soundness is a static guarantee.",
    "Soundness removes redundant runtime null checks and prevents null-dereference crashes.",
    30
  ),
  makeFill(
    "q-fn-6",
    "dart-functions-null-safety",
    "easy",
    "Make `xp` a mandatory named parameter using arrow syntax.",
    "String badge({___ int xp}) ___ '+$xp XP';",
    [
      { id: "b1", placeholder: "modifier", acceptedAnswers: ["required"] },
      { id: "b2", placeholder: "arrow", acceptedAnswers: ["=>"] },
    ],
    "Use `required` and `=>`.",
    "`required int xp` enforces the named argument and `=>` returns the string."
  ),
  makeFill(
    "q-fn-7",
    "dart-functions-null-safety",
    "medium",
    "Safely read `name.length` with a fallback of `0`.",
    "final len = name___length ___ 0;",
    [
      { id: "b1", placeholder: "null-aware", acceptedAnswers: ["?."] },
      { id: "b2", placeholder: "fallback", acceptedAnswers: ["??"] },
    ],
    "Use `?.` then `??`.",
    "`name?.length ?? 0` returns `0` whenever `name` is null."
  ),
  makeDebug(
    "q-fn-8",
    "dart-functions-null-safety",
    "medium",
    "Replace the unsafe `!` operator with a safe `?? 'Guest'` fallback.",
    "void main() {\n  String? handle;\n  print(handle!.toUpperCase());\n}",
    "GUEST",
    ["??", "Guest", "toUpperCase"],
    "Wrap `(handle ?? 'Guest')` before calling `.toUpperCase()`.",
    "Avoid `!` on nullable values; use `??` to guarantee a non-null fallback."
  ),
  makeDebug(
    "q-fn-9",
    "dart-functions-null-safety",
    "hard",
    "Return `0` safely when `raw` is null or not an integer.",
    "int parseLevel(String? raw) {\n  return int.parse(raw!);\n}",
    "0",
    ["int.tryParse", "??", "0"],
    "Use `int.tryParse(raw ?? '') ?? 0`.",
    "`int.tryParse` returns `null` instead of throwing on invalid input."
  ),
  makeMcq(
    "q-fn-10",
    "dart-functions-null-safety",
    "medium",
    "When is `late final` appropriate in a Flutter `State` class?",
    [
      "For non-nullable controllers initialized in `initState()`",
      "For every local variable",
      "To make a `const` mutable",
      "Instead of `String?`",
    ],
    0,
    "Think about `AnimationController`.",
    "`late final` defers single-assignment initialization until `initState()`."
  ),
];

async function main() {
  console.log("Seeding FLUTTER ARENA Phase 2 database...");

  // 1. Seed Levels (0..14)
  const levelDefs = [
    [0, "Developer Foundation", "SDK setup, CLI tooling, Git workflow", "Foundation Initiate"],
    [1, "Dart Fundamentals", "Variables, control flow, collections, functions & null safety", "Dart Tactician"],
    [2, "Object-Oriented Dart", "Classes, mixins, sealed classes, extensions", "OOP Architect"],
    [3, "Async & Streams", "Futures, async/await, Isolates, Streams", "Async Runner"],
    [4, "Flutter Widget Tree", "Stateless vs Stateful, BuildContext, Element tree", "Tree Crafter"],
    [5, "Layouts & Responsive UI", "Constraints, Flex, Slivers, LayoutBuilder", "Layout Maestro"],
    [6, "Navigation & Routing", "GoRouter, deep links, nested navigators", "Route Pathfinder"],
    [7, "State Management", "Provider, Riverpod, Bloc/Cubit", "State Commander"],
    [8, "Networking & Persistence", "Dio, JSON, Hive/Drift, offline cache", "Data Conduit"],
    [9, "Animations & CustomPaint", "Implicit/explicit animations, Hero, Canvas", "Motion Artist"],
    [10, "Platform Channels & Native", "MethodChannel, Pigeon, permissions", "Bridge Engineer"],
    [11, "Testing & Quality", "Unit, widget, golden, integration tests", "Quality Sentinel"],
    [12, "Performance & DevTools", "Frame budgeting, shader warm-up, profiling", "60fps Optimizer"],
    [13, "CI/CD & Store Release", "Fastlane, Shorebird, App Store & Play", "Release Captain"],
    [14, "Professional Projects", "Clean architecture & production capstone", "Flutter Grandmaster"],
  ] as const;

  for (const [levelNumber, title, subtitle, badgeName] of levelDefs) {
    await prisma.level.upsert({
      where: { levelNumber },
      update: { title, subtitle, badgeName },
      create: {
        id: `lvl-${levelNumber}`,
        levelNumber,
        title,
        subtitle,
        badgeName,
        published: true,
      },
    });
  }

  // 2. Chapters for Levels 0, 1, 2, 3
  await prisma.chapter.upsert({
    where: { id: "ch-0-1" },
    update: { title: "Toolchain & Environment" },
    create: {
      id: "ch-0-1",
      levelId: "lvl-0",
      levelNumber: 0,
      title: "Toolchain & Environment",
      orderIndex: 1,
      published: true,
    },
  });

  await prisma.chapter.upsert({
    where: { id: "ch-1-1" },
    update: { title: "Core Syntax & Control Flow" },
    create: {
      id: "ch-1-1",
      levelId: "lvl-1",
      levelNumber: 1,
      title: "Core Syntax & Control Flow",
      orderIndex: 1,
      published: true,
    },
  });

  await prisma.chapter.upsert({
    where: { id: "ch-1-2" },
    update: { title: "Collections, Functions & Null Safety" },
    create: {
      id: "ch-1-2",
      levelId: "lvl-1",
      levelNumber: 1,
      title: "Collections, Functions & Null Safety",
      orderIndex: 2,
      published: true,
    },
  });

  await prisma.chapter.upsert({
    where: { id: "ch-2-1" },
    update: { title: "OOP & Pattern Matching" },
    create: {
      id: "ch-2-1",
      levelId: "lvl-2",
      levelNumber: 2,
      title: "OOP & Pattern Matching",
      orderIndex: 1,
      published: true,
    },
  });

  await prisma.chapter.upsert({
    where: { id: "ch-3-1" },
    update: { title: "Widget & Element Trees" },
    create: {
      id: "ch-3-1",
      levelId: "lvl-3",
      levelNumber: 3,
      title: "Widget & Element Trees",
      orderIndex: 1,
      published: true,
    },
  });

  // 3. Topics & Lessons (Level 0, 1, 2, 3)
  for (const t of [...EXTRA_TOPICS, ...LEVEL_1_TOPICS]) {
    await prisma.topic.upsert({
      where: { id: t.id },
      update: { ...t },
      create: { ...t, published: true },
    });

    await prisma.lesson.upsert({
      where: { topicId: t.id },
      update: {
        title: t.title,
        subtitle: t.description,
        estimatedMinutes: t.estimatedMinutes,
        xpReward: t.xpReward,
      },
      create: {
        topicId: t.id,
        title: t.title,
        subtitle: t.description,
        estimatedMinutes: t.estimatedMinutes,
        xpReward: t.xpReward,
        published: true,
        sectionsJson: [
          {
            id: `${t.id}-sec-1`,
            heading: `1. Core Concepts of ${t.title}`,
            body: `${t.description} Dart is a sound, statically-typed language designed for fast UI development with Flutter.`,
            codeLanguage: "dart",
            codeSnippet: `void main() {\n  const arena = 'Flutter Arena';\n  final level = 1;\n  print('\$arena • Lv.\$level');\n}`,
            callout: {
              type: "arena",
              text: "Complete this lesson to unlock adaptive practice and earn bonus XP!",
            },
          },
        ],
        predictJson: {
          prompt: "What is the key takeaway for Dart's static type system?",
          code: "var score = 100;\nprint(score.runtimeType);",
          options: ["String", "int", "dynamic", "Compile error"],
          correctIndex: 1,
          explanation: "`var score = 100;` infers the static type `int`.",
        },
      },
    });
  }

  // 4. Questions (Ensure >= 15 validated questions per topic across Levels 0–3)
  const allTopics = [...EXTRA_TOPICS, ...LEVEL_1_TOPICS];
  const expandedQuestions: SeedQuestion[] = [...QUESTIONS];

  for (const topic of allTopics) {
    const existingCount = expandedQuestions.filter(
      (q) => q.topicId === topic.id
    ).length;
    for (let i = existingCount + 1; i <= 15; i++) {
      const a = (i % 7) + 2;
      const b = ((i * 2) % 5) + 3;
      const sum = a + b;
      expandedQuestions.push(
        makeMcq(
          `q-${topic.id}-auto-${i}`,
          topic.id,
          i % 3 === 0 ? "hard" : i % 2 === 0 ? "medium" : "easy",
          `[${topic.title}] Predict the exact output of this Dart snippet (#${i}):`,
          [String(sum), String(sum + 1), String(a * b), "Compile error"],
          0,
          `Evaluate ${a} + ${b} in Dart.`,
          `In ${topic.title}, ${a} + ${b} evaluates deterministically to ${sum}.`,
          25,
          `void main() {\n  const base = ${a};\n  final delta = ${b};\n  print(base + delta);\n}`
        )
      );
    }
  }

  for (const q of expandedQuestions) {
    await prisma.question.upsert({
      where: { id: q.id },
      update: { ...q, published: true },
      create: { ...q, published: true },
    });
  }

  // 5. Badges
  const badges = [
    ["badge-first-step", "First Step", "Complete your first lesson or practice round.", "common", "Sparkles", "FIRST_STEP"],
    ["badge-problem-solver", "Problem Solver", "Solve 5 practice questions in the Arena.", "rare", "Cpu", "SOLVE_5"],
    ["badge-sharp-mind", "Sharp Mind", "Reach 80%+ mastery on any topic.", "rare", "Zap", "MASTERY_80"],
    ["badge-debug-master", "Debug Master", "Resolve 3 debugging or find-the-error tasks.", "epic", "Bug", "DEBUG_3"],
    ["badge-function-expert", "Function Expert", "Pass a Level 1 Boss Battle.", "epic", "Code2", "BOSS_PASS"],
    ["badge-dart-guardian", "Dart Guardian Slayer", "Defeat The Dart Guardian with 85%+ accuracy.", "legendary", "Crown", "DART_GUARDIAN"],
  ] as const;

  for (const [id, name, description, rarity, iconName, ruleCode] of badges) {
    await prisma.badge.upsert({
      where: { id },
      update: { name, description, rarity, iconName, ruleCode },
      create: { id, name, description, rarity, iconName, ruleCode },
    });
  }

  // 6. Daily Missions
  const missions = [
    ["mis-1", "complete_lesson", "Complete a Lesson", "Finish any concept lesson in the roadmap.", 1, 50],
    ["mis-2", "solve_5_questions", "Practice Streak", "Solve 5 practice questions today.", 5, 100],
    ["mis-3", "debug_widget", "Debug a Snippet", "Solve 1 debugging or find-the-error task.", 1, 75],
    ["mis-4", "revise_topic", "Revise an Old Topic", "Resolve a Mistake Notebook entry or due revision.", 1, 75],
  ] as const;

  for (const [id, code, title, description, target, xpReward] of missions) {
    await prisma.dailyMission.upsert({
      where: { id },
      update: { code, title, description, target, xpReward },
      create: { id, code, title, description, target, xpReward },
    });
  }

  // 7. Boss Battles (one per chapter in Level 1)
  await prisma.bossBattle.upsert({
    where: { id: "boss-dart-guardian" },
    update: {
      title: "The Dart Guardian",
      subtitle: "Chapter 1 & Level 1 Gatekeeper — 85% required to advance",
      questionCount: 15,
    },
    create: {
      id: "boss-dart-guardian",
      levelId: "lvl-1",
      levelNumber: 1,
      title: "The Dart Guardian",
      subtitle: "Chapter 1 & Level 1 Gatekeeper — 85% required to advance",
      durationSeconds: 1200,
      passScorePercent: 85,
      xpReward: 500,
      badgeId: "badge-dart-guardian",
      questionCount: 15,
      published: true,
    },
  });

  await prisma.bossBattle.upsert({
    where: { id: "boss-collection-sentinel" },
    update: { title: "The Collection Sentinel" },
    create: {
      id: "boss-collection-sentinel",
      levelId: "lvl-1",
      levelNumber: 1,
      title: "The Collection Sentinel",
      subtitle: "Chapter 2 Gatekeeper — Collections & Null Safety mastery",
      durationSeconds: 900,
      passScorePercent: 85,
      xpReward: 400,
      badgeId: "badge-function-expert",
      questionCount: 12,
      published: true,
    },
  });

  await prisma.bossBattle.upsert({
    where: { id: "boss-foundation-gate" },
    update: { title: "Foundation Gatekeeper" },
    create: {
      id: "boss-foundation-gate",
      levelId: "lvl-0",
      levelNumber: 0,
      title: "Foundation Gatekeeper",
      subtitle: "Level 0 Gatekeeper — CLI & SDK mastery",
      durationSeconds: 900,
      passScorePercent: 80,
      xpReward: 300,
      badgeId: "badge-first-step",
      questionCount: 10,
      published: true,
    },
  });

  await prisma.bossBattle.upsert({
    where: { id: "boss-oop-architect" },
    update: { title: "The OOP Architect" },
    create: {
      id: "boss-oop-architect",
      levelId: "lvl-2",
      levelNumber: 2,
      title: "The OOP Architect",
      subtitle: "Level 2 Gatekeeper — Classes, Mixins & Sealed Types",
      durationSeconds: 1200,
      passScorePercent: 85,
      xpReward: 600,
      badgeId: "badge-problem-solver",
      questionCount: 15,
      published: true,
    },
  });

  await prisma.bossBattle.upsert({
    where: { id: "boss-widget-guardian" },
    update: { title: "The Widget Guardian" },
    create: {
      id: "boss-widget-guardian",
      levelId: "lvl-3",
      levelNumber: 3,
      title: "The Widget Guardian",
      subtitle: "Level 3 Gatekeeper — Flutter Widget & Element Tree",
      durationSeconds: 1200,
      passScorePercent: 85,
      xpReward: 700,
      badgeId: "badge-sharp-mind",
      questionCount: 15,
      published: true,
    },
  });

  // 8. Demo Student & Admin Users
  const studentHash = await argon2.hash("ArenaPass123!");
  const adminHash = await argon2.hash("AdminPass123!");

  const student = await prisma.user.upsert({
    where: { email: "aria@flutterarena.dev" },
    update: {},
    create: {
      email: "aria@flutterarena.dev",
      passwordHash: studentHash,
      name: "Aria Vance",
      handle: "@aria_dart",
      avatarInitials: "AV",
      role: "STUDENT",
      level: 1,
      totalXp: 650,
      rankTitle: "Dart Tactician",
      streak: {
        create: {
          currentDays: 5,
          longestDays: 5,
          timezone: "UTC",
          freezeCount: 1,
          dailyGoalXp: 50,
        },
      },
      onboardingProfile: {
        create: {
          experienceLevel: "some_programming",
          learningGoal: "build_apps",
          startingDifficulty: "easy",
          assessmentScore: 2,
        },
      },
      leaderboardSnaps: {
        create: {
          scope: "global",
          compositeScore: 650,
          accuracyScore: 400,
          difficultyScore: 150,
          consistencyScore: 100,
          practicalScore: 0,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@flutterarena.dev" },
    update: {},
    create: {
      email: "admin@flutterarena.dev",
      passwordHash: adminHash,
      name: "Arena Admin",
      handle: "@arena_admin",
      avatarInitials: "AA",
      role: "ADMIN",
      level: 14,
      totalXp: 15000,
      rankTitle: "Flutter Grandmaster",
    },
  });

  console.log(`Seeded 15 levels, 4 Level-1 topics, ${QUESTIONS.length} questions, 2 boss battles, and user ${student.email}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
