import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/config/app_flavor.dart';
import '../../core/network/api_repository.dart';

final appConfigProvider = Provider<AppConfig>((ref) => AppConfig.fromEnv());

final apiRepositoryProvider = Provider<ApiRepository>(
  (ref) => ApiRepository(config: ref.watch(appConfigProvider)),
);

final localeProvider = StateProvider<Locale>((ref) => const Locale('en'));
final themeModeProvider = StateProvider<ThemeMode>((ref) => ThemeMode.dark);
final fluxCosmeticProvider =
    StateProvider<FluxCosmetic>((ref) => FluxCosmetic.none);
final leaderboardOptOutProvider = StateProvider<bool>((ref) => false);
final isOfflineModeProvider = StateProvider<bool>((ref) => false);
final queuedCountProvider = StateProvider<int>((ref) => 0);

class DailyMissionItem {
  final String id;
  final String title;
  final int progress;
  final int target;
  final int xpReward;

  const DailyMissionItem({
    required this.id,
    required this.title,
    required this.progress,
    required this.target,
    required this.xpReward,
  });

  bool get completed => progress >= target;

  DailyMissionItem copyWith({int? progress}) => DailyMissionItem(
        id: id,
        title: title,
        progress: progress ?? this.progress,
        target: target,
        xpReward: xpReward,
      );
}

class TopicLessonContent {
  final String topicId;
  final String title;
  final String heading;
  final String body;
  final String codeSnippet;
  final String predictPrompt;
  final String predictCode;
  final List<String> predictOptions;
  final int predictCorrectIndex;
  final String predictExplanation;

  const TopicLessonContent({
    required this.topicId,
    required this.title,
    required this.heading,
    required this.body,
    required this.codeSnippet,
    required this.predictPrompt,
    required this.predictCode,
    required this.predictOptions,
    required this.predictCorrectIndex,
    required this.predictExplanation,
  });
}

class UserNotifier extends StateNotifier<ArenaUser> {
  UserNotifier() : super(ArenaUser.initial());

  void addXp(int delta) {
    if (delta <= 0) return;
    var xp = state.xp + delta;
    var level = state.level;
    var next = state.xpToNextLevel;
    while (xp >= next) {
      xp -= next;
      level += 1;
      next = (next * 1.25).round();
    }
    state = state.copyWith(
      xp: xp,
      level: level,
      xpToNextLevel: next,
      masteryPercent: (state.masteryPercent + 5).clamp(0, 100),
    );
  }

  void completeOnboarding(String name) {
    state = state.copyWith(name: name, onboardingCompleted: true);
  }

  void applyAuthenticatedUser(ArenaUser user) {
    state = user;
  }

  void resetForSignOut() {
    state = ArenaUser.initial();
  }
}

final userProvider = StateNotifierProvider<UserNotifier, ArenaUser>(
  (ref) => UserNotifier(),
);

final missionsProvider = StateProvider<List<DailyMissionItem>>(
  (ref) => const [
    DailyMissionItem(
      id: 'm1',
      title: 'Complete 1 Concept Lesson',
      progress: 1,
      target: 1,
      xpReward: 50,
    ),
    DailyMissionItem(
      id: 'm2',
      title: 'Solve 3 Practice Questions',
      progress: 1,
      target: 3,
      xpReward: 75,
    ),
    DailyMissionItem(
      id: 'm3',
      title: 'Review 1 Mistake Notebook Entry',
      progress: 0,
      target: 1,
      xpReward: 60,
    ),
  ],
);

final mistakesProvider = StateProvider<List<MistakeRecord>>(
  (ref) => const [
    MistakeRecord(
      id: 'mst-1',
      topicTitle: 'Variables, Data Types & Operators',
      questionPrompt: 'Which keyword creates a compile-time constant in Dart?',
      userAnswer: 'final',
      correctAnswer: 'const',
      explanation:
          '`const` creates a compile-time constant; `final` is evaluated at runtime.',
    ),
  ],
);

