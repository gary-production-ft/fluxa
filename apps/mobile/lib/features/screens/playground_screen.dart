import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class PlaygroundScreen extends ConsumerStatefulWidget {
  const PlaygroundScreen({super.key});

  @override
  ConsumerState<PlaygroundScreen> createState() => _PlaygroundScreenState();
}

class _PlaygroundScreenState extends ConsumerState<PlaygroundScreen> {
  static const _challenges = [
    (
      'pg-1',
      'XP Multiplier Calculator',
      "Write `calculateXp(int base, {bool isStreak = false})` that doubles `base` when `isStreak` is true.",
      "int calculateXp(int base, {bool isStreak = false}) {\n  return isStreak ? base * 2 : base;\n}\n\nvoid main() {\n  print(calculateXp(100, isStreak: true));\n}",
      ['calculateXp(100, isStreak: true) -> 200', 'main() prints result'],
    ),
    (
      'pg-2',
      'Null-Safe Player Tag',
      "Write `formatTag(String? handle)` returning '@guest' if null or empty.",
      "String formatTag(String? handle) {\n  if (handle == null || handle.isEmpty) return '@guest';\n  return '@\$handle';\n}\n\nvoid main() {\n  print(formatTag(null));\n  print(formatTag('aria'));\n}",
      ["formatTag(null) -> @guest", "formatTag('aria') -> @aria"],
    ),
  ];

  int _challengeIdx = 0;
  late final TextEditingController _codeCtrl =
      TextEditingController(text: _challenges[0].$4);
  bool _running = false;
  String? _console;
  bool? _passed;

  @override
  void dispose() {
    _codeCtrl.dispose();
    super.dispose();
  }

  void _selectChallenge(int idx) {
    setState(() {
      _challengeIdx = idx;
      _codeCtrl.text = _challenges[idx].$4;
      _console = null;
      _passed = null;
    });
  }

  Future<void> _run() async {
    setState(() => _running = true);
    final res = await ref
        .read(apiRepositoryProvider)
        .runPlaygroundCode(_challenges[_challengeIdx].$1, _codeCtrl.text);
    setState(() {
      _running = false;
      _passed = res.passed;
      _console = res.consoleLog;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final current = _challenges[_challengeIdx];

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        const Text(
          BrandVoice.playgroundTitle,
          style: ArenaTypography.headingPrimary,
        ),
        const SizedBox(height: 4),
        const Text(
          BrandVoice.playgroundSubtitle,
          style: ArenaTypography.bodySecondary,
        ),
        const SizedBox(height: 14),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: List.generate(_challenges.length, (i) {
            final active = i == _challengeIdx;
            return ChoiceChip(
              label: Text(_challenges[i].$2),
              selected: active,
              onSelected: (_) => _selectChallenge(i),
            );
          }),
        ),
        const SizedBox(height: 14),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(current.$2, style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 6),
              Text(current.$3, style: Theme.of(context).textTheme.bodyMedium),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: current.$5
                    .map(
                      (tc) => Chip(
                        avatar: Icon(
                          _passed == true
                              ? Icons.check_circle
                              : _passed == false
                                  ? Icons.cancel
                                  : Icons.radio_button_unchecked,
                          size: 16,
                          color: _passed == true
                              ? ArenaColors.statusSuccess
                              : _passed == false
                                  ? ArenaColors.statusError
                                  : ArenaColors.textMuted,
                        ),
                        label: Text(
                          tc,
                          style: ArenaTypography.codeCaption,
                        ),
                      ),
                    )
                    .toList(),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _codeCtrl,
                maxLines: 10,
                style: ArenaTypography.code,
                decoration: const InputDecoration(
                  labelText: 'Editor · main.dart',
                  alignLabelWithHint: true,
                ),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  Expanded(
                    child: BouncyTap(
                      semanticLabel: l10n.runCode,
                      onTap: _running ? null : _run,
                      child: Container(
                        height: 48,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: ArenaColors.accentPrimary,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Text(
                          _running ? 'Executing...' : l10n.runCode,
                          style: ArenaTypography.button,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  IconButton(
                    tooltip: 'Reset starter code',
                    onPressed: () => _selectChallenge(_challengeIdx),
                    icon: const Icon(Icons.refresh),
                  ),
                ],
              ),
              if (_console != null) ...[
                const SizedBox(height: 12),
                PopIn(
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: ArenaColors.bgCode,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(
                        color: (_passed ?? false)
                            ? ArenaColors.statusSuccess
                            : ArenaColors.statusError,
                      ),
                    ),
                    child: Text(
                      _console!,
                      style: ArenaTypography.codeCaption.copyWith(
                        color: (_passed ?? false)
                            ? ArenaColors.statusSuccess
                            : ArenaColors.statusError,
                      ),
                    ),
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
