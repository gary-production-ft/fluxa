// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Arabic (`ar`).
class AppLocalizationsAr extends AppLocalizations {
  AppLocalizationsAr([String locale = 'ar']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'تعلّم. برمج. نافس.';

  @override
  String get navDashboard => 'الرئيسية';

  @override
  String get navRoadmap => 'المسار';

  @override
  String get navPlayground => 'المحرر';

  @override
  String get navCompete => 'المنافسة';

  @override
  String get navProfile => 'الملف';

  @override
  String get signIn => 'تسجيل الدخول';

  @override
  String get signUp => 'إنشاء حساب';

  @override
  String get enterArena => 'دخول الساحة';

  @override
  String get offlineBanner => 'وضع عدم الاتصال — الإجابات في قائمة المزامنة';

  @override
  String get syncNow => 'مزامنة الآن';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'سلسلة $count أيام',
      one: 'سلسلة يوم واحد',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'المهمة التالية الموصى بها';

  @override
  String get startLesson => 'ابدأ الدرس';

  @override
  String get practiceArena => 'ساحة التدريب';

  @override
  String get bossBattle => 'معركة الزعيم';

  @override
  String get mistakeNotebook => 'دفتر الأخطاء';

  @override
  String get revisionMode => 'وضع المراجعة';

  @override
  String get language => 'اللغة';

  @override
  String get exportData => 'تصدير بياناتي (GDPR)';

  @override
  String get deleteAccount => 'حذف الحساب';

  @override
  String get checkAnswer => 'تحقق من الإجابة';

  @override
  String get nextQuestion => 'السؤال التالي';

  @override
  String get runCode => 'تشغيل كود Dart';

  @override
  String correctFeedback(int xp) {
    return 'إجابة صحيحة! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'تم الحفظ في دفتر الأخطاء';
}
