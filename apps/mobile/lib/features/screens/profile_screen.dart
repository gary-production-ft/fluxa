import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_voice.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  String _selectedAvatar = 'flux-1';
  bool _leaderboardOptOut = false;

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
                  const FluxMascot(state: FluxState.idle, size: 52),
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
              Text('Earned Badges', style: ArenaTypography.headingSecondary),
              const SizedBox(height: 10),
              ParallaxTilt(
                child: ShineSweep(
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: ArenaColors.bgCode,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: ArenaColors.statusGold.withValues(alpha: 0.5),
                      ),
                    ),
                    child: const Row(
                      children: [
                        Icon(Icons.emoji_events, color: ArenaColors.statusGold),
                        SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'First Step · Unlocked',
                            style: ArenaTypography.cardTitle,
                          ),
                        ),
                      ],
                    ),
                  ),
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
              const Text('Experience & Feedback',
                  style: ArenaTypography.headingSecondary),
              const SizedBox(height: 8),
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
                value: _leaderboardOptOut,
                onChanged: (v) => setState(() => _leaderboardOptOut = v),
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
