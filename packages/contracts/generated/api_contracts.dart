// AUTO-GENERATED FROM packages/contracts/openapi.yaml — DO NOT EDIT MANUALLY
enum ApiRole { student, admin }

enum ApiDifficulty { easy, medium, hard }

class ApiUserProfile {
  final String id;
  final String email;
  final String name;
  final String handle;
  final String avatarInitials;
  final String role;
  final int level;
  final int xp;
  final int xpToNextLevel;
  final String rankTitle;
  final int streakDays;
  final int masteryPercent;
  final String locale;
  final bool onboardingCompleted;

  const ApiUserProfile({
    required this.id,
    required this.email,
    required this.name,
    required this.handle,
    required this.avatarInitials,
    required this.role,
    required this.level,
    required this.xp,
    required this.xpToNextLevel,
    required this.rankTitle,
    required this.streakDays,
    required this.masteryPercent,
    required this.locale,
    required this.onboardingCompleted,
  });

  factory ApiUserProfile.fromJson(Map<String, dynamic> json) {
    return ApiUserProfile(
      id: json['id'] as String? ?? '',
      email: json['email'] as String? ?? '',
      name: json['name'] as String? ?? '',
      handle: json['handle'] as String? ?? '',
      avatarInitials: json['avatarInitials'] as String? ?? 'FA',
      role: json['role'] as String? ?? 'STUDENT',
      level: (json['level'] as num?)?.toInt() ?? 0,
      xp: (json['xp'] as num?)?.toInt() ?? 0,
      xpToNextLevel: (json['xpToNextLevel'] as num?)?.toInt() ?? 500,
      rankTitle: json['rankTitle'] as String? ?? 'Foundation Initiate',
      streakDays: (json['streakDays'] as num?)?.toInt() ?? 0,
      masteryPercent: (json['masteryPercent'] as num?)?.toInt() ?? 0,
      locale: json['locale'] as String? ?? 'en',
      onboardingCompleted: json['onboardingCompleted'] as bool? ?? false,
    );
  }
}
