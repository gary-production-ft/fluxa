// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Hindi (`hi`).
class AppLocalizationsHi extends AppLocalizations {
  AppLocalizationsHi([String locale = 'hi']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'सीखें. कोड करें. जीतें.';

  @override
  String get navDashboard => 'डैशबोर्ड';

  @override
  String get navRoadmap => 'रोडमैप';

  @override
  String get navPlayground => 'प्लेग्राउंड';

  @override
  String get navCompete => 'लीडरबोर्ड';

  @override
  String get navProfile => 'प्रोफ़ाइल';

  @override
  String get signIn => 'साइन इन';

  @override
  String get signUp => 'साइन अप';

  @override
  String get enterArena => 'एरीना में प्रवेश करें';

  @override
  String get offlineBanner => 'ऑफ़लाइन मोड — उत्तर सिंक के लिए कतार में हैं';

  @override
  String get syncNow => 'अभी सिंक करें';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count दिनों की स्ट्रीक',
      one: '1 दिन की स्ट्रीक',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'अगला अनुशंसित कार्य';

  @override
  String get startLesson => 'पाठ शुरू करें';

  @override
  String get practiceArena => 'अभ्यास एरीना';

  @override
  String get bossBattle => 'बॉस बैटल';

  @override
  String get mistakeNotebook => 'गलती नोटबुक';

  @override
  String get revisionMode => 'रिवीजन मोड';

  @override
  String get language => 'भाषा';

  @override
  String get exportData => 'डेटा निर्यात करें (GDPR)';

  @override
  String get deleteAccount => 'खाता हटाएं';

  @override
  String get checkAnswer => 'उत्तर जांचें';

  @override
  String get nextQuestion => 'अगला प्रश्न';

  @override
  String get runCode => 'डार्ट कोड चलाएं';

  @override
  String correctFeedback(int xp) {
    return 'सही! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'गलती नोटबुक में सहेजा गया';
}
