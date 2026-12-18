import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class MistakesRevisionScreen extends ConsumerWidget {
  const MistakesRevisionScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context)!;
    final mistakes = ref.watch(mistakesProvider);

    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: Text(l10n.mistakeNotebook),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.all(20),
        itemCount: mistakes.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (context, i) {
          final m = mistakes[i];
          return SolidSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      m.topicTitle,
                      style: const TextStyle(
                        fontSize: 12,
                        color: ArenaColors.accentSecondary,
                      ),
                    ),
                    if (m.resolved)
                      const Icon(Icons.check_circle,
                          color: ArenaColors.statusSuccess)
                    else
                      TextButton(
                        onPressed: () {
                          final next = [...mistakes];
                          next[i] = m.copyWith(resolved: true);
                          ref.read(mistakesProvider.notifier).state = next;
                        },
                        child: const Text('Mark Resolved'),
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(m.questionPrompt,
                    style: const TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                Text('Your answer: ${m.userAnswer}',
                    style: const TextStyle(color: ArenaColors.statusError)),
                Text('Correct: ${m.correctAnswer}',
                    style: const TextStyle(color: ArenaColors.statusSuccess)),
                const SizedBox(height: 6),
                Text(m.explanation,
                    style: Theme.of(context).textTheme.bodyMedium),
              ],
            ),
          );
        },
      ),
    );
  }
}
