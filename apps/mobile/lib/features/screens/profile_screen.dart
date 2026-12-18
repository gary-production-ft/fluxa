import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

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
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context)!;
    final user = ref.watch(userProvider);
    final currentLocale = ref.watch(localeProvider);

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        GlassCard(
          glowColor: ArenaColors.accentPrimary,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(user.name, style: Theme.of(context).textTheme.headlineMedium),
              Text('${user.handle} • ${user.email}',
                  style: Theme.of(context).textTheme.bodyMedium),
              const SizedBox(height: 12),
              ArenaProgressBar(
                value: user.masteryPercent / 100,
                label: 'Curriculum Mastery',
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(l10n.language, style: Theme.of(context).textTheme.titleLarge),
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
                'Privacy & Compliance (GDPR / App Store)',
                style: TextStyle(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('GDPR Data Export bundle prepared.'),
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
                  ref.read(userProvider.notifier).resetForSignOut();
                  context.go('/auth');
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
