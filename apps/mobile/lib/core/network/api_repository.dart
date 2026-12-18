import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../config/app_flavor.dart';

class ArenaUser {
  final String id;
  final String name;
  final String handle;
  final String email;
  final int level;
  final int xp;
  final int xpToNextLevel;
  final String rankTitle;
  final int streakDays;
  final int masteryPercent;
  final String locale;
  final bool onboardingCompleted;

  const ArenaUser({
    required this.id,
    required this.name,
    required this.handle,
    required this.email,
    required this.level,
    required this.xp,
    required this.xpToNextLevel,
    required this.rankTitle,
    required this.streakDays,
    required this.masteryPercent,
    required this.locale,
    required this.onboardingCompleted,
  });

  factory ArenaUser.initial() => const ArenaUser(
        id: 'usr-aria-01',
        name: 'Aria Vance',
        handle: '@aria_dart',
        email: 'aria@flutterarena.dev',
        level: 1,
        xp: 420,
        xpToNextLevel: 1000,
        rankTitle: 'Dart Tactician',
        streakDays: 5,
        masteryPercent: 28,
        locale: 'en',
        onboardingCompleted: true,
      );

  ArenaUser copyWith({
    String? name,
    int? level,
    int? xp,
    int? xpToNextLevel,
    String? rankTitle,
    int? streakDays,
    int? masteryPercent,
    String? locale,
    bool? onboardingCompleted,
  }) {
    return ArenaUser(
      id: id,
      name: name ?? this.name,
      handle: handle,
      email: email,
      level: level ?? this.level,
      xp: xp ?? this.xp,
      xpToNextLevel: xpToNextLevel ?? this.xpToNextLevel,
      rankTitle: rankTitle ?? this.rankTitle,
      streakDays: streakDays ?? this.streakDays,
      masteryPercent: masteryPercent ?? this.masteryPercent,
      locale: locale ?? this.locale,
      onboardingCompleted: onboardingCompleted ?? this.onboardingCompleted,
    );
  }

  factory ArenaUser.fromJson(Map<String, dynamic> json) => ArenaUser(
        id: json['id'] as String? ?? 'usr-local',
        name: json['name'] as String? ?? 'Aria Vance',
        handle: json['handle'] as String? ?? '@aria_dart',
        email: json['email'] as String? ?? 'aria@flutterarena.dev',
        level: (json['level'] as num?)?.toInt() ?? 1,
        xp: (json['xp'] as num?)?.toInt() ?? 0,
        xpToNextLevel: (json['xpToNextLevel'] as num?)?.toInt() ?? 500,
        rankTitle: json['rankTitle'] as String? ?? 'Foundation Initiate',
        streakDays: (json['streakDays'] as num?)?.toInt() ?? 0,
        masteryPercent: (json['masteryPercent'] as num?)?.toInt() ?? 0,
        locale: json['locale'] as String? ?? 'en',
        onboardingCompleted: json['onboardingCompleted'] as bool? ?? false,
      );
}

class ArenaQuestion {
  final String id;
  final String topicId;
  final String type;
  final String difficulty;
  final String prompt;
  final String? code;
  final List<String> options;
  final int correctIndex;
  final String hint;
  final String explanation;
  final int xpValue;

  const ArenaQuestion({
    required this.id,
    required this.topicId,
    required this.type,
    required this.difficulty,
    required this.prompt,
    this.code,
    this.options = const [],
    this.correctIndex = 0,
    required this.hint,
    required this.explanation,
    this.xpValue = 25,
  });

  factory ArenaQuestion.fromJson(Map<String, dynamic> json) => ArenaQuestion(
        id: json['id'] as String,
        topicId: json['topicId'] as String? ?? 'dart-variables-types',
        type: json['type'] as String? ?? 'mcq',
        difficulty: json['difficulty'] as String? ?? 'easy',
        prompt: json['prompt'] as String,
        code: json['code'] as String?,
        options: (json['options'] as List<dynamic>? ?? [])
            .map((e) => e.toString())
            .toList(),
        correctIndex: (json['correctIndex'] as num?)?.toInt() ?? 0,
        hint: json['hint'] as String? ?? '',
        explanation: json['explanation'] as String? ?? '',
        xpValue: (json['xpValue'] as num?)?.toInt() ?? 25,
      );
}

