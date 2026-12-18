import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/brand/brand_config.dart';
import '../../core/brand/flux_mascot.dart';
import '../../core/motion/effects_tier.dart';
import '../../core/motion/motion_primitives.dart';
import '../../core/theme/arena_theme.dart';
import '../../core/widgets/arena_widgets.dart';
import '../state/arena_providers.dart';

enum AuthMode { signIn, register, recover }

class AuthOnboardingScreen extends ConsumerStatefulWidget {
  const AuthOnboardingScreen({super.key});

  @override
  ConsumerState<AuthOnboardingScreen> createState() =>
      _AuthOnboardingScreenState();
}

class _AuthOnboardingScreenState extends ConsumerState<AuthOnboardingScreen> {
  AuthMode _mode = AuthMode.signIn;

  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmPassCtrl = TextEditingController();
  final _otpCtrl = TextEditingController();
  final _resetCodeCtrl = TextEditingController();

  bool _obscurePass = true;
  bool _obscureConfirm = true;
  bool _rememberMe = true;
  bool _useOtp = false;
  bool _otpRequested = false;
  bool _resetCodeSent = false;
  bool _acceptedTerms = true;
  bool _isUnder13 = false;
  bool _biometricLock = false;
  bool _loading = false;
  bool _hasError = false;
  String? _errorMsg;
  String? _infoMsg;
  FluxState _mascotState = FluxState.idle;
  String _experience = 'some_programming';

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _confirmPassCtrl.dispose();
    _otpCtrl.dispose();
    _resetCodeCtrl.dispose();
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

  String _strengthLabel(int s) => switch (s) {
        0 || 1 => 'Weak — add 8+ chars, uppercase & numbers',
        2 => 'Fair — add a symbol or number',
        3 => 'Strong',
        _ => 'Very strong',
      };

  void _switchMode(AuthMode next) {
    setState(() {
      _mode = next;
      _hasError = false;
      _errorMsg = null;
      _infoMsg = null;
      _mascotState = FluxState.idle;
    });
  }

  void _fail(String msg) {
    setState(() {
      _loading = false;
      _hasError = true;
      _errorMsg = msg;
      _infoMsg = null;
      _mascotState = FluxState.encourage;
    });
    ref.read(effectsProvider.notifier).playSound(SoundEffect.wrong);
  }

  Future<void> _handleSignIn() async {
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;
    if (!email.contains('@')) {
      _fail('Enter a valid email address.');
      return;
    }

    if (_useOtp) {
      if (!_otpRequested) {
        setState(() {
          _loading = true;
          _errorMsg = null;
        });
        final res = await ref.read(apiRepositoryProvider).requestOtp(email);
        if (!mounted) return;
        if (res.ok) {
          setState(() {
            _loading = false;
            _otpRequested = true;
            _infoMsg = res.message;
          });
        } else {
          _fail(res.message);
        }
        return;
      }

      if (_otpCtrl.text.trim().length < 6) {
        _fail('Enter the 6-digit code sent to your email.');
        return;
      }

      setState(() => _loading = true);
      final res = await ref.read(apiRepositoryProvider).verifyOtp(
            email: email,
            code: _otpCtrl.text.trim(),
          );
      if (!mounted) return;
      if (!res.ok) {
        _fail(res.errorMessage ?? 'Invalid or expired code.');
        return;
      }
      if (res.user != null) {
        ref.read(userProvider.notifier).applyAuthenticatedUser(res.user!);
      }
      ref.read(effectsProvider.notifier).playSound(SoundEffect.correct);
      context.go('/dashboard');
      return;
    }

    if (pass.length < 6) {
      _fail('Enter your password (minimum 6 characters).');
      return;
    }

    setState(() {
      _loading = true;
      _errorMsg = null;
    });

    final res = await ref.read(apiRepositoryProvider).login(
          email: email,
          password: pass,
        );
    if (!mounted) return;

    if (!res.ok) {
      _fail(res.errorMessage ?? 'Invalid email or password.');
      return;
    }

    if (res.user != null) {
      ref.read(userProvider.notifier).applyAuthenticatedUser(res.user!);
    }
    setState(() {
      _loading = false;
      _mascotState = FluxState.cheer;
    });
    ref.read(effectsProvider.notifier).playSound(SoundEffect.correct);
    context.go('/dashboard');
  }

