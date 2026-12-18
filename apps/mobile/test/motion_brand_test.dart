import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/core/brand/flux_mascot.dart';
import 'package:flutter_arena_app/core/motion/effects_tier.dart';
import 'package:flutter_arena_app/core/motion/motion_primitives.dart';
import 'package:flutter_arena_app/core/theme/arena_theme.dart';

void main() {
  test('EffectsTierController steps down when >5% of frames are janky', () {
    final container = ProviderContainer();
    addTearDown(container.dispose);

    final ctrl = container.read(effectsProvider.notifier);
    ctrl.setTier(EffectsTier.full, userOverride: false);
    expect(container.read(effectsProvider).tier, EffectsTier.full);

    ctrl.evaluateSample(totalFrames: 100, jankyFrames: 8);
    expect(container.read(effectsProvider).tier, EffectsTier.balanced);

    ctrl.evaluateSample(totalFrames: 100, jankyFrames: 10);
    expect(container.read(effectsProvider).tier, EffectsTier.lite);
    expect(container.read(effectsProvider).allowParticles, false);
    expect(container.read(effectsProvider).allowParallax, false);
  });

  test('Reduced motion disables particles, parallax, and blur', () {
    const reduced = EffectsState(tier: EffectsTier.reduced);
    expect(reduced.isReduced, true);
    expect(reduced.allowParticles, false);
    expect(reduced.allowParallax, false);
    expect(reduced.allowBlur, false);
    expect(reduced.maxParticles, 0);
  });

  testWidgets('FluxMascot renders all 7 states and Motion primitives render cleanly',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        child: MaterialApp(
          theme: buildArenaTheme(),
          home: Scaffold(
            body: SingleChildScrollView(
              child: Column(
                children: [
                  const FluxaLogo(size: 56),
                  for (final s in FluxState.values) FluxMascot(state: s, size: 48),
                  const GlassSurface(
                    quality: GlassQuality.low,
                    child: JellyProgressBar(value: 0.65, label: 'Skill'),
                  ),
                  BouncyTap(onTap: () {}, child: const Text('Tap Me')),
                  const NumberTicker(value: 420, suffix: ' XP'),
                ],
              ),
            ),
          ),
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 200));
    expect(find.text('Tap Me'), findsOneWidget);
    expect(find.text('65%'), findsOneWidget);
  });
}
