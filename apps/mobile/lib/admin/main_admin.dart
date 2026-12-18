import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/brand/brand_config.dart';
import '../core/brand/flux_mascot.dart';
import '../core/theme/arena_theme.dart';
import '../core/widgets/arena_widgets.dart';
import '../features/state/arena_providers.dart';

void main() {
  runApp(const ProviderScope(child: FluxaAdminApp()));
}

class FluxaAdminApp extends StatelessWidget {
  const FluxaAdminApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '${BrandConfig.name} Admin',
      debugShowCheckedModeBanner: false,
      theme: buildArenaTheme(),
      home: const AdminShell(),
    );
  }
}

class AdminShell extends ConsumerStatefulWidget {
  const AdminShell({super.key});

  @override
  ConsumerState<AdminShell> createState() => _AdminShellState();
}

class _AdminShellState extends ConsumerState<AdminShell> {
  static const Map<String, Set<String>> _rolePermissions = {
    'SUPER_ADMIN': {
      'overview',
      'content',
      'users',
      'analytics',
      'config',
      'audit',
    },
    'ADMIN': {
      'overview',
      'content',
      'users',
      'analytics',
      'config',
      'audit',
    },
    'CONTENT_ADMIN': {'overview', 'content'},
    'MODERATOR': {'overview', 'users', 'audit'},
    'SUPPORT': {'overview', 'users', 'audit'},
    'ANALYST': {'overview', 'analytics', 'audit'},
  };

  bool _authenticated = false;
  bool _offlinePreview = false;
  bool _loadingLogin = false;
  bool _loadingData = false;
  bool _obscurePass = true;
  int _tab = 0;

  String _adminRole = 'SUPER_ADMIN';
  String _adminEmail = '';

  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _totpCtrl = TextEditingController();
  final _userSearchCtrl = TextEditingController();
  final _auditFilterCtrl = TextEditingController();
  String? _loginErr;

  String _userRoleFilter = '';
  String _userStatusFilter = '';
  String _questionStatusFilter = 'all';
  int _userPage = 1;
  int _userTotal = 1;

  Map<String, dynamic> _overview = {
    'totalUsers': 0,
    'newUsers7d': 0,
    'suspendedUsers': 0,
    'publishedQuestions': 0,
    'totalQuestions': 0,
    'totalAttempts': 0,
    'averageAccuracyPercent': 0,
    'bossPassRatePercent': 0,
    'redisHealthy': false,
  };

  List<Map<String, dynamic>> _users = [
    {
      'id': 'usr-aria-01',
      'name': 'Aria Vance',
      'handle': '@aria_dart',
      'email': 'aria@fluxa.dev',
      'role': 'STUDENT',
      'level': 1,
      'totalXp': 420,
      'suspended': false,
    },
  ];

  List<Map<String, dynamic>> _questions = [
    {
      'id': 'q-vt-1',
      'topicId': 'dart-variables-types',
      'type': 'mcq',
      'difficulty': 'easy',
      'prompt': 'Which keyword creates a compile-time constant?',
      'status': 'published',
      'published': true,
    },
    {
      'id': 'q-cl-2',
      'topicId': 'dart-conditions-loops',
      'type': 'predict_output',
      'difficulty': 'medium',
      'prompt': 'What does this Dart 3 switch expression return?',
      'status': 'in_review',
      'published': false,
    },
  ];

  List<Map<String, dynamic>> _auditLogs = [
    {
      'createdAt': '2026-12-18 12:10',
      'actorId': 'super_admin',
      'action': 'PUBLISH_QUESTION',
      'targetId': 'q-vt-1',
    },
  ];

  List<Map<String, dynamic>> _flags = [
    {
      'key': 'smart_question_generator',
      'enabled': true,
      'description': 'Deterministic parameterized question templates',
    },
    {
      'key': 'weekly_boss_banner',
      'enabled': false,
      'description': 'Highlight weekly chapter boss challenge on Today tab',
    },
  ];

