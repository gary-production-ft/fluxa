import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../motion/effects_tier.dart';
import '../motion/motion_primitives.dart';
import '../theme/arena_theme.dart';

enum FluxState {
  idle,
  cheer,
  think,
  encourage,
  celebrate,
  sleepy,
  bossHype,
}

enum FluxEvolutionStage {
  spark('Spark', 0),
  sprout('Sprout', 20),
  tactician('Tactician', 45),
  prism('Prism', 70),
  nova('Nova', 90);

  final String label;
  final int minMastery;
  const FluxEvolutionStage(this.label, this.minMastery);

  static FluxEvolutionStage fromMastery(int masteryPercent) {
    if (masteryPercent >= 90) return FluxEvolutionStage.nova;
    if (masteryPercent >= 70) return FluxEvolutionStage.prism;
    if (masteryPercent >= 45) return FluxEvolutionStage.tactician;
    if (masteryPercent >= 20) return FluxEvolutionStage.sprout;
    return FluxEvolutionStage.spark;
  }
}

enum FluxCosmetic {
  none('Default', 0),
  visor('Cyber Visor', 20),
  scarf('Cyan Scarf', 40),
  crown('Mastery Crown', 70),
  halo('Prism Halo', 90);

  final String label;
  final int requiredMastery;
  const FluxCosmetic(this.label, this.requiredMastery);
}

/// Fluxa rounded-hexagon + upward spark "F" vector logo.
class FluxaLogo extends StatelessWidget {
  final double size;

  const FluxaLogo({super.key, this.size = 64});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'Fluxa Logo',
      child: CustomPaint(
        size: Size.square(size),
        painter: _FluxaLogoPainter(),
      ),
    );
  }
}

