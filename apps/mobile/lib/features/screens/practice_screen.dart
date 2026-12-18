import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/network/api_repository.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class PracticeScreen extends ConsumerStatefulWidget {
  final String topicId;
  const PracticeScreen({super.key, required this.topicId});

  @override
  ConsumerState<PracticeScreen> createState() => _PracticeScreenState();
}

class _PracticeScreenState extends ConsumerState<PracticeScreen> {
  int _index = 0;
  int? _selected;
  bool _checked = false;
  bool _isCorrect = false;
  String _explanation = '';
  bool _queuedOffline = false;

  Future<void> _submit(ArenaQuestion q) async {
    if (_selected == null) return;
    final res = await ref
        .read(apiRepositoryProvider)
        .submitAnswerWithOfflineQueue(question: q, selectedIndex: _selected!);

    if (res.isCorrect) {
      ref.read(userProvider.notifier).addXp(res.xpEarned);
    } else {
      final list = ref.read(mistakesProvider);
      ref.read(mistakesProvider.notifier).state = [
        MistakeRecord(
          id: 'mst-${DateTime.now().millisecondsSinceEpoch}',
          topicTitle: q.topicId,
          questionPrompt: q.prompt,
          userAnswer: q.options[_selected!],
          correctAnswer: q.options[q.correctIndex],
          explanation: res.explanation,
        ),
        ...list,
      ];
    }

    if (res.queuedOffline) {
      final count = await ref.read(apiRepositoryProvider).getQueuedCount();
      ref.read(queuedCountProvider.notifier).state = count;
    }

    setState(() {
      _checked = true;
      _isCorrect = res.isCorrect;
      _explanation = res.explanation;
      _queuedOffline = res.queuedOffline;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final questions = ref.watch(seedQuestionsProvider);
    final q = questions[_index];

    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: Text('${l10n.practiceArena} (${_index + 1}/${questions.length})'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          ArenaProgressBar(
            value: (_index + 1) / questions.length,
            label: q.difficulty.toUpperCase(),
          ),
          const SizedBox(height: 16),
          SolidSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(q.prompt, style: Theme.of(context).textTheme.titleLarge),
                if (q.code != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: ArenaColors.bgCode,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      q.code!,
                      style: const TextStyle(fontFamily: 'monospace'),
                    ),
                  ),
                ],
                const SizedBox(height: 16),
                ...List.generate(q.options.length, (i) {
                  final isSel = _selected == i;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: SizedBox(
                      width: double.infinity,
                      child: OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          alignment: AlignmentDirectional.centerStart,
                          backgroundColor: isSel
                              ? ArenaColors.accentPrimary.withValues(alpha: 0.2)
                              : null,
                        ),
                        onPressed:
                            _checked ? null : () => setState(() => _selected = i),
                        child: Text(q.options[i]),
                      ),
                    ),
                  );
                }),
                if (_checked) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: (_isCorrect
                              ? ArenaColors.statusSuccess
                              : ArenaColors.statusError)
                          .withValues(alpha: 0.14),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _isCorrect
                              ? l10n.correctFeedback(q.xpValue)
                              : l10n.incorrectFeedback,
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                        if (_queuedOffline)
                          Text(
                            l10n.offlineBanner,
                            style: const TextStyle(
                              fontSize: 12,
                              color: ArenaColors.statusGold,
                            ),
                          ),
                        const SizedBox(height: 6),
                        Text(_explanation),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 18),
          if (!_checked)
            ElevatedButton(
              onPressed: _selected == null ? null : () => _submit(q),
              child: Text(l10n.checkAnswer),
            )
          else
            ElevatedButton(
              onPressed: () {
                if (_index + 1 < questions.length) {
                  setState(() {
                    _index += 1;
                    _selected = null;
                    _checked = false;
                  });
                } else {
                  context.go('/dashboard');
                }
              },
              child: Text(l10n.nextQuestion),
            ),
        ],
      ),
    );
  }
}
