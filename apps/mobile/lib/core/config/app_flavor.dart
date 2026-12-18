enum AppFlavor { dev, staging, prod }

class AppConfig {
  final AppFlavor flavor;
  final String apiBaseUrl;

  const AppConfig({
    required this.flavor,
    required this.apiBaseUrl,
  });

  factory AppConfig.fromEnv() {
    const raw = String.fromEnvironment('FLAVOR', defaultValue: 'dev');
    const url = String.fromEnvironment(
      'API_URL',
      defaultValue: 'http://localhost:4000/api',
    );
    final flavor = switch (raw) {
      'prod' => AppFlavor.prod,
      'staging' => AppFlavor.staging,
      _ => AppFlavor.dev,
    };
    return AppConfig(flavor: flavor, apiBaseUrl: url);
  }
}
