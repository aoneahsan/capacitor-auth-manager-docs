---
id: web
title: Web platform
sidebar_label: Web
description: How capacitor-auth-manager runs Google sign-in on the web with Google Identity Services — no backend required, returning an ID or access token you hand to Firebase.
---

# Web platform

The web is one of capacitor-auth-manager's three first-class Google surfaces (web, iOS, Android). The package is a plain TypeScript library: it runs in any browser without Capacitor, and the singleton auto-initializes when `window` exists. On the web, `auth.signIn(AuthProvider.GOOGLE)` uses **Google Identity Services** (One-Tap ID tokens or OAuth2 popup access tokens), so **no client secret and no backend** are required.

```typescript
import { auth, AuthProvider } from 'capacitor-auth-manager';

auth.configure({ providers: { [AuthProvider.GOOGLE]: { clientId: 'YOUR_WEB_OAUTH_CLIENT_ID' } } });
const result = await auth.signIn(AuthProvider.GOOGLE);
const { idToken, accessToken } = result.credential; // One-Tap fills idToken; the popup fills accessToken
```

:::info Google-first (4.x)
Google is the only enabled provider. Other provider ids throw `AuthErrorCode.PROVIDER_NOT_ENABLED`. See the [provider overview](/providers/overview).
:::

## Google on the web

| What | Detail |
|---|---|
| Mechanism | Google Identity Services (GIS): One-Tap / FedCM and Google's rendered button return an ID token, with an OAuth2 popup fallback |
| Backend required? | No. None of the three flows needs a client secret. |
| Returns | One-Tap and the rendered button: `idToken`. Popup: `accessToken` (+ the Google profile). Never both from one call. |
| Firebase handoff | `signInWithCredential(getAuth(), GoogleAuthProvider.credential(idToken ?? null, accessToken ?? null))` |

### Which flow runs — `webFlow`

| `webFlow` | Behaviour |
|---|---|
| `'auto'` (default) | Try One-Tap / FedCM. If the browser does not display it (cooldown, FedCM opt-out, third-party-cookie settings) fall back to the OAuth2 popup. |
| `'one-tap'` | One-Tap only. A suppressed prompt rejects with `POPUP_BLOCKED`; a user dismissal rejects with `USER_CANCELLED`. |
| `'button'` | Waits for a click on Google's rendered button and returns its `idToken`. It doesn't open One-Tap or the popup, and a late One-Tap result can't complete it. After two minutes it rejects with `POPUP_BLOCKED`; `signOut()` or `dispose()` cancels it sooner. |
| `'popup'` | The OAuth2 token popup only — deterministic, works from any click handler. Closing it rejects with `POPUP_CLOSED_BY_USER`. |

Set it once in the provider options or per call:

```typescript
auth.configure({ providers: { [AuthProvider.GOOGLE]: { clientId, webFlow: 'auto' } } });
await auth.signIn({ provider: AuthProvider.GOOGLE, options: { webFlow: 'popup' } });
```

For Google's branded button, call `renderButton(element)` on the web provider class. Import it with `import { GoogleAuthProviderWeb } from 'capacitor-auth-manager/providers/web'` and construct it yourself, since it isn't on the `auth` singleton. Then start `signIn({ options: { webFlow: 'button' } })` before the user selects the button; the button's credential completes that call.

Add your dev and production origins (for example `http://localhost:5931`) to the Web OAuth client's **Authorized JavaScript origins** in Google Cloud — every flow checks it.

## Honest limitation: ID tokens are not verified client-side

The library validates an OIDC `nonce` and the ID token's `exp` claim, but it does **not** verify the token's signature in the browser. Treat any ID token as untrusted until your server (or Firebase) re-validates it.

## Storage default

On the web, the session is stored in `localStorage` by default (configurable to `sessionStorage` or in-memory via the `persistence` option). `localStorage` is readable by any script on the origin, so it is exposed to XSS. Stored profiles are UI metadata, not a verified authorization session. Tokens stay in memory; Firebase owns the application session. Biometric authentication is disabled. See [Storage](/api/storage) for backends and the security trade-offs.

## Which flow to choose

- **Your backend checks the ID token:** use `'button'` or `'one-tap'`. The popup never returns an ID token.
- **You hand the result to Firebase:** keep `'auto'`. Firebase takes either token.
- **You need one button that always opens something:** use `'popup'`, and expect an access token.
- **You already show Google's own button:** use `'button'`, so a late One-Tap prompt can't finish the call.

Call `auth.prepare(AuthProvider.GOOGLE)` while the page loads and enable your button when it resolves. Google's script
is then ready before the click, and the browser still counts the popup as opened by the person.

## When nothing happens after a click

| You see | Usual cause |
|---|---|
| `POPUP_BLOCKED` | The call did not start in a click handler, or One-Tap was suppressed in `'one-tap'` mode |
| An origin error in Google's window | The page's origin is missing from **Authorized JavaScript origins**. `http://localhost:5931` and `http://127.0.0.1:5931` are two origins. |
| A signed-in person lands on the login page after a reload | The route guard ran before the saved session was read. Await `auth.initialize(config)` first. |

## Supported environments

The library requires `@capacitor/core` `^9.0.0` even for a web-only import because its native bridge imports core. Framework adapters use optional peers: React `16.8`–`19`, Vue `^3`, and Angular `^22`. `@capacitor/preferences` `^9.0.0` is optional when using `CapacitorPreferencesStorage`.

## Related

- [Errors and error codes](/api/errors)
- [React](/frameworks/react), [Vue](/frameworks/vue) and [Angular](/frameworks/angular) route guards
- [Installation](/getting-started/installation)
- [Providers overview](/providers/overview)
