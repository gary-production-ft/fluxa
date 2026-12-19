import 'package:flutter/material.dart';
import 'prism_tokens.dart';

class ArenaColors {
  static const bgMain = Color(0xFF080B16);
  static const bgSecondary = Color(0xFF11172A);
  static const bgCode = Color(0xFF0B1020);
  static const accentPrimary = Color(0xFF8B5CF6);
  static const accentSecondary = Color(0xFF22D3EE);
  static const statusSuccess = Color(0xFF34D399);
  static const statusGold = Color(0xFFFBBF24);
  static const statusError = Color(0xFFFB7185);
  static const textMain = Color(0xFFF8FAFC);
  static const textMuted = Color(0xFF94A3B8);
}

/// Centralized typography tokens for Fluxa.
/// Three complementary open-licensed families:
/// - SpaceGrotesk: Display & section headings
/// - Inter: UI, body copy, navigation, and controls
/// - JetBrainsMono: Code blocks and tabular numeric metrics
class ArenaTypography {
  static const displayFont = 'SpaceGrotesk';
  static const uiFont = 'Inter';
  static const monoFont = 'JetBrainsMono';

  static const displayHero = TextStyle(
    fontFamily: displayFont,
    fontSize: 32,
    fontWeight: FontWeight.w800,
    letterSpacing: -0.9,
    height: 1.14,
    color: ArenaColors.textMain,
  );

  static const headingPrimary = TextStyle(
    fontFamily: displayFont,
    fontSize: 24,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.55,
    height: 1.2,
    color: ArenaColors.textMain,
  );

  static const headingSecondary = TextStyle(
    fontFamily: displayFont,
    fontSize: 18.5,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.3,
    height: 1.25,
    color: ArenaColors.textMain,
  );

  static const sectionEyebrow = TextStyle(
    fontFamily: uiFont,
    fontSize: 11.5,
    fontWeight: FontWeight.w700,
    letterSpacing: 1.05,
    height: 1.3,
    color: ArenaColors.accentSecondary,
  );

  static const cardTitle = TextStyle(
    fontFamily: uiFont,
    fontSize: 15.5,
    fontWeight: FontWeight.w600,
    letterSpacing: -0.1,
    height: 1.35,
    color: ArenaColors.textMain,
  );

  static const bodyPrimary = TextStyle(
    fontFamily: uiFont,
    fontSize: 15.5,
    fontWeight: FontWeight.w400,
    height: 1.58,
    color: ArenaColors.textMain,
  );

  static const bodySecondary = TextStyle(
    fontFamily: uiFont,
    fontSize: 14,
    fontWeight: FontWeight.w400,
    height: 1.52,
    color: ArenaColors.textMuted,
  );

  static const supporting = TextStyle(
    fontFamily: uiFont,
    fontSize: 12.5,
    fontWeight: FontWeight.w500,
    height: 1.45,
    color: ArenaColors.textMuted,
  );

  static const labelMeta = TextStyle(
    fontFamily: uiFont,
    fontSize: 11.5,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.3,
    height: 1.35,
    color: ArenaColors.textMuted,
  );

  static const button = TextStyle(
    fontFamily: uiFont,
    fontSize: 14.5,
    fontWeight: FontWeight.w700,
    letterSpacing: 0.15,
    color: ArenaColors.textMain,
  );

  static const code = TextStyle(
    fontFamily: monoFont,
    fontSize: 13.5,
    height: 1.6,
    color: ArenaColors.textMain,
  );

  static const codeCaption = TextStyle(
    fontFamily: monoFont,
    fontSize: 12,
    fontWeight: FontWeight.w500,
    height: 1.45,
    color: ArenaColors.textMain,
  );

  static const metric = TextStyle(
    fontFamily: monoFont,
    fontSize: 15,
    fontWeight: FontWeight.w700,
    fontFeatures: [FontFeature.tabularFigures()],
    color: ArenaColors.textMain,
  );

  static const metricSmall = TextStyle(
    fontFamily: monoFont,
    fontSize: 12.5,
    fontWeight: FontWeight.w700,
    fontFeatures: [FontFeature.tabularFigures()],
    color: ArenaColors.textMain,
  );
}

