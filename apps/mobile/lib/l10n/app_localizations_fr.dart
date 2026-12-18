// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'Apprenez. Codez. Rivalisez.';

  @override
  String get navDashboard => 'Tableau';

  @override
  String get navRoadmap => 'Parcours';

  @override
  String get navPlayground => 'Éditeur';

  @override
  String get navCompete => 'Classement';

  @override
  String get navProfile => 'Profil';

  @override
  String get signIn => 'Connexion';

  @override
  String get signUp => 'Inscription';

  @override
  String get enterArena => 'Entrer dans l\'Arène';

  @override
  String get offlineBanner =>
      'Mode hors ligne — Réponses en attente de synchro';

  @override
  String get syncNow => 'Synchroniser';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Série de $count jours',
      one: 'Série de 1 jour',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'Prochaine tâche recommandée';

  @override
  String get startLesson => 'Commencer la leçon';

  @override
  String get practiceArena => 'Arène d\'entraînement';

  @override
  String get bossBattle => 'Combat de Boss';

  @override
  String get mistakeNotebook => 'Carnet d\'erreurs';

  @override
  String get revisionMode => 'Mode révision';

  @override
  String get language => 'Langue';

  @override
  String get exportData => 'Exporter mes données (RGPD)';

  @override
  String get deleteAccount => 'Supprimer le compte';

  @override
  String get checkAnswer => 'Vérifier';

  @override
  String get nextQuestion => 'Question suivante';

  @override
  String get runCode => 'Exécuter Dart';

  @override
  String correctFeedback(int xp) {
    return 'Correct ! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'Enregistré dans le carnet d\'erreurs';
}
