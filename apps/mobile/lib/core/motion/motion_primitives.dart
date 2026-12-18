import 'dart:math' as math;
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/arena_theme.dart';
import 'effects_tier.dart';
import 'spring_tokens.dart';

enum GlassQuality { low, medium, high }

/// GlassSurface with 3 quality levels, capped at max 2 blur layers on screen.
class GlassSurface extends ConsumerWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color? glowColor;
  final GlassQuality quality;
  final double borderRadius;

  const GlassSurface({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.glowColor,
    this.quality = GlassQuality.medium,
    this.borderRadius = 18,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final effects = ref.watch(effectsProvider);
    final effectiveBlur = switch ((effects.allowBlur, quality)) {
      (false, _) => 0.0,
      (true, GlassQuality.low) => 0.0,
      (true, GlassQuality.medium) => 8.0,
      (true, GlassQuality.high) => 12.0,
    };

    final box = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: effectiveBlur == 0 ? 0.09 : 0.07),
        borderRadius: BorderRadius.circular(borderRadius),
        border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
        boxShadow: glowColor == null || effects.isReduced
            ? null
            : [
                BoxShadow(
                  color: glowColor!.withValues(alpha: 0.25),
                  blurRadius: 24,
                  spreadRadius: -6,
                ),
              ],
      ),
      child: child,
    );

    if (effectiveBlur == 0) return box;

    return RepaintBoundary(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(borderRadius),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: effectiveBlur, sigmaY: effectiveBlur),
          child: box,
        ),
      ),
    );
  }
}

/// BouncyTap: press scale 0.94, overshoot to 1.04, settle to 1.0 with haptic tick.
class BouncyTap extends ConsumerStatefulWidget {
  final Widget child;
  final VoidCallback? onTap;
  final String? semanticLabel;

  const BouncyTap({
    super.key,
    required this.child,
    this.onTap,
    this.semanticLabel,
  });

  @override
  ConsumerState<BouncyTap> createState() => _BouncyTapState();
}

class _BouncyTapState extends ConsumerState<BouncyTap>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  double _scale = 1.0;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController.unbounded(vsync: this, value: 1.0)
      ..addListener(() {
        if (mounted) setState(() => _scale = _ctrl.value);
      });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  void _animateTo(double target) {
    final effects = ref.read(effectsProvider);
    if (effects.isReduced) {
      setState(() => _scale = 1.0);
      return;
    }
    _ctrl.animateWith(
      SpringSimulation(SpringTokens.bouncy, _ctrl.value, target, 0),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: widget.semanticLabel,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: widget.onTap == null ? null : (_) => _animateTo(0.94),
        onTapCancel: () => _animateTo(1.0),
        onTapUp: widget.onTap == null
            ? null
            : (_) {
                ref.read(effectsProvider.notifier).playSound(SoundEffect.tap);
                _ctrl.value = 1.04;
                _animateTo(1.0);
                widget.onTap?.call();
              },
        child: Transform.scale(scale: _scale, child: widget.child),
      ),
    );
  }
}

class PopIn extends ConsumerStatefulWidget {
  final Widget child;
  final Duration delay;

  const PopIn({super.key, required this.child, this.delay = Duration.zero});

  @override
  ConsumerState<PopIn> createState() => _PopInState();
}

class _PopInState extends ConsumerState<PopIn>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 360),
    );
    Future.delayed(widget.delay, () {
      if (mounted) _ctrl.forward();
    });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduced = ref.watch(effectsProvider).isReduced;
    if (reduced) return widget.child;
    return ScaleTransition(
      scale: CurvedAnimation(parent: _ctrl, curve: Curves.easeOutBack),
      child: FadeTransition(opacity: _ctrl, child: widget.child),
    );
  }
}

class StaggeredList extends StatelessWidget {
  final List<Widget> children;
  final Duration step;

  const StaggeredList({
    super.key,
    required this.children,
    this.step = const Duration(milliseconds: 50),
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (var i = 0; i < children.length; i++)
          PopIn(delay: step * i, child: children[i]),
      ],
    );
  }
}

/// Soft horizontal wrong-answer shake (disabled in Reduced Motion & Lite).
class ShakeNo extends ConsumerStatefulWidget {
  final Widget child;
  final bool trigger;

  const ShakeNo({super.key, required this.child, required this.trigger});

  @override
  ConsumerState<ShakeNo> createState() => _ShakeNoState();
}

