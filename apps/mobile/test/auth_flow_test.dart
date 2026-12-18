import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/core/theme/arena_theme.dart';
import 'package:flutter_arena_app/features/screens/auth_onboarding_screen.dart';

void main() {
  testWidgets('AuthOnboardingScreen supports Sign In, Register, and Password Recovery modes',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        child: MaterialApp(
          theme: buildArenaTheme(),
          home: const AuthOnboardingScreen(),
        ),
      ),
    );

    expect(find.text('Sign in to Fluxa'), findsOneWidget);
    expect(find.text('Forgot password?'), findsOneWidget);

    // Empty submission shows validation error
    await tester.tap(find.widgetWithText(ElevatedButton, 'Sign In'));
    await tester.pump();
    expect(find.text('Enter a valid email address.'), findsOneWidget);

    // Switch to Create Account mode
    await tester.tap(find.text('Create Account').first);
    await tester.pump(const Duration(milliseconds: 250));
    expect(find.text('Create your learner account'), findsOneWidget);
    expect(find.text('Confirm Password'), findsOneWidget);

    // Switch back to Sign In, then Forgot password
    await tester.tap(find.text('Sign In').first);
    await tester.pump(const Duration(milliseconds: 250));
    await tester.tap(find.text('Forgot password?'));
    await tester.pump(const Duration(milliseconds: 250));
    expect(find.text('Reset your password'), findsOneWidget);
    expect(find.text('Send Recovery Code'), findsOneWidget);
  });
}
