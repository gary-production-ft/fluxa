import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_arena_app/admin/main_admin.dart';
import 'package:flutter_arena_app/core/config/app_flavor.dart';
import 'package:flutter_arena_app/core/network/api_repository.dart';
import 'package:flutter_arena_app/features/state/arena_providers.dart';

class _FakeOfflineRepo extends ApiRepository {
  _FakeOfflineRepo() : super(config: AppConfig.fromEnv());

  @override
  Future<({bool ok, String role, String email, String? error, bool offline})>
      adminLogin({
    required String email,
    required String password,
    required String code,
  }) async {
    return (
      ok: true,
      role: 'SUPER_ADMIN',
      email: email,
      error: null,
      offline: true,
    );
  }
}

void main() {
  testWidgets('Admin Web requires 2FA login and supports content publish + audit log',
      (tester) async {
    tester.view.physicalSize = const Size(1280, 800);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          apiRepositoryProvider.overrideWithValue(_FakeOfflineRepo()),
        ],
        child: const FluxaAdminApp(),
      ),
    );
    expect(find.text('Fluxa Admin • 2FA Required'), findsOneWidget);

    await tester.enterText(find.byType(TextField).at(0), 'admin@fluxa.dev');
    await tester.enterText(find.byType(TextField).at(1), 'AdminPass123!');
    await tester.enterText(find.byType(TextField).at(2), '123456');
    await tester.tap(find.text('Verify 2FA & Enter Admin'));
    await tester.pumpAndSettle();

    expect(find.text('Fluxa Admin Studio (30m Session)'), findsOneWidget);

    await tester.tap(find.text('Content'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Create & Publish'));
    await tester.pumpAndSettle();
    expect(find.text('New validated MCQ question'), findsOneWidget);

    await tester.tap(find.text('Audit Log'));
    await tester.pumpAndSettle();
    expect(find.textContaining('CREATE_AND_PUBLISH_QUESTION'), findsOneWidget);
  });
}