final topicLessonsProvider = Provider<Map<String, TopicLessonContent>>(
  (ref) => const {
    'dev-flutter-doctor': TopicLessonContent(
      topicId: 'dev-flutter-doctor',
      title: 'Flutter SDK & Doctor',
      heading: '1. Verifying Your Toolchain',
      body:
          'Run `flutter doctor -v` to inspect Android SDK, Xcode, Chrome, and connected devices. Every Flutter project starts in `lib/main.dart` with `pubspec.yaml` managing dependencies.',
      codeSnippet:
          "flutter doctor -v\nflutter create my_app\nflutter run -d <device_id>",
      predictPrompt: 'Which file declares dependencies and assets in a Flutter project?',
      predictCode: 'name: fluxa_app\ndependencies:\n  flutter:\n    sdk: flutter',
      predictOptions: ['main.dart', 'pubspec.yaml', 'build.gradle'],
      predictCorrectIndex: 1,
      predictExplanation:
          '`pubspec.yaml` is the manifest for packages, fonts, and asset bundles.',
    ),
    'dart-variables-types': TopicLessonContent(
      topicId: 'dart-variables-types',
      title: 'Variables, Data Types & Operators',
      heading: '1. Type Inference vs. final & const',
      body:
          'Dart is statically typed. `var` locks the inferred type at initialization. `final` is assigned once at runtime, while `const` is canonicalized at compile time.',
      codeSnippet:
          "const maxPlayers = 15;\nfinal loginAt = DateTime.now();\nvar app = 'Fluxa';",
      predictPrompt: 'What happens when this Dart snippet compiles?',
      predictCode: 'var score = 10;\nscore = 10.5;\nprint(score);',
      predictOptions: [
        'Prints 10.5',
        'Compile-time error: double cannot be assigned to int',
        'Runtime exception',
      ],
      predictCorrectIndex: 1,
      predictExplanation:
          'Because `score` was initialized with `10`, `var` inferred `int`, rejecting `10.5`.',
    ),
    'dart-conditions-loops': TopicLessonContent(
      topicId: 'dart-conditions-loops',
      title: 'Conditions, Switch & Loops',
      heading: '1. Dart 3 Switch Expressions',
      body:
          'Dart 3 switch expressions are exhaustive and return values directly without `break` boilerplate. Relational patterns (`>= 85`) and wildcards (`_`) keep branching concise.',
      codeSnippet:
          "String tier(int xp) => switch (xp) {\n  >= 1000 => 'Pro',\n  >= 500 => 'Explorer',\n  _ => 'Initiate',\n};",
      predictPrompt: 'What does `tier(650)` return?',
      predictCode: 'print(tier(650));',
      predictOptions: ['Pro', 'Explorer', 'Initiate'],
      predictCorrectIndex: 1,
      predictExplanation:
          '650 is not >= 1000, so it matches `>= 500` and returns `Explorer`.',
    ),
    'dart-collections': TopicLessonContent(
      topicId: 'dart-collections',
      title: 'Lists, Sets & Maps',
      heading: '1. Collection-if & Spread Operators',
      body:
          'Dart lets you embed `if`, `for`, and `...` spread directly inside `List`, `Set`, and `Map` literals. Note that `{}` without a type argument creates a `Map`, not a `Set`.',
      codeSnippet:
          "final tags = <String>{'dart', 'flutter'};\nfinal menu = ['Home', if (isPro) 'Pro'];",
      predictPrompt: 'What is `items.length`?',
      predictCode: "final items = <String>{'dart', 'flutter', 'dart'};\nprint(items.length);",
      predictOptions: ['3', '2', '1'],
      predictCorrectIndex: 1,
      predictExplanation:
          'A `Set<String>` deduplicates elements, so length is 2.',
    ),
    'dart-functions-null-safety': TopicLessonContent(
      topicId: 'dart-functions-null-safety',
      title: 'Functions & Sound Null Safety',
      heading: '1. Named Parameters & Null-Aware Operators',
      body:
          'Types are non-nullable by default. Append `?` to allow `null`, use `??` for safe fallbacks, `?.` for null-safe access, and `required` for mandatory named parameters.',
      codeSnippet:
          "String badge({required int xp}) => '+\$xp XP';\nfinal label = nickname ?? 'Guest';",
      predictPrompt: 'What does this print?',
      predictCode: "String? title;\nprint(title?.toUpperCase() ?? 'NO TITLE');",
      predictOptions: ['null', 'NO TITLE', 'Throws error'],
      predictCorrectIndex: 1,
      predictExplanation:
          '`title?.toUpperCase()` evaluates to `null`, and `??` falls back to `NO TITLE`.',
    ),
  },
);

