import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class LessonScreen extends ConsumerStatefulWidget {
  final String topicId;
  const LessonScreen({super.key, required this.topicId});

  @override
  ConsumerState<LessonScreen> createState() => _LessonScreenState();
}

class _LessonScreenState extends ConsumerState<LessonScreen> {
  int? _selectedPredict;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final lessons = ref.watch(topicLessonsProvider);
    final lesson = lessons[widget.topicId] ??
        lessons['dart-variables-types']!;

    final answered = _selectedPredict != null;
    final isRight = _selectedPredict == lesson.predictCorrectIndex;

    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: Text(lesson.title),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          SolidSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  lesson.heading,
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 10),
                Text(
                  lesson.body,
                  style: Theme.of(context).textTheme.bodyLarge,
                ),
                const SizedBox(height: 14),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: ArenaColors.bgCode,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: SelectableText(
                    lesson.codeSnippet,
                    style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          SolidSurface(
            borderColor: ArenaColors.accentPrimary.withValues(alpha: 0.5),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Expanded(
                      child: Text(
                        'INTERACTIVE CHECK • PREDICT THE OUTPUT',
                        style: TextStyle(
                          color: ArenaColors.accentSecondary,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                    FluxMascot(
                      state: !answered
                          ? FluxState.think
                          : isRight
                              ? FluxState.cheer
                              : FluxState.encourage,
                      size: 42,
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  lesson.predictPrompt,
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 8),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: ArenaColors.bgCode,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    lesson.predictCode,
                    style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
                  ),
                ),
                const SizedBox(height: 12),
                ...List.generate(lesson.predictOptions.length, (i) {
                  final selected = _selectedPredict == i;
                  final isCorrect = i == lesson.predictCorrectIndex;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: BouncyTap(
                      semanticLabel: lesson.predictOptions[i],
                      onTap: () {
                        setState(() => _selectedPredict = i);
                        ref.read(effectsProvider.notifier).playSound(
                              isCorrect ? SoundEffect.correct : SoundEffect.wrong,
                            );
                      },
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: answered && isCorrect
                              ? ArenaColors.statusSuccess.withValues(alpha: 0.18)
                              : selected
                                  ? ArenaColors.statusError
                                      .withValues(alpha: 0.18)
                                  : ArenaColors.bgCode,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: answered && isCorrect
                                ? ArenaColors.statusSuccess
                                : selected
                                    ? ArenaColors.statusError
                                    : Colors.white.withValues(alpha: 0.12),
                          ),
                        ),
                        child: Text(lesson.predictOptions[i]),
                      ),
                    ),
                  );
                }),
                if (answered) ...[
                  const SizedBox(height: 8),
                  PopIn(
                    child: Text(
                      lesson.predictExplanation,
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 20),
          BouncyTap(
            semanticLabel: '${l10n.practiceArena} (+150 XP)',
            onTap: () {
              ref.read(userProvider.notifier).addXp(150);
              context.go('/practice/${widget.topicId}');
            },
            child: Container(
              height: 48,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: ArenaColors.accentPrimary,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                '${l10n.practiceArena} (+150 XP)',
                style: const TextStyle(fontWeight: FontWeight.w700),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