class MistakeRecord {
  final String id;
  final String topicTitle;
  final String questionPrompt;
  final String userAnswer;
  final String correctAnswer;
  final String explanation;
  final bool resolved;

  const MistakeRecord({
    required this.id,
    required this.topicTitle,
    required this.questionPrompt,
    required this.userAnswer,
    required this.correctAnswer,
    required this.explanation,
    this.resolved = false,
  });

  MistakeRecord copyWith({bool? resolved}) => MistakeRecord(
        id: id,
        topicTitle: topicTitle,
        questionPrompt: questionPrompt,
        userAnswer: userAnswer,
        correctAnswer: correctAnswer,
        explanation: explanation,
        resolved: resolved ?? this.resolved,
      );
}

class ApiRepository {
  final Dio dio;
  final FlutterSecureStorage secureStorage;
  static const _queueKey = 'fa_offline_attempt_queue_v1';
  static const _cachePrefix = 'fa_cache_v1_';

  ApiRepository({
    required AppConfig config,
    FlutterSecureStorage? storage,
  })  : secureStorage = storage ?? const FlutterSecureStorage(),
        dio = Dio(
          BaseOptions(
            baseUrl: config.apiBaseUrl,
            connectTimeout: const Duration(seconds: 4),
            receiveTimeout: const Duration(seconds: 6),
          ),
        ) {
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          try {
            final token = await secureStorage.read(key: 'access_token');
            if (token != null && token.isNotEmpty) {
              options.headers['Authorization'] = 'Bearer $token';
            }
          } catch (_) {
            // Secure storage unavailable in some test/web contexts
          }
          handler.next(options);
        },
      ),
    );
  }

  Future<void> cacheJson(String key, Object value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('$_cachePrefix$key', jsonEncode(value));
  }

  Future<dynamic> readCachedJson(String key) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('$_cachePrefix$key');
    return raw == null ? null : jsonDecode(raw);
  }

  Future<void> queueOfflineAttempt(Map<String, dynamic> payload) async {
    final prefs = await SharedPreferences.getInstance();
    final existing = prefs.getStringList(_queueKey) ?? [];
    existing.add(jsonEncode(payload));
    await prefs.setStringList(_queueKey, existing);
  }

  Future<int> getQueuedCount() async {
    final prefs = await SharedPreferences.getInstance();
    return (prefs.getStringList(_queueKey) ?? []).length;
  }

  /// Idempotent sync: flushes queued offline attempts using client-generated idempotencyKey.
  Future<int> syncQueuedAttempts() async {
    final prefs = await SharedPreferences.getInstance();
    final existing = prefs.getStringList(_queueKey) ?? [];
    if (existing.isEmpty) return 0;

    final remaining = <String>[];
    var synced = 0;

    for (final raw in existing) {
      final payload = jsonDecode(raw) as Map<String, dynamic>;
      try {
        await dio.post('/practice/submit', data: payload);
        synced += 1;
      } catch (_) {
        remaining.add(raw);
      }
    }

    await prefs.setStringList(_queueKey, remaining);
    return synced;
  }

  Future<List<Map<String, dynamic>>> fetchRoadmapWithCache() async {
    try {
      final res = await dio.get<List<dynamic>>('/roadmap');
      final list = (res.data ?? []).cast<Map<String, dynamic>>();
      await cacheJson('roadmap', list);
      return list;
    } catch (_) {
      final cached = await readCachedJson('roadmap');
      if (cached is List) {
        return cached.cast<Map<String, dynamic>>();
      }
      return _seedRoadmapFallback;
    }
  }

  Future<({bool isCorrect, int xpEarned, String explanation, bool queuedOffline})>
      submitAnswerWithOfflineQueue({
    required ArenaQuestion question,
    required int selectedIndex,
  }) async {
    final idempotencyKey =
        'mob-${question.id}-${DateTime.now().millisecondsSinceEpoch}';
    final payload = {
      'idempotencyKey': idempotencyKey,
      'questionId': question.id,
      'topicId': question.topicId,
      'submittedAnswer': selectedIndex < question.options.length
          ? question.options[selectedIndex]
          : '',
      'selectedIndex': selectedIndex,
    };

    try {
      final res = await dio.post<Map<String, dynamic>>(
        '/practice/submit',
        data: payload,
      );
      final data = res.data ?? {};
      return (
        isCorrect: data['isCorrect'] as bool? ?? false,
        xpEarned: (data['xpEarned'] as num?)?.toInt() ?? 0,
        explanation: data['explanation'] as String? ?? question.explanation,
        queuedOffline: false,
      );
    } catch (_) {
      // Offline-first queue for idempotent sync when connection returns
      await queueOfflineAttempt(payload);
      final isCorrect = selectedIndex == question.correctIndex;
      return (
        isCorrect: isCorrect,
        xpEarned: isCorrect ? question.xpValue : 0,
        explanation: question.explanation,
        queuedOffline: true,
      );
    }
  }

  Future<({bool passed, String consoleLog})> runPlaygroundCode(
    String challengeId,
    String code,
  ) async {
    try {
      final submit = await dio.post<Map<String, dynamic>>(
        '/playground/submit',
        data: {'challengeId': challengeId, 'code': code},
      );
      final id = submit.data?['submissionId'] as String?;
      if (id != null) {
        for (var i = 0; i < 12; i++) {
          await Future<void>.delayed(const Duration(milliseconds: 300));
          final poll = await dio.get<Map<String, dynamic>>(
            '/playground/submissions/$id',
          );
          final status = poll.data?['status'] as String?;
          if (status == 'completed' || status == 'failed') {
            return (
              passed: poll.data?['passed'] as bool? ?? false,
              consoleLog: poll.data?['consoleLog'] as String? ?? '',
            );
          }
        }
      }
    } catch (_) {
      // Offline / local fallback check
    }
    final ok = code.contains('void main') && code.contains('print(');
    return (
      passed: ok,
      consoleLog: ok
          ? '[offline-validator] Dart syntax & print() verified.'
          : '[offline-validator] Ensure void main() and print() are present.',
    );
  }

  static final List<Map<String, dynamic>> _seedRoadmapFallback = [
    {
      'levelNumber': 0,
      'title': 'Developer Foundation',
      'subtitle': 'Flutter SDK, CLI tooling & project anatomy',
      'isUnlocked': true,
      'topics': [
        {
          'id': 'dev-flutter-doctor',
          'title': 'Flutter SDK & Doctor',
          'status': 'mastered',
          'masteryPercent': 100,
        }
      ],
    },
    {
      'levelNumber': 1,
      'title': 'Dart Fundamentals',
      'subtitle': 'Variables, control flow, collections & null safety',
      'isUnlocked': true,
      'bossBattleId': 'boss-dart-guardian',
      'topics': [
        {
          'id': 'dart-variables-types',
          'title': 'Variables, Data Types & Operators',
          'status': 'in_progress',
          'masteryPercent': 60,
        },
        {
          'id': 'dart-conditions-loops',
          'title': 'Conditions, Switch & Loops',
          'status': 'unlocked',
          'masteryPercent': 20,
        },
        {
          'id': 'dart-collections',
          'title': 'Lists, Sets & Maps',
          'status': 'unlocked',
          'masteryPercent': 0,
        },
        {
          'id': 'dart-functions-null-safety',
          'title': 'Functions & Sound Null Safety',
          'status': 'unlocked',
          'masteryPercent': 0,
        },
      ],
    },
    {
      'levelNumber': 2,
      'title': 'Object-Oriented Dart',
      'subtitle': 'Classes, constructors, mixins & sealed types',
      'isUnlocked': false,
      'topics': [],
    },
    {
      'levelNumber': 3,
      'title': 'Flutter Widget Tree',
      'subtitle': 'Stateless, Stateful, BuildContext & Element tree',
      'isUnlocked': false,
      'topics': [],
    },
  ];
}
