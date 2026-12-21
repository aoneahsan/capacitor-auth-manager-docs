/** The words of the front page, kept apart from its markup so the questions on it and their JSON-LD are one source. */

/** The day these words last changed. It is printed on the page. */
export const HOME_UPDATED = '2026-12-22';

export interface HomeLink {
  readonly to: string;
  readonly label: string;
  readonly text: string;
}

export const START_HERE: readonly HomeLink[] = [
  {to: '/getting-started/installation', label: 'Install it', text: 'The package and Capacitor core 9 are needed even in a web-only app. React, Vue and Angular are optional.'},
  {to: '/providers/google', label: 'Create the Google client ids', text: 'One for the web, one for iOS. Android also needs its signing fingerprint registered, and uses the web id as serverClientId.'},
  {to: '/getting-started/quick-start', label: 'Sign one person in', text: 'Configure, call auth.signIn, and read the token. About five minutes in a browser.'},
  {to: '/integration/ai', label: 'Pass the result to Firebase or your server', text: 'You get one token and it can be either kind. The guide has the line that accepts both.'},
  {to: '/frameworks/react', label: 'Protect your routes', text: 'Wait for the saved session before a guard decides, or a reload sends people to the login page.'},
];

export const POPULAR_GUIDES: readonly HomeLink[] = [
  {to: '/platforms/android', label: 'Android setup', text: 'fingerprints, serverClientId and which sign-in runs first'},
  {to: '/platforms/ios', label: 'iOS setup', text: 'the client id and the URL scheme in Info.plist'},
  {to: '/platforms/web', label: 'The web flows', text: 'One-Tap, the popup and Google\'s own button, and which to choose'},
  {to: '/frameworks/vue', label: 'Vue composables', text: 'with a router guard that uses the singleton'},
  {to: '/frameworks/angular', label: 'Angular service', text: 'observables, guards and standalone bootstrap'},
  {to: '/getting-started/configuration', label: 'Configuration', text: 'every option, and when to use initialize instead of configure'},
  {to: '/api/auth-singleton', label: 'The auth singleton', text: 'every method, in the order an app calls them'},
  {to: '/api/types', label: 'Types', text: 'what each field holds, and when it is empty'},
  {to: '/api/errors', label: 'Error codes', text: 'the six you will meet, and what to show for each'},
  {to: '/api/storage', label: 'Storage', text: 'what is written to the device, and what never is'},
];

export const QUESTIONS: readonly {readonly question: string; readonly answer: string}[] = [
  {
    question: 'Which sign-in providers work today?',
    answer: 'Google, on the web, Android and iOS. The code for 14 others is in the repository and switched off. Calling one throws PROVIDER_NOT_ENABLED, and its page here describes the plan, not a working feature.',
  },
  {
    question: 'Is it free?',
    answer: 'Yes. The package is on npm under the MIT licence. A paid white-label build exists for companies that want it published under their own npm scope, and nobody needs one to use the package.',
  },
  {
    question: 'Do I need Firebase?',
    answer: 'No. The package does not install Firebase or call it. You receive a Google token. Give it to Firebase with signInWithCredential, or verify it on your own server.',
  },
  {
    question: 'Can I move over from @codetrix-studio/capacitor-google-auth?',
    answer: 'Yes. The main change is where the ID token is: result.authentication.idToken becomes result.credential.idToken. The Google page has the full migration steps.',
  },
  {
    question: 'Which Capacitor version does it need?',
    answer: 'Version 4 of this package needs Capacitor 9, iOS 16 or later, and Android 8.0 (API 26) or later.',
  },
  {
    question: 'Why did I get an access token and no ID token?',
    answer: 'The sign-in used the web popup, which returns an access token only. One-Tap, Google\'s own button, Android and iOS return an ID token. Choose webFlow: \'button\' when your server must check an ID token on the web.',
  },
];
