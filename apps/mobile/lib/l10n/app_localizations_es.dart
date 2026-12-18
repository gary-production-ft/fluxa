// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get appTitle => 'FLUTTER ARENA';

  @override
  String get tagline => 'Aprende. Programa. Compite.';

  @override
  String get navDashboard => 'Panel';

  @override
  String get navRoadmap => 'Ruta';

  @override
  String get navPlayground => 'Editor';

  @override
  String get navCompete => 'Competir';

  @override
  String get navProfile => 'Perfil';

  @override
  String get signIn => 'Iniciar sesión';

  @override
  String get signUp => 'Registrarse';

  @override
  String get enterArena => 'Entrar a la Arena';

  @override
  String get offlineBanner => 'Modo sin conexión — Respuestas en cola';

  @override
  String get syncNow => 'Sincronizar';

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Racha de $count días',
      one: 'Racha de 1 día',
    );
    return '$_temp0';
  }

  @override
  String xpLabel(int xp) {
    return '$xp XP';
  }

  @override
  String get nextTask => 'Siguiente tarea recomendada';

  @override
  String get startLesson => 'Iniciar lección';

  @override
  String get practiceArena => 'Arena de práctica';

  @override
  String get bossBattle => 'Batalla de Jefe';

  @override
  String get mistakeNotebook => 'Cuaderno de errores';

  @override
  String get revisionMode => 'Modo de repaso';

  @override
  String get language => 'Idioma';

  @override
  String get exportData => 'Exportar mis datos (GDPR)';

  @override
  String get deleteAccount => 'Eliminar cuenta';

  @override
  String get checkAnswer => 'Comprobar';

  @override
  String get nextQuestion => 'Siguiente pregunta';

  @override
  String get runCode => 'Ejecutar Dart';

  @override
  String correctFeedback(int xp) {
    return '¡Correcto! +$xp XP';
  }

  @override
  String get incorrectFeedback => 'Guardado en el cuaderno de errores';
}
