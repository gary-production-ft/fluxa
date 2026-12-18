import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_config.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../state/arena_providers.dart';

class SplashScreen extends ConsumerStatefulWidget {
  final bool isReturningUser;

  const SplashScreen({super.key, this.isReturningUser = false});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  bool _navigated = false;
  bool _hapticFired = false;

  Duration get _totalDuration => widget.isReturningUser
      ? const Duration(milliseconds: 780)
      : const Duration(milliseconds: 1750);

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(vsync: this, duration: _totalDuration);
    _runStartupAndSplash();
  }

  Future<void> _runStartupAndSplash() async {
    // Overlap real startup work (cache/queue check + roadmap warm-up) with animation
    final startupWork = Future.wait<void>([
      ref.read(apiRepositoryProvider).getQueuedCount().then((c) {
        if (mounted) ref.read(queuedCountProvider.notifier).state = c;
      }),
      ref.read(apiRepositoryProvider).fetchRoadmapWithCache().then((_) {}),
    ]);

    _ctrl.addListener(() {
      if (!_hapticFired && _ctrl.value >= 0.45) {
        _hapticFired = true;
        ref.read(effectsProvider.notifier).playHaptic(SoundEffect.tap);
      }
    });

    try {
      await Future.wait([
        _ctrl.forward().orCancel.catchError((_) {}),
        startupWork,
      ]);
    } catch (_) {}

    _goNext();
  }

  void _goNext() {
    if (_navigated || !mounted) return;
    _navigated = true;
    final user = ref.read(userProvider);
    if (widget.isReturningUser || user.onboardingCompleted) {
      context.go('/dashboard');
    } else {
      context.go('/onboarding-guest');
    }
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final effects = ref.watch(effectsProvider);
    final user = ref.watch(userProvider);
    final reduced = effects.isReduced;

    return Scaffold(
      backgroundColor: ArenaColors.bgMain,
      body: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: _goNext,
        child: SafeArea(
          child: Center(
            child: AnimatedBuilder(
              animation: _ctrl,
              builder: (_, __) {
                final t = reduced ? 1.0 : _ctrl.value;
                final logoScale = reduced
                    ? 1.0
                    : t < 0.25
                        ? 0.6 + (t / 0.25) * 0.48
                        : t < 0.55
                            ? 1.08 - ((t - 0.25) / 0.30) * 0.08
                            : 1.0;

                return Stack(
                  alignment: Alignment.center,
                  children: [
                    if (!reduced && effects.allowParticles && t < 0.5)
                      CustomPaint(
                        size: const Size(280, 280),
                        painter: _ConvergePainter(progress: (t / 0.5).clamp(0, 1)),
                      ),
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Hero(
                          tag: 'fluxa-logo-hero',
                          child: Transform.scale(
                            scale: logoScale,
                            child: const GlowPulse(
                              child: FluxaLogo(size: 88),
                            ),
                          ),
                        ),
                        const SizedBox(height: 18),
                        Text(
                          BrandConfig.name,
                          style: Theme.of(context).textTheme.headlineMedium,
                        ),
                        const SizedBox(height: 8),
                        if (widget.isReturningUser)
                          Text(
                            user.streakDays > 0
                                ? 'Day ${user.streakDays} streak. Keep it going.'
                                : 'Welcome back, ${user.name}',
                            style: const TextStyle(
                              color: ArenaColors.accentSecondary,
                              fontWeight: FontWeight.w600,
                            ),
                          )
                        else
                          Opacity(
                            opacity: ((t - 0.45) / 0.3).clamp(0.0, 1.0),
                            child: const Text(
                              'Learn.  Code.  Compete.',
                              style: TextStyle(
                                color: ArenaColors.accentSecondary,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        const SizedBox(height: 22),
                        if (!widget.isReturningUser && t > 0.55)
                          const PopIn(
                            child: FluxMascot(state: FluxState.cheer, size: 64),
                          ),
                        const SizedBox(height: 24),
                        Text(
                          'Tap anywhere to skip',
                          style: TextStyle(
                            fontSize: 12,
                            color: ArenaColors.textMuted.withValues(alpha: 0.7),
                          ),
                        ),
                      ],
                    ),
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}

class _ConvergePainter extends CustomPainter {
  final double progress;
  _ConvergePainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = ArenaColors.accentSecondary.withValues(alpha: 0.6);
    for (var i = 0; i < 12; i++) {
      final angle = (i / 12) * math.pi * 2;
      final dist = (1.0 - progress) * 120;
      final x = size.width / 2 + math.cos(angle) * dist;
      final y = size.height / 2 + math.sin(angle) * dist;
      canvas.drawCircle(Offset(x, y), 3, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _ConvergePainter old) => old.progress != progress;
}