class _ShakeNoState extends ConsumerState<ShakeNo>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 340),
    );
  }

  @override
  void didUpdateWidget(covariant ShakeNo oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.trigger && !oldWidget.trigger) {
      if (!ref.read(effectsProvider).isLiteOrLower) {
        _ctrl.forward(from: 0);
      }
    }
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final effects = ref.watch(effectsProvider);
    if (effects.isLiteOrLower) return widget.child;
    return AnimatedBuilder(
      animation: _ctrl,
      builder: (_, child) {
        final dx = math.sin(_ctrl.value * math.pi * 4) * 8 * (1 - _ctrl.value);
        return Transform.translate(offset: Offset(dx, 0), child: child);
      },
      child: widget.child,
    );
  }
}

class JellyProgressBar extends ConsumerWidget {
  final double value;
  final String? label;
  final Color color;

  const JellyProgressBar({
    super.key,
    required this.value,
    this.label,
    this.color = ArenaColors.accentPrimary,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reduced = ref.watch(effectsProvider).isReduced;
    final clamped = value.clamp(0.0, 1.0);
    return RepaintBoundary(
      child: Semantics(
        label: label ?? 'Progress',
        value: '${(clamped * 100).round()}%',
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (label != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        label!,
                        style: Theme.of(context).textTheme.bodyMedium,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      '${(clamped * 100).round()}%',
                      style: const TextStyle(
                        color: ArenaColors.textMain,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
            Container(
              height: 11,
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.08),
                borderRadius: BorderRadius.circular(999),
              ),
              child: LayoutBuilder(
                builder: (_, c) => Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: AnimatedContainer(
                    duration: reduced
                        ? Duration.zero
                        : const Duration(milliseconds: 480),
                    curve: reduced ? Curves.linear : Curves.elasticOut,
                    width: c.maxWidth * clamped,
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [color, ArenaColors.accentSecondary],
                      ),
                      borderRadius: BorderRadius.circular(999),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class NumberTicker extends ConsumerWidget {
  final int value;
  final String suffix;
  final TextStyle? style;

  const NumberTicker({
    super.key,
    required this.value,
    this.suffix = '',
    this.style,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reduced = ref.watch(effectsProvider).isReduced;
    if (reduced) {
      return Text('$value$suffix', style: style);
    }
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(end: value.toDouble()),
      duration: const Duration(milliseconds: 550),
      curve: Curves.easeOutCubic,
      builder: (_, v, __) => Text('${v.round()}$suffix', style: style),
    );
  }
}

class ShineSweep extends ConsumerStatefulWidget {
  final Widget child;
  final bool active;

  const ShineSweep({super.key, required this.child, this.active = true});

  @override
  ConsumerState<ShineSweep> createState() => _ShineSweepState();
}

class _ShineSweepState extends ConsumerState<ShineSweep>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    );
    if (widget.active) _ctrl.forward();
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduced = ref.watch(effectsProvider).isLiteOrLower;
    if (reduced || !widget.active) return widget.child;
    return AnimatedBuilder(
      animation: _ctrl,
      builder: (_, child) {
        return ShaderMask(
          blendMode: BlendMode.srcATop,
          shaderCallback: (bounds) {
            final x = _ctrl.value * 2 - 0.5;
            return LinearGradient(
              begin: Alignment(x - 0.3, -0.3),
              end: Alignment(x + 0.3, 0.3),
              colors: const [
                Colors.transparent,
                Color(0x55FFFFFF),
                Colors.transparent,
              ],
            ).createShader(bounds);
          },
          child: child,
        );
      },
      child: widget.child,
    );
  }
}

class FloatingXP extends ConsumerStatefulWidget {
  final int xp;

  const FloatingXP({super.key, required this.xp});

  @override
  ConsumerState<FloatingXP> createState() => _FloatingXPState();
}

class _FloatingXPState extends ConsumerState<FloatingXP>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..forward();
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduced = ref.watch(effectsProvider).isReduced;
    if (reduced) {
      return Text(
        '+${widget.xp} XP',
        style: const TextStyle(
          color: ArenaColors.statusGold,
          fontWeight: FontWeight.w800,
        ),
      );
    }
    return AnimatedBuilder(
      animation: _ctrl,
      builder: (_, __) {
        return Opacity(
          opacity: (1.0 - _ctrl.value).clamp(0.0, 1.0),
          child: Transform.translate(
            offset: Offset(0, -28 * _ctrl.value),
            child: Text(
              '+${widget.xp} XP',
              style: const TextStyle(
                color: ArenaColors.statusGold,
                fontSize: 16,
                fontWeight: FontWeight.w900,
              ),
            ),
          ),
        );
      },
    );
  }
}

class ConfettiBurst extends ConsumerStatefulWidget {
  final bool active;

  const ConfettiBurst({super.key, required this.active});

  @override
  ConsumerState<ConfettiBurst> createState() => _ConfettiBurstState();
}

class _ConfettiBurstState extends ConsumerState<ConfettiBurst>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    );
    if (widget.active) _ctrl.forward();
  }

  @override
  void didUpdateWidget(covariant ConfettiBurst oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.active && !oldWidget.active) _ctrl.forward(from: 0);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final effects = ref.watch(effectsProvider);
    if (!effects.allowParticles || !widget.active) {
      return const SizedBox.shrink();
    }
    return RepaintBoundary(
      child: IgnorePointer(
        child: AnimatedBuilder(
          animation: _ctrl,
          builder: (_, __) => CustomPaint(
            size: const Size(260, 140),
            painter: _ConfettiPainter(
              progress: _ctrl.value,
              count: effects.maxParticles,
            ),
          ),
        ),
      ),
    );
  }
}

