import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../state/arena_providers.dart';

class CompeteScreen extends ConsumerStatefulWidget {
  const CompeteScreen({super.key});

  @override
  ConsumerState<CompeteScreen> createState() => _CompeteScreenState();
}

class _CompeteScreenState extends ConsumerState<CompeteScreen> {
  String _scope = 'global';

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(userProvider);
    final userScore = user.xp + user.level * 1000;
    final allEntries = [
      ('Kai Takahashi', 'Quality Sentinel', 14820, 34),
      ('Elena Rostova', 'Motion Artist', 12190, 21),
      ('Marcus Chen', 'State Commander', 9450, 14),
      ('Sara Al-Mansoor', 'Tree Crafter', 4820, 9),
      (user.name, user.rankTitle, userScore, user.streakDays),
    ];

    final filtered = switch (_scope) {
      'weekly' => allEntries
          .map((e) => (e.$1, e.$2, (e.$3 * 0.35).round(), e.$4))
          .toList(),
      'friends' => [allEntries[1], allEntries[3], allEntries[4]],
      'streaks' => [...allEntries]..sort((a, b) => b.$4.compareTo(a.$4)),
      _ => allEntries,
    };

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
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          children: [
            for (final (id, label) in [
              ('global', 'Global'),
              ('weekly', 'Weekly'),
              ('friends', 'Friends'),
              ('streaks', 'Top Streaks'),
            ])
              ChoiceChip(
                label: Text(label),
                selected: _scope == id,
                onSelected: (_) => setState(() => _scope = id),
              ),
          ],
        ),
        const SizedBox(height: 14),
        GlassSurface(
          glowColor: ArenaColors.accentSecondary,
          child: Row(
            children: [
              const Icon(Icons.trending_up, color: ArenaColors.accentSecondary),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  'You vs. Next Rank: ${(4820 - userScore).clamp(0, 99999)} pts to pass Sara Al-Mansoor',
                  style: const TextStyle(fontSize: 13),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        ...List.generate(filtered.length, (i) {
          final e = filtered[i];
          final isMe = e.$1 == user.name;
          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: SolidSurface(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
              borderColor: isMe ? ArenaColors.accentPrimary : null,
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
                        Text('${e.$2} • ${e.$4}d streak',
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
