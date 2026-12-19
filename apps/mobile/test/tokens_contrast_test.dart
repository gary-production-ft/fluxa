import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/core/theme/prism_tokens.dart';

double _channel(double c) =>
    c <= 0.03928 ? c / 12.92 : math.pow((c + 0.055) / 1.055, 2.4).toDouble();

double _luminance(Color color) {
  return 0.2126 * _channel(color.r) +
      0.7152 * _channel(color.g) +
      0.0722 * _channel(color.b);
}

double _contrastRatio(Color fg, Color bg) {
  final l1 = _luminance(fg);
  final l2 = _luminance(bg);
  final bright = math.max(l1, l2);
  final dark = math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

void main() {
  test('All Dark & Light PrismPalette text/surface pairs meet WCAG AA', () {
    const dark = PrismPalette.dark;
    final darkGlassWorst = Color.alphaBlend(
      dark.glassSurface.withValues(alpha: dark.glassOpacity),
      dark.bgBase,
    );

    expect(_contrastRatio(dark.textPrimary, dark.bgBase), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(dark.textPrimary, dark.bgRaised), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(dark.textPrimary, darkGlassWorst), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(dark.textSecondary, dark.bgBase), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(dark.textSecondary, dark.bgRaised), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(dark.accentSecondary, dark.bgRaised), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(dark.accentPrimary, dark.bgBase), greaterThanOrEqualTo(3.0));

    const light = PrismPalette.light;
    final lightGlassWorst = Color.alphaBlend(
      light.glassSurface.withValues(alpha: light.glassOpacity),
      light.bgBase,
    );

    expect(_contrastRatio(light.textPrimary, light.bgBase), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(light.textPrimary, light.bgRaised), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(light.textPrimary, lightGlassWorst), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(light.textSecondary, light.bgBase), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(light.textSecondary, light.bgRaised), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(light.accentPrimary, light.bgRaised), greaterThanOrEqualTo(4.5));
    expect(_contrastRatio(light.accentSecondary, light.bgRaised), greaterThanOrEqualTo(4.5));
  });
}