final seedQuestionsProvider = Provider<List<ArenaQuestion>>(
  (ref) => const [
    ArenaQuestion(
      id: 'q-vt-1',
      topicId: 'dart-variables-types',
      type: 'mcq',
      difficulty: 'easy',
      prompt: 'Which keyword creates a compile-time constant in Dart?',
      options: ['var', 'final', 'const', 'late'],
      correctIndex: 2,
      hint: 'Flutter uses this to canonicalize immutable widgets.',
      explanation:
          '`const` creates a compile-time constant; `final` is runtime.',
      xpValue: 25,
    ),
    ArenaQuestion(
      id: 'q-vt-2',
      topicId: 'dart-variables-types',
      type: 'predict_output',
      difficulty: 'easy',
      prompt: 'What does this Dart snippet print?',
      code:
          "void main() {\n  const xp = 50;\n  final bonus = xp * 2;\n  print('Total: \$bonus');\n}",
      options: ['Total: 50', 'Total: 100', 'Total: \$bonus', 'Compile error'],
      correctIndex: 1,
      hint: 'String interpolation evaluates \$bonus.',
      explanation: 'xp is 50 and bonus is 100, printing Total: 100.',
      xpValue: 25,
    ),
    ArenaQuestion(
      id: 'q-vt-3',
      topicId: 'dart-variables-types',
      type: 'conceptual',
      difficulty: 'medium',
      prompt:
          'What is the output of truncating integer division `7 ~/ 2` in Dart?',
      options: ['3.5', '3', '4', 'Compile error'],
      correctIndex: 1,
      hint: '~/ truncates toward zero.',
      explanation: '7 ~/ 2 evaluates to integer 3.',
      xpValue: 30,
    ),
    ArenaQuestion(
      id: 'q-cl-1',
      topicId: 'dart-conditions-loops',
      type: 'mcq',
      difficulty: 'easy',
      prompt: 'Which loop always executes its body at least once?',
      options: ['for', 'while', 'do-while', 'for-in'],
      correctIndex: 2,
      hint: 'The condition is evaluated at the end.',
      explanation: '`do { ... } while (cond);` runs once before checking `cond`.',
      xpValue: 25,
    ),
    ArenaQuestion(
      id: 'q-col-1',
      topicId: 'dart-collections',
      type: 'mcq',
      difficulty: 'easy',
      prompt: 'What type does `final x = {};` create in Dart?',
      options: ['Set<dynamic>', 'List<dynamic>', 'Map<dynamic, dynamic>', 'Error'],
      correctIndex: 2,
      hint: 'Empty braces default to a key-value structure.',
      explanation: 'Use `<String>{}` for an empty Set; `{}` is a Map.',
      xpValue: 25,
    ),
    ArenaQuestion(
      id: 'q-fn-1',
      topicId: 'dart-functions-null-safety',
      type: 'mcq',
      difficulty: 'medium',
      prompt: 'Which operator returns the right operand only when the left is `null`?',
      options: ['?.', '??', '!', '=>'],
      correctIndex: 1,
      hint: 'Known as the if-null / null-coalescing operator.',
      explanation: '`a ?? b` returns `a` if non-null, otherwise `b`.',
      xpValue: 30,
    ),
  ],
);