class _FluxaLogoPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width;
    final cx = s / 2;
    final cy = s / 2;
    final r = s * 0.42;

    final hex = Path();
    for (var i = 0; i < 6; i++) {
      final angle = (math.pi / 3) * i - math.pi / 2;
      final px = cx + r * math.cos(angle);
      final py = cy + r * math.sin(angle);
      if (i == 0) {
        hex.moveTo(px, py);
      } else {
        hex.lineTo(px, py);
      }
    }
    hex.close();

    canvas.drawPath(
      hex,
      Paint()
        ..color = ArenaColors.bgSecondary
        ..style = PaintingStyle.fill,
    );
    canvas.drawPath(
      hex,
      Paint()
        ..shader = const LinearGradient(
          colors: [ArenaColors.accentPrimary, ArenaColors.accentSecondary],
        ).createShader(Rect.fromLTWH(0, 0, s, s))
        ..style = PaintingStyle.stroke
        ..strokeWidth = s * 0.065
        ..strokeJoin = StrokeJoin.round,
    );

    // Bold "F" with upward spark
    final fPath = Path()
      ..moveTo(s * 0.36, s * 0.30)
      ..lineTo(s * 0.66, s * 0.30)
      ..lineTo(s * 0.60, s * 0.40)
      ..lineTo(s * 0.46, s * 0.40)
      ..lineTo(s * 0.46, s * 0.48)
      ..lineTo(s * 0.59, s * 0.48)
      ..lineTo(s * 0.54, s * 0.57)
      ..lineTo(s * 0.46, s * 0.57)
      ..lineTo(s * 0.46, s * 0.72)
      ..lineTo(s * 0.36, s * 0.72)
      ..close();

    canvas.drawPath(fPath, Paint()..color = ArenaColors.textMain);
    canvas.drawCircle(
      Offset(s * 0.67, s * 0.34),
      s * 0.045,
      Paint()..color = ArenaColors.statusGold,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Original glowing sprite mascot "Flux" with 7 code-driven states + tap easter egg.
class FluxMascot extends ConsumerStatefulWidget {
  final FluxState state;
  final FluxEvolutionStage stage;
  final FluxCosmetic cosmetic;
  final double size;
  final VoidCallback? onEasterEggTap;

  const FluxMascot({
    super.key,
    this.state = FluxState.idle,
    this.stage = FluxEvolutionStage.spark,
    this.cosmetic = FluxCosmetic.none,
    this.size = 76,
    this.onEasterEggTap,
  });

  @override
  ConsumerState<FluxMascot> createState() => _FluxMascotState();
}

class _FluxMascotState extends ConsumerState<FluxMascot>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduced = ref.watch(effectsProvider).isReduced;
    return BouncyTap(
      semanticLabel: 'Flux mascot (${widget.state.name})',
      onTap: widget.onEasterEggTap,
      child: RepaintBoundary(
        child: AnimatedBuilder(
          animation: _ctrl,
          builder: (_, __) {
            final t = reduced ? 0.5 : _ctrl.value;
            final bob = reduced
                ? 0.0
                : switch (widget.state) {
                    FluxState.cheer || FluxState.celebrate => -5 * math.sin(t * math.pi),
                    FluxState.bossHype => -3 * math.sin(t * math.pi * 2),
                    FluxState.sleepy => 1.5 * math.sin(t * math.pi),
                    _ => -2.5 * math.sin(t * math.pi),
                  };
            return Transform.translate(
              offset: Offset(0, bob),
              child: CustomPaint(
                size: Size.square(widget.size),
                painter: _FluxPainter(
                  state: widget.state,
                  stage: widget.stage,
                  cosmetic: widget.cosmetic,
                  pulse: t,
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _FluxPainter extends CustomPainter {
  final FluxState state;
  final FluxEvolutionStage stage;
  final FluxCosmetic cosmetic;
  final double pulse;

  _FluxPainter({
    required this.state,
    required this.stage,
    required this.cosmetic,
    required this.pulse,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width;
    final c = Offset(s / 2, s / 2 + s * 0.04);
    final bodyColor = switch (state) {
      FluxState.cheer || FluxState.celebrate => ArenaColors.statusSuccess,
      FluxState.encourage => ArenaColors.accentSecondary,
      FluxState.bossHype => ArenaColors.statusGold,
      FluxState.sleepy => const Color(0xFF64748B),
      _ => ArenaColors.accentPrimary,
    };

    // Outer sprite aura (grows with evolution stage)
    final stageBoost = stage.index * 0.018;
    canvas.drawCircle(
      c,
      s * (0.36 + stageBoost + pulse * 0.03),
      Paint()..color = bodyColor.withValues(alpha: 0.22),
    );

    if (stage.index >= FluxEvolutionStage.prism.index ||
        cosmetic == FluxCosmetic.halo) {
      canvas.drawCircle(
        c,
        s * 0.43,
        Paint()
          ..color = ArenaColors.accentSecondary.withValues(alpha: 0.45)
          ..style = PaintingStyle.stroke
          ..strokeWidth = s * 0.025,
      );
    }

    // Core sprite body (teardrop / flame-spark silhouette)
    final body = Path()
      ..moveTo(c.dx, c.dy - s * 0.34)
      ..quadraticBezierTo(c.dx + s * 0.32, c.dy - s * 0.05, c.dx + s * 0.24, c.dy + s * 0.22)
      ..quadraticBezierTo(c.dx, c.dy + s * 0.34, c.dx - s * 0.24, c.dy + s * 0.22)
      ..quadraticBezierTo(c.dx - s * 0.32, c.dy - s * 0.05, c.dx, c.dy - s * 0.34);
    canvas.drawPath(body, Paint()..color = bodyColor);

    // Antenna spark
    canvas.drawCircle(
      Offset(c.dx, c.dy - s * 0.36),
      s * 0.06,
      Paint()..color = ArenaColors.statusGold,
    );

    // Eyes
    final eyePaint = Paint()..color = ArenaColors.bgMain;
    final blink = state == FluxState.sleepy || (pulse > 0.92 && state == FluxState.idle);
    if (blink) {
      final linePaint = Paint()
        ..color = ArenaColors.bgMain
        ..strokeWidth = s * 0.04
        ..strokeCap = StrokeCap.round;
      canvas.drawLine(Offset(c.dx - s * 0.12, c.dy), Offset(c.dx - s * 0.04, c.dy), linePaint);
      canvas.drawLine(Offset(c.dx + s * 0.04, c.dy), Offset(c.dx + s * 0.12, c.dy), linePaint);
    } else {
      canvas.drawCircle(Offset(c.dx - s * 0.09, c.dy), s * 0.045, eyePaint);
      canvas.drawCircle(Offset(c.dx + s * 0.09, c.dy), s * 0.045, eyePaint);
    }

    // Mouth expression
    final mouthPaint = Paint()
      ..color = ArenaColors.bgMain
      ..style = PaintingStyle.stroke
      ..strokeWidth = s * 0.035
      ..strokeCap = StrokeCap.round;
    if (state == FluxState.cheer || state == FluxState.celebrate) {
      canvas.drawArc(
        Rect.fromCenter(center: Offset(c.dx, c.dy + s * 0.08), width: s * 0.16, height: s * 0.10),
        0,
        math.pi,
        false,
        mouthPaint,
      );
    } else if (state == FluxState.think) {
      canvas.drawLine(
        Offset(c.dx - s * 0.05, c.dy + s * 0.10),
        Offset(c.dx + s * 0.06, c.dy + s * 0.09),
        mouthPaint,
      );
    } else {
      canvas.drawArc(
        Rect.fromCenter(center: Offset(c.dx, c.dy + s * 0.08), width: s * 0.12, height: s * 0.06),
        0,
        math.pi,
        false,
        mouthPaint,
      );
    }

    // Earned cosmetics
    if (cosmetic == FluxCosmetic.visor) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(
              center: Offset(c.dx, c.dy), width: s * 0.34, height: s * 0.11),
          Radius.circular(s * 0.05),
        ),
        Paint()..color = ArenaColors.accentSecondary.withValues(alpha: 0.78),
      );
    } else if (cosmetic == FluxCosmetic.scarf) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(
              center: Offset(c.dx, c.dy + s * 0.22),
              width: s * 0.36,
              height: s * 0.08),
          Radius.circular(s * 0.04),
        ),
        Paint()..color = ArenaColors.accentSecondary,
      );
    } else if (cosmetic == FluxCosmetic.crown) {
      final crown = Path()
        ..moveTo(c.dx - s * 0.14, c.dy - s * 0.30)
        ..lineTo(c.dx - s * 0.08, c.dy - s * 0.42)
        ..lineTo(c.dx, c.dy - s * 0.33)
        ..lineTo(c.dx + s * 0.08, c.dy - s * 0.42)
        ..lineTo(c.dx + s * 0.14, c.dy - s * 0.30)
        ..close();
      canvas.drawPath(crown, Paint()..color = ArenaColors.statusGold);
    }
  }

  @override
  bool shouldRepaint(covariant _FluxPainter old) =>
      old.state != state ||
      old.stage != stage ||
      old.cosmetic != cosmetic ||
      old.pulse != pulse;
}
