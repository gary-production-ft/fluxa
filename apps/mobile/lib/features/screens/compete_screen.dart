import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../state/arena_providers.dart';

class CompeteScreen extends ConsumerWidget {
  const CompeteScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(userProvider);
    final entries = [
      ('Kai Takahashi', 'Quality Sentinel', 14820),
      ('Elena Rostova', 'Motion Artist', 12190),
      ('Marcus Chen', 'State Commander', 9450),
      (user.name, user.rankTitle, user.xp + user.level * 1000),
    ];

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Text('Arena Leaderboards',
            style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 6),
        Text(
          'Composite score = Correctness + Difficulty + Consistency + Practical Coding',
          style: Theme.of(context).textTheme.bodyMedium,
        ),
        const SizedBox(height: 16),
        ...List.generate(entries.length, (i) {
          final e = entries[i];
          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: SolidSurface(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
              borderColor: e.$1 == user.name ? ArenaColors.accentPrimary : null,
              child: Row(
                children: [
                  Text(
                    '#${i + 1}',
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      color: ArenaColors.statusGold,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(e.$1,
                            style:
                                const TextStyle(fontWeight: FontWeight.w700)),
                        Text(e.$2,
                            style: const TextStyle(
                                fontSize: 12, color: ArenaColors.textMuted)),
                      ],
                    ),
                  ),
                  Text(
                    '${e.$3} pts',
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      color: ArenaColors.accentSecondary,
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }
}
