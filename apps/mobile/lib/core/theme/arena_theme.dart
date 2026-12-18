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

ThemeData buildArenaTheme() {
  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: ArenaColors.bgMain,
    colorScheme: const ColorScheme.dark(
      surface: ArenaColors.bgSecondary,
      primary: ArenaColors.accentPrimary,
      secondary: ArenaColors.accentSecondary,
      error: ArenaColors.statusError,
      onPrimary: ArenaColors.textMain,
      onSurface: ArenaColors.textMain,
    ),
    textTheme: const TextTheme(
      headlineMedium: TextStyle(
        color: ArenaColors.textMain,
        fontWeight: FontWeight.w800,
        letterSpacing: -0.5,
      ),
      titleLarge: TextStyle(
        color: ArenaColors.textMain,
        fontWeight: FontWeight.w700,
      ),
      bodyLarge: TextStyle(
        color: ArenaColors.textMain,
        height: 1.5,
      ),
      bodyMedium: TextStyle(
        color: ArenaColors.textMuted,
        height: 1.45,
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        minimumSize: const Size(48, 48),
        backgroundColor: ArenaColors.accentPrimary,
        foregroundColor: ArenaColors.textMain,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        foregroundColor: ArenaColors.accentSecondary,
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
