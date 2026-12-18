// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Portuguese (`pt`).
class AppLocalizationsPt extends AppLocalizations {
  AppLocalizationsPt([String locale = 'pt']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'Aprenda. Programe. Compita.';

  @override
  String get navDashboard => 'Painel';

  @override
  String get navRoadmap => 'Trilha';

  @override
  String get navPlayground => 'Playground';

  @override
  String get navCompete => 'Competir';

  @override
  String get navProfile => 'Perfil';

  @override
  String get signIn => 'Entrar';

  @override
  String get signUp => 'Cadastrar';

  @override
  String get enterArena => 'Entrar na Arena';

  @override
  String get offlineBanner => 'Modo offline — Respostas na fila';

  @override
  String get syncNow => 'Sincronizar';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count dias seguidos',
      one: '1 dia seguido',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'Próxima tarefa recomendada';

  @override
  String get startLesson => 'Iniciar lição';

  @override
  String get practiceArena => 'Arena de prática';

  @override
  String get bossBattle => 'Batalha de Chefe';

  @override
  String get mistakeNotebook => 'Caderno de erros';

  @override
  String get revisionMode => 'Modo de revisão';

  @override
  String get language => 'Idioma';

  @override
  String get exportData => 'Exportar dados (GDPR)';

  @override
  String get deleteAccount => 'Excluir conta';

  @override
  String get checkAnswer => 'Verificar';

  @override
  String get nextQuestion => 'Próxima pergunta';

  @override
  String get runCode => 'Executar Dart';

  @override
  String correctFeedback(int xp) {
    return 'Correto! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'Salvo no caderno de erros';
}
