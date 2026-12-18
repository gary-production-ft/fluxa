import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../../l10n/app_localizations.dart';
import '../state/arena_providers.dart';

class AuthOnboardingScreen extends ConsumerStatefulWidget {
  const AuthOnboardingScreen({super.key});

  @override
  ConsumerState<AuthOnboardingScreen> createState() =>
      _AuthOnboardingScreenState();
}

class _AuthOnboardingScreenState extends ConsumerState<AuthOnboardingScreen> {
  final _nameCtrl = TextEditingController(text: 'Aria Vance');
  final _emailCtrl = TextEditingController(text: 'aria@flutterarena.dev');
  final _passCtrl = TextEditingController(text: 'ArenaPass123!');
  bool _isUnder13 = false;
  String _experience = 'some_programming';

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  void _complete() {
    ref.read(userProvider.notifier).completeOnboarding(_nameCtrl.text.trim());
    context.go('/dashboard');
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 460),
              child: GlassCard(
                glowColor: ArenaColors.accentPrimary,
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      l10n.appTitle,
                      style: Theme.of(context).textTheme.headlineMedium,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      l10n.tagline,
                      style: const TextStyle(color: ArenaColors.accentSecondary),
                    ),
                    const SizedBox(height: 20),
                    TextField(
                      controller: _nameCtrl,
                      decoration: const InputDecoration(labelText: 'Player Name'),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _emailCtrl,
                      keyboardType: TextInputType.emailAddress,
                      decoration: const InputDecoration(labelText: 'Email'),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _passCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(labelText: 'Password'),
                    ),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      initialValue: _experience,
                      decoration:
                          const InputDecoration(labelText: 'Experience Level'),
                      items: const [
                        DropdownMenuItem(
                          value: 'complete_beginner',
                          child: Text('Complete Beginner'),
                        ),
                        DropdownMenuItem(
                          value: 'some_programming',
                          child: Text('Some Programming'),
                        ),
                        DropdownMenuItem(
                          value: 'flutter_intermediate',
                          child: Text('Flutter Intermediate'),
                        ),
                      ],
                      onChanged: (v) =>
                          setState(() => _experience = v ?? _experience),
                    ),
                    const SizedBox(height: 8),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: const Text(
                        'Under 13 (COPPA Parental Consent Mode)',
                        style: TextStyle(fontSize: 13),
                      ),
                      value: _isUnder13,
                      onChanged: (v) => setState(() => _isUnder13 = v),
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: _complete,
                      child: Text(l10n.enterArena),
                    ),
                    const SizedBox(height: 10),
                    OutlinedButton.icon(
                      onPressed: _complete,
                      icon: const Icon(Icons.apple),
                      label: const Text('Sign in with Apple (Provider Ready)'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
