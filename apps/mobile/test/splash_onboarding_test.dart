import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/core/motion/effects_tier.dart';
import 'package:flutter_arena_app/core/theme/arena_theme.dart';
import 'package:flutter_arena_app/features/screens/guest_onboarding_screen.dart';
import 'package:flutter_arena_app/features/screens/splash_screen.dart';
import 'package:flutter_arena_app/features/state/arena_providers.dart';

void main() {
  testWidgets('SplashScreen renders reduced-motion static state cleanly',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          effectsProvider.overrideWith(
            (_) => EffectsTierController()..setTier(EffectsTier.reduced),
          ),
        ],
        child: MaterialApp(
          theme: buildArenaTheme(),
          home: const SplashScreen(isReturningUser: true),
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text('Fluxa'), findsOneWidget);
    expect(find.textContaining('Day 5 streak'), findsOneWidget);
  });

  testWidgets('GuestOnboardingScreen awards +50 XP on first win',
      (tester) async {
    final container = ProviderContainer();
    addTearDown(container.dispose);

    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: container,
        child: MaterialApp(
          theme: buildArenaTheme(),
          home: const GuestOnboardingScreen(),
        ),
      ),
    );

    final beforeXp = container.read(userProvider).xp;
    await tester.tap(find.text('50'));
    await tester.pump(const Duration(milliseconds: 200));

    expect(container.read(userProvider).xp, beforeXp + 50);
    expect(find.text('Save Your Progress'), findsOneWidget);
  });
}
