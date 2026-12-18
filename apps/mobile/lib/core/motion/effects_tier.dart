import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

enum EffectsTier { full, balanced, lite, reduced }

enum SoundEffect {
  tap,
  correct,
  wrong,
  combo,
  levelUp,
  badge,
  bossHit,
  victory,
}

class EffectsState {
  final EffectsTier tier;
  final bool userOverride;
  final bool soundEnabled;
  final bool hapticsEnabled;
  final double masterVolume;

  const EffectsState({
    this.tier = EffectsTier.balanced,
    this.userOverride = false,
    this.soundEnabled = true,
    this.hapticsEnabled = true,
    this.masterVolume = 0.8,
  });

  bool get isReduced => tier == EffectsTier.reduced;
  bool get isLiteOrLower =>
      tier == EffectsTier.lite || tier == EffectsTier.reduced;
  bool get allowParticles =>
      tier == EffectsTier.full || tier == EffectsTier.balanced;
  bool get allowParallax =>
      tier == EffectsTier.full || tier == EffectsTier.balanced;
  bool get allowBlur => tier == EffectsTier.full || tier == EffectsTier.balanced;

  int get maxParticles => switch (tier) {
        EffectsTier.full => 40,
        EffectsTier.balanced => 20,
        EffectsTier.lite => 0,
        EffectsTier.reduced => 0,
      };

  EffectsState copyWith({
    EffectsTier? tier,
    bool? userOverride,
    bool? soundEnabled,
    bool? hapticsEnabled,
    double? masterVolume,
  }) {
    return EffectsState(
      tier: tier ?? this.tier,
      userOverride: userOverride ?? this.userOverride,
      soundEnabled: soundEnabled ?? this.soundEnabled,
      hapticsEnabled: hapticsEnabled ?? this.hapticsEnabled,
      masterVolume: masterVolume ?? this.masterVolume,
    );
  }
}

class EffectsTierController extends StateNotifier<EffectsState> {
  final List<Duration> _windowFrames = [];
  DateTime _windowStart = DateTime.now();
  bool _monitoring = false;

  EffectsTierController() : super(const EffectsState());

  void syncWithPlatform(BuildContext context) {
    final reduce = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (reduce && !state.userOverride && state.tier != EffectsTier.reduced) {
      state = state.copyWith(tier: EffectsTier.reduced);
    }
  }

  void setTier(EffectsTier tier, {bool userOverride = true}) {
    state = state.copyWith(tier: tier, userOverride: userOverride);
  }

  void setSoundEnabled(bool enabled) {
    state = state.copyWith(soundEnabled: enabled);
  }

  void setHapticsEnabled(bool enabled) {
    state = state.copyWith(hapticsEnabled: enabled);
  }

  void setVolume(double volume) {
    state = state.copyWith(masterVolume: volume.clamp(0.0, 1.0));
  }

  /// Monitors frame timings over 10s windows; steps down one tier if >5% exceed 16.6ms.
  void startFrameMonitoring() {
    if (_monitoring) return;
    _monitoring = true;
    SchedulerBinding.instance.addTimingsCallback(_onTimings);
  }

  void _onTimings(List<FrameTiming> timings) {
    if (state.userOverride || state.tier == EffectsTier.reduced) return;
    for (final t in timings) {
      _windowFrames.add(t.totalSpan);
    }
    final now = DateTime.now();
    if (now.difference(_windowStart).inSeconds >= 10 && _windowFrames.length >= 30) {
      final janky =
          _windowFrames.where((d) => d.inMicroseconds > 16667).length;
      final ratio = janky / _windowFrames.length;
      _windowFrames.clear();
      _windowStart = now;

      if (ratio > 0.05) {
        final next = switch (state.tier) {
          EffectsTier.full => EffectsTier.balanced,
          EffectsTier.balanced => EffectsTier.lite,
          EffectsTier.lite => EffectsTier.lite,
          EffectsTier.reduced => EffectsTier.reduced,
        };
        if (next != state.tier) {
          state = state.copyWith(tier: next);
        }
      }
    }
  }

  /// Direct evaluation helper for unit tests.
  void evaluateSample({required int totalFrames, required int jankyFrames}) {
    if (state.userOverride || totalFrames <= 0) return;
    if (jankyFrames / totalFrames > 0.05) {
      final next = switch (state.tier) {
        EffectsTier.full => EffectsTier.balanced,
        EffectsTier.balanced => EffectsTier.lite,
        EffectsTier.lite => EffectsTier.lite,
        EffectsTier.reduced => EffectsTier.reduced,
      };
      state = state.copyWith(tier: next);
    }
  }

  void playHaptic(SoundEffect fx) {
    if (!state.hapticsEnabled) return;
    switch (fx) {
      case SoundEffect.tap:
      case SoundEffect.correct:
        HapticFeedback.selectionClick();
      case SoundEffect.wrong:
      case SoundEffect.bossHit:
        HapticFeedback.lightImpact();
      case SoundEffect.combo:
      case SoundEffect.levelUp:
      case SoundEffect.badge:
      case SoundEffect.victory:
        HapticFeedback.mediumImpact();
    }
  }

  void playSound(SoundEffect fx) {
    if (!state.soundEnabled || state.masterVolume <= 0) return;
    // SystemSound / asset audio hook (no autoplay on launch)
    if (fx == SoundEffect.tap || fx == SoundEffect.correct) {
      SystemSound.play(SystemSoundType.click);
    }
    playHaptic(fx);
  }
}

final effectsProvider =
    StateNotifierProvider<EffectsTierController, EffectsState>(
  (ref) => EffectsTierController(),
);
