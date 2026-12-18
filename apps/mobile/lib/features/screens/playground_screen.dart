import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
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
  final _codeCtrl = TextEditingController(
    text:
        "int calculateXp(int base, {bool isStreak = false}) {\n  return isStreak ? base * 2 : base;\n}\n\nvoid main() {\n  print(calculateXp(100, isStreak: true));\n}",
  );
  bool _running = false;
  String? _console;
  bool? _passed;

  @override
  void dispose() {
    _codeCtrl.dispose();
    super.dispose();
  }

  Future<void> _run() async {
    setState(() => _running = true);
    final res = await ref
        .read(apiRepositoryProvider)
        .runPlaygroundCode('pg-1', _codeCtrl.text);
    setState(() {
      _running = false;
      _passed = res.passed;
      _console = res.consoleLog;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('XP Multiplier Calculator',
                  style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 6),
              Text(
                'Write calculateXp(int base, {bool isStreak = false}) and print the result in main().',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _codeCtrl,
                maxLines: 10,
                style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
                decoration: const InputDecoration(
                  labelText: 'main.dart',
                  alignLabelWithHint: true,
                ),
              ),
              const SizedBox(height: 14),
              ElevatedButton.icon(
                onPressed: _running ? null : _run,
                icon: const Icon(Icons.play_arrow),
                label: Text(_running ? 'Running...' : l10n.runCode),
              ),
              if (_console != null) ...[
                const SizedBox(height: 12),
                Container(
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
                    style: TextStyle(
                      fontFamily: 'monospace',
                      fontSize: 12,
                      color: (_passed ?? false)
                          ? ArenaColors.statusSuccess
                          : ArenaColors.statusError,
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