  Map<String, dynamic> _gamificationConfig = {
    'baseLevelXp': 500,
    'streakFreezeMax': 2,
    'weightCorrect': 40,
    'weightDiff': 25,
    'weightConsist': 20,
    'weightPractical': 15,
  };

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _totpCtrl.dispose();
    _userSearchCtrl.dispose();
    _auditFilterCtrl.dispose();
    super.dispose();
  }

  bool _canAccess(String perm) {
    final perms = _rolePermissions[_adminRole] ?? const {};
    return perms.contains(perm);
  }

  Future<void> _loginAdmin() async {
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;
    final code = _totpCtrl.text.trim();
    if (email.isEmpty || pass.length < 8 || code.length < 6) {
      setState(() {
        _loginErr =
            'Enter administrator email, password (8+ chars), and 6-digit TOTP.';
      });
      return;
    }

    setState(() {
      _loadingLogin = true;
      _loginErr = null;
    });

    final res = await ref.read(apiRepositoryProvider).adminLogin(
          email: email,
          password: pass,
          code: code,
        );
    if (!mounted) return;

    if (!res.ok) {
      setState(() {
        _loadingLogin = false;
        _loginErr = res.error ?? 'Invalid administrator credentials.';
      });
      return;
    }

    setState(() {
      _loadingLogin = false;
      _authenticated = true;
      _offlinePreview = res.offline;
      _adminRole = res.role;
      _adminEmail = res.email;
    });

    if (!res.offline) {
      await _refreshAll();
    }
  }

  Future<void> _refreshAll() async {
    if (_offlinePreview) return;
    setState(() => _loadingData = true);
    final repo = ref.read(apiRepositoryProvider);
    try {
      final results = await Future.wait([
        if (_canAccess('overview')) repo.fetchAdminOverview(),
        if (_canAccess('users'))
          repo.fetchAdminUsers(
            q: _userSearchCtrl.text.trim(),
            role: _userRoleFilter,
            status: _userStatusFilter,
            page: _userPage,
          ),
        if (_canAccess('content')) repo.fetchAdminQuestions(),
        if (_canAccess('audit'))
          repo.fetchAdminAuditLogs(action: _auditFilterCtrl.text.trim()),
        if (_canAccess('config')) repo.fetchAdminConfig(),
        if (_canAccess('config')) repo.fetchAdminFlags(),
      ]);

      if (!mounted) return;
      var idx = 0;
      setState(() {
        if (_canAccess('overview')) {
          _overview = (results[idx++] as Map<String, dynamic>?) ?? _overview;
        }
        if (_canAccess('users')) {
          final uData = results[idx++] as Map<String, dynamic>;
          _users = (uData['items'] as List<dynamic>? ?? [])
              .cast<Map<String, dynamic>>();
          _userTotal = (uData['total'] as num?)?.toInt() ?? _users.length;
        }
        if (_canAccess('content')) {
          _questions = results[idx++] as List<Map<String, dynamic>>;
        }
        if (_canAccess('audit')) {
          _auditLogs = results[idx++] as List<Map<String, dynamic>>;
        }
        if (_canAccess('config')) {
          _gamificationConfig = results[idx++] as Map<String, dynamic>;
          _flags = results[idx++] as List<Map<String, dynamic>>;
        }
        _loadingData = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() => _loadingData = false);
      _showToast('Failed to refresh live data: $e', isError: true);
    }
  }

  void _showToast(String msg, {bool isError = false}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor:
            isError ? ArenaColors.statusError : ArenaColors.bgSecondary,
        content: Text(msg),
      ),
    );
  }

  void _openCommandPalette() {
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ArenaColors.bgSecondary,
        title: const Text(
          'Command Palette (Ctrl/Cmd + K)',
          style: ArenaTypography.headingSecondary,
        ),
        content: SizedBox(
          width: 400,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (final (idx, perm, label) in [
                (0, 'overview', 'Go to Overview Analytics'),
                (1, 'content', 'Go to Content & Questions'),
                (2, 'users', 'Go to Users & Roles'),
                (3, 'analytics', 'Go to Analytics & Reporting'),
                (4, 'config', 'Go to System Config & Flags'),
                (5, 'audit', 'Go to Immutable Audit Log'),
              ])
                if (_canAccess(perm))
                  ListTile(
                    title: Text(label),
                    onTap: () {
                      setState(() => _tab = idx);
                      Navigator.of(ctx).pop();
                    },
                  ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (!_authenticated) {
      return Scaffold(
        body: Container(
          decoration: const BoxDecoration(
            gradient: RadialGradient(
              center: Alignment(-0.5, -0.7),
              radius: 1.3,
              colors: [Color(0xFF141B33), ArenaColors.bgMain],
            ),
          ),
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: SolidSurface(
                  padding: const EdgeInsets.all(28),
                  borderColor: Colors.white.withValues(alpha: 0.14),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Row(
                        children: [
                          FluxaLogo(size: 42),
                          SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              'Fluxa Admin • 2FA Required',
                              style: ArenaTypography.headingSecondary,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Authorized personnel only. All actions are recorded in the immutable audit log.',
                        style: ArenaTypography.supporting,
                      ),
                      const SizedBox(height: 18),
                      TextField(
                        controller: _emailCtrl,
                        keyboardType: TextInputType.emailAddress,
                        decoration: const InputDecoration(
                          labelText: 'Administrator Email',
                          prefixIcon: Icon(Icons.admin_panel_settings_outlined),
                        ),
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _passCtrl,
                        obscureText: _obscurePass,
                        decoration: InputDecoration(
                          labelText: 'Password',
                          prefixIcon: const Icon(Icons.lock_outline),
                          suffixIcon: IconButton(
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
                      const SizedBox(height: 12),
                      TextField(
                        controller: _totpCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: 'TOTP 2FA Code (or Recovery Code)',
                          prefixIcon: Icon(Icons.verified_user_outlined),
                        ),
                      ),
                      if (_loginErr != null) ...[
                        const SizedBox(height: 12),
                        Text(
                          _loginErr!,
                          style: ArenaTypography.supporting.copyWith(
                            color: ArenaColors.statusError,
                          ),
                        ),
                      ],
                      const SizedBox(height: 18),
                      ElevatedButton(
                        onPressed: _loadingLogin ? null : _loginAdmin,
                        child: _loadingLogin
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child:
                                    CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Text('Verify 2FA & Enter Admin'),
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

    final navItems = <(int, String, String, IconData)>[
      (0, 'overview', 'Overview', Icons.analytics_outlined),
      (1, 'content', 'Content', Icons.library_books_outlined),
      (2, 'users', 'Users', Icons.people_outline),
      (3, 'analytics', 'Analytics', Icons.bar_chart_outlined),
      (4, 'config', 'Config', Icons.tune),
      (5, 'audit', 'Audit Log', Icons.history),
    ].where((item) => _canAccess(item.$2)).toList();

    final isWide = MediaQuery.sizeOf(context).width >= 900;
    final currentTitle = navItems
        .firstWhere((e) => e.$1 == _tab, orElse: () => navItems.first)
        .$3;

    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.keyK, control: true):
            _openCommandPalette,
        const SingleActivator(LogicalKeyboardKey.keyK, meta: true):
            _openCommandPalette,
      },
      child: Focus(
        autofocus: true,
        child: Scaffold(
          drawer: isWide
              ? null
              : Drawer(
                  backgroundColor: ArenaColors.bgSecondary,
                  child: _buildSidebar(navItems, closeDrawer: true),
                ),
          appBar: AppBar(
            backgroundColor: ArenaColors.bgMain,
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Fluxa Admin Studio (30m Session)',
                  style: ArenaTypography.headingSecondary,
                ),
                Text(
                  'Admin / $currentTitle · $_adminRole',
                  style: ArenaTypography.labelMeta,
                ),
              ],
            ),
            actions: [
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 10),
                child: Chip(
                  label: Text(
                    _offlinePreview ? 'LOCAL PREVIEW' : 'LIVE API',
                    style: ArenaTypography.labelMeta.copyWith(
                      color: _offlinePreview
                          ? ArenaColors.statusGold
                          : ArenaColors.statusSuccess,
                    ),
                  ),
                ),
              ),
              IconButton(
                tooltip: 'Refresh Data',
                onPressed: _refreshAll,
                icon: const Icon(Icons.refresh),
              ),
              TextButton.icon(
                onPressed: _openCommandPalette,
                icon: const Icon(Icons.search),
                label: const Text('Ctrl+K'),
              ),
              IconButton(
                tooltip: 'Lock Session & Sign Out',
                onPressed: () async {
                  await ref.read(apiRepositoryProvider).logout();
                  if (mounted) setState(() => _authenticated = false);
                },
                icon: const Icon(Icons.logout),
              ),
            ],
          ),
          body: Row(
            children: [
              if (isWide)
                Container(
                  width: 228,
                  color: ArenaColors.bgSecondary,
                  child: _buildSidebar(navItems),
                ),
              Expanded(
                child: Column(
                  children: [
                    if (_loadingData) const LinearProgressIndicator(minHeight: 2),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: switch (_tab) {
                          0 => _buildOverview(),
                          1 => _buildContent(),
                          2 => _buildUsers(),
                          3 => _buildAnalytics(),
                          4 => _buildConfig(),
                          _ => _buildAudit(),
                        },
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSidebar(
    List<(int, String, String, IconData)> navItems, {
    bool closeDrawer = false,
  }) {
    return SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Padding(
            padding: EdgeInsets.fromLTRB(18, 16, 18, 10),
            child: Text('CONTROL CENTER', style: ArenaTypography.sectionEyebrow),
          ),
          for (final item in navItems)
            ListTile(
              selected: _tab == item.$1,
              selectedTileColor:
                  ArenaColors.accentPrimary.withValues(alpha: 0.16),
              leading: Icon(
                item.$4,
                color: _tab == item.$1
                    ? ArenaColors.accentSecondary
                    : ArenaColors.textMuted,
              ),
              title: Text(
                item.$3,
                style: ArenaTypography.cardTitle.copyWith(
                  color: _tab == item.$1
                      ? ArenaColors.textMain
                      : ArenaColors.textMuted,
                ),
              ),
              onTap: () {
                setState(() => _tab = item.$1);
                if (closeDrawer) Navigator.of(context).pop();
              },
            ),
          const Spacer(),
          Padding(
            padding: const EdgeInsets.all(16),
            child: SolidSurface(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(_adminEmail, style: ArenaTypography.supporting),
                  const SizedBox(height: 2),
                  Text('Role: $_adminRole', style: ArenaTypography.labelMeta),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOverview() {
    final totalUsers = _overview['totalUsers'] ?? _users.length;
    final newUsers7d = _overview['newUsers7d'] ?? 0;
    final avgAccuracy = _overview['averageAccuracyPercent'] ?? 0;
    final bossPass = _overview['bossPassRatePercent'] ?? 0;
    final publishedQ = _overview['publishedQuestions'] ??
        _questions.where((q) => q['status'] == 'published').length;
    final redisOk = _overview['redisHealthy'] == true;

    return ListView(
      children: [
        const Text('Operations Overview', style: ArenaTypography.headingPrimary),
        const SizedBox(height: 4),
        const Text(
          'Live metrics sourced from PostgreSQL aggregates and Redis health checks.',
          style: ArenaTypography.bodySecondary,
        ),
        const SizedBox(height: 18),
        Wrap(
          spacing: 14,
          runSpacing: 14,
          children: [
            _MetricCard(
              label: 'Registered Learners',
              value: '$totalUsers',
              subtitle: '+$newUsers7d in last 7 days',
            ),
            _MetricCard(
              label: 'Practice Accuracy',
              value: '$avgAccuracy%',
              subtitle: 'Across recorded attempts',
            ),
            _MetricCard(
              label: 'Boss Pass Rate',
              value: '$bossPass%',
              subtitle: '85% threshold required',
            ),
            _MetricCard(
              label: 'Published Questions',
              value: '$publishedQ',
              subtitle: 'Validated question bank',
            ),
            _MetricCard(
              label: 'Infrastructure',
              value: _offlinePreview
                  ? 'Preview'
                  : (redisOk ? 'Healthy' : 'Degraded'),
              subtitle: _offlinePreview ? 'Offline mode' : 'API + DB + Redis',
            ),
          ],
        ),
        const SizedBox(height: 22),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('RECENT AUDIT ACTIVITY',
                  style: ArenaTypography.sectionEyebrow),
              const SizedBox(height: 10),
              if (_auditLogs.isEmpty)
                const Text('No audit events recorded yet.',
                    style: ArenaTypography.bodySecondary)
              else
                for (final log in _auditLogs.take(5))
                  ListTile(
                    dense: true,
                    leading: const Icon(Icons.verified_user_outlined,
                        color: ArenaColors.accentSecondary, size: 18),
                    title: Text(
                      '${log['action']} → ${log['targetId'] ?? log['target'] ?? ''}',
                      style: ArenaTypography.cardTitle.copyWith(fontSize: 13.5),
                    ),
                    subtitle: Text(
                      '${log['actorId'] ?? log['actor'] ?? ''} · ${log['createdAt'] ?? log['time'] ?? ''}',
                      style: ArenaTypography.labelMeta,
                    ),
                  ),
            ],
          ),
        ),
      ],
    );
  }

  Future<void> _openCreateQuestionDialog() async {
    final promptCtrl = TextEditingController();
    final optACtrl = TextEditingController(text: 'const');
    final optBCtrl = TextEditingController(text: 'final');
    final hintCtrl = TextEditingController(text: 'Check compile-time rules.');
    final expCtrl = TextEditingController(text: 'const is compile-time.');
    var topicId = 'dart-variables-types';
    var difficulty = 'easy';

    final created = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ArenaColors.bgSecondary,
        title: const Text('Create & Validate Question',
            style: ArenaTypography.headingSecondary),
        content: SizedBox(
          width: 440,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: promptCtrl,
                  decoration: const InputDecoration(labelText: 'Question Prompt'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: optACtrl,
                  decoration: const InputDecoration(labelText: 'Option A (Correct)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: optBCtrl,
                  decoration: const InputDecoration(labelText: 'Option B'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: hintCtrl,
                  decoration: const InputDecoration(labelText: 'Hint'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: expCtrl,
                  decoration: const InputDecoration(labelText: 'Explanation'),
                ),
              ],
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('Save & Publish'),
          ),
        ],
      ),
    );

    if (created != true) return;
    final prompt = promptCtrl.text.trim().isEmpty
        ? 'New validated MCQ question'
        : promptCtrl.text.trim();

    if (!_offlinePreview) {
      try {
        await ref.read(apiRepositoryProvider).upsertAdminQuestion({
          'topicId': topicId,
          'type': 'mcq',
          'difficulty': difficulty,
          'prompt': prompt,
          'payloadJson': {
            'options': [optACtrl.text.trim(), optBCtrl.text.trim()],
          },
          'answerKeyJson': {'correctIndex': 0},
          'hint': hintCtrl.text.trim(),
          'explanation': expCtrl.text.trim(),
          'published': true,
          'status': 'published',
        });
        await _refreshAll();
        _showToast('Question validated and published.');
        return;
      } catch (e) {
        _showToast('Failed to publish question: $e', isError: true);
        return;
      }
    }

    setState(() {
      _questions.insert(0, {
        'id': 'q-new-${_questions.length + 1}',
        'topicId': topicId,
        'prompt': prompt,
        'status': 'published',
        'published': true,
      });
      _auditLogs.insert(0, {
        'createdAt': 'Just now',
        'actorId': _adminRole.toLowerCase(),
        'action': 'CREATE_AND_PUBLISH_QUESTION',
        'targetId': _questions.first['id'],
      });
    });
  }

  Widget _buildContent() {
    final filtered = _questionStatusFilter == 'all'
        ? _questions
        : _questions
            .where((q) => (q['status'] ?? 'draft') == _questionStatusFilter)
            .toList();

    return ListView(
      children: [
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 12,
          runSpacing: 12,
          children: [
            const Text('Question Bank & Publish Workflow',
                style: ArenaTypography.headingPrimary),
            Wrap(
              spacing: 10,
              children: [
                OutlinedButton.icon(
                  onPressed: _openCreateQuestionDialog,
                  icon: const Icon(Icons.edit_note),
                  label: const Text('Custom Question'),
                ),
                ElevatedButton.icon(
                  onPressed: () async {
                    if (!_offlinePreview) {
                      await _openCreateQuestionDialog();
                      return;
                    }
                    setState(() {
                      _questions.insert(0, {
                        'id': 'q-new-${_questions.length + 1}',
                        'topicId': 'dart-variables-types',
                        'prompt': 'New validated MCQ question',
                        'status': 'published',
                        'published': true,
                      });
                      _auditLogs.insert(0, {
                        'createdAt': 'Just now',
                        'actorId': 'super_admin',
                        'action': 'CREATE_AND_PUBLISH_QUESTION',
                        'targetId': _questions.first['id'],
                      });
                    });
                  },
                  icon: const Icon(Icons.add),
                  label: const Text('Create & Publish'),
                ),
              ],
            ),
          ],
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          children: [
            for (final status in ['all', 'published', 'in_review', 'draft'])
              ChoiceChip(
                label: Text(status.toUpperCase()),
                selected: _questionStatusFilter == status,
                onSelected: (_) =>
                    setState(() => _questionStatusFilter = status),
              ),
          ],
        ),
        const SizedBox(height: 14),
        SolidSurface(
          child: filtered.isEmpty
              ? const Text('No questions match this status filter.',
                  style: ArenaTypography.bodySecondary)
              : Column(
                  children: filtered.map((q) {
                    final pub = q['published'] == true ||
                        q['status'] == 'published';
                    return ListTile(
                      title: Text(q['prompt']?.toString() ?? '',
                          style: ArenaTypography.cardTitle),
                      subtitle: Text(
                        '${q['id']} · ${q['topicId'] ?? q['topic'] ?? ''} · ${q['difficulty'] ?? 'easy'}',
                        style: ArenaTypography.supporting,
                      ),
                      trailing: Wrap(
                        spacing: 8,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          Chip(
                            label: Text(
                              (q['status']?.toString() ?? 'draft')
                                  .toUpperCase(),
                            ),
                          ),
                          IconButton(
                            tooltip: pub ? 'Unpublish' : 'Publish',
                            icon: Icon(
                              pub ? Icons.visibility : Icons.publish_outlined,
                              color: pub
                                  ? ArenaColors.statusSuccess
                                  : ArenaColors.accentSecondary,
                            ),
                            onPressed: () async {
                              if (!_offlinePreview) {
                                await ref
                                    .read(apiRepositoryProvider)
                                    .publishAdminQuestion(
                                        q['id'].toString(), !pub);
                                await _refreshAll();
                              } else {
                                setState(() {
                                  q['published'] = !pub;
                                  q['status'] = !pub ? 'published' : 'draft';
                                });
                              }
                            },
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
        ),
      ],
    );
  }

  Future<void> _openAdjustXpDialog(Map<String, dynamic> u) async {
    final deltaCtrl = TextEditingController(text: '50');
    final reasonCtrl = TextEditingController();
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ArenaColors.bgSecondary,
        title: Text('Adjust XP · ${u['name']}',
            style: ArenaTypography.headingSecondary),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: deltaCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'XP Delta (e.g. 50)'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: reasonCtrl,
              decoration: const InputDecoration(
                labelText: 'Mandatory Audit Reason (min 3 chars)',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text('Apply XP'),
          ),
        ],
      ),
    );
    if (ok != true) return;
    final delta = int.tryParse(deltaCtrl.text.trim()) ?? 0;
    final reason = reasonCtrl.text.trim();
    if (reason.length < 3) {
      _showToast('A reason of at least 3 characters is required.', isError: true);
      return;
    }

    if (!_offlinePreview) {
      await ref
          .read(apiRepositoryProvider)
          .adjustAdminUserXp(u['id'].toString(), delta, reason);
      await _refreshAll();
    } else {
      setState(() {
        u['totalXp'] = ((u['totalXp'] as num?)?.toInt() ?? 0) + delta;
        _auditLogs.insert(0, {
          'createdAt': 'Just now',
          'actorId': _adminRole.toLowerCase(),
          'action': 'ADJUST_XP ($delta: $reason)',
          'targetId': u['id'],
        });
      });
    }
    _showToast('XP ledger updated.');
  }

  Widget _buildUsers() {
    final filtered = _users.where((u) {
      final q = _userSearchCtrl.text.trim().toLowerCase();
      final matchQ = q.isEmpty ||
          (u['name']?.toString().toLowerCase().contains(q) ?? false) ||
          (u['email']?.toString().toLowerCase().contains(q) ?? false);
      final matchRole = _userRoleFilter.isEmpty || u['role'] == _userRoleFilter;
      final susp = u['suspended'] == true;
      final matchStatus = _userStatusFilter.isEmpty ||
          (_userStatusFilter == 'suspended' && susp) ||
          (_userStatusFilter == 'active' && !susp);
      return matchQ && matchRole && matchStatus;
    }).toList();

    return ListView(
      children: [
        const Text('User & Role Management',
            style: ArenaTypography.headingPrimary),
        const SizedBox(height: 12),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            SizedBox(
              width: 260,
              child: TextField(
                controller: _userSearchCtrl,
                onChanged: (_) => setState(() {}),
                decoration: const InputDecoration(
                  labelText: 'Search name or email',
                  prefixIcon: Icon(Icons.search),
                ),
              ),
            ),
            SizedBox(
              width: 180,
              child: DropdownButtonFormField<String>(
                initialValue: _userRoleFilter,
                decoration: const InputDecoration(labelText: 'Role'),
                items: const [
                  DropdownMenuItem(value: '', child: Text('All Roles')),
                  DropdownMenuItem(value: 'STUDENT', child: Text('STUDENT')),
                  DropdownMenuItem(
                      value: 'CONTENT_ADMIN', child: Text('CONTENT_ADMIN')),
                  DropdownMenuItem(value: 'MODERATOR', child: Text('MODERATOR')),
                  DropdownMenuItem(value: 'SUPPORT', child: Text('SUPPORT')),
                  DropdownMenuItem(value: 'ANALYST', child: Text('ANALYST')),
                  DropdownMenuItem(
                      value: 'SUPER_ADMIN', child: Text('SUPER_ADMIN')),
                ],
                onChanged: (v) {
                  setState(() => _userRoleFilter = v ?? '');
                  _refreshAll();
                },
              ),
            ),
            SizedBox(
              width: 160,
              child: DropdownButtonFormField<String>(
                initialValue: _userStatusFilter,
                decoration: const InputDecoration(labelText: 'Status'),
                items: const [
                  DropdownMenuItem(value: '', child: Text('All Statuses')),
                  DropdownMenuItem(value: 'active', child: Text('Active')),
                  DropdownMenuItem(
                      value: 'suspended', child: Text('Suspended')),
                ],
                onChanged: (v) {
                  setState(() => _userStatusFilter = v ?? '');
                  _refreshAll();
                },
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        SolidSurface(
          child: filtered.isEmpty
              ? const Text('No users match the current filters.',
                  style: ArenaTypography.bodySecondary)
              : Column(
                  children: [
                    for (final u in filtered)
                      ListTile(
                        title: Text(
                          '${u['name']} (${u['handle'] ?? ''})',
                          style: ArenaTypography.cardTitle,
                        ),
                        subtitle: Text(
                          '${u['email']} · ${u['role']} · Lv.${u['level'] ?? 1} · ${u['totalXp'] ?? 0} XP · ${u['suspended'] == true ? 'Suspended' : 'Active'}',
                          style: ArenaTypography.supporting,
                        ),
                        trailing: Wrap(
                          spacing: 8,
                          children: [
                            OutlinedButton(
                              onPressed: () => _openAdjustXpDialog(u),
                              child: const Text('Adjust XP'),
                            ),
                            OutlinedButton(
                              style: OutlinedButton.styleFrom(
                                foregroundColor: u['suspended'] == true
                                    ? ArenaColors.statusSuccess
                                    : ArenaColors.statusError,
                              ),
                              onPressed: () async {
                                final next = !(u['suspended'] == true);
                                if (!_offlinePreview) {
                                  await ref
                                      .read(apiRepositoryProvider)
                                      .suspendAdminUser(
                                          u['id'].toString(), next);
                                  await _refreshAll();
                                } else {
                                  setState(() {
                                    u['suspended'] = next;
                                    _auditLogs.insert(0, {
                                      'createdAt': 'Just now',
                                      'actorId': _adminRole.toLowerCase(),
                                      'action': next
                                          ? 'SUSPEND_USER'
                                          : 'UNSUSPEND_USER',
                                      'targetId': u['id'],
                                    });
                                  });
                                }
                              },
                              child: Text(
                                u['suspended'] == true ? 'Activate' : 'Suspend',
                              ),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
        ),
        const SizedBox(height: 10),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Showing ${filtered.length} of $_userTotal users · Page $_userPage',
              style: ArenaTypography.labelMeta,
            ),
            Row(
              children: [
                TextButton(
                  onPressed: _userPage > 1
                      ? () {
                          setState(() => _userPage -= 1);
                          _refreshAll();
                        }
                      : null,
                  child: const Text('Previous'),
                ),
                TextButton(
                  onPressed: (_userPage * 25) < _userTotal
                      ? () {
                          setState(() => _userPage += 1);
                          _refreshAll();
                        }
                      : null,
                  child: const Text('Next'),
                ),
              ],
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildAnalytics() {
    return ListView(
      children: [
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            const Text('Analytics & Reporting',
                style: ArenaTypography.headingPrimary),
            OutlinedButton.icon(
              onPressed: () {
                Clipboard.setData(ClipboardData(text: jsonEncode(_overview)));
                _showToast('Analytics snapshot JSON copied to clipboard.');
              },
              icon: const Icon(Icons.download_outlined),
              label: const Text('Export JSON'),
            ),
          ],
        ),
        const SizedBox(height: 14),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('SYSTEM METRICS BREAKDOWN',
                  style: ArenaTypography.sectionEyebrow),
              const SizedBox(height: 10),
              for (final entry in _overview.entries)
                ListTile(
                  dense: true,
                  title: Text(entry.key, style: ArenaTypography.cardTitle),
                  trailing: Text(
                    '${entry.value}',
                    style: ArenaTypography.metricSmall.copyWith(
                      color: ArenaColors.accentSecondary,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildConfig() {
    return ListView(
      children: [
        const Text('System Configuration & Feature Flags',
            style: ArenaTypography.headingPrimary),
        const SizedBox(height: 14),
        SolidSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('GAMIFICATION WEIGHTS',
                  style: ArenaTypography.sectionEyebrow),
              const SizedBox(height: 8),
              for (final key in [
                'baseLevelXp',
                'streakFreezeMax',
                'weightCorrect',
                'weightDiff',
                'weightConsist',
                'weightPractical',
              ])
                ListTile(
                  dense: true,
                  title: Text(key, style: ArenaTypography.cardTitle),
                  trailing: Text(
                    '${_gamificationConfig[key] ?? 0}',
                    style: ArenaTypography.metricSmall,
                  ),
                ),
              const Divider(height: 24),
              const Text('FEATURE FLAGS',
                  style: ArenaTypography.sectionEyebrow),
              for (final flag in _flags)
                SwitchListTile(
                  title: Text(flag['key']?.toString() ?? ''),
                  subtitle: Text(flag['description']?.toString() ?? '',
                      style: ArenaTypography.supporting),
                  value: flag['enabled'] == true,
                  onChanged: (v) async {
                    if (!_offlinePreview) {
                      await ref.read(apiRepositoryProvider).upsertAdminFlag(
                            flag['key'].toString(),
                            v,
                            flag['description']?.toString() ?? '',
                          );
                      await _refreshAll();
                    } else {
                      setState(() => flag['enabled'] = v);
                    }
                  },
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildAudit() {
    final filter = _auditFilterCtrl.text.trim().toLowerCase();
    final filtered = filter.isEmpty
        ? _auditLogs
        : _auditLogs
            .where((l) =>
                (l['action']?.toString().toLowerCase().contains(filter) ??
                    false) ||
                (l['targetId']?.toString().toLowerCase().contains(filter) ??
                    false))
            .toList();

    return ListView(
      children: [
        const Text('Immutable Audit Log', style: ArenaTypography.headingPrimary),
        const SizedBox(height: 12),
        TextField(
          controller: _auditFilterCtrl,
          onChanged: (_) => setState(() {}),
          decoration: const InputDecoration(
            labelText: 'Filter by action or target',
            prefixIcon: Icon(Icons.filter_list),
          ),
        ),
        const SizedBox(height: 12),
        SolidSurface(
          child: filtered.isEmpty
              ? const Text('No audit records found.',
                  style: ArenaTypography.bodySecondary)
              : Column(
                  children: [
                    for (final log in filtered)
                      ListTile(
                        leading: const Icon(Icons.verified_user,
                            color: ArenaColors.accentSecondary),
                        title: Text(
                          '${log['action']} -> ${log['targetId'] ?? log['target'] ?? ''}',
                          style: ArenaTypography.cardTitle,
                        ),
                        subtitle: Text(
                          '${log['actorId'] ?? log['actor'] ?? ''} · ${log['createdAt'] ?? log['time'] ?? ''}',
                          style: ArenaTypography.supporting,
                        ),
                      ),
                  ],
                ),
        ),
      ],
    );
  }
}

class _MetricCard extends StatelessWidget {
  final String label;
  final String value;
  final String subtitle;
  const _MetricCard({
    required this.label,
    required this.value,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 220,
      child: SolidSurface(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: ArenaTypography.supporting),
            const SizedBox(height: 6),
            Text(
              value,
              style: ArenaTypography.headingPrimary.copyWith(
                color: ArenaColors.accentSecondary,
              ),
            ),
            const SizedBox(height: 4),
            Text(subtitle, style: ArenaTypography.labelMeta),
          ],
        ),
      ),
    );
  }
}
