// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Indonesian (`id`).
class AppLocalizationsId extends AppLocalizations {
  AppLocalizationsId([String locale = 'id']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'Belajar. Kode. Kompetisi.';

  @override
  String get navDashboard => 'Dasbor';

  @override
  String get navRoadmap => 'Peta';

  @override
  String get navPlayground => 'Playground';

  @override
  String get navCompete => 'Kompetisi';

  @override
  String get navProfile => 'Profil';

  @override
  String get signIn => 'Masuk';

  @override
  String get signUp => 'Daftar';

  @override
  String get enterArena => 'Masuk Arena';

  @override
  String get offlineBanner => 'Mode Offline — Jawaban dalam antrean sinkron';

  @override
  String get syncNow => 'Sinkronkan';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Streak $count hari',
      one: 'Streak 1 hari',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'Tugas Berikutnya';

  @override
  String get startLesson => 'Mulai Pelajaran';

  @override
  String get practiceArena => 'Arena Latihan';

  @override
  String get bossBattle => 'Pertarungan Bos';

  @override
  String get mistakeNotebook => 'Buku Kesalahan';

  @override
  String get revisionMode => 'Mode Revisi';

  @override
  String get language => 'Bahasa';

  @override
  String get exportData => 'Ekspor Data (GDPR)';

  @override
  String get deleteAccount => 'Hapus Akun';

  @override
  String get checkAnswer => 'Periksa';

  @override
  String get nextQuestion => 'Pertanyaan Berikutnya';

  @override
  String get runCode => 'Jalankan Dart';

  @override
  String correctFeedback(int xp) {
    return 'Benar! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'Disimpan ke Buku Kesalahan';
}
