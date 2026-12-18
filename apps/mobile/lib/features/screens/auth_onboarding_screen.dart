import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_config.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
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
  final _emailCtrl = TextEditingController(text: 'aria@fluxa.dev');
  final _passCtrl = TextEditingController(text: 'FluxaPass123!');
  final _otpCtrl = TextEditingController();

  bool _useOtp = false;
  bool _isUnder13 = false;
  bool _biometricLock = false;
  bool _hasError = false;
  String? _errorMsg;
  FluxState _mascotState = FluxState.idle;
  String _experience = 'some_programming';

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _otpCtrl.dispose();
    super.dispose();
  }

  int _passwordStrength(String p) {
    var s = 0;
    if (p.length >= 8) s++;
    if (RegExp(r'[A-Z]').hasMatch(p) && RegExp(r'[a-z]').hasMatch(p)) s++;
    if (RegExp(r'\d').hasMatch(p)) s++;
    if (RegExp(r'[^A-Za-z0-9]').hasMatch(p)) s++;
    return s;
  }

  void _submit() {
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;
    if (!email.contains('@') || (!_useOtp && pass.length < 8)) {
      setState(() {
        _hasError = true;
        _mascotState = FluxState.encourage;
        _errorMsg = 'Check your email and use at least 8 characters.';
      });
      ref.read(effectsProvider.notifier).playSound(SoundEffect.wrong);
      return;
    }

    setState(() {
      _hasError = false;
      _errorMsg = null;
      _mascotState = FluxState.cheer;
    });
    ref.read(effectsProvider.notifier).playSound(SoundEffect.correct);
    ref.read(userProvider.notifier).completeOnboarding(_nameCtrl.text.trim());
    context.go('/dashboard');
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final strength = _passwordStrength(_passCtrl.text);

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 460),
              child: ShakeNo(
                trigger: _hasError,
                child: GlassSurface(
                  glowColor: ArenaColors.accentPrimary,
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          const FluxaLogo(size: 48),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  BrandConfig.name,
                                  style: Theme.of(context)
                                      .textTheme
                                      .headlineMedium,
                                ),
                                Text(
                                  l10n.tagline,
                                  style: const TextStyle(
                                    color: ArenaColors.accentSecondary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          FluxMascot(state: _mascotState, size: 54),
                        ],
                      ),
                      const SizedBox(height: 18),
                      AutofillGroup(
                        child: Column(
                          children: [
                            TextField(
                              controller: _nameCtrl,
                              autofillHints: const [AutofillHints.name],
                              decoration: const InputDecoration(
                                labelText: 'Player Name',
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _emailCtrl,
                              autofillHints: const [AutofillHints.email],
                              keyboardType: TextInputType.emailAddress,
                              decoration: const InputDecoration(
                                labelText: 'Email',
                              ),
                            ),
                            const SizedBox(height: 12),
                            if (!_useOtp) ...[
                              TextField(
                                controller: _passCtrl,
                                autofillHints: const [AutofillHints.password],
                                obscureText: true,
                                onChanged: (_) => setState(() {}),
                                decoration: const InputDecoration(
                                  labelText: 'Password',
                                ),
                              ),
                              const SizedBox(height: 8),
                              JellyProgressBar(
                                value: strength / 4,
                                label: 'Password Strength',
                                color: strength >= 3
                                    ? ArenaColors.statusSuccess
                                    : ArenaColors.statusGold,
                              ),
                            ] else
                              TextField(
                                controller: _otpCtrl,
                                keyboardType: TextInputType.number,
                                decoration: const InputDecoration(
                                  labelText: '6-digit Magic Code',
                                ),
                              ),
                          ],
                        ),
                      ),
                      if (_errorMsg != null) ...[
                        const SizedBox(height: 10),
                        Text(
                          _errorMsg!,
                          style: const TextStyle(
                            color: ArenaColors.statusError,
                            fontSize: 13,
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      DropdownButtonFormField<String>(
                        initialValue: _experience,
                        decoration: const InputDecoration(
                          labelText: 'Experience Level',
                        ),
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
                      SwitchListTile(
                        contentPadding: EdgeInsets.zero,
                        title: const Text(
                          'Use Magic Code (OTP) instead of password',
                          style: TextStyle(fontSize: 13),
                        ),
                        value: _useOtp,
                        onChanged: (v) => setState(() => _useOtp = v),
                      ),
                      SwitchListTile(
                        contentPadding: EdgeInsets.zero,
                        title: const Text(
                          'Enable Biometric App-Lock (Face ID / Fingerprint)',
                          style: TextStyle(fontSize: 13),
                        ),
                        value: _biometricLock,
                        onChanged: (v) => setState(() => _biometricLock = v),
                      ),
                      SwitchListTile(
                        contentPadding: EdgeInsets.zero,
                        title: const Text(
                          'Under 13 (COPPA Restricted Mode)',
                          style: TextStyle(fontSize: 13),
                        ),
                        value: _isUnder13,
                        onChanged: (v) => setState(() => _isUnder13 = v),
                      ),
                      const SizedBox(height: 12),
                      BouncyTap(
                        semanticLabel: l10n.enterArena,
                        onTap: _submit,
                        child: Container(
                          height: 48,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            gradient: const LinearGradient(
                              colors: [
                                ArenaColors.accentPrimary,
                                Color(0xFF6D28D9),
                              ],
                            ),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Text(
                            l10n.enterArena,
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      OutlinedButton(
                        onPressed: () => context.go('/onboarding-guest'),
                        child: const Text('Try 60s Micro-Lesson as Guest'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