  Future<void> _handleRegister() async {
    final name = _nameCtrl.text.trim();
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;
    final confirm = _confirmPassCtrl.text;

    if (name.length < 2) {
      _fail('Enter your full name (at least 2 characters).');
      return;
    }
    if (!email.contains('@')) {
      _fail('Enter a valid email address.');
      return;
    }
    if (pass.length < 8) {
      _fail('Password must be at least 8 characters long.');
      return;
    }
    if (pass != confirm) {
      _fail('Passwords do not match.');
      return;
    }
    if (!_acceptedTerms) {
      _fail('Accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setState(() {
      _loading = true;
      _errorMsg = null;
    });

    final res = await ref.read(apiRepositoryProvider).signUp(
          name: name,
          email: email,
          password: pass,
          experienceLevel: _experience,
          isUnder13: _isUnder13,
        );
    if (!mounted) return;

    if (!res.ok) {
      _fail(res.errorMessage ?? 'Registration failed.');
      return;
    }

    if (res.user != null) {
      ref.read(userProvider.notifier).applyAuthenticatedUser(res.user!);
    } else {
      ref.read(userProvider.notifier).completeOnboarding(name);
    }
    setState(() {
      _loading = false;
      _mascotState = FluxState.cheer;
    });
    ref.read(effectsProvider.notifier).playSound(SoundEffect.correct);
    context.go('/dashboard');
  }

  Future<void> _handleRecover() async {
    final email = _emailCtrl.text.trim();
    if (!email.contains('@')) {
      _fail('Enter your account email address.');
      return;
    }

    if (!_resetCodeSent) {
      setState(() {
        _loading = true;
        _errorMsg = null;
      });
      final res =
          await ref.read(apiRepositoryProvider).requestPasswordReset(email);
      if (!mounted) return;
      if (res.ok) {
        setState(() {
          _loading = false;
          _resetCodeSent = true;
          _infoMsg = res.message;
          _mascotState = FluxState.think;
        });
      } else {
        _fail(res.message);
      }
      return;
    }

    final code = _resetCodeCtrl.text.trim();
    final pass = _passCtrl.text;
    final confirm = _confirmPassCtrl.text;
    if (code.length < 4) {
      _fail('Enter the 6-digit recovery code from your email.');
      return;
    }
    if (pass.length < 8) {
      _fail('New password must be at least 8 characters.');
      return;
    }
    if (pass != confirm) {
      _fail('New passwords do not match.');
      return;
    }

    setState(() {
      _loading = true;
      _errorMsg = null;
    });
    final res = await ref.read(apiRepositoryProvider).confirmPasswordReset(
          email: email,
          code: code,
          newPassword: pass,
        );
    if (!mounted) return;
    if (!res.ok) {
      _fail(res.message);
      return;
    }

    setState(() {
      _loading = false;
      _resetCodeSent = false;
      _mode = AuthMode.signIn;
      _passCtrl.clear();
      _confirmPassCtrl.clear();
      _resetCodeCtrl.clear();
      _infoMsg = res.message;
      _mascotState = FluxState.cheer;
    });
  }

