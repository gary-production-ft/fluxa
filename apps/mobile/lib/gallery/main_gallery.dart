import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/brand/flux_mascot.dart';
import '../core/motion/motion_primitives.dart';
import '../core/theme/arena_theme.dart';
import '../core/widgets/prism_signature_widgets.dart';

void main() {
  runApp(const ProviderScope(child: PrismGalleryApp()));
}

class PrismGalleryApp extends StatefulWidget {
  const PrismGalleryApp({super.key});

  @override
  State<PrismGalleryApp> createState() => _PrismGalleryAppState();
}

class _PrismGalleryAppState extends State<PrismGalleryApp> {
  ThemeMode _mode = ThemeMode.dark;
  bool _rtl = false;
  double _textScale = 1.0;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Fluxa Component Gallery',
      debugShowCheckedModeBanner: false,
      theme: buildPrismLightTheme(),
      darkTheme: buildArenaTheme(),
      themeMode: _mode,
      home: Directionality(
        textDirection: _rtl ? TextDirection.rtl : TextDirection.ltr,
        child: MediaQuery(
          data: MediaQueryData(textScaler: TextScaler.linear(_textScale)),
          child: Scaffold(
            appBar: AppBar(
              title: const Text('Prism Arena Component Gallery'),
              actions: [
                IconButton(
                  tooltip: 'Toggle Light/Dark',
                  icon: Icon(_mode == ThemeMode.dark
                      ? Icons.light_mode
                      : Icons.dark_mode),
                  onPressed: () => setState(() => _mode =
                      _mode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark),
                ),
                TextButton(
                  onPressed: () => setState(() => _rtl = !_rtl),
                  child: Text(_rtl ? 'RTL' : 'LTR'),
                ),
                TextButton(
                  onPressed: () =>
                      setState(() => _textScale = _textScale > 1.2 ? 1.0 : 1.4),
                  child: Text('${_textScale.toStringAsFixed(1)}x'),
                ),
              ],
            ),
            body: ListView(
              padding: const EdgeInsets.all(20),
              children: [
                const Text('Brand & Mascot States',
                    style: ArenaTypography.headingSecondary),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 12,
                  runSpacing: 12,
                  children: [
                    const FluxaLogo(size: 52),
                    for (final s in FluxState.values)
                      FluxMascot(state: s, size: 48),
                  ],
                ),
                const SizedBox(height: 20),
                const Text('Momentum & Data-Viz',
                    style: ArenaTypography.headingSecondary),
                const SizedBox(height: 10),
                const Row(
                  children: [
                    DailyGoalRing(minutesDone: 8, goalMinutes: 10),
                    SizedBox(width: 16),
                    Expanded(
                      child: JellyProgressBar(
                        value: 0.72,
                        label: 'Dart Fundamentals Mastery',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                const SkillRadarChart(
                  skills: {
                    'Syntax': 0.88,
                    'Control': 0.74,
                    'Collections': 0.65,
                    'Null Safety': 0.80,
                    'Functions': 0.70,
                  },
                ),
                const SizedBox(height: 20),
                const Text('Holofoil Badges & Illustrated States',
                    style: ArenaTypography.headingSecondary),
                const SizedBox(height: 10),
                const HolofoilBadge(
                  title: 'Sharp Mind',
                  rarity: 'Epic Milestone',
                  icon: Icons.psychology,
                ),
                const SizedBox(height: 12),
                const IllustratedStateCard(
                  kind: IllustratedKind.empty,
                  title: 'No Mistakes Queued',
                  body: 'All practiced concepts are clear.',
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
