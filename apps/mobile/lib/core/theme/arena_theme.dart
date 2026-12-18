import 'package:flutter/material.dart';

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

class ArenaTypography {
  static const displayFont = 'SpaceGrotesk';
  static const uiFont = 'Inter';
  static const monoFont = 'JetBrainsMono';

  static const code = TextStyle(
    fontFamily: monoFont,
    fontSize: 13.5,
    height: 1.55,
    color: ArenaColors.textMain,
  );

  static const metric = TextStyle(
    fontFamily: monoFont,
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
      displaySmall: TextStyle(
        fontFamily: ArenaTypography.displayFont,
        fontSize: 32,
        fontWeight: FontWeight.w800,
        letterSpacing: -0.8,
        height: 1.15,
        color: ArenaColors.textMain,
      ),
      headlineMedium: TextStyle(
        fontFamily: ArenaTypography.displayFont,
        fontSize: 24,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
        height: 1.2,
        color: ArenaColors.textMain,
      ),
      titleLarge: TextStyle(
        fontFamily: ArenaTypography.displayFont,
        fontSize: 19,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.3,
        height: 1.25,
        color: ArenaColors.textMain,
      ),
      titleMedium: TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 16,
        fontWeight: FontWeight.w600,
        height: 1.35,
        color: ArenaColors.textMain,
      ),
      bodyLarge: TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 15.5,
        fontWeight: FontWeight.w400,
        height: 1.55,
        color: ArenaColors.textMain,
      ),
      bodyMedium: TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        color: ArenaColors.textMuted,
      ),
      bodySmall: TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 12.5,
        fontWeight: FontWeight.w500,
        height: 1.4,
        color: ArenaColors.textMuted,
      ),
      labelLarge: TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 14.5,
        fontWeight: FontWeight.w700,
        letterSpacing: 0.1,
        color: ArenaColors.textMain,
      ),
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
      contentTextStyle: const TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 13.5,
        fontWeight: FontWeight.w500,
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
        textStyle: const TextStyle(
          fontFamily: ArenaTypography.uiFont,
          fontSize: 14.5,
          fontWeight: FontWeight.w700,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        foregroundColor: ArenaColors.accentSecondary,
        textStyle: const TextStyle(
          fontFamily: ArenaTypography.uiFont,
          fontSize: 14,
          fontWeight: FontWeight.w600,
        ),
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
      labelStyle: const TextStyle(
        fontFamily: ArenaTypography.uiFont,
        fontSize: 14,
        color: ArenaColors.textMuted,
      ),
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
