import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/core/motion/effects_tier.dart';
import 'package:flutter_arena_app/gallery/main_gallery.dart';

void main() {
  testWidgets('PrismGalleryApp renders Dark, Light, RTL, and Large Text cleanly',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          effectsProvider.overrideWith(
            (_) => EffectsTierController()..setTier(EffectsTier.reduced),
          ),
        ],
        child: const PrismGalleryApp(),
      ),
    );
    await tester.pump(const Duration(milliseconds: 200));

    expect(find.text('Prism Arena Component Gallery'), findsOneWidget);
    expect(find.text('Sharp Mind'), findsOneWidget);

    // Toggle to Light theme
    await tester.tap(find.byTooltip('Toggle Light/Dark'));
    await tester.pump(const Duration(milliseconds: 200));

    // Toggle to RTL
    await tester.tap(find.text('LTR'));
    await tester.pump(const Duration(milliseconds: 200));
    expect(find.text('RTL'), findsOneWidget);

    // Toggle Large Text (1.4x)
    await tester.tap(find.text('1.0x'));
    await tester.pump(const Duration(milliseconds: 200));
    expect(find.text('1.4x'), findsOneWidget);
  });
}
