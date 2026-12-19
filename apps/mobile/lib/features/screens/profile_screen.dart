import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../core/widgets/prism_signature_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  String _selectedAvatar = 'flux-1';

  static const _avatars = [
    ('flux-1', Icons.bolt, ArenaColors.accentPrimary),
    ('flux-2', Icons.code, ArenaColors.accentSecondary),
    ('flux-3', Icons.shield, ArenaColors.statusGold),
    ('flux-4', Icons.rocket_launch, ArenaColors.statusSuccess),
  ];

  static const _locales = [
    ('en', 'English'),
    ('hi', 'हिन्दी (Hindi)'),
    ('es', 'Español'),
    ('ar', 'العربية (Arabic RTL)'),
    ('pt', 'Português'),
    ('id', 'Bahasa Indonesia'),
    ('fr', 'Français'),
  ];

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final user = ref.watch(userProvider);
    final currentLocale = ref.watch(localeProvider);
    final themeMode = ref.watch(themeModeProvider);
    final cosmetic = ref.watch(fluxCosmeticProvider);
    final leaderboardOptOut = ref.watch(leaderboardOptOutProvider);
    final stage = FluxEvolutionStage.fromMastery(user.masteryPercent);
    final effects = ref.watch(effectsProvider);

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        GlassSurface(
          glowColor: ArenaColors.accentPrimary,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  FluxMascot(
                    state: FluxState.idle,
                    stage: stage,
                    cosmetic: cosmetic,
                    size: 56,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(user.name, style: ArenaTypography.headingPrimary),
                        Text(
                          '${user.handle} · ${user.email}',
                          style: ArenaTypography.bodySecondary,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              JellyProgressBar(
                value: user.masteryPercent / 100,
                label: 'Overall Curriculum Mastery',
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Learner Avatar',
                  style: ArenaTypography.headingSecondary),
              const SizedBox(height: 10),
              Wrap(
                spacing: 10,
                children: _avatars.map((a) {
                  final active = _selectedAvatar == a.$1;
                  return BouncyTap(
                    semanticLabel: 'Select avatar ${a.$1}',
                    onTap: () => setState(() => _selectedAvatar = a.$1),
                    child: CircleAvatar(
                      radius: 24,
                      backgroundColor:
                          active ? a.$3 : Colors.white.withValues(alpha: 0.08),
                      child: Icon(a.$2, color: ArenaColors.textMain),
                    ),
                  );
                }).toList(),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Flux Evolution · ${stage.label}',
                  style: ArenaTypography.headingSecondary),
              const SizedBox(height: 4),
              const Text(
                'Flux evolves across 5 deterministic forms as your mastery grows.',
                style: ArenaTypography.supporting,
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final s in FluxEvolutionStage.values)
                    Chip(
                      avatar: Icon(
                        user.masteryPercent >= s.minMastery
                            ? Icons.auto_awesome
                            : Icons.lock_outline,
                        size: 16,
                      ),
                      label: Text('${s.label} (${s.minMastery}%)'),
                    ),
                ],
              ),
              const SizedBox(height: 12),
              const Text('Cosmetics Wardrobe',
                  style: ArenaTypography.cardTitle),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final item in FluxCosmetic.values)
                    ChoiceChip(
                      label: Text(item.label),
                      selected: cosmetic == item,
                      onSelected: (_) =>
                          ref.read(fluxCosmeticProvider.notifier).state = item,
                    ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Skill Mastery Radar',
                  style: ArenaTypography.headingSecondary),
              SizedBox(height: 10),
              Center(
                child: SkillRadarChart(
                  skills: {
                    'Syntax': 0.85,
                    'Control': 0.72,
                    'Collections': 0.64,
                    'Null Safety': 0.78,
                    'Functions': 0.68,
                  },
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Earned Badges', style: ArenaTypography.headingSecondary),
              const SizedBox(height: 10),
              ParallaxTilt(
                child: ShineSweep(
                  child: const HolofoilBadge(
                    title: 'First Step',
                    rarity: 'Milestone Badge',
                    icon: Icons.emoji_events,
                  ),
                ),
              ),
              const SizedBox(height: 14),
              FluxaCertificateCard(
                learnerName: user.name,
                trackTitle: 'Level 1 · Dart Fundamentals',
                rankTitle: user.rankTitle,
                verificationCode: 'FLX-2026-DART-01',
                issuedDate: '2026-12-19',
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Experience & Feedback',
                  style: ArenaTypography.headingSecondary),
              const SizedBox(height: 8),
              DropdownButtonFormField<ThemeMode>(
                initialValue: themeMode,
                decoration: const InputDecoration(labelText: 'Appearance Theme'),
                items: const [
                  DropdownMenuItem(
                      value: ThemeMode.dark, child: Text('Prism Dark')),
                  DropdownMenuItem(
                      value: ThemeMode.light, child: Text('Prism Light')),
                  DropdownMenuItem(
                      value: ThemeMode.system, child: Text('System Default')),
                ],
                onChanged: (m) {
                  if (m != null) {
                    ref.read(themeModeProvider.notifier).state = m;
                  }
                },
              ),
              const SizedBox(height: 10),
              DropdownButtonFormField<EffectsTier>(
                initialValue: effects.tier,
                decoration: const InputDecoration(labelText: 'Effects Tier'),
                items: EffectsTier.values
                    .map(
                      (t) => DropdownMenuItem(
                        value: t,
                        child: Text(t.name.toUpperCase()),
                      ),
                    )
                    .toList(),
                onChanged: (t) {
                  if (t != null) {
                    ref.read(effectsProvider.notifier).setTier(t);
                  }
                },
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Sound Effects'),
                value: effects.soundEnabled,
                onChanged: (v) =>
                    ref.read(effectsProvider.notifier).setSoundEnabled(v),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Haptic Feedback'),
                value: effects.hapticsEnabled,
                onChanged: (v) =>
                    ref.read(effectsProvider.notifier).setHapticsEnabled(v),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Opt out of public rankings'),
                subtitle: const Text(
                  'Your progress stays private and hidden from shared leaderboards.',
                  style: ArenaTypography.supporting,
                ),
                value: leaderboardOptOut,
                onChanged: (v) =>
                    ref.read(leaderboardOptOutProvider.notifier).state = v,
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(l10n.language, style: ArenaTypography.headingSecondary),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: currentLocale.languageCode,
                items: _locales
                    .map(
                      (loc) => DropdownMenuItem(
                        value: loc.$1,
                        child: Text(loc.$2),
                      ),
                    )
                    .toList(),
                onChanged: (code) {
                  if (code != null) {
                    ref.read(localeProvider.notifier).state = Locale(code);
                  }
                },
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'Privacy & Data Controls',
                style: ArenaTypography.headingSecondary,
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text(BrandVoice.dataExportReady),
                    ),
                  );
                },
                icon: const Icon(Icons.download),
                label: Text(l10n.exportData),
              ),
              const SizedBox(height: 10),
              OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  foregroundColor: ArenaColors.statusError,
                  side: const BorderSide(color: ArenaColors.statusError),
                ),
                onPressed: () {
                  showDialog<void>(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      backgroundColor: ArenaColors.bgSecondary,
                      title: const Text(
                        BrandVoice.deleteAccountTitle,
                        style: ArenaTypography.headingSecondary,
                      ),
                      content: const Text(
                        BrandVoice.deleteAccountBody,
                        style: ArenaTypography.bodySecondary,
                      ),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.of(ctx).pop(),
                          child: const Text('Cancel'),
                        ),
                        ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: ArenaColors.statusError,
                          ),
                          onPressed: () {
                            Navigator.of(ctx).pop();
                            ref.read(userProvider.notifier).resetForSignOut();
                            context.go('/auth');
                          },
                          child: const Text('Delete'),
                        ),
                      ],
                    ),
                  );
                },
                icon: const Icon(Icons.delete_forever),
                label: Text(l10n.deleteAccount),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
