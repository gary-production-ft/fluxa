import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../state/arena_providers.dart';

class RoadmapScreen extends ConsumerWidget {
  const RoadmapScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return FutureBuilder<List<Map<String, dynamic>>>(
      future: ref.read(apiRepositoryProvider).fetchRoadmapWithCache(),
      builder: (context, snap) {
        if (!snap.hasData) {
          return const Center(child: CircularProgressIndicator());
        }
        final levels = snap.data!;
        return ListView.separated(
          padding: const EdgeInsets.all(20),
          itemCount: levels.length,
          separatorBuilder: (_, __) => const SizedBox(height: 14),
          itemBuilder: (context, index) {
            final lvl = levels[index];
            final unlocked = lvl['isUnlocked'] as bool? ?? false;
            final topics = (lvl['topics'] as List<dynamic>? ?? [])
                .cast<Map<String, dynamic>>();
            return GlassCard(
              glowColor: unlocked ? ArenaColors.accentPrimary : null,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      CircleAvatar(
                        backgroundColor: unlocked
                            ? ArenaColors.accentPrimary
                            : Colors.white10,
                        child: Text('L${lvl['levelNumber']}'),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Level ${lvl['levelNumber']}: ${lvl['title']}',
                              style: Theme.of(context).textTheme.titleLarge,
                            ),
                            Text(
                              lvl['subtitle'] as String? ?? '',
                              style: Theme.of(context).textTheme.bodyMedium,
                            ),
                          ],
                        ),
                      ),
                      Icon(
                        unlocked ? Icons.lock_open : Icons.lock,
                        color: unlocked
                            ? ArenaColors.statusSuccess
                            : ArenaColors.textMuted,
                      ),
                    ],
                  ),
                  if (topics.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    ...topics.map((t) {
                      final mastery = (t['masteryPercent'] as num?)?.toInt() ?? 0;
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(14),
                          onTap: unlocked
                              ? () => context.push('/lesson/${t['id']}')
                              : null,
                          child: SolidSurface(
                            padding: const EdgeInsets.all(14),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        t['title'] as String,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        '$mastery% Mastery',
                                        style: const TextStyle(
                                          fontSize: 12,
                                          color: ArenaColors.accentSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const Icon(Icons.chevron_right),
                              ],
                            ),
                          ),
                        ),
                      );
                    }),
                  ],
                ],
              ),
            );
          },
        );
      },
    );
  }
}
