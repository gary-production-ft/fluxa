import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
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
    const options = [
      'Prints 10.5',
      'Compile-time error: double cannot be assigned to int',
      'Runtime exception',
    ];

    return Scaffold(
      appBar: AppBar(
        backgroundColor: ArenaColors.bgMain,
        title: const Text('Variables & Immutability'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          SolidSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '1. Type Inference vs. final & const',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 10),
                Text(
                  'Dart is statically typed. `var` locks the inferred type at initialization. `final` is assigned once at runtime, while `const` is canonicalized at compile time.',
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
                  child: const SelectableText(
                    "const maxPlayers = 15;\nfinal loginAt = DateTime.now();\nvar arena = 'Flutter Arena';",
                    style: TextStyle(fontFamily: 'monospace', fontSize: 13),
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
                const Text(
                  'INTERACTIVE CHECK • PREDICT THE OUTPUT',
                  style: TextStyle(
                    color: ArenaColors.accentSecondary,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 8),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: ArenaColors.bgCode,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Text(
                    'var score = 10;\nscore = 10.5;\nprint(score);',
                    style: TextStyle(fontFamily: 'monospace', fontSize: 13),
                  ),
                ),
                const SizedBox(height: 12),
                ...List.generate(options.length, (i) {
                  final selected = _selectedPredict == i;
                  final isCorrect = i == 1;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: SizedBox(
                      width: double.infinity,
                      child: OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          alignment: AlignmentDirectional.centerStart,
                          backgroundColor: _selectedPredict != null && isCorrect
                              ? ArenaColors.statusSuccess.withValues(alpha: 0.16)
                              : selected
                                  ? ArenaColors.statusError.withValues(alpha: 0.16)
                                  : null,
                        ),
                        onPressed: () => setState(() => _selectedPredict = i),
                        child: Text(options[i]),
                      ),
                    ),
                  );
                }),
              ],
            ),
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            onPressed: () {
              ref.read(userProvider.notifier).addXp(150);
              context.go('/practice/${widget.topicId}');
            },
            child: Text('${l10n.practiceArena} (+150 XP)'),
          ),
        ],
      ),
    );
  }
}