class _ConfettiPainter extends CustomPainter {
  final double progress;
  final int count;

  _ConfettiPainter({required this.progress, required this.count});

  @override
  void paint(Canvas canvas, Size size) {
    const colors = [
      ArenaColors.accentPrimary,
      ArenaColors.accentSecondary,
      ArenaColors.statusGold,
      ArenaColors.statusSuccess,
    ];
    final paint = Paint();
    for (var i = 0; i < count; i++) {
      final angle = (i / count) * math.pi * 2;
      final dist = 20 + progress * (60 + (i % 5) * 14);
      final x = size.width / 2 + math.cos(angle) * dist;
      final y = size.height / 2 + math.sin(angle) * dist * 0.7 + progress * 24;
      paint.color = colors[i % colors.length]
          .withValues(alpha: (1 - progress).clamp(0.0, 1.0));
      canvas.drawCircle(Offset(x, y), 3.5, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _ConfettiPainter old) =>
      old.progress != progress;
}

class GlowPulse extends ConsumerStatefulWidget {
  final Widget child;
  final Color color;

  const GlowPulse({
    super.key,
    required this.child,
    this.color = ArenaColors.accentPrimary,
  });

  @override
  ConsumerState<GlowPulse> createState() => _GlowPulseState();
}

class _GlowPulseState extends ConsumerState<GlowPulse>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1600),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduced = ref.watch(effectsProvider).isLiteOrLower;
    if (reduced) return widget.child;
    return AnimatedBuilder(
      animation: _ctrl,
      builder: (_, child) => Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: widget.color.withValues(alpha: 0.12 + _ctrl.value * 0.22),
              blurRadius: 18 + _ctrl.value * 10,
              spreadRadius: -4,
            ),
          ],
        ),
        child: child,
      ),
      child: widget.child,
    );
  }
}

class ParallaxTilt extends ConsumerStatefulWidget {
  final Widget child;

  const ParallaxTilt({super.key, required this.child});

  @override
  ConsumerState<ParallaxTilt> createState() => _ParallaxTiltState();
}

class _ParallaxTiltState extends ConsumerState<ParallaxTilt> {
  Offset _tilt = Offset.zero;

  @override
  Widget build(BuildContext context) {
    final effects = ref.watch(effectsProvider);
    if (!effects.allowParallax) return widget.child;
    return MouseRegion(
      onHover: (e) {
        final box = context.findRenderObject() as RenderBox?;
        if (box == null) return;
        final local = box.globalToLocal(e.position);
        final nx = (local.dx / box.size.width - 0.5) * 0.08;
        final ny = (local.dy / box.size.height - 0.5) * -0.08;
        setState(() => _tilt = Offset(nx, ny));
      },
      onExit: (_) => setState(() => _tilt = Offset.zero),
      child: TweenAnimationBuilder<Offset>(
        tween: Tween<Offset>(end: _tilt),
        duration: const Duration(milliseconds: 180),
        builder: (_, offset, child) => Transform(
          alignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.001)
            ..rotateX(offset.dy)
            ..rotateY(offset.dx),
          child: child,
        ),
        child: widget.child,
      ),
    );
  }
}

class ScreenTransitions {
  static CustomTransitionPage<T> springSlide<T>({
    required LocalKey key,
    required Widget child,
  }) {
    return CustomTransitionPage<T>(
      key: key,
      transitionDuration: const Duration(milliseconds: 280),
      child: child,
      transitionsBuilder: (context, animation, _, child) {
        final reduce = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
        if (reduce) return FadeTransition(opacity: animation, child: child);
        final slide = Tween<Offset>(
          begin: const Offset(0.06, 0),
          end: Offset.zero,
        ).animate(CurvedAnimation(parent: animation, curve: Curves.easeOutCubic));
        return FadeTransition(
          opacity: animation,
          child: SlideTransition(position: slide, child: child),
        );
      },
    );
  }
}
