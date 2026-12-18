import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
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
  int _combo = 0;

  Future<void> _submit(ArenaQuestion q) async {
    if (_selected == null) return;
    final res = await ref
        .read(apiRepositoryProvider)
        .submitAnswerWithOfflineQueue(question: q, selectedIndex: _selected!);

    if (res.isCorrect) {
      _combo += 1;
      final fx = _combo >= 3 ? SoundEffect.combo : SoundEffect.correct;
      ref.read(effectsProvider.notifier).playSound(fx);
      ref.read(userProvider.notifier).addXp(res.xpEarned);
    } else {
      _combo = 0;
      ref.read(effectsProvider.notifier).playSound(SoundEffect.wrong);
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
    final allQuestions = ref.watch(seedQuestionsProvider);
    final topicMatches =
        allQuestions.where((q) => q.topicId == widget.topicId).toList();
    final questions = topicMatches.isNotEmpty ? topicMatches : allQuestions;
    final q = questions[_index % questions.length];
    final multiplier = _combo >= 4 ? '2.0x' : _combo >= 2 ? '1.5x' : '1.0x';

    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: Text('${l10n.practiceArena} (${_index + 1}/${questions.length})'),
        actions: [
          if (_combo > 0)
            Padding(
              padding: const EdgeInsets.only(right: 14),
              child: Center(
                child: PopIn(
                  child: StatPill(
                    icon: Icons.bolt,
                    label: '${_combo}x Streak ($multiplier)',
                    color: ArenaColors.statusGold,
                  ),
                ),
              ),
            ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          JellyProgressBar(
            value: (_index + 1) / questions.length,
            label: 'Question ${_index + 1} of ${questions.length} · ${q.difficulty.toUpperCase()}',
          ),
          const SizedBox(height: 16),
          ShakeNo(
            trigger: _checked && !_isCorrect,
            child: SolidSurface(
              borderColor: _checked
                  ? (_isCorrect
                      ? ArenaColors.statusSuccess
                      : ArenaColors.statusError)
                  : null,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          q.prompt,
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                      ),
                      FluxMascot(
                        state: !_checked
                            ? FluxState.think
                            : _isCorrect
                                ? FluxState.cheer
                                : FluxState.encourage,
                        size: 48,
                      ),
                    ],
                  ),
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
                        style: ArenaTypography.code,
                      ),
                    ),
                  ],
                  const SizedBox(height: 16),
                  ...List.generate(q.options.length, (i) {
                    final isSel = _selected == i;
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: BouncyTap(
                        semanticLabel: q.options[i],
                        onTap: _checked
                            ? null
                            : () => setState(() => _selected = i),
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 14,
                          ),
                          decoration: BoxDecoration(
                            color: isSel
                                ? ArenaColors.accentPrimary
                                    .withValues(alpha: 0.22)
                                : ArenaColors.bgCode,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: isSel
                                  ? ArenaColors.accentPrimary
                                  : Colors.white.withValues(alpha: 0.12),
                            ),
                          ),
                          child: Text(q.options[i]),
                        ),
                      ),
                    );
                  }),
                  if (_checked) ...[
                    const SizedBox(height: 12),
                    PopIn(
                      child: Container(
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
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  _isCorrect
                                      ? l10n.correctFeedback(q.xpValue)
                                      : BrandVoice.wrongFeedbackTitle,
                                  style: ArenaTypography.cardTitle,
                                ),
                                if (_isCorrect) FloatingXP(xp: q.xpValue),
                              ],
                            ),
                            if (!_isCorrect)
                              Padding(
                                padding: const EdgeInsets.only(top: 6),
                                child: Chip(
                                  label: Text(l10n.incorrectFeedback),
                                  avatar: const Icon(
                                    Icons.bookmark_added,
                                    size: 16,
                                    color: ArenaColors.statusGold,
                                  ),
                                ),
                              ),
                            if (_queuedOffline)
                              Text(
                                l10n.offlineBanner,
                                style: ArenaTypography.supporting.copyWith(
                                  color: ArenaColors.statusGold,
                                ),
                              ),
                            const SizedBox(height: 6),
                            Text(_explanation, style: ArenaTypography.bodySecondary),
                          ],
                        ),
                      ),
                    ),
                  ],
                ],
              ),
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
