import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/brand/brand_voice.dart';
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
  final _friendCtrl = TextEditingController();
  final List<String> _friends = ['Elena Rostova', 'Sara Al-Mansoor'];
  final List<String> _pendingInvites = ['@marcus_dev'];

  @override
  void dispose() {
    _friendCtrl.dispose();
    super.dispose();
  }

  void _sendInvite() {
    final handle = _friendCtrl.text.trim();
    if (handle.isEmpty) return;
    _friendCtrl.clear();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Friend invite sent to $handle')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(userProvider);
    final optedOut = ref.watch(leaderboardOptOutProvider);
    final userScore = user.xp + user.level * 1000;
    final allEntries = [
      ('Kai Takahashi', 'Quality Sentinel', 14820, 34),
      ('Elena Rostova', 'Motion Artist', 12190, 21),
      ('Marcus Chen', 'State Commander', 9450, 14),
      ('Sara Al-Mansoor', 'Tree Crafter', 4820, 9),
      if (!optedOut) (user.name, user.rankTitle, userScore, user.streakDays),
    ];

    final filtered = switch (_scope) {
      'weekly' => allEntries
          .map((e) => (e.$1, e.$2, (e.$3 * 0.35).round(), e.$4))
          .toList(),
      'league' => [
          ('Elena Rostova', 'Emerald Soft League · Promotion Zone', 1640, 21),
          ('Sara Al-Mansoor', 'Emerald Soft League · Promotion Zone', 1210, 9),
          if (!optedOut)
            (
              user.name,
              'Emerald Soft League · Advance at Top 10 (No Demotion)',
              (userScore * 0.25).round(),
              user.streakDays,
            ),
        ],
      'friends' => allEntries
          .where((e) => _friends.contains(e.$1) || e.$1 == user.name)
          .toList(),
      'streaks' => [...allEntries]..sort((a, b) => b.$4.compareTo(a.$4)),
      _ => allEntries,
    };

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        const Text(
          BrandVoice.rankingsTitle,
          style: ArenaTypography.headingPrimary,
        ),
        const SizedBox(height: 6),
        const Text(
          BrandVoice.rankingsSubtitle,
          style: ArenaTypography.bodySecondary,
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final (id, label) in [
              ('global', 'Global'),
              ('weekly', 'Weekly'),
              ('league', 'Soft League'),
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
        if (optedOut)
          GlassSurface(
            glowColor: ArenaColors.accentPrimary,
            child: Row(
              children: [
                const Icon(Icons.visibility_off,
                    color: ArenaColors.accentSecondary),
                const SizedBox(width: 10),
                const Expanded(
                  child: Text(
                    'Public rankings opt-out is enabled in your Profile.',
                    style: ArenaTypography.supporting,
                  ),
                ),
                TextButton(
                  onPressed: () =>
                      ref.read(leaderboardOptOutProvider.notifier).state = false,
                  child: const Text('Rejoin'),
                ),
              ],
            ),
          )
        else
          GlassSurface(
            glowColor: ArenaColors.accentSecondary,
            child: Row(
              children: [
                const Icon(Icons.trending_up,
                    color: ArenaColors.accentSecondary),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    _scope == 'league'
                        ? 'Soft League (30 learners): Top 10 advance next week — zero demotion.'
                        : 'Next Milestone: ${(4820 - userScore).clamp(0, 99999)} pts behind Sara Al-Mansoor',
                    style: ArenaTypography.supporting.copyWith(
                      color: ArenaColors.textMain,
                    ),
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
                    style: ArenaTypography.metric.copyWith(
                      color: ArenaColors.statusGold,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(e.$1, style: ArenaTypography.cardTitle),
                        Text(
                          '${e.$2} · ${e.$4}d streak',
                          style: ArenaTypography.supporting,
                        ),
                      ],
                    ),
                  ),
                  Text(
                    '${e.$3} pts',
                    style: ArenaTypography.metricSmall.copyWith(
                      color: ArenaColors.accentSecondary,
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
        const SizedBox(height: 10),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('FRIENDS & STUDY CIRCLE',
                  style: ArenaTypography.sectionEyebrow),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _friendCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Invite by handle (e.g. @kai_dev)',
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton(
                    onPressed: _sendInvite,
                    child: const Text('Invite'),
                  ),
                ],
              ),
              if (_pendingInvites.isNotEmpty) ...[
                const SizedBox(height: 10),
                for (final inv in _pendingInvites)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text('Pending invite from $inv',
                        style: ArenaTypography.supporting),
                    trailing: TextButton(
                      onPressed: () {
                        setState(() {
                          _pendingInvites.remove(inv);
                          _friends.add('Marcus Chen');
                        });
                      },
                      child: const Text('Accept'),
                    ),
                  ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}
