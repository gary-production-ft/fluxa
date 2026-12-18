import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../state/arena_providers.dart';

class BossBattleScreen extends ConsumerStatefulWidget {
  final String battleId;
  const BossBattleScreen({super.key, required this.battleId});

  @override
  ConsumerState<BossBattleScreen> createState() => _BossBattleScreenState();
}

class _BossBattleScreenState extends ConsumerState<BossBattleScreen> {
  int _secondsLeft = 20 * 60;
  Timer? _timer;
  int _index = 0;
  int _correct = 0;
  bool _intro = true;
  bool _finished = false;
  bool _hitShake = false;

  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(milliseconds: 1400), () {
      if (mounted && _intro) setState(() => _intro = false);
    });
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (_secondsLeft > 0 && !_finished && !_intro) {
        setState(() => _secondsLeft -= 1);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final questions = ref.watch(seedQuestionsProvider);
    final mins = (_secondsLeft ~/ 60).toString().padLeft(2, '0');
    final secs = (_secondsLeft % 60).toString().padLeft(2, '0');
    final bossHp = ((questions.length - _correct) / questions.length).clamp(0.0, 1.0);

    if (_intro) {
      return Scaffold(
        backgroundColor: ArenaColors.bgMain,
        body: Center(
          child: PopIn(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const FluxMascot(state: FluxState.bossHype, size: 92),
                const SizedBox(height: 16),
                const Text(
                  BrandVoice.bossIntroEyebrow,
                  style: ArenaTypography.sectionEyebrow,
                ),
                const SizedBox(height: 4),
                const Text(
                  'The Dart Guardian',
                  style: ArenaTypography.headingPrimary,
                ),
                const SizedBox(height: 8),
                Text(
                  BrandVoice.bossIntroRules,
                  style: ArenaTypography.bodySecondary.copyWith(
                    color: ArenaColors.statusGold,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 18),
                TextButton(
                  onPressed: () => setState(() => _intro = false),
                  child: const Text('Skip Intro'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    if (_finished) {
      final pct = ((_correct / questions.length) * 100).round();
      final passed = pct >= 85;
      return Scaffold(
        appBar: AppBar(title: const Text('Boss Result')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Stack(
              alignment: Alignment.topCenter,
              children: [
                ConfettiBurst(active: passed),
                GlassSurface(
                  glowColor:
                      passed ? ArenaColors.statusGold : ArenaColors.statusError,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      FluxMascot(
                        state: passed
                            ? FluxState.celebrate
                            : FluxState.encourage,
                        size: 72,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        passed
                            ? BrandVoice.bossResultPass
                            : BrandVoice.bossResultClose(pct),
                        style: ArenaTypography.headingPrimary,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 8),
                      NumberTicker(
                        value: passed ? 500 + _correct * 15 : _correct * 15,
                        suffix: ' XP Earned',
                        style: ArenaTypography.metric.copyWith(
                          color: ArenaColors.statusGold,
                        ),
                      ),
                      const SizedBox(height: 16),
                      if (!passed)
                        OutlinedButton(
                          onPressed: () => context.go('/mistakes'),
                          child: const Text('Review Missed Questions'),
                        ),
                      const SizedBox(height: 10),
                      ElevatedButton(
                        onPressed: () => context.go('/dashboard'),
                        child: const Text('Back to Today'),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final q = questions[_index];
    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: const Text('The Dart Guardian'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16),
            child: Center(
              child: StatPill(
                icon: Icons.timer,
                label: '$mins:$secs',
                color: _secondsLeft < 240
                    ? ArenaColors.statusError
                    : ArenaColors.statusGold,
              ),
            ),
          ),
        ],
      ),
      body: ShakeNo(
        trigger: _hitShake,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            JellyProgressBar(
              value: bossHp,
              label: 'Guardian Integrity (${(bossHp * 100).round()}%)',
              color: ArenaColors.statusError,
            ),
            const SizedBox(height: 16),
            SolidSurface(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(q.prompt, style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 16),
                  ...List.generate(q.options.length, (i) {
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: SizedBox(
                        width: double.infinity,
                        child: OutlinedButton(
                          onPressed: () {
                            if (i == q.correctIndex) {
                              _correct += 1;
                              _hitShake = true;
                              ref
                                  .read(effectsProvider.notifier)
                                  .playSound(SoundEffect.bossHit);
                            } else {
                              _hitShake = false;
                              ref
                                  .read(effectsProvider.notifier)
                                  .playSound(SoundEffect.wrong);
                            }
                            if (_index + 1 < questions.length) {
                              setState(() => _index += 1);
                            } else {
                              final pct =
                                  ((_correct / questions.length) * 100).round();
                              if (pct >= 85) {
                                ref.read(userProvider.notifier).addXp(500);
                                ref
                                    .read(effectsProvider.notifier)
                                    .playSound(SoundEffect.victory);
                              }
                              setState(() => _finished = true);
                            }
                          },
                          child: Text(q.options[i]),
                        ),
                      ),
                    );
                  }),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
