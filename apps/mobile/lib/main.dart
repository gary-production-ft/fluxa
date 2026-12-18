import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'app/router.dart';
import 'core/theme/arena_theme.dart';
import 'features/state/arena_providers.dart';
import 'l10n/app_localizations.dart';

void main() {
  runApp(const ProviderScope(child: FlutterArenaApp()));
}

class FlutterArenaApp extends ConsumerWidget {
  const FlutterArenaApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final locale = ref.watch(localeProvider);

    return MaterialApp.router(
      title: 'FLUTTER ARENA',
      debugShowCheckedModeBanner: false,
      theme: buildArenaTheme(),
      locale: locale,
      supportedLocales: AppLocalizations.supportedLocales,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      routerConfig: appRouter,
    );
  }
}
