import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/core/theme/arena_theme.dart';
import 'package:flutter_arena_app/core/widgets/arena_widgets.dart';
import 'package:flutter_arena_app/features/state/arena_providers.dart';
import 'package:flutter_arena_app/main.dart';

void main() {
  test('UserNotifier adds XP and levels up cleanly', () {
    final container = ProviderContainer();
    addTearDown(container.dispose);

    final initial = container.read(userProvider);
    expect(initial.level, 1);

    container.read(userProvider.notifier).addXp(800);
    final updated = container.read(userProvider);
    expect(updated.level, 2);
  });

  testWidgets('FlutterArenaApp renders Splash, skips to Dashboard cleanly',
      (tester) async {
    await tester.pumpWidget(const ProviderScope(child: FlutterArenaApp()));
    await tester.pump(const Duration(milliseconds: 200));

    expect(find.text('Fluxa'), findsWidgets);
    await tester.tap(find.text('Tap anywhere to skip'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 350));

    expect(find.text('Variables, Data Types & Operators'), findsOneWidget);
  });

  testWidgets('ArenaProgressBar & GlassCard render under RTL and large text',
      (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: buildArenaTheme(),
        home: const Directionality(
          textDirection: TextDirection.rtl,
          child: MediaQuery(
            data: MediaQueryData(textScaler: TextScaler.linear(1.5)),
            child: Scaffold(
              body: GlassCard(
                child: ArenaProgressBar(
                  value: 0.75,
                  label: 'Level 1 XP',
                ),
              ),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('75%'), findsOneWidget);
    expect(find.text('Level 1 XP'), findsOneWidget);
  });
}