ThemeData buildArenaTheme() {
  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    fontFamily: ArenaTypography.uiFont,
    scaffoldBackgroundColor: ArenaColors.bgMain,
    colorScheme: const ColorScheme.dark(
      surface: ArenaColors.bgSecondary,
      primary: ArenaColors.accentPrimary,
      secondary: ArenaColors.accentSecondary,
      error: ArenaColors.statusError,
      onPrimary: ArenaColors.textMain,
      onSurface: ArenaColors.textMain,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: ArenaColors.bgMain,
      foregroundColor: ArenaColors.textMain,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(
        fontFamily: ArenaTypography.displayFont,
        fontSize: 20,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.4,
        color: ArenaColors.textMain,
      ),
    ),
    textTheme: const TextTheme(
      displaySmall: ArenaTypography.displayHero,
      headlineMedium: ArenaTypography.headingPrimary,
      titleLarge: ArenaTypography.headingSecondary,
      titleMedium: ArenaTypography.cardTitle,
      bodyLarge: ArenaTypography.bodyPrimary,
      bodyMedium: ArenaTypography.bodySecondary,
      bodySmall: ArenaTypography.supporting,
      labelLarge: ArenaTypography.button,
      labelSmall: ArenaTypography.labelMeta,
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: ArenaColors.bgSecondary,
      indicatorColor: ArenaColors.accentPrimary.withValues(alpha: 0.24),
      labelTextStyle: WidgetStateProperty.resolveWith((states) {
        final selected = states.contains(WidgetState.selected);
        return TextStyle(
          fontFamily: ArenaTypography.uiFont,
          fontSize: 11.5,
          fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
          letterSpacing: 0.1,
          color: selected ? ArenaColors.accentSecondary : ArenaColors.textMuted,
        );
      }),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: ArenaColors.bgCode,
      selectedColor: ArenaColors.accentPrimary.withValues(alpha: 0.25),
      labelStyle: const TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 12.5,
        fontWeight: FontWeight.w600,
        color: ArenaColors.textMain,
      ),
      side: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
    ),
    snackBarTheme: SnackBarThemeData(
      backgroundColor: ArenaColors.bgSecondary,
      contentTextStyle: ArenaTypography.bodySecondary.copyWith(
        color: ArenaColors.textMain,
      ),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      behavior: SnackBarBehavior.floating,
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        minimumSize: const Size(48, 48),
        backgroundColor: ArenaColors.accentPrimary,
        foregroundColor: ArenaColors.textMain,
        textStyle: ArenaTypography.button,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        foregroundColor: ArenaColors.accentSecondary,
        textStyle: ArenaTypography.button.copyWith(fontWeight: FontWeight.w600),
        side: BorderSide(
          color: ArenaColors.accentSecondary.withValues(alpha: 0.45),
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: ArenaColors.bgCode,
      labelStyle: ArenaTypography.bodySecondary,
      helperStyle: ArenaTypography.supporting,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(
          color: ArenaColors.accentSecondary,
          width: 2,
        ),
      ),
    ),
  );
}

ThemeData buildPrismLightTheme() {
  const p = PrismPalette.light;
  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    fontFamily: ArenaTypography.uiFont,
    scaffoldBackgroundColor: p.bgBase,
    colorScheme: ColorScheme.light(
      surface: p.bgRaised,
      primary: p.accentPrimary,
      secondary: p.accentSecondary,
      error: p.statusError,
      onPrimary: Colors.white,
      onSurface: p.textPrimary,
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: p.bgBase,
      foregroundColor: p.textPrimary,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: ArenaTypography.headingPrimary.copyWith(
        fontSize: 20,
        color: p.textPrimary,
      ),
    ),
    textTheme: TextTheme(
      displaySmall: ArenaTypography.displayHero.copyWith(color: p.textPrimary),
      headlineMedium:
          ArenaTypography.headingPrimary.copyWith(color: p.textPrimary),
      titleLarge:
          ArenaTypography.headingSecondary.copyWith(color: p.textPrimary),
      titleMedium: ArenaTypography.cardTitle.copyWith(color: p.textPrimary),
      bodyLarge: ArenaTypography.bodyPrimary.copyWith(color: p.textPrimary),
      bodyMedium: ArenaTypography.bodySecondary.copyWith(color: p.textSecondary),
      bodySmall: ArenaTypography.supporting.copyWith(color: p.textSecondary),
      labelLarge: ArenaTypography.button.copyWith(color: Colors.white),
      labelSmall: ArenaTypography.labelMeta.copyWith(color: p.textSecondary),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: p.bgRaised,
      indicatorColor: p.accentPrimary.withValues(alpha: 0.14),
      labelTextStyle: WidgetStateProperty.resolveWith((states) {
        final selected = states.contains(WidgetState.selected);
        return TextStyle(
          fontFamily: ArenaTypography.uiFont,
          fontSize: 11.5,
          fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
          color: selected ? p.accentPrimary : p.textSecondary,
        );
      }),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        minimumSize: const Size(48, 48),
        backgroundColor: p.accentPrimary,
        foregroundColor: Colors.white,
        textStyle: ArenaTypography.button,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        foregroundColor: p.accentPrimary,
        side: BorderSide(color: p.accentPrimary.withValues(alpha: 0.45)),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: p.bgRaised,
      labelStyle: ArenaTypography.bodySecondary.copyWith(color: p.textSecondary),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: p.specularEdge),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: p.specularEdge),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: p.accentPrimary, width: 2),
      ),
    ),
  );
}
