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

class GuestOnboardingScreen extends ConsumerStatefulWidget {
  const GuestOnboardingScreen({super.key});

  @override
  ConsumerState<GuestOnboardingScreen> createState() =>
      _GuestOnboardingScreenState();
}

class _GuestOnboardingScreenState extends ConsumerState<GuestOnboardingScreen> {
  int _step = 0; // 0 = 60s micro-lesson, 1 = daily goal + notif prompt
  int? _selectedAnswer;
  bool _rewardEarned = false;
  int _dailyGoalMinutes = 10;
  bool _notifAsked = false;

  void _checkFirstWin(int index) {
    setState(() {
      _selectedAnswer = index;
      if (index == 1) {
        _rewardEarned = true;
        ref.read(effectsProvider.notifier).playSound(SoundEffect.correct);
        ref.read(userProvider.notifier).addXp(50);
      } else {
        ref.read(effectsProvider.notifier).playSound(SoundEffect.wrong);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 500),
              child: _step == 0
                  ? SolidSurface(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Row(
                            children: [
                              FluxMascot(
                                state: _rewardEarned
                                    ? FluxState.celebrate
                                    : FluxState.think,
                                size: 58,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      BrandVoice.quickWinEyebrow,
                                      style: ArenaTypography.sectionEyebrow,
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      BrandVoice.quickWinTitle,
                                      style: ArenaTypography.headingSecondary,
                                    ),
                                  ],
                                ),
                              ),
                              if (_rewardEarned) const FloatingXP(xp: 50),
                            ],
                          ),
                          const SizedBox(height: 14),
                          const Text(
                            BrandVoice.quickWinPrompt,
                            style: ArenaTypography.cardTitle,
                          ),
                          const SizedBox(height: 10),
                          Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              color: ArenaColors.bgCode,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Text(
                              "void main() {\n  const base = 25;\n  print(base * 2);\n}",
                              style: ArenaTypography.code,
                            ),
                          ),
                          const SizedBox(height: 14),
                          for (final (idx, label) in [
                            (0, '25'),
                            (1, '50'),
                            (2, 'Compile error'),
                          ])
                            Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: OutlinedButton(
                                style: OutlinedButton.styleFrom(
                                  backgroundColor: _selectedAnswer == idx
                                      ? (idx == 1
                                          ? ArenaColors.statusSuccess
                                              .withValues(alpha: 0.18)
                                          : ArenaColors.statusError
                                              .withValues(alpha: 0.18))
                                      : null,
                                ),
                                onPressed: () => _checkFirstWin(idx),
                                child: Text(label),
                              ),
                            ),
                          if (_selectedAnswer != null && !_rewardEarned) ...[
                            const SizedBox(height: 8),
                            Text(
                              BrandVoice.quickWinRetry,
                              style: ArenaTypography.supporting.copyWith(
                                color: ArenaColors.statusError,
                              ),
                            ),
                          ],
                          if (_rewardEarned) ...[
                            const SizedBox(height: 8),
                            Text(
                              BrandVoice.quickWinSuccess,
                              style: ArenaTypography.cardTitle.copyWith(
                                color: ArenaColors.statusSuccess,
                                fontSize: 14,
                              ),
                            ),
                            const SizedBox(height: 12),
                            BouncyTap(
                              semanticLabel: 'Save your progress',
                              onTap: () => setState(() => _step = 1),
                              child: Container(
                                height: 48,
                                alignment: Alignment.center,
                                decoration: BoxDecoration(
                                  color: ArenaColors.accentPrimary,
                                  borderRadius: BorderRadius.circular(14),
                                ),
                                child: const Text(
                                  'Save Your Progress',
                                  style: ArenaTypography.button,
                                ),
                              ),
                            ),
                          ],
                        ],
                      ),
                    )
                  : GlassSurface(
                      glowColor: ArenaColors.accentSecondary,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          const Text(
                            BrandVoice.dailyPaceTitle,
                            style: ArenaTypography.headingPrimary,
                          ),
                          const SizedBox(height: 4),
                          const Text(
                            BrandVoice.dailyPaceSubtitle,
                            style: ArenaTypography.bodySecondary,
                          ),
                          const SizedBox(height: 14),
                          for (final (mins, label) in [
                            (5, 'Light · 5 min / day'),
                            (10, 'Steady · 10 min / day'),
                            (20, 'Focused · 20 min / day'),
                          ])
                            Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: OutlinedButton.icon(
                                style: OutlinedButton.styleFrom(
                                  alignment: AlignmentDirectional.centerStart,
                                  backgroundColor: _dailyGoalMinutes == mins
                                      ? ArenaColors.accentPrimary
                                          .withValues(alpha: 0.22)
                                      : null,
                                ),
                                onPressed: () =>
                                    setState(() => _dailyGoalMinutes = mins),
                                icon: Icon(
                                  _dailyGoalMinutes == mins
                                      ? Icons.radio_button_checked
                                      : Icons.radio_button_off,
                                ),
                                label: Text(label),
                              ),
                            ),
                          const SizedBox(height: 10),
                          SwitchListTile(
                            contentPadding: EdgeInsets.zero,
                            title: const Text(
                              'Daily study reminder (max 1/day, respects quiet hours)',
                              style: ArenaTypography.supporting,
                            ),
                            value: _notifAsked,
                            onChanged: (v) => setState(() => _notifAsked = v),
                          ),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: () => context.go('/auth'),
                            child: const Text('Create Account & Keep +50 XP'),
                          ),
                          const SizedBox(height: 8),
                          TextButton(
                            onPressed: () => context.go('/dashboard'),
                            child: const Text('Explore as Guest'),
                          ),
                        ],
                      ),
                    ),
            ),
          ),
        ),
      ),
    );
  }
}
