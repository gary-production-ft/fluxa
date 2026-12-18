import 'package:flutter/physics.dart';

/// Physics-based spring tokens (single source of truth for Fluxa motion).
class SpringTokens {
  static const bouncy = SpringDescription(mass: 1.0, stiffness: 180, damping: 12);
  static const snappy = SpringDescription(mass: 1.0, stiffness: 320, damping: 24);
  static const gentle = SpringDescription(mass: 1.0, stiffness: 120, damping: 18);
  static const wobbly = SpringDescription(mass: 1.0, stiffness: 150, damping: 8);
  static const heavy = SpringDescription(mass: 1.4, stiffness: 220, damping: 26);
}
