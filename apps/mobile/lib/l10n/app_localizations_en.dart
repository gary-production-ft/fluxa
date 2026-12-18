// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'Learn. Code. Compete.';

  @override
  String get navDashboard => 'Dashboard';

  @override
  String get navRoadmap => 'Roadmap';

  @override
  String get navPlayground => 'Playground';

  @override
  String get navCompete => 'Compete';

  @override
  String get navProfile => 'Profile';

  @override
  String get signIn => 'Sign In';

  @override
  String get signUp => 'Sign Up';

  @override
  String get enterArena => 'Enter Arena';

  @override
  String get offlineBanner => 'Offline Mode — Attempts queued for sync';

  @override
  String get syncNow => 'Sync Now';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count days streak',
      one: '1 day streak',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'Next Recommended Task';

  @override
  String get startLesson => 'Start Lesson';

  @override
  String get practiceArena => 'Practice Arena';

  @override
  String get bossBattle => 'Boss Battle';

  @override
  String get mistakeNotebook => 'Mistake Notebook';

  @override
  String get revisionMode => 'Revision Mode';

  @override
  String get language => 'Language';

  @override
  String get exportData => 'Export My Data (GDPR)';

  @override
  String get deleteAccount => 'Delete Account';

  @override
  String get checkAnswer => 'Check Answer';

  @override
  String get nextQuestion => 'Next Question';

  @override
  String get runCode => 'Run Dart Code';

  @override
  String correctFeedback(int xp) {
    return 'Correct! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'Saved to Mistake Notebook';
}
