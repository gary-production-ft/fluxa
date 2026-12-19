import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../theme/arena_theme.dart';
import '../theme/prism_tokens.dart';
import 'arena_widgets.dart';

/// Holofoil rank/achievement emblem with pointer-reactive prismatic sheen.
class HolofoilBadge extends StatefulWidget {
  final String title;
  final String rarity;
  final IconData icon;
  final Color accentColor;
  final bool unlocked;

  const HolofoilBadge({
    super.key,
    required this.title,
    required this.rarity,
    required this.icon,
    this.accentColor = ArenaColors.statusGold,
    this.unlocked = true,
  });

  @override
  State<HolofoilBadge> createState() => _HolofoilBadgeState();
}

class _HolofoilBadgeState extends State<HolofoilBadge> {
  Alignment _sheenAlign = Alignment.topLeft;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final palette = isDark ? PrismPalette.dark : PrismPalette.light;
    return MouseRegion(
      onHover: (e) {
        final box = context.findRenderObject() as RenderBox?;
        if (box == null) return;
        final local = box.globalToLocal(e.position);
        final dx = ((local.dx / box.size.width) * 2 - 1).clamp(-1.0, 1.0);
        final dy = ((local.dy / box.size.height) * 2 - 1).clamp(-1.0, 1.0);
        setState(() => _sheenAlign = Alignment(dx, dy));
      },
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(PrismShape.radiusMd),
          gradient: LinearGradient(
            begin: _sheenAlign,
            end: Alignment(-_sheenAlign.x, -_sheenAlign.y),
            colors: widget.unlocked
                ? [
                    widget.accentColor.withValues(alpha: 0.22),
                    palette.accentPrimary.withValues(alpha: 0.16),
                    palette.accentSecondary.withValues(alpha: 0.18),
                  ]
                : [
                    palette.bgRaised,
                    palette.bgRaised,
                  ],
          ),
          border: Border.all(
            color: widget.unlocked
                ? widget.accentColor.withValues(alpha: 0.55)
                : palette.textSecondary.withValues(alpha: 0.2),
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: widget.unlocked
                    ? widget.accentColor.withValues(alpha: 0.2)
                    : Colors.white10,
              ),
              child: Icon(
                widget.unlocked ? widget.icon : Icons.lock_outline,
                color:
                    widget.unlocked ? widget.accentColor : palette.textSecondary,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(widget.title, style: ArenaTypography.cardTitle.copyWith(color: palette.textPrimary)),
                  Text(
                    widget.unlocked ? '${widget.rarity} · Unlocked' : 'Locked · ${widget.rarity}',
                    style: ArenaTypography.supporting.copyWith(color: palette.textSecondary),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Daily Goal progress ring for the Momentum system.
class DailyGoalRing extends StatelessWidget {
  final int minutesDone;
  final int goalMinutes;

  const DailyGoalRing({
    super.key,
    required this.minutesDone,
    required this.goalMinutes,
  });

  @override
  Widget build(BuildContext context) {
    final ratio = (minutesDone / math.max(1, goalMinutes)).clamp(0.0, 1.0);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final palette = isDark ? PrismPalette.dark : PrismPalette.light;
    return Semantics(
      label: 'Daily learning goal',
      value: '$minutesDone of $goalMinutes minutes',
      child: SizedBox(
        width: 72,
        height: 72,
        child: Stack(
          alignment: Alignment.center,
          children: [
            CustomPaint(
              size: const Size(72, 72),
              painter: _GoalRingPainter(
                progress: ratio,
                trackColor: palette.textSecondary.withValues(alpha: 0.2),
                startColor: palette.accentPrimary,
                endColor: palette.accentSecondary,
              ),
            ),
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  '${minutesDone}m',
                  style: ArenaTypography.metricSmall.copyWith(
                    color: palette.textPrimary,
                  ),
                ),
                Text(
                  '/$goalMinutes',
                  style: ArenaTypography.labelMeta.copyWith(
                    fontSize: 10,
                    color: palette.textSecondary,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _GoalRingPainter extends CustomPainter {
  final double progress;
  final Color trackColor;
  final Color startColor;
  final Color endColor;

  _GoalRingPainter({
    required this.progress,
    required this.trackColor,
    required this.startColor,
    required this.endColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    const stroke = 7.0;
    final rect = Offset(stroke / 2, stroke / 2) &
        Size(size.width - stroke, size.height - stroke);
    canvas.drawArc(
      rect,
      0,
      math.pi * 2,
      false,
      Paint()
        ..color = trackColor
        ..style = PaintingStyle.stroke
        ..strokeWidth = stroke,
    );
    if (progress > 0) {
      canvas.drawArc(
        rect,
        -math.pi / 2,
        math.pi * 2 * progress,
        false,
        Paint()
          ..shader = SweepGradient(
            colors: [startColor, endColor, startColor],
          ).createShader(rect)
          ..style = PaintingStyle.stroke
          ..strokeCap = StrokeCap.round
          ..strokeWidth = stroke,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _GoalRingPainter old) => old.progress != progress;
}

/// Custom Skill Radar Chart (Data-Viz kit) with accessible summary.
class SkillRadarChart extends StatelessWidget {
  final Map<String, double> skills; // 0.0 .. 1.0

  const SkillRadarChart({super.key, required this.skills});

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final palette = isDark ? PrismPalette.dark : PrismPalette.light;
    final summary = skills.entries
        .map((e) => '${e.key}: ${(e.value * 100).round()}%')
        .join(', ');
    return Semantics(
      label: 'Skill mastery radar: $summary',
      child: Column(
        children: [
          SizedBox(
            height: 170,
            width: 220,
            child: CustomPaint(
              painter: _RadarPainter(
                skills: skills,
                gridColor: palette.textSecondary.withValues(alpha: 0.25),
                fillColor: palette.accentSecondary.withValues(alpha: 0.24),
                strokeColor: palette.accentSecondary,
                labelColor: palette.textSecondary,
              ),
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 12,
            runSpacing: 4,
            alignment: WrapAlignment.center,
            children: skills.entries
                .map(
                  (e) => Text(
                    '${e.key} ${(e.value * 100).round()}%',
                    style: ArenaTypography.labelMeta.copyWith(
                      color: palette.textSecondary,
                    ),
                  ),
                )
                .toList(),
          ),
        ],
      ),
    );
  }
}

class _RadarPainter extends CustomPainter {
  final Map<String, double> skills;
  final Color gridColor;
  final Color fillColor;
  final Color strokeColor;
  final Color labelColor;

  _RadarPainter({
    required this.skills,
    required this.gridColor,
    required this.fillColor,
    required this.strokeColor,
    required this.labelColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = math.min(size.width, size.height) * 0.42;
    final keys = skills.keys.toList();
    if (keys.length < 3) return;

    final gridPaint = Paint()
      ..color = gridColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;

    for (final ring in [0.33, 0.66, 1.0]) {
      final path = Path();
      for (var i = 0; i < keys.length; i++) {
        final a = -math.pi / 2 + (2 * math.pi * i / keys.length);
        final pt = Offset(
          center.dx + math.cos(a) * radius * ring,
          center.dy + math.sin(a) * radius * ring,
        );
        if (i == 0) {
          path.moveTo(pt.dx, pt.dy);
        } else {
          path.lineTo(pt.dx, pt.dy);
        }
      }
      path.close();
      canvas.drawPath(path, gridPaint);
    }

    final dataPath = Path();
    for (var i = 0; i < keys.length; i++) {
      final a = -math.pi / 2 + (2 * math.pi * i / keys.length);
      final val = skills[keys[i]]!.clamp(0.1, 1.0);
      final pt = Offset(
        center.dx + math.cos(a) * radius * val,
        center.dy + math.sin(a) * radius * val,
      );
      if (i == 0) {
        dataPath.moveTo(pt.dx, pt.dy);
      } else {
        dataPath.lineTo(pt.dx, pt.dy);
      }
    }
    dataPath.close();
    canvas.drawPath(dataPath, Paint()..color = fillColor);
    canvas.drawPath(
      dataPath,
      Paint()
        ..color = strokeColor
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2,
    );
  }

  @override
  bool shouldRepaint(covariant _RadarPainter old) => old.skills != skills;
}

/// Vector illustrated Empty/Error/Success state card with clear CTA.
enum IllustratedKind { empty, error, success }

class IllustratedStateCard extends StatelessWidget {
  final IllustratedKind kind;
  final String title;
  final String body;
  final String? actionLabel;
  final VoidCallback? onAction;

  const IllustratedStateCard({
    super.key,
    required this.kind,
    required this.title,
    required this.body,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final palette = isDark ? PrismPalette.dark : PrismPalette.light;
    final color = switch (kind) {
      IllustratedKind.empty => palette.accentSecondary,
      IllustratedKind.error => palette.statusError,
      IllustratedKind.success => palette.statusSuccess,
    };
    final icon = switch (kind) {
      IllustratedKind.empty => Icons.auto_awesome_outlined,
      IllustratedKind.error => Icons.wifi_off_outlined,
      IllustratedKind.success => Icons.verified_outlined,
    };

    return SolidSurface(
      borderColor: color.withValues(alpha: 0.45),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 58,
            height: 58,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: color.withValues(alpha: 0.16),
              border: Border.all(color: color.withValues(alpha: 0.45)),
            ),
            child: Icon(icon, color: color, size: 28),
          ),
          const SizedBox(height: 12),
          Text(
            title,
            style: ArenaTypography.headingSecondary.copyWith(
              color: palette.textPrimary,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 6),
          Text(
            body,
            style: ArenaTypography.bodySecondary.copyWith(
              color: palette.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
          if (actionLabel != null && onAction != null) ...[
            const SizedBox(height: 14),
            ElevatedButton(onPressed: onAction, child: Text(actionLabel!)),
          ],
        ],
      ),
    );
  }
}

/// Designed Certificate Showpiece with procedural guilloche border & tamper-evident ID.
class FluxaCertificateCard extends StatelessWidget {
  final String learnerName;
  final String trackTitle;
  final String rankTitle;
  final String verificationCode;
  final String issuedDate;

  const FluxaCertificateCard({
    super.key,
    required this.learnerName,
    required this.trackTitle,
    required this.rankTitle,
    required this.verificationCode,
    required this.issuedDate,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final palette = isDark ? PrismPalette.dark : PrismPalette.light;
    return ClipRRect(
      borderRadius: BorderRadius.circular(PrismShape.radiusLg),
      child: CustomPaint(
        painter: _GuillocheBorderPainter(
          primary: palette.accentPrimary,
          secondary: palette.accentSecondary,
          gold: palette.statusGold,
        ),
        child: Container(
          padding: const EdgeInsets.all(22),
          color: palette.bgRaised.withValues(alpha: 0.92),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'VERIFIED CERTIFICATE',
                    style: ArenaTypography.sectionEyebrow.copyWith(
                      color: palette.statusGold,
                    ),
                  ),
                  Icon(Icons.workspace_premium, color: palette.statusGold),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                trackTitle,
                style: ArenaTypography.headingSecondary.copyWith(
                  color: palette.textPrimary,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'Awarded to $learnerName · $rankTitle',
                style: ArenaTypography.bodySecondary.copyWith(
                  color: palette.textSecondary,
                ),
              ),
              const SizedBox(height: 14),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'ID: $verificationCode',
                        style: ArenaTypography.codeCaption.copyWith(
                          color: palette.accentSecondary,
                        ),
                      ),
                      Text(
                        'Issued $issuedDate · fluxa.dev/verify',
                        style: ArenaTypography.labelMeta.copyWith(
                          color: palette.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  _VerificationMatrix(
                    seed: verificationCode,
                    color: palette.textPrimary,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _GuillocheBorderPainter extends CustomPainter {
  final Color primary;
  final Color secondary;
  final Color gold;

  _GuillocheBorderPainter({
    required this.primary,
    required this.secondary,
    required this.gold,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final borderPaint = Paint()
      ..shader = LinearGradient(colors: [primary, secondary, gold])
          .createShader(Offset.zero & size)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        (Offset.zero & size).deflate(2),
        const Radius.circular(PrismShape.radiusLg),
      ),
      borderPaint,
    );

    final wavePaint = Paint()
      ..color = primary.withValues(alpha: 0.22)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;
    final path = Path();
    for (var x = 0.0; x <= size.width; x += 6) {
      final y = 8 + math.sin(x * 0.14) * 3;
      if (x == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }
    canvas.drawPath(path, wavePaint);
  }

  @override
  bool shouldRepaint(covariant _GuillocheBorderPainter old) => false;
}

class _VerificationMatrix extends StatelessWidget {
  final String seed;
  final Color color;
  const _VerificationMatrix({required this.seed, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: const Size.square(36),
      painter: _MatrixPainter(seed: seed.hashCode, color: color),
    );
  }
}

class _MatrixPainter extends CustomPainter {
  final int seed;
  final Color color;
  _MatrixPainter({required this.seed, required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    const n = 5;
    final cell = size.width / n;
    final p = Paint()..color = color.withValues(alpha: 0.85);
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        final on = ((seed >> ((r * n + c) % 16)) & 1) == 1 || (r == c);
        if (on) {
          canvas.drawRect(
            Rect.fromLTWH(c * cell + 1, r * cell + 1, cell - 2, cell - 2),
            p,
          );
        }
      }
    }
  }

  @override
  bool shouldRepaint(covariant _MatrixPainter old) => old.seed != seed;
}
