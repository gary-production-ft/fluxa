import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/config/app_flavor.dart';
import '../../core/network/api_repository.dart';

final appConfigProvider = Provider<AppConfig>((ref) => AppConfig.fromEnv());

final apiRepositoryProvider = Provider<ApiRepository>(
  (ref) => ApiRepository(config: ref.watch(appConfigProvider)),
);

final localeProvider = StateProvider<Locale>((ref) => const Locale('en'));
final isOfflineModeProvider = StateProvider<bool>((ref) => false);
final queuedCountProvider = StateProvider<int>((ref) => 0);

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

  void resetForSignOut() {
    state = ArenaUser.initial();
  }
}

final userProvider = StateNotifierProvider<UserNotifier, ArenaUser>(
  (ref) => UserNotifier(),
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
  ],
);
