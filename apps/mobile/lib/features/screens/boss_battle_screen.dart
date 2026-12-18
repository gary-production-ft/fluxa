import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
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
  bool _finished = false;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (_secondsLeft > 0 && !_finished) {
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

    if (_finished) {
      final pct = ((_correct / questions.length) * 100).round();
      final passed = pct >= 85;
      return Scaffold(
        appBar: AppBar(title: const Text('Boss Result')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: GlassCard(
              glowColor:
                  passed ? ArenaColors.statusGold : ArenaColors.statusError,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    passed ? Icons.emoji_events : Icons.shield_outlined,
                    size: 56,
                    color: passed
                        ? ArenaColors.statusGold
                        : ArenaColors.statusError,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    passed ? 'The Dart Guardian Defeated!' : 'Gate Held ($pct%)',
                    style: Theme.of(context).textTheme.headlineMedium,
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),
                  Text('Score: $_correct / ${questions.length} ($pct%)'),
                  const SizedBox(height: 18),
                  ElevatedButton(
                    onPressed: () => context.go('/dashboard'),
                    child: const Text('Return to Dashboard'),
                  ),
                ],
              ),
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
                color: ArenaColors.statusGold,
              ),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          ArenaProgressBar(
            value: (_index + 1) / questions.length,
            label: 'Boss Strike ${_index + 1}/${questions.length}',
            color: ArenaColors.statusGold,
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
                          if (i == q.correctIndex) _correct += 1;
                          if (_index + 1 < questions.length) {
                            setState(() => _index += 1);
                          } else {
                            final pct =
                                ((_correct / questions.length) * 100).round();
                            if (pct >= 85) {
                              ref.read(userProvider.notifier).addXp(500);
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
    );
  }
}
