import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../core/widgets/prism_signature_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  bool _restDay = false;
  bool _dailyChestClaimed = false;

  void _showFluxTip() {
    ref.read(effectsProvider.notifier).playSound(SoundEffect.tap);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text(
          'Flux Dart Tip: `const` widgets are canonicalized and skipped during rebuilds!',
        ),
      ),
    );
  }

  void _claimDeterministicChest() {
    if (_dailyChestClaimed) return;
    setState(() => _dailyChestClaimed = true);
    ref.read(effectsProvider.notifier).playSound(SoundEffect.badge);
    ref.read(userProvider.notifier).addXp(100);
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ArenaColors.bgSecondary,
        title: const Text(
          'Daily Goal Reached',
          style: ArenaTypography.headingSecondary,
        ),
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            FluxMascot(state: FluxState.celebrate, size: 72),
            SizedBox(height: 12),
            Text(
              'You earned today\'s fixed +100 XP milestone bonus.',
              style: ArenaTypography.bodySecondary,
              textAlign: TextAlign.center,
            ),
          ],
        ),
        actions: [
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.of(ctx).pop(),
                  child: const Text('Done for today'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton(
                  onPressed: () => Navigator.of(ctx).pop(),
                  child: const Text('Keep Learning'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final user = ref.watch(userProvider);
    final cosmetic = ref.watch(fluxCosmeticProvider);
    final stage = FluxEvolutionStage.fromMastery(user.masteryPercent);
    final missions = ref.watch(missionsProvider);
    final queued = ref.watch(queuedCountProvider);
    final xpRatio = user.xp / user.xpToNextLevel;
    final minsLeft = ((user.xpToNextLevel - user.xp) / 140).ceil().clamp(1, 12);
    const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    return RefreshIndicator(
      onRefresh: () async {
        await ref.read(apiRepositoryProvider).fetchRoadmapWithCache();
      },
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          if (queued > 0)
            Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: GlassSurface(
                glowColor: ArenaColors.statusGold,
                child: Row(
                  children: [
                    const Icon(Icons.cloud_off, color: ArenaColors.statusGold),
                    const SizedBox(width: 10),
                    Expanded(child: Text('${l10n.offlineBanner} ($queued)')),
                    TextButton(
                      onPressed: () async {
                        final synced = await ref
                            .read(apiRepositoryProvider)
                            .syncQueuedAttempts();
                        final left = await ref
                            .read(apiRepositoryProvider)
                            .getQueuedCount();
                        ref.read(queuedCountProvider.notifier).state = left;
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(content: Text('Synced $synced attempts')),
                          );
                        }
                      },
                      child: Text(l10n.syncNow),
                    ),
                  ],
                ),
              ),
            ),
          GlassSurface(
            glowColor: ArenaColors.accentPrimary,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    FluxMascot(
                      state: _restDay ? FluxState.sleepy : FluxState.idle,
                      stage: stage,
                      cosmetic: cosmetic,
                      size: 58,
                      onEasterEggTap: _showFluxTip,
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'LEVEL ${user.level} · ${user.rankTitle.toUpperCase()}',
                            style: ArenaTypography.sectionEyebrow,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            user.name,
                            style: ArenaTypography.headingPrimary,
                          ),
                          Text(
                            'Flux Form: ${stage.label} · ~$minsLeft min to Level ${user.level + 1}',
                            style: ArenaTypography.labelMeta,
                          ),
                        ],
                      ),
                    ),
                    const DailyGoalRing(minutesDone: 7, goalMinutes: 10),
                    const SizedBox(width: 4),
                    IconButton(
                      tooltip: 'Toggle rest day',
                      onPressed: () => setState(() => _restDay = !_restDay),
                      icon: Icon(
                        _restDay ? Icons.bedtime : Icons.local_fire_department,
                        color: _restDay
                            ? ArenaColors.textMuted
                            : ArenaColors.statusGold,
                      ),
                    ),
                  ],
                ),
                if (_restDay)
                  Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: Text(
                      BrandVoice.restDayActive,
                      style: ArenaTypography.supporting.copyWith(
                        color: ArenaColors.accentSecondary,
                      ),
                    ),
                  ),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    StatPill(
                      icon: Icons.bolt,
                      label: '${user.xp} XP',
                      color: ArenaColors.accentPrimary,
                    ),
                    StatPill(
                      icon: Icons.local_fire_department,
                      label: l10n.streakDays(user.streakDays),
                      color: ArenaColors.statusGold,
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Expanded(
                      child: JellyProgressBar(
                        value: xpRatio,
                        label: 'Level ${user.level} XP',
                      ),
                    ),
                    const SizedBox(width: 12),
                    NumberTicker(
                      value: user.xp,
                      suffix: ' XP',
                      style: ArenaTypography.metric.copyWith(
                        color: ArenaColors.accentSecondary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: List.generate(7, (idx) {
                    final active = idx < user.streakDays.clamp(0, 7);
                    return Column(
                      children: [
                        Container(
                          width: 30,
                          height: 30,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: active
                                ? ArenaColors.statusGold.withValues(alpha: 0.2)
                                : Colors.white.withValues(alpha: 0.05),
                            border: Border.all(
                              color: active
                                  ? ArenaColors.statusGold
                                  : Colors.white.withValues(alpha: 0.12),
                            ),
                          ),
                          child: Icon(
                            active ? Icons.check : Icons.circle,
                            size: active ? 15 : 6,
                            color: active
                                ? ArenaColors.statusGold
                                : ArenaColors.textMuted,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          weekDays[idx],
                          style: const TextStyle(
                            fontSize: 11,
                            color: ArenaColors.textMuted,
                          ),
                        ),
                      ],
                    );
                  }),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          SolidSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  BrandVoice.missionsEyebrow,
                  style: ArenaTypography.sectionEyebrow,
                ),
                const SizedBox(height: 10),
                for (final m in missions) ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          m.title,
                          style: ArenaTypography.cardTitle,
                        ),
                      ),
                      Text(
                        '+${m.xpReward} XP',
                        style: ArenaTypography.metricSmall.copyWith(
                          color: m.completed
                              ? ArenaColors.statusSuccess
                              : ArenaColors.statusGold,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  JellyProgressBar(
                    value: m.progress / m.target,
                    color: m.completed
                        ? ArenaColors.statusSuccess
                        : ArenaColors.accentSecondary,
                  ),
                  const SizedBox(height: 10),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          SolidSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  l10n.nextTask.toUpperCase(),
                  style: ArenaTypography.sectionEyebrow,
                ),
                const SizedBox(height: 8),
                const Text(
                  'Variables, Data Types & Operators',
                  style: ArenaTypography.headingSecondary,
                ),
                const SizedBox(height: 6),
                const Text(
                  'Understand var, final, const, num, and Sound Null Safety.',
                  style: ArenaTypography.bodySecondary,
                ),
                const SizedBox(height: 16),
                Wrap(
                  spacing: 10,
                  runSpacing: 10,
                  children: [
                    ElevatedButton.icon(
                      onPressed: () =>
                          context.push('/lesson/dart-variables-types'),
                      icon: const Icon(Icons.menu_book),
                      label: Text(l10n.startLesson),
                    ),
                    OutlinedButton.icon(
                      onPressed: () =>
                          context.push('/practice/dart-variables-types'),
                      icon: const Icon(Icons.sports_esports),
                      label: Text(l10n.practiceArena),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          SolidSurface(
            borderColor: ArenaColors.statusSuccess.withValues(alpha: 0.4),
            child: Row(
              children: [
                const Icon(Icons.inventory_2, color: ArenaColors.statusSuccess),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(BrandVoice.chestTitle,
                          style: ArenaTypography.cardTitle),
                      Text(BrandVoice.chestSubtitle,
                          style: ArenaTypography.supporting),
                    ],
                  ),
                ),
                ElevatedButton(
                  onPressed:
                      _dailyChestClaimed ? null : _claimDeterministicChest,
                  child: Text(_dailyChestClaimed ? 'Claimed' : 'Claim +100 XP'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          GlassSurface(
            glowColor: ArenaColors.statusGold,
            child: Row(
              children: [
                const Icon(Icons.shield, color: ArenaColors.statusGold, size: 32),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        BrandVoice.bossCardTitle,
                        style: ArenaTypography.cardTitle,
                      ),
                      Text(
                        BrandVoice.bossCardMeta,
                        style: ArenaTypography.supporting,
                      ),
                    ],
                  ),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: ArenaColors.statusGold,
                    foregroundColor: ArenaColors.bgMain,
                  ),
                  onPressed: () => context.push('/boss/boss-dart-guardian'),
                  child: Text(l10n.bossBattle),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => context.push('/mistakes'),
                  icon: const Icon(Icons.bookmark),
                  label: Text(l10n.mistakeNotebook),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => context.push('/mistakes'),
                  icon: const Icon(Icons.refresh),
                  label: Text(l10n.revisionMode),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
