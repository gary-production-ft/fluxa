import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ar.dart';
import 'app_localizations_en.dart';
import 'app_localizations_es.dart';
import 'app_localizations_fr.dart';
import 'app_localizations_hi.dart';
import 'app_localizations_id.dart';
import 'app_localizations_pt.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('ar'),
    Locale('en'),
    Locale('es'),
    Locale('fr'),
    Locale('hi'),
    Locale('id'),
    Locale('pt'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'Fluxa'**
  String get appTitle;

  /// No description provided for @tagline.
  ///
  /// In en, this message translates to:
  /// **'Learn. Code. Compete.'**
  String get tagline;

  /// No description provided for @navDashboard.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get navDashboard;

  /// No description provided for @navRoadmap.
  ///
  /// In en, this message translates to:
  /// **'Path'**
  String get navRoadmap;

  /// No description provided for @navPlayground.
  ///
  /// In en, this message translates to:
  /// **'Lab'**
  String get navPlayground;

  /// No description provided for @navCompete.
  ///
  /// In en, this message translates to:
  /// **'Ranks'**
  String get navCompete;

  /// No description provided for @navProfile.
  ///
  /// In en, this message translates to:
  /// **'Profile'**
  String get navProfile;

  /// No description provided for @signIn.
  ///
  /// In en, this message translates to:
  /// **'Sign In'**
  String get signIn;

  /// No description provided for @signUp.
  ///
  /// In en, this message translates to:
  /// **'Create Account'**
  String get signUp;

  /// No description provided for @enterArena.
  ///
  /// In en, this message translates to:
  /// **'Continue to Today'**
  String get enterArena;

  /// No description provided for @offlineBanner.
  ///
  /// In en, this message translates to:
  /// **'Offline mode — attempts are saved locally and sync automatically'**
  String get offlineBanner;

  /// No description provided for @syncNow.
  ///
  /// In en, this message translates to:
  /// **'Sync Queue'**
  String get syncNow;

  /// No description provided for @streakDays.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 day streak} other{{count} days streak}}'**
  String streakDays(int count);

  /// No description provided for @xpLabel.
  ///
  /// In en, this message translates to:
  /// **'{xp} XP'**
  String xpLabel(int xp);

  /// No description provided for @nextTask.
  ///
  /// In en, this message translates to:
  /// **'Up Next in Your Track'**
  String get nextTask;

  /// No description provided for @startLesson.
  ///
  /// In en, this message translates to:
  /// **'Read Concept'**
  String get startLesson;

  /// No description provided for @practiceArena.
  ///
  /// In en, this message translates to:
  /// **'Start Practice'**
  String get practiceArena;

  /// No description provided for @bossBattle.
  ///
  /// In en, this message translates to:
  /// **'Challenge Guardian'**
  String get bossBattle;

  /// No description provided for @mistakeNotebook.
  ///
  /// In en, this message translates to:
  /// **'Review Mistakes'**
  String get mistakeNotebook;

  /// No description provided for @revisionMode.
  ///
  /// In en, this message translates to:
  /// **'Spaced Review'**
  String get revisionMode;

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Display Language'**
  String get language;

  /// No description provided for @exportData.
  ///
  /// In en, this message translates to:
  /// **'Download My Data (GDPR)'**
  String get exportData;

  /// No description provided for @deleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete Account'**
  String get deleteAccount;

  /// No description provided for @checkAnswer.
  ///
  /// In en, this message translates to:
  /// **'Verify Answer'**
  String get checkAnswer;

  /// No description provided for @nextQuestion.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get nextQuestion;

  /// No description provided for @runCode.
  ///
  /// In en, this message translates to:
  /// **'Run & Verify'**
  String get runCode;

  /// No description provided for @correctFeedback.
  ///
  /// In en, this message translates to:
  /// **'Exact match · +{xp} XP'**
  String correctFeedback(int xp);

  /// No description provided for @incorrectFeedback.
  ///
  /// In en, this message translates to:
  /// **'Added to Review Queue'**
  String get incorrectFeedback;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) => <String>[
    'ar',
    'en',
    'es',
    'fr',
    'hi',
    'id',
    'pt',
  ].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ar':
      return AppLocalizationsAr();
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
    case 'fr':
      return AppLocalizationsFr();
    case 'hi':
      return AppLocalizationsHi();
    case 'id':
      return AppLocalizationsId();
    case 'pt':
      return AppLocalizationsPt();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
