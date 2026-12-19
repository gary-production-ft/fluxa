import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../core/motion/motion_primitives.dart';
import '../core/motion/prism_living_background.dart';
import '../core/theme/arena_theme.dart';
import '../features/screens/auth_onboarding_screen.dart';
import '../features/screens/boss_battle_screen.dart';
import '../features/screens/compete_screen.dart';
import '../features/screens/dashboard_screen.dart';
import '../features/screens/guest_onboarding_screen.dart';
import '../features/screens/lesson_screen.dart';
import '../features/screens/mistakes_revision_screen.dart';
import '../features/screens/playground_screen.dart';
import '../features/screens/practice_screen.dart';
import '../features/screens/profile_screen.dart';
import '../features/screens/roadmap_screen.dart';
import '../features/screens/splash_screen.dart';
import '../l10n/app_localizations.dart';

final appRouter = GoRouter(
  initialLocation: '/splash',
  routes: [
    GoRoute(
      path: '/splash',
      builder: (_, __) => const SplashScreen(),
    ),
    GoRoute(
      path: '/onboarding-guest',
      pageBuilder: (_, state) => ScreenTransitions.springSlide(
        key: state.pageKey,
        child: const GuestOnboardingScreen(),
      ),
    ),
    GoRoute(
      path: '/auth',
      pageBuilder: (_, state) => ScreenTransitions.springSlide(
        key: state.pageKey,
        child: const AuthOnboardingScreen(),
      ),
    ),
    GoRoute(
      path: '/lesson/:topicId',
      builder: (_, state) =>
          LessonScreen(topicId: state.pathParameters['topicId'] ?? ''),
    ),
    GoRoute(
      path: '/practice/:topicId',
      builder: (_, state) =>
          PracticeScreen(topicId: state.pathParameters['topicId'] ?? ''),
    ),
    GoRoute(
      path: '/boss/:battleId',
      builder: (_, state) =>
          BossBattleScreen(battleId: state.pathParameters['battleId'] ?? ''),
    ),
    GoRoute(
      path: '/mistakes',
      builder: (_, __) => const MistakesRevisionScreen(),
    ),
    ShellRoute(
      builder: (context, state, child) {
        return _AdaptiveShell(location: state.uri.path, child: child);
      },
      routes: [
        GoRoute(path: '/dashboard', builder: (_, __) => const DashboardScreen()),
        GoRoute(path: '/roadmap', builder: (_, __) => const RoadmapScreen()),
        GoRoute(
            path: '/playground', builder: (_, __) => const PlaygroundScreen()),
        GoRoute(path: '/compete', builder: (_, __) => const CompeteScreen()),
        GoRoute(path: '/profile', builder: (_, __) => const ProfileScreen()),
      ],
    ),
  ],
);

class _AdaptiveShell extends StatelessWidget {
  final String location;
  final Widget child;

  const _AdaptiveShell({required this.location, required this.child});

  static const _routes = [
    '/dashboard',
    '/roadmap',
    '/playground',
    '/compete',
    '/profile',
  ];

  int get _selectedIndex {
    final idx = _routes.indexWhere((r) => location.startsWith(r));
    return idx < 0 ? 0 : idx;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isWide = MediaQuery.sizeOf(context).width >= 720;

    final destinations = [
      (Icons.dashboard_outlined, l10n.navDashboard),
      (Icons.map_outlined, l10n.navRoadmap),
      (Icons.code, l10n.navPlayground),
      (Icons.emoji_events_outlined, l10n.navCompete),
      (Icons.person_outline, l10n.navProfile),
    ];

    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: Text(
          l10n.appTitle,
          style: ArenaTypography.headingPrimary.copyWith(fontSize: 21),
        ),
      ),
      body: PrismLivingBackground(
        child: SafeArea(
          child: isWide
              ? Row(
                  children: [
                    NavigationRail(
                      backgroundColor: ArenaColors.bgSecondary,
                      selectedIndex: _selectedIndex,
                      onDestinationSelected: (i) => context.go(_routes[i]),
                      labelType: NavigationRailLabelType.all,
                      destinations: destinations
                          .map(
                            (d) => NavigationRailDestination(
                              icon: Icon(d.$1),
                              label: Text(d.$2),
                            ),
                          )
                          .toList(),
                    ),
                    Expanded(child: child),
                  ],
                )
              : child,
        ),
      ),
      bottomNavigationBar: isWide
          ? null
          : NavigationBar(
              backgroundColor: ArenaColors.bgSecondary,
              selectedIndex: _selectedIndex,
              onDestinationSelected: (i) => context.go(_routes[i]),
              destinations: destinations
                  .map(
                    (d) => NavigationDestination(
                      icon: Icon(d.$1),
                      label: d.$2,
                    ),
                  )
                  .toList(),
            ),
    );
  }
}
