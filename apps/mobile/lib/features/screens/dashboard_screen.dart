import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context)!;
    final user = ref.watch(userProvider);
    final queued = ref.watch(queuedCountProvider);
    final xpRatio = user.xp / user.xpToNextLevel;

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        if (queued > 0)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: GlassCard(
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
        GlassCard(
          glowColor: ArenaColors.accentPrimary,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: ArenaColors.accentPrimary,
                    child: Text(
                      user.name.isNotEmpty ? user.name[0].toUpperCase() : 'A',
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(user.name,
                            style: Theme.of(context).textTheme.titleLarge),
                        Text('Lv.${user.level} • ${user.rankTitle}',
                            style: Theme.of(context).textTheme.bodyMedium),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  StatPill(
                    icon: Icons.bolt,
                    label: l10n.xpLabel(user.xp),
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
              ArenaProgressBar(
                value: xpRatio,
                label: 'Level ${user.level} XP',
              ),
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
                style: const TextStyle(
                  color: ArenaColors.accentSecondary,
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Variables, Data Types & Operators',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 6),
              Text(
                'Master var, final, const, num, and Sound Null Safety.',
                style: Theme.of(context).textTheme.bodyMedium,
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
        GlassCard(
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
                      'The Dart Guardian (Boss Gate)',
                      style: TextStyle(fontWeight: FontWeight.w700),
                    ),
                    Text(
                      '85% Pass • 20 Min Timer • +500 XP',
                      style: TextStyle(
                        fontSize: 12,
                        color: ArenaColors.textMuted,
                      ),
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
    );
  }
}
