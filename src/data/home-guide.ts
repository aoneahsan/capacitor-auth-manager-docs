/**
 * The long part of the front page: how the package fits into an app's sign-in, platform by platform, written from
 * the guides, the changelog and the 4.0.0 sources (22 December 2026). Text between backticks renders as code; a
 * section's `code` is a block shown under its paragraphs. Every fact here also lives on the page its `link` names.
 */

export interface GuideSection {
  readonly id: string;
  readonly heading: string;
  readonly paras: readonly string[];
  readonly code?: {readonly language: string; readonly text: string};
  readonly link?: {readonly to: string; readonly label: string};
}

export const GUIDE_INTRO =
  'The guides below go one topic at a time. This part of the front page puts them in the order a sign-in actually happens, so you can see where each piece sits before you open the page that covers it in full.';

export const GUIDE: readonly GuideSection[] = [
  {
    id: 'where-it-sits',
    heading: 'Where the package sits in your sign-in',
    paras: [
      'A Google sign-in in a Capacitor app has four parties: your button, Google, the token, and whoever decides that the person may come in. `capacitor-auth-manager` covers the middle two. Your button calls `auth.signIn(AuthProvider.GOOGLE)`; the package picks the right Google path for the platform it is running on, waits for the person to choose an account, and hands back a `user` and a `credential`.',
      'What happens next is yours. Firebase can take the credential and create its own session, or your server can check the ID token and issue a session cookie. The package keeps no opinion about either, which is why it installs no Firebase code and needs no `google-services.json`.',
      'The same call runs in a plain browser tab, in an Android build and in an iOS build. On the web it uses Google Identity Services. On iOS it uses the GoogleSignIn SDK. On Android it uses GoogleSignIn first and Credential Manager when GoogleSignIn fails for a reason other than a cancel.',
    ],
  },
  {
    id: 'what-comes-back',
    heading: 'What auth.signIn gives back',
    paras: [
      'Every successful call resolves to the same shape: `{ user, credential }`. The `user` holds the profile Google shares: a stable `uid`, which is always there, and `email`, `displayName` and `photoURL` when Google sends them. The `credential` holds the tokens, and which tokens depends on the path that ran.',
      'Android returns an `idToken`. iOS returns an `idToken` and an `accessToken`, plus a `serverAuthCode` when you set `serverClientId`. On the web, One-Tap and Google\'s own button return an `idToken`, and the OAuth popup returns an `accessToken` only. One web call never returns both.',
      'That last point is the one that surprises people. If a reviewer reports "no ID token on the web", the sign-in almost always went through the popup. Firebase accepts either token, so a Firebase app rarely notices. A server that checks ID tokens does notice, and the web flows section below shows how to keep the popup out of its way.',
    ],
    link: {to: '/api/types', label: 'Every field, and when it is empty'},
  },
  {
    id: 'web-flows',
    heading: 'The four web flows, and which one to choose',
    paras: [
      'The `webFlow` option decides what a browser does. `\'auto\'`, the default, tries One-Tap (FedCM in browsers that have it) and falls back to the popup when the browser does not show One-Tap, which happens after a dismissal cooldown or when third-party cookie settings block it. `\'one-tap\'` never falls back. `\'popup\'` opens the OAuth window straight away and works from any click handler. `\'button\'` waits for a click on Google\'s rendered button and resolves with that button\'s ID token.',
      'Choose by what reads the token. A server that checks ID tokens wants `\'button\'` or `\'one-tap\'`. A Firebase app can keep `\'auto\'`. A design that needs one button that always opens something wants `\'popup\'` and should expect an access token. The `\'button\'` flow gives up after two minutes with `POPUP_BLOCKED`, and `signOut()` or `dispose()` cancels it early.',
      'Two setup details catch most first attempts. Every origin you sign in from, including `http://localhost` with its port, must be in the Web OAuth client\'s Authorized JavaScript origins; `localhost` and `127.0.0.1` count as two origins. And a popup must open inside a click handler, so call `auth.prepare(AuthProvider.GOOGLE)` while the page loads and enable your button once it resolves. Google\'s script is then ready before the click.',
    ],
    link: {to: '/platforms/web', label: 'The web flows in full'},
  },
  {
    id: 'android-fingerprints',
    heading: 'Android: the fingerprints decide it',
    paras: [
      'Most Android sign-in failures are a missing fingerprint, not a code problem. Google only answers an app whose signing certificate is registered on an Android OAuth client, and an app is signed by up to three keys in its life: the debug key on your machine, the upload key for builds you sign yourself, and the Play App Signing key that Google uses to re-sign every copy installed from Play. Register the SHA-1 of all three.',
      'Pass your Web client id as `serverClientId`. Without it Google returns no ID token on Android, and the call ends in `auth/missing-configuration`. No `google-services.json` is needed, because the plugin uses no Firebase native SDK, and the only permission it adds to your manifest is `INTERNET`.',
      'The `androidFlow` option chooses the path. `\'auto\'` runs GoogleSignIn and its account chooser, which can also add an account, then falls back to Credential Manager. `\'legacy\'` runs GoogleSignIn only and `\'credential-manager\'` runs Credential Manager only. When something fails, `adb logcat -s CapacitorAuthManager` shows Google\'s own status code; a configuration error also prints the installed package name and the signing SHA-1, so you can compare it with the console.',
    ],
    link: {to: '/platforms/android', label: 'Android setup'},
  },
  {
    id: 'ios-setup',
    heading: 'iOS: a client id and a URL scheme',
    paras: [
      'iOS needs its own OAuth client in Google Cloud. Put its id in `Info.plist` as `GIDClientID`, or pass it as `iosClientId`. Then add the reversed client id, the one that starts with `com.googleusercontent.apps.`, as a URL scheme under `CFBundleURLTypes`, so Google can return to the app after the person picks an account.',
      'Version 4 needs iOS 16 or later and GoogleSignIn 10.x, in a CocoaPods-based Capacitor project; the package ships no Swift Package manifest. Set `serverClientId` to your Web client id only if your server wants a `serverAuthCode` to exchange. The GoogleSignIn SDK keeps its own session in the Keychain, and the package writes no copy of the tokens to `UserDefaults`.',
    ],
    link: {to: '/platforms/ios', label: 'iOS setup'},
  },
  {
    id: 'firebase-handoff',
    heading: 'Handing the result to Firebase',
    paras: [
      'Firebase takes the Google token through `signInWithCredential`. Because the web may return either token, build the Firebase credential from both fields and let `null` stand in for the one that is missing. This single line works on the web, Android and iOS.',
      'After that, let Firebase own the session. Read the signed-in state from `onAuthStateChanged` rather than from the package, and call Firebase\'s `signOut` together with `auth.signOut()` so Google\'s session and Firebase\'s end at the same time.',
    ],
    code: {
      language: 'typescript',
      text: `import { getAuth, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth, AuthProvider } from 'capacitor-auth-manager';

const { credential } = await auth.signIn(AuthProvider.GOOGLE);
await signInWithCredential(
  getAuth(),
  GoogleAuthProvider.credential(credential.idToken ?? null, credential.accessToken ?? null),
);`,
    },
    link: {to: '/integration/ai', label: 'The integration guide'},
  },
  {
    id: 'own-server',
    heading: 'Checking the token on your own server',
    paras: [
      'The package checks an ID token\'s nonce and expiry in the browser, and it does not check the signature. That is deliberate: anything the browser checks, a script in the same browser can skip. Treat every token as untrusted until your server has verified it against Google\'s published keys and confirmed that its audience is your Web client id.',
      'A server-checked setup wants an ID token on every platform. Native builds always return one. On the web, use `webFlow: \'button\'` or `\'one-tap\'`, so the popup, which only ever returns an access token, never runs.',
    ],
  },
  {
    id: 'what-is-stored',
    heading: 'What is stored on the device, and what never is',
    paras: [
      'The package saves the signed-in profile between visits, under one key, `auth_state`, with a `cap_auth_` prefix. It does not save bearer tokens. On Android they stay in memory; on iOS, the GoogleSignIn SDK owns its Keychain session. Earlier versions wrote credential copies to disk, and 3.0.0 removes those on upgrade, so a person may be asked to sign in once more after updating.',
      'On the web the default store is `localStorage`. Set `persistence` to `\'session\'` for `sessionStorage` or `\'memory\'` to keep nothing across a reload. Native apps can pass `new CapacitorPreferencesStorage()` to keep the profile outside the webview, which is plain key-value storage, not encryption. When you need encryption at rest, implement the four-method `StorageInterface` over a Keychain or Keystore plugin and pass it as `storage`.',
    ],
    link: {to: '/api/storage', label: 'Storage backends'},
  },
  {
    id: 'when-it-fails',
    heading: 'When sign-in fails',
    paras: [
      'Every failure is an `AuthError` with a stable `code` in the form `auth/<slug>`, and since 3.0.0 native failures carry the same codes as web ones. Branch on `error.code` and the handling keeps working across versions; message text can change, codes do not. `isAuthError()` is a type guard that also works across realms, where `instanceof` can fail.',
      'Six codes cover nearly everything people meet: `auth/user-cancelled` and `auth/popup-closed-by-user` when the person backs out (show nothing), `auth/popup-blocked` when a popup did not start from a click, `auth/network-error` for a dropped connection, `auth/missing-configuration` for a missing client id, and `auth/provider-not-enabled` when code asks for a provider other than Google. Error details are cleaned before they reach you: keys that look like tokens, secrets, passwords or cookies are replaced with `[redacted]`.',
    ],
    link: {to: '/api/errors', label: 'Error codes'},
  },
  {
    id: 'frameworks',
    heading: 'React, Vue, Angular, or plain TypeScript',
    paras: [
      'The core is a plain TypeScript library built around one shared `auth` singleton, so it runs without any framework. Each adapter is a separate entry point that reads the same singleton. React gets hooks from `capacitor-auth-manager/react` (`useAuth`, `useAuthState`, `useUser`, `useIsAuthenticated`, `useAuthProvider`) with no context provider to wrap your app in. Vue gets composables from `/vue`, and Angular gets a service with observables from `/angular`.',
      'Whatever the framework, one rule protects your routes: wait for the saved session before a guard decides. Await `auth.initialize(config)` at startup, then let the guard read the state. A guard that runs first sees no user and sends a person who is signed in to the login page on every reload.',
    ],
    link: {to: '/frameworks/react', label: 'React hooks'},
  },
  {
    id: 'moving-over',
    heading: 'Moving over from @codetrix-studio/capacitor-google-auth',
    paras: [
      'On Android, 4.x runs the same GoogleSignIn account chooser the older plugin used, so people see the same screen after the switch. The code change is small: configure the client ids once, call `auth.signIn`, and read the token from `credential` instead of `authentication`.',
    ],
    code: {
      language: 'typescript',
      text: `// before
await GoogleAuth.initialize({ clientId });
const u = await GoogleAuth.signIn();
const idToken = u.authentication.idToken;

// after
import { auth, AuthProvider } from 'capacitor-auth-manager';
auth.configure({ providers: { [AuthProvider.GOOGLE]: { clientId, serverClientId, iosClientId } } });
const { credential } = await auth.signIn(AuthProvider.GOOGLE);
const idToken = credential.idToken;`,
    },
    link: {to: '/providers/google', label: 'The Google page, with the full migration'},
  },
  {
    id: 'which-version',
    heading: 'Which version to install',
    paras: [
      'Version 4.0.0, released on 1 December 2026, needs Capacitor 9, iOS 16 or later and Android 8.0 (API 26) or later; native builds need JDK 21, and installing needs Node 24 or newer. `@capacitor/core` is required even in a web-only app, because the native bridge imports it. An app still on Capacitor 7 or 8 stays on the latest 3.x release until its core, CLI and native platforms move to 9 together.',
      'Avoid 3.0.0 on Android builds installed from Play. It ran Credential Manager alone, and those builds failed with an error and no account picker. 3.1.0 put GoogleSignIn first and fixed it, 3.1.1 made Android failures show in logcat on release builds, and 3.2.0 added the `\'button\'` web flow. Do not force `play-services-auth` 22.x into your app either: version 22.0.0 removed the GoogleSignIn API this path uses, so the package stays on 21.6.0.',
    ],
    link: {to: '/changelog', label: 'The changelog'},
  },
  {
    id: 'before-release',
    heading: 'Checks to run before a release',
    paras: [
      'A green build and passing unit tests say nothing about your OAuth setup, because the Google side lives in your Cloud console, not in the code. Mocked Google calls cannot certify it either. The only proof is a real sign-in on every platform you ship, with the build people will install.',
      'On each platform, try a first sign-in, a returning sign-in, a cancel followed by a retry, a sign-in with the network off and then back on, a cold restart of the app, and a sign-out. On the web, also try a blocked popup. On Android, install the build from a Play testing track at least once, because only that copy is signed with the Play App Signing key; a debug build that works proves only the debug fingerprint.',
      'Then look at what the app kept. Your production origins should be in the Web client\'s list, not just `localhost`. Firebase, or your server, should hold the user you expect, and your protected routes should follow its state. Device storage and logs should hold no token: the package writes none, and its Android log lines carry codes, the package name and the SHA-1, never an email address or a token.',
    ],
    link: {to: '/integration/ai', label: 'The acceptance checks in the integration guide'},
  },
  {
    id: 'other-providers',
    heading: 'The other fourteen providers',
    paras: [
      'Google is the only provider switched on in 4.x. Code for fourteen more is in the repository: Apple, Microsoft, Facebook, GitHub, Slack, LinkedIn, Firebase, three password providers, email code, SMS, magic link and biometric. They are turned on one at a time, each after it has been tried on real devices. Until then, calling one throws `auth/provider-not-enabled`, and its page here describes the plan, not a working feature.',
      'If you need Apple or Facebook sign-in now, pair this package\'s Google sign-in with another library for those providers, or wait for the changelog to list them.',
    ],
    link: {to: '/providers/overview', label: 'Provider status'},
  },
  {
    id: 'licence',
    heading: 'Licence, and the white-label build',
    paras: [
      'The package is free on npm under the MIT licence, and every enabled feature is in it. Nothing is held back for a paid tier.',
      'A company that wants the package published under its own npm scope can buy a white-label licence. We rename it across npm, iOS and Android, publish each release to that scope, and host these docs on its domain. The API and the providers stay exactly the same as the public release it is built from, and nobody needs a licence to use the package itself.',
    ],
    link: {to: '/licensing/overview', label: 'White-label and licensing'},
  },
  {
    id: 'who-builds-it',
    heading: 'Who builds it',
    paras: [
      'Capacitor Auth Manager is built and maintained by Ahsan Mahmood (aoneahsan), a full-stack engineer who ships open-source libraries for React, Capacitor and TypeScript, and is published by Zaions. The first release went out on 9 July 2025. The source, the issue tracker and the source of these docs are public on GitHub, and pull requests are welcome.',
    ],
    link: {to: '/about-developer/', label: 'About the developer'},
  },
];
