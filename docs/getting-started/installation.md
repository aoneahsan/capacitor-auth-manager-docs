---
id: installation
title: Installation
sidebar_label: Installation
description: "Install capacitor-auth-manager with npm or yarn, add @capacitor/core 9 as its required peer, run cap sync for native builds, and add framework peers as needed."
---

# Installation

Install the package from npm. It has one runtime dependency (`tslib`). Capacitor core is a required peer; framework adapters and Preferences have optional peers.

```bash
npm install capacitor-auth-manager@^4 @capacitor/core@^9
# then, for the native (iOS/Android) plugin:
npx cap sync
```

```bash
# or with yarn
yarn add capacitor-auth-manager@^4 @capacitor/core@^9
npx cap sync
```

:::info Google-first (4.x)
Google is the only enabled provider right now. The package installs the same way regardless, but `auth.signIn()` only completes for `AuthProvider.GOOGLE`; other ids throw `AuthErrorCode.PROVIDER_NOT_ENABLED`. See the [Google provider](/providers/google) and [provider overview](/providers/overview).
:::

## Peer dependencies

`@capacitor/core` is a **required** peer since 3.0.0 — the native bridge imports Capacitor core even
in a web-only build. Everything else is optional; add only what your app uses.

| Peer | Required? | When you need it | Supported range |
| --- | --- | --- | --- |
| `@capacitor/core` | **yes** | always (native bridge runtime dependency) | `^9.0.0` |
| `@capacitor/preferences` | optional | only if you inject `CapacitorPreferencesStorage` for native metadata storage | `^9.0.0` |
| `react` | optional | the React adapter (`capacitor-auth-manager/react`) | `16.8`–`19` |
| `vue` | optional | the Vue adapter (`capacitor-auth-manager/vue`) | `^3` |
| `@angular/core`, `@angular/common`, `@angular/router` | optional | the Angular adapter (`capacitor-auth-manager/angular`) | `^22` |
| `rxjs` | optional | Angular adapter observables | `^7` |

Nothing is installed for disabled providers: the former `capacitor-biometric-authentication` optional
dependency was removed in 3.0.0 and returns as an optional peer when the biometric provider is re-enabled.

**Node:** `>=24.0.0` for installing and building. The package itself runs in a browser or a webview; since
3.0.0 importing it under bare Node (ESM or CJS, SSR, test runners) is side-effect free and resolves cleanly.

## Entry points

The package ships six entry points so a React build never pulls in Vue, and vice versa:

```typescript
import { auth } from 'capacitor-auth-manager';            // core singleton + types
import { useAuth } from 'capacitor-auth-manager/react';    // React hooks
import { useAuth } from 'capacitor-auth-manager/vue';      // Vue composables
import { AuthService } from 'capacitor-auth-manager/angular'; // Angular service/module/guard
import { auth } from 'capacitor-auth-manager/core';        // core only
import { GoogleAuthProviderWeb } from 'capacitor-auth-manager/providers/web'; // direct provider access
```

The library is distributed as ESM with CommonJS builds for backward compatibility, full TypeScript types, and `sideEffects: false` for tree-shaking.

## Native (Capacitor) projects

`@capacitor/core` is a required peer even for web-only consumers; native Android/iOS platform packages belong to the consuming app. If you ship a mobile build, align core, CLI and platform packages on Capacitor 9, run `npx cap sync`, and configure the native Google setup. See [Android](/platforms/android) (SHA-1/256 fingerprints, `serverClientId`, a Google account on the device) and [iOS](/platforms/ios) (`GIDClientID` + the reversed-client-id URL scheme) for the platform notes. Android uses GoogleSignIn first, with Credential Manager as fallback.

## Related

- [Quick Start](/getting-started/quick-start)
- [Configuration](/getting-started/configuration)
- [Platform notes](/platforms/web)