  @override
  Widget build(BuildContext context) {
    final isWide = MediaQuery.sizeOf(context).width >= 880;
    final formCard = _buildFormCard(context);

    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment(-0.7, -0.8),
            radius: 1.4,
            colors: [
              Color(0xFF151C36),
              ArenaColors.bgMain,
            ],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: BoxConstraints(maxWidth: isWide ? 980 : 480),
                child: isWide
                    ? Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Expanded(child: _buildBrandPanel()),
                          const SizedBox(width: 40),
                          SizedBox(width: 460, child: formCard),
                        ],
                      )
                    : formCard,
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildBrandPanel() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            FluxaLogo(size: 52),
            SizedBox(width: 14),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(BrandConfig.name, style: ArenaTypography.displayHero),
                Text(BrandConfig.tagline, style: ArenaTypography.sectionEyebrow),
              ],
            ),
          ],
        ),
        const SizedBox(height: 24),
        const Text(
          'Master Dart and Flutter with structured practice and real feedback.',
          style: ArenaTypography.headingPrimary,
        ),
        const SizedBox(height: 12),
        const Text(
          'Track topic mastery, debug real Dart snippets, challenge chapter bosses, and sync your progress securely across devices.',
          style: ArenaTypography.bodySecondary,
        ),
        const SizedBox(height: 24),
        for (final (icon, title, desc) in [
          (
            Icons.verified_user_outlined,
            'Session & Token Protection',
            'Argon2id password hashing, rotating refresh tokens, and optional 6-digit email sign-in.',
          ),
          (
            Icons.sync_outlined,
            'Offline-First Sync',
            'Practice anywhere; answers queue locally and sync idempotently when you reconnect.',
          ),
          (
            Icons.trending_up_outlined,
            'Deterministic Mastery Engine',
            'Adaptive question selection tuned to your accuracy, speed, and spaced-repetition schedule.',
          ),
        ])
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(icon, color: ArenaColors.accentSecondary, size: 20),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: ArenaTypography.cardTitle),
                      Text(desc, style: ArenaTypography.supporting),
                    ],
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }

  Widget _buildFormCard(BuildContext context) {
    final strength = _passwordStrength(_passCtrl.text);

    return ShakeNo(
      trigger: _hasError,
      child: SolidSurface(
        padding: const EdgeInsets.all(24),
        borderColor: Colors.white.withValues(alpha: 0.14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                const FluxaLogo(size: 40),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        switch (_mode) {
                          AuthMode.signIn => 'Sign in to ${BrandConfig.name}',
                          AuthMode.register => 'Create your learner account',
                          AuthMode.recover => 'Reset your password',
                        },
                        style: ArenaTypography.headingSecondary,
                      ),
                      Text(
                        switch (_mode) {
                          AuthMode.signIn =>
                            'Continue your Dart & Flutter track.',
                          AuthMode.register =>
                            'Start learning with synced mastery and streaks.',
                          AuthMode.recover =>
                            'Verify your email with a 6-digit recovery code.',
                        },
                        style: ArenaTypography.supporting,
                      ),
                    ],
                  ),
                ),
                FluxMascot(state: _mascotState, size: 46),
              ],
            ),
            const SizedBox(height: 18),
            if (_mode != AuthMode.recover) ...[
              SegmentedButton<AuthMode>(
                segments: const [
                  ButtonSegment(value: AuthMode.signIn, label: Text('Sign In')),
                  ButtonSegment(
                    value: AuthMode.register,
                    label: Text('Create Account'),
                  ),
                ],
                selected: {_mode},
                onSelectionChanged: (s) => _switchMode(s.first),
              ),
              const SizedBox(height: 16),
            ],
            if (_infoMsg != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                margin: const EdgeInsets.only(bottom: 12),
                decoration: BoxDecoration(
                  color: ArenaColors.statusSuccess.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: ArenaColors.statusSuccess.withValues(alpha: 0.4),
                  ),
                ),
                child: Text(
                  _infoMsg!,
                  style: ArenaTypography.supporting.copyWith(
                    color: ArenaColors.statusSuccess,
                  ),
                ),
              ),
            ],
            if (_errorMsg != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                margin: const EdgeInsets.only(bottom: 12),
                decoration: BoxDecoration(
                  color: ArenaColors.statusError.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: ArenaColors.statusError.withValues(alpha: 0.4),
                  ),
                ),
                child: Text(
                  _errorMsg!,
                  style: ArenaTypography.supporting.copyWith(
                    color: ArenaColors.statusError,
                  ),
                ),
              ),
            ],
            AutofillGroup(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_mode == AuthMode.register) ...[
                    TextField(
                      controller: _nameCtrl,
                      autofillHints: const [AutofillHints.name],
                      decoration: const InputDecoration(
                        labelText: 'Full Name',
                        prefixIcon: Icon(Icons.person_outline),
                      ),
                    ),
                    const SizedBox(height: 12),
                  ],
                  TextField(
                    controller: _emailCtrl,
                    autofillHints: const [AutofillHints.email],
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(
                      labelText: 'Email Address',
                      prefixIcon: Icon(Icons.mail_outline),
                    ),
                  ),
                  const SizedBox(height: 12),
                  if (_mode == AuthMode.signIn && _useOtp) ...[
                    if (_otpRequested)
                      TextField(
                        controller: _otpCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: '6-Digit Email Code',
                          prefixIcon: Icon(Icons.pin_outlined),
                        ),
                      ),
                  ] else if (_mode == AuthMode.recover) ...[
                    if (_resetCodeSent) ...[
                      TextField(
                        controller: _resetCodeCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: '6-Digit Reset Code',
                          prefixIcon: Icon(Icons.pin_outlined),
                        ),
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _passCtrl,
                        obscureText: _obscurePass,
                        onChanged: (_) => setState(() {}),
                        decoration: InputDecoration(
                          labelText: 'New Password',
                          prefixIcon: const Icon(Icons.lock_outline),
                          suffixIcon: IconButton(
                            tooltip:
                                _obscurePass ? 'Show password' : 'Hide password',
                            icon: Icon(
                              _obscurePass
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined,
                            ),
                            onPressed: () =>
                                setState(() => _obscurePass = !_obscurePass),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      JellyProgressBar(
                        value: strength / 4,
                        label: _strengthLabel(strength),
                        color: strength >= 3
                            ? ArenaColors.statusSuccess
                            : ArenaColors.statusGold,
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _confirmPassCtrl,
                        obscureText: _obscureConfirm,
                        decoration: InputDecoration(
                          labelText: 'Confirm New Password',
                          prefixIcon: const Icon(Icons.lock_reset_outlined),
                          suffixIcon: IconButton(
                            icon: Icon(
                              _obscureConfirm
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined,
                            ),
                            onPressed: () => setState(
                              () => _obscureConfirm = !_obscureConfirm,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ] else ...[
                    TextField(
                      controller: _passCtrl,
                      autofillHints: _mode == AuthMode.register
                          ? const [AutofillHints.newPassword]
                          : const [AutofillHints.password],
                      obscureText: _obscurePass,
                      onChanged: (_) => setState(() {}),
                      decoration: InputDecoration(
                        labelText: 'Password',
                        prefixIcon: const Icon(Icons.lock_outline),
                        suffixIcon: IconButton(
                          tooltip:
                              _obscurePass ? 'Show password' : 'Hide password',
                          icon: Icon(
                            _obscurePass
                                ? Icons.visibility_outlined
                                : Icons.visibility_off_outlined,
                          ),
                          onPressed: () =>
                              setState(() => _obscurePass = !_obscurePass),
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            if (_mode == AuthMode.register) ...[
              const SizedBox(height: 8),
              JellyProgressBar(
                value: strength / 4,
                label: _strengthLabel(strength),
                color: strength >= 3
                    ? ArenaColors.statusSuccess
                    : ArenaColors.statusGold,
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _confirmPassCtrl,
                obscureText: _obscureConfirm,
                decoration: InputDecoration(
                  labelText: 'Confirm Password',
                  prefixIcon: const Icon(Icons.lock_outline),
                  suffixIcon: IconButton(
                    icon: Icon(
                      _obscureConfirm
                          ? Icons.visibility_outlined
                          : Icons.visibility_off_outlined,
                    ),
                    onPressed: () =>
                        setState(() => _obscureConfirm = !_obscureConfirm),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: _experience,
                decoration: const InputDecoration(
                  labelText: 'Prior Experience',
                ),
                items: const [
                  DropdownMenuItem(
                    value: 'complete_beginner',
                    child: Text('New to programming'),
                  ),
                  DropdownMenuItem(
                    value: 'some_programming',
                    child: Text('Know another language'),
                  ),
                  DropdownMenuItem(
                    value: 'flutter_intermediate',
                    child: Text('Building with Flutter'),
                  ),
                ],
                onChanged: (v) => setState(() => _experience = v ?? _experience),
              ),
              const SizedBox(height: 8),
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                title: const Text(
                  'I agree to the Terms of Service and Privacy Policy.',
                  style: ArenaTypography.supporting,
                ),
                value: _acceptedTerms,
                onChanged: (v) => setState(() => _acceptedTerms = v ?? false),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text(
                  'Require Face ID or fingerprint on launch',
                  style: ArenaTypography.supporting,
                ),
                value: _biometricLock,
                onChanged: (v) => setState(() => _biometricLock = v),
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text(
                  'Learner is under 13 (COPPA privacy mode)',
                  style: ArenaTypography.supporting,
                ),
                value: _isUnder13,
                onChanged: (v) => setState(() => _isUnder13 = v),
              ),
            ],
            if (_mode == AuthMode.signIn) ...[
              const SizedBox(height: 8),
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: 8,
                runSpacing: 4,
                children: [
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Checkbox(
                        value: _rememberMe,
                        onChanged: (v) =>
                            setState(() => _rememberMe = v ?? true),
                      ),
                      const Text(
                        'Remember device',
                        style: ArenaTypography.supporting,
                      ),
                    ],
                  ),
                  TextButton(
                    onPressed: () => _switchMode(AuthMode.recover),
                    child: const Text('Forgot password?'),
                  ),
                ],
              ),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text(
                  'Sign in with a 6-digit email code',
                  style: ArenaTypography.supporting,
                ),
                value: _useOtp,
                onChanged: (v) => setState(() {
                  _useOtp = v;
                  _otpRequested = false;
                  _errorMsg = null;
                }),
              ),
            ],
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _loading
                  ? null
                  : switch (_mode) {
                      AuthMode.signIn => _handleSignIn,
                      AuthMode.register => _handleRegister,
                      AuthMode.recover => _handleRecover,
                    },
              child: _loading
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : Text(
                      switch (_mode) {
                        AuthMode.signIn => _useOtp
                            ? (_otpRequested ? 'Verify Code & Sign In' : 'Send 6-Digit Code')
                            : 'Sign In',
                        AuthMode.register => 'Create Account',
                        AuthMode.recover => _resetCodeSent
                            ? 'Update Password'
                            : 'Send Recovery Code',
                      },
                    ),
            ),
            if (_mode == AuthMode.recover) ...[
              const SizedBox(height: 8),
              TextButton(
                onPressed: () => _switchMode(AuthMode.signIn),
                child: const Text('Back to Sign In'),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
