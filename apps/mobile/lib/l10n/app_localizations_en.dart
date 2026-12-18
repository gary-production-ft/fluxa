// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'Fluxa';

  @override
  String get tagline => 'Learn. Code. Compete.';

  @override
  String get navDashboard => 'Today';

  @override
  String get navRoadmap => 'Path';

  @override
  String get navPlayground => 'Lab';

  @override
  String get navCompete => 'Ranks';

  @override
  String get navProfile => 'Profile';

  @override
  String get signIn => 'Sign In';

  @override
  String get signUp => 'Create Account';

  @override
  String get enterArena => 'Continue to Today';

  @override
  String get offlineBanner =>
      'Offline mode — attempts are saved locally and sync automatically';

  @override
  String get syncNow => 'Sync Queue';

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
  String get nextTask => 'Up Next in Your Track';

  @override
  String get startLesson => 'Read Concept';

  @override
  String get practiceArena => 'Start Practice';

  @override
  String get bossBattle => 'Challenge Guardian';

  @override
  String get mistakeNotebook => 'Review Mistakes';

  @override
  String get revisionMode => 'Spaced Review';

  @override
  String get language => 'Display Language';

  @override
  String get exportData => 'Download My Data (GDPR)';

  @override
  String get deleteAccount => 'Delete Account';

  @override
  String get checkAnswer => 'Verify Answer';

  @override
  String get nextQuestion => 'Continue';

  @override
  String get runCode => 'Run & Verify';

  @override
  String correctFeedback(int xp) {
    return 'Exact match · +$xp XP';
  }

  @override
  String get incorrectFeedback => 'Added to Review Queue';
}
