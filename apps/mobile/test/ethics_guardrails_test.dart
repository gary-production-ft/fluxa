import 'dart:io';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('Engagement-ethics guardrail: zero forbidden dark-pattern strings or random rewards in lib/', () {
    final libDir = Directory('lib');
    expect(libDir.existsSync(), isTrue);

    final forbidden = <RegExp>[
      RegExp(r'loot\s*box', caseSensitive: false),
      RegExp(r'spin\s*wheel', caseSensitive: false),
      RegExp(r'you will lose everything', caseSensitive: false),
      RegExp(r"you'll lose everything", caseSensitive: false),
      RegExp(r'Random\s*\('), // no RNG in rewards/UI
    ];

    final violations = <String>[];
    for (final entity in libDir.listSync(recursive: true)) {
      if (entity is File && entity.path.endsWith('.dart')) {
        final content = entity.readAsStringSync();
        for (final pat in forbidden) {
          if (pat.hasMatch(content)) {
            violations.add('${entity.path} matched ${pat.pattern}');
          }
        }
      }
    }

    expect(violations, isEmpty, reason: 'Found forbidden engagement patterns: $violations');
  });
}
