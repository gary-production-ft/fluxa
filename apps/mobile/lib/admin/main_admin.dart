import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/brand/brand_config.dart';
import '../core/brand/flux_mascot.dart';
import '../core/motion/motion_primitives.dart';
import '../core/theme/arena_theme.dart';
import '../core/widgets/arena_widgets.dart';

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

class AdminShell extends StatefulWidget {
  const AdminShell({super.key});

  @override
  State<AdminShell> createState() => _AdminShellState();
}

class _AdminShellState extends State<AdminShell> {
  bool _authenticated = false;
  int _tab = 0;

  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _totpCtrl = TextEditingController();
  String? _loginErr;

  final List<Map<String, String>> _questions = [
    {
      'id': 'q-vt-1',
      'topic': 'dart-variables-types',
      'prompt': 'Which keyword creates a compile-time constant?',
      'status': 'published',
    },
    {
      'id': 'q-cl-2',
      'topic': 'dart-conditions-loops',
      'prompt': 'What does this Dart 3 switch expression return?',
      'status': 'in_review',
    },
  ];

  final List<Map<String, String>> _auditLogs = [
    {
      'time': '2026-12-18 12:10',
      'actor': 'super_admin',
      'action': 'PUBLISH_QUESTION',
      'target': 'q-vt-1',
    },
  ];

