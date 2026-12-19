import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../state/arena_providers.dart';

class RoadmapScreen extends ConsumerStatefulWidget {
  const RoadmapScreen({super.key});

  @override
  ConsumerState<RoadmapScreen> createState() => _RoadmapScreenState();
}

class _RoadmapScreenState extends ConsumerState<RoadmapScreen> {
  bool _constellationMode = true;

  void _showPrerequisiteSheet(BuildContext context, Map<String, dynamic> lvl) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: ArenaColors.bgSecondary,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('LOCKED CONSTELLATION',
                style: ArenaTypography.sectionEyebrow),
            const SizedBox(height: 6),
            Text(
              'Level ${lvl['levelNumber']} · ${lvl['title']}',
              style: ArenaTypography.headingSecondary,
            ),
            const SizedBox(height: 8),
            const Text(
              BrandVoice.roadmapLockedToast,
              style: ArenaTypography.bodySecondary,
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.of(ctx).pop(),
                child: const Text('Got It'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<Map<String, dynamic>>>(
      future: ref.read(apiRepositoryProvider).fetchRoadmapWithCache(),
      builder: (context, snap) {
        if (!snap.hasData) {
          return const Center(child: CircularProgressIndicator());
        }
        final levels = snap.data!;
        return Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 8),
              child: Row(
                children: [
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(BrandVoice.roadmapTitle,
                            style: ArenaTypography.headingPrimary),
                        Text(
                          'Zoom & pan the star-map or switch to list view.',
                          style: ArenaTypography.supporting,
                        ),
                      ],
                    ),
                  ),
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment(
                          value: true,
                          icon: Icon(Icons.auto_awesome, size: 16),
                          label: Text('Map')),
                      ButtonSegment(
                          value: false,
                          icon: Icon(Icons.view_list, size: 16),
                          label: Text('List')),
                    ],
                    selected: {_constellationMode},
                    onSelectionChanged: (s) =>
                        setState(() => _constellationMode = s.first),
                  ),
                ],
              ),
            ),
            Expanded(
              child: _constellationMode
                  ? _buildConstellationMap(context, levels)
                  : _buildListView(context, levels),
            ),
          ],
        );
      },
    );
  }

  Widget _buildConstellationMap(
      BuildContext context, List<Map<String, dynamic>> levels) {
    final canvasHeight = math.max(580.0, levels.length * 165.0);
    return InteractiveViewer(
      minScale: 0.7,
      maxScale: 2.0,
      constrained: false,
      child: SizedBox(
        width: 420,
        height: canvasHeight,
        child: Stack(
          children: [
            Positioned.fill(
              child: CustomPaint(
                painter: _ConstellationPathPainter(count: levels.length),
              ),
            ),
            for (var i = 0; i < levels.length; i++)
              _buildStarNode(context, levels[i], i),
          ],
        ),
      ),
    );
  }

  Widget _buildStarNode(
      BuildContext context, Map<String, dynamic> lvl, int index) {
    final unlocked = lvl['isUnlocked'] as bool? ?? false;
    final topics = (lvl['topics'] as List<dynamic>? ?? [])
        .cast<Map<String, dynamic>>();
    final left = index.isEven ? 34.0 : 148.0;
    final top = 28.0 + index * 155.0;

    return Positioned(
      left: left,
      top: top,
      width: 236,
      child: BouncyTap(
        semanticLabel: 'Level ${lvl['levelNumber']} ${lvl['title']}',
        onTap: () {
          if (!unlocked) {
            _showPrerequisiteSheet(context, lvl);
          } else if (topics.isNotEmpty) {
            context.push('/lesson/${topics.first['id']}');
          }
        },
        child: GlassSurface(
          glowColor: unlocked ? ArenaColors.accentPrimary : null,
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: unlocked ? ArenaColors.accentPrimary : Colors.white10,
                  border: Border.all(
                    color: unlocked
                        ? ArenaColors.accentSecondary
                        : Colors.white24,
                    width: 2,
                  ),
                ),
                child: Text(
                  'L${lvl['levelNumber']}',
                  style: ArenaTypography.metricSmall,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      lvl['title']?.toString() ?? '',
                      style: ArenaTypography.cardTitle.copyWith(fontSize: 14),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    Text(
                      unlocked
                          ? '${topics.length} topic(s) · Tap to enter'
                          : 'Locked · Tap for prerequisite',
                      style: ArenaTypography.labelMeta,
                    ),
                  ],
                ),
              ),
              Icon(
                unlocked ? Icons.auto_awesome : Icons.lock_outline,
                size: 18,
                color: unlocked
                    ? ArenaColors.statusGold
                    : ArenaColors.textMuted,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildListView(
      BuildContext context, List<Map<String, dynamic>> levels) {
    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: levels.length,
      separatorBuilder: (_, __) => Center(
        child: Container(
          width: 3,
          height: 18,
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                ArenaColors.accentPrimary,
                ArenaColors.accentSecondary,
              ],
            ),
            borderRadius: BorderRadius.circular(99),
          ),
        ),
      ),
      itemBuilder: (context, index) {
        final lvl = levels[index];
        final unlocked = lvl['isUnlocked'] as bool? ?? false;
        final topics = (lvl['topics'] as List<dynamic>? ?? [])
            .cast<Map<String, dynamic>>();
        return GlassSurface(
          glowColor: unlocked ? ArenaColors.accentPrimary : null,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor:
                        unlocked ? ArenaColors.accentPrimary : Colors.white10,
                    child: Text(
                      'L${lvl['levelNumber']}',
                      style: ArenaTypography.metricSmall,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Level ${lvl['levelNumber']} · ${lvl['title']}',
                          style: ArenaTypography.headingSecondary,
                        ),
                        Text(
                          lvl['subtitle'] as String? ?? '',
                          style: ArenaTypography.bodySecondary,
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    unlocked ? Icons.lock_open : Icons.lock,
                    color: unlocked
                        ? ArenaColors.statusSuccess
                        : ArenaColors.textMuted,
                  ),
                ],
              ),
              if (topics.isNotEmpty) ...[
                const SizedBox(height: 14),
                ...topics.map((t) {
                  final mastery = (t['masteryPercent'] as num?)?.toInt() ?? 0;
                  final mastered = mastery >= 80;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: BouncyTap(
                      semanticLabel: t['title'] as String,
                      onTap: unlocked
                          ? () => context.push('/lesson/${t['id']}')
                          : () => _showPrerequisiteSheet(context, lvl),
                      child: SolidSurface(
                        padding: const EdgeInsets.all(14),
                        borderColor: mastered ? ArenaColors.statusGold : null,
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    t['title'] as String,
                                    style: ArenaTypography.cardTitle,
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    mastered
                                        ? 'Mastered · $mastery%'
                                        : '$mastery% complete',
                                    style: ArenaTypography.supporting.copyWith(
                                      color: mastered
                                          ? ArenaColors.statusGold
                                          : ArenaColors.accentSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Icon(
                              mastered
                                  ? Icons.workspace_premium
                                  : Icons.chevron_right,
                              color: mastered
                                  ? ArenaColors.statusGold
                                  : ArenaColors.textMuted,
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                }),
              ],
            ],
          ),
        );
      },
    );
  }
}

class _ConstellationPathPainter extends CustomPainter {
  final int count;
  _ConstellationPathPainter({required this.count});

  @override
  void paint(Canvas canvas, Size size) {
    if (count < 2) return;
    final paint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [ArenaColors.accentSecondary, ArenaColors.accentPrimary],
      ).createShader(Offset.zero & size)
      ..strokeWidth = 2.5
      ..style = PaintingStyle.stroke;

    final path = Path();
    for (var i = 0; i < count; i++) {
      final x = (i.isEven ? 34.0 : 148.0) + 118.0;
      final y = 28.0 + i * 155.0 + 34.0;
      if (i == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant _ConstellationPathPainter old) =>
      old.count != count;
}
