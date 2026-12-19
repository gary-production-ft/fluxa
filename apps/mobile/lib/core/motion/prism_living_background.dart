import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../theme/prism_tokens.dart';
import 'effects_tier.dart';

class PrismShaderCache {
  static ui.FragmentProgram? _auroraProgram;

  static Future<void> warmUp() async {
    if (_auroraProgram != null) return;
    try {
      _auroraProgram =
          await ui.FragmentProgram.fromAsset('shaders/prism_aurora.frag');
    } catch (_) {
      // Fallback to static gradient in test or unsupported software renderers
    }
  }

  static ui.FragmentProgram? get aurora => _auroraProgram;
}

class PrismLivingBackground extends ConsumerStatefulWidget {
  final Widget child;
  const PrismLivingBackground({super.key, required this.child});

  @override
  ConsumerState<PrismLivingBackground> createState() =>
      _PrismLivingBackgroundState();
}

class _PrismLivingBackgroundState extends ConsumerState<PrismLivingBackground>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 24),
    );
    PrismShaderCache.warmUp().then((_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final effects = ref.watch(effectsProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final palette = isDark ? PrismPalette.dark : PrismPalette.light;
    final useShader =
        !effects.isReduced && effects.allowParticles && PrismShaderCache.aurora != null;

    if (useShader && !_ctrl.isAnimating) {
      _ctrl.repeat();
    } else if (!useShader && _ctrl.isAnimating) {
      _ctrl.stop();
    }

    return Stack(
      children: [
        Positioned.fill(
          child: RepaintBoundary(
            child: useShader
                ? AnimatedBuilder(
                    animation: _ctrl,
                    builder: (_, __) => CustomPaint(
                      painter: _AuroraPainter(
                        program: PrismShaderCache.aurora!,
                        time: _ctrl.value * 24.0,
                        isDark: isDark,
                      ),
                    ),
                  )
                : DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: RadialGradient(
                        center: const Alignment(-0.65, -0.75),
                        radius: 1.35,
                        colors: [
                          palette.accentPrimary
                              .withValues(alpha: isDark ? 0.14 : 0.06),
                          palette.bgBase,
                        ],
                      ),
                    ),
                  ),
          ),
        ),
        widget.child,
      ],
    );
  }
}

class _AuroraPainter extends CustomPainter {
  final ui.FragmentProgram program;
  final double time;
  final bool isDark;

  _AuroraPainter({
    required this.program,
    required this.time,
    required this.isDark,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final shader = program.fragmentShader();
    shader.setFloat(0, size.width);
    shader.setFloat(1, size.height);
    shader.setFloat(2, time);
    shader.setFloat(3, isDark ? 1.0 : 0.0);
    canvas.drawRect(Offset.zero & size, Paint()..shader = shader);
  }

  @override
  bool shouldRepaint(covariant _AuroraPainter old) =>
      old.time != time || old.isDark != isDark;
}