  bool _flagAdaptiveGen = true;
  bool _flagWeeklyBoss = false;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _totpCtrl.dispose();
    super.dispose();
  }

  void _loginAdmin() {
    if (_emailCtrl.text.trim().isEmpty ||
        _passCtrl.text.length < 8 ||
        _totpCtrl.text.trim().length < 6) {
      setState(() {
        _loginErr = 'Enter admin email, password (8+ chars), and 6-digit TOTP.';
      });
      return;
    }
    setState(() {
      _loginErr = null;
      _authenticated = true;
    });
  }

  void _openCommandPalette() {
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ArenaColors.bgSecondary,
        title: const Text('Command Palette (Ctrl/Cmd + K)'),
        content: SizedBox(
          width: 380,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (final (idx, label) in [
                (0, 'Go to Overview Analytics'),
                (1, 'Go to Content & Questions'),
                (2, 'Go to Users & XP Ledger'),
                (3, 'Go to Config & Flags'),
                (4, 'Go to Immutable Audit Log'),
              ])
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
        body: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 420),
            child: GlassSurface(
              glowColor: ArenaColors.accentPrimary,
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Row(
                    children: [
                      FluxaLogo(size: 40),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Fluxa Admin • 2FA Required',
                          style: TextStyle(
                              fontSize: 18, fontWeight: FontWeight.w800),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: _emailCtrl,
                    decoration: const InputDecoration(labelText: 'Admin Email'),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _passCtrl,
                    obscureText: true,
                    decoration: const InputDecoration(labelText: 'Password'),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _totpCtrl,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'TOTP 2FA Code (or Recovery Code)',
                    ),
                  ),
                  if (_loginErr != null) ...[
                    const SizedBox(height: 8),
                    Text(_loginErr!,
                        style: const TextStyle(color: ArenaColors.statusError)),
                  ],
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _loginAdmin,
                    child: const Text('Verify 2FA & Enter Admin'),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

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
          appBar: AppBar(
            backgroundColor: ArenaColors.bgMain,
            title: const Text('Fluxa Admin Studio (30m Session)'),
            actions: [
              TextButton.icon(
                onPressed: _openCommandPalette,
                icon: const Icon(Icons.search),
                label: const Text('Ctrl+K'),
              ),
              IconButton(
                tooltip: 'Lock Session',
                onPressed: () => setState(() => _authenticated = false),
                icon: const Icon(Icons.logout),
              ),
            ],
          ),
          body: Row(
            children: [
              NavigationRail(
                backgroundColor: ArenaColors.bgSecondary,
                selectedIndex: _tab,
                onDestinationSelected: (i) => setState(() => _tab = i),
                labelType: NavigationRailLabelType.all,
                destinations: const [
                  NavigationRailDestination(
                    icon: Icon(Icons.analytics_outlined),
                    label: Text('Overview'),
                  ),
                  NavigationRailDestination(
                    icon: Icon(Icons.library_books_outlined),
                    label: Text('Content'),
                  ),
                  NavigationRailDestination(
                    icon: Icon(Icons.people_outline),
                    label: Text('Users'),
                  ),
                  NavigationRailDestination(
                    icon: Icon(Icons.tune),
                    label: Text('Config'),
                  ),
                  NavigationRailDestination(
                    icon: Icon(Icons.history),
                    label: Text('Audit Log'),
                  ),
                ],
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(24),
                  child: switch (_tab) {
                    0 => _buildOverview(),
                    1 => _buildContent(),
                    2 => _buildUsers(),
                    3 => _buildConfig(),
                    _ => _buildAudit(),
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildOverview() {
    return ListView(
      children: [
        Text('Overview (Mastery & Retention Focus)',
            style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 16),
        const Wrap(
          spacing: 14,
          runSpacing: 14,
          children: [
            _MetricCard(label: 'Topic Completion', value: '74%'),
            _MetricCard(label: 'Avg Mastery', value: '81%'),
            _MetricCard(label: 'Boss Pass Rate', value: '68%'),
            _MetricCard(label: 'Runner / DB / Redis', value: 'Healthy'),
          ],
        ),
      ],
    );
  }

  Widget _buildContent() {
    return ListView(
      children: [
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 12,
          runSpacing: 12,
          children: [
            Text('Question Bank & Publish Workflow',
                style: Theme.of(context).textTheme.headlineMedium),
            ElevatedButton.icon(
              onPressed: () {
                setState(() {
                  _questions.insert(0, {
                    'id': 'q-new-${_questions.length + 1}',
                    'topic': 'dart-variables-types',
                    'prompt': 'New validated MCQ question',
                    'status': 'published',
                  });
                  _auditLogs.insert(0, {
                    'time': 'Just now',
                    'actor': 'super_admin',
                    'action': 'CREATE_AND_PUBLISH_QUESTION',
                    'target': _questions.first['id']!,
                  });
                });
              },
              icon: const Icon(Icons.add),
              label: const Text('Create & Publish'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        SolidSurface(
          child: Column(
            children: _questions.map((q) {
              return ListTile(
                title: Text(q['prompt']!),
                subtitle: Text('${q['id']} • ${q['topic']}'),
                trailing: Chip(label: Text(q['status']!.toUpperCase())),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  Widget _buildUsers() {
    return SolidSurface(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('User Management & XP Ledger',
              style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 12),
          ListTile(
            title: const Text('Aria Vance (@aria_dart)'),
            subtitle: const Text('Lv.1 • 420 XP • Active'),
            trailing: OutlinedButton(
              onPressed: () {
                setState(() {
                  _auditLogs.insert(0, {
                    'time': 'Just now',
                    'actor': 'super_admin',
                    'action': 'ADJUST_XP (+50: Event bonus)',
                    'target': 'usr-aria-01',
                  });
                });
              },
              child: const Text('Adjust XP (+50)'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildConfig() {
    return SolidSurface(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Gamification Config & Feature Flags',
              style: Theme.of(context).textTheme.headlineMedium),
          SwitchListTile(
            title: const Text('Smart Deterministic Question Generator'),
            value: _flagAdaptiveGen,
            onChanged: (v) => setState(() => _flagAdaptiveGen = v),
          ),
          SwitchListTile(
            title: const Text('Weekly Boss Challenge Banner'),
            value: _flagWeeklyBoss,
            onChanged: (v) => setState(() => _flagWeeklyBoss = v),
          ),
        ],
      ),
    );
  }

  Widget _buildAudit() {
    return ListView(
      children: [
        Text('Immutable Audit Log',
            style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 12),
        SolidSurface(
          child: Column(
            children: [
              for (final log in _auditLogs)
                ListTile(
                  leading: const Icon(Icons.verified_user,
                      color: ArenaColors.accentSecondary),
                  title: Text('${log['action']} -> ${log['target']}'),
                  subtitle: Text('${log['actor']} • ${log['time']}'),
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
  const _MetricCard({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 210,
      child: SolidSurface(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 6),
            Text(
              value,
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w800,
                color: ArenaColors.accentSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
