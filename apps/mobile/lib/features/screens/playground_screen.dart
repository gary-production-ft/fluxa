import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/motion/effects_tier.dart';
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
      'Write `calculateXp(int base, {bool isStreak = false})` that doubles `base` when `isStreak` is true.',
      'int calculateXp(int base, {bool isStreak = false}) {\n  return isStreak ? base * 2 : base;\n}\n\nvoid main() {\n  print(calculateXp(100, isStreak: true));\n}',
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
  bool _focusMode = false;
  int _queuePosition = 0;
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
    ref.read(effectsProvider.notifier).playHaptic(SoundEffect.tap);
    setState(() {
      _running = true;
      _queuePosition = 1;
    });
    final res = await ref
        .read(apiRepositoryProvider)
        .runPlaygroundCode(_challenges[_challengeIdx].$1, _codeCtrl.text);
    if (!mounted) return;
    ref.read(effectsProvider.notifier).playSound(
          res.passed ? SoundEffect.correct : SoundEffect.wrong,
        );
    setState(() {
      _running = false;
      _queuePosition = 0;
      _passed = res.passed;
      _console = res.consoleLog;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final current = _challenges[_challengeIdx];
    final isWide = MediaQuery.sizeOf(context).width >= 780;

    final problemPane = SolidSurface(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (!_focusMode) ...[
            const Text(BrandVoice.playgroundTitle,
                style: ArenaTypography.headingPrimary),
            const SizedBox(height: 4),
            const Text(BrandVoice.playgroundSubtitle,
                style: ArenaTypography.bodySecondary),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: List.generate(_challenges.length, (i) {
                return ChoiceChip(
                  label: Text(_challenges[i].$2),
                  selected: i == _challengeIdx,
                  onSelected: (_) => _selectChallenge(i),
                );
              }),
            ),
            const SizedBox(height: 14),
          ],
          Text(current.$2, style: ArenaTypography.headingSecondary),
          const SizedBox(height: 6),
          Text(current.$3, style: ArenaTypography.bodySecondary),
          const SizedBox(height: 12),
          const Text('VERIFICATION CASES', style: ArenaTypography.sectionEyebrow),
          const SizedBox(height: 8),
          for (final tc in current.$5)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Row(
                children: [
                  Icon(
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
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '${_passed == true ? "PASS · " : _passed == false ? "FAIL · " : ""}$tc',
                      style: ArenaTypography.codeCaption,
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );

    final editorPane = SolidSurface(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('WORKSPACE · main.dart',
                  style: ArenaTypography.sectionEyebrow),
              Row(
                children: [
                  IconButton(
                    tooltip: _focusMode ? 'Exit Focus Mode' : 'Focus Mode',
                    icon: Icon(_focusMode
                        ? Icons.fullscreen_exit
                        : Icons.fullscreen),
                    onPressed: () => setState(() => _focusMode = !_focusMode),
                  ),
                  IconButton(
                    tooltip: 'Reset starter code',
                    onPressed: () => _selectChallenge(_challengeIdx),
                    icon: const Icon(Icons.refresh),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 8),
          TextField(
            controller: _codeCtrl,
            maxLines: isWide ? 14 : 10,
            style: ArenaTypography.code,
            decoration: const InputDecoration(
              labelText: 'Editor · main.dart (Ctrl/Cmd + Enter to run)',
              alignLabelWithHint: true,
            ),
          ),
          const SizedBox(height: 14),
          if (_running)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                children: [
                  const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  ),
                  const SizedBox(width: 10),
                  Text(
                    'Waiting in sandbox queue (Position #$_queuePosition)...',
                    style: ArenaTypography.supporting.copyWith(
                      color: ArenaColors.accentSecondary,
                    ),
                  ),
                ],
              ),
            ),
          BouncyTap(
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
    );

    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.enter, control: true): () {
          if (!_running) _run();
        },
        const SingleActivator(LogicalKeyboardKey.enter, meta: true): () {
          if (!_running) _run();
        },
      },
      child: isWide
          ? SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(flex: 4, child: problemPane),
                  const SizedBox(width: 16),
                  Expanded(flex: 6, child: editorPane),
                ],
              ),
            )
          : ListView(
              padding: const EdgeInsets.all(20),
              children: [
                problemPane,
                const SizedBox(height: 14),
                editorPane,
              ],
            ),
    );
  }
}
