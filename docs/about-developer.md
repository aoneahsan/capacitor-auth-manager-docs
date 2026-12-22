---
id: about-developer
title: About the developer
sidebar_label: About the developer
description: "Ahsan Mahmood builds capacitor-auth-manager so one package signs users in on web, iOS and Android. His plan for it, every major release by date, and how it is built."
keywords: [ahsan mahmood, aoneahsan, zaions, who built capacitor-auth-manager, capacitor auth developer]
slug: /about-developer
---

# Built by Ahsan Mahmood

Ahsan Mahmood (aoneahsan) is the founder and developer of [Zaions](https://zaions.com). He builds and maintains `capacitor-auth-manager`, these docs included, because every Capacitor app he shipped needed the same sign-in plumbing written again: a provider SDK for the web, another for iOS, a third for Android, and glue to keep the signed-in user in step across all three. The package is that plumbing, written once and tested on devices.

[Visit Ahsan's portfolio](https://aoneahsan.com) · [Zaions, the team behind it](https://zaions.com)

## What he wants it to become {#vision}

He set it out on 7 November 2026: one package that signs users in with the 15 to 20 providers apps actually use (Google, Apple, Microsoft, Facebook, GitHub, LinkedIn, Slack, X, Pinterest and the rest), for Capacitor first, with Flutter, React Native and native versions to follow. And it has to stay lean: only the providers an app uses should end up in its build.

### Where that stands {#where-that-stands}

| He wants | Today | State |
| --- | --- | --- |
| 15 to 20 sign-in providers | Google, on web, iOS and Android. The other fourteen are written but held out of the published build until each passes a real sign-in on a device; calling one returns `PROVIDER_NOT_ENABLED` | 1 provider |
| Only what you use in your build | ES modules, `sideEffects: false`, and the Google provider loaded by dynamic import, so an app that never signs in with it never downloads it | Partly there |
| Flutter, React Native and native versions | Not started | Not yet |

## Releases, by date {#releases}

Dates are when each version reached npm.

- **9 July 2025**: the package is first published on npm.
- **16 July 2025**: 1.0.0, the first stable release.
- **30 June 2026**: 2.4.1 narrows the package to one hardened provider, Google, and holds the others back until each is verified on a device.
- **9 October 2026**: 3.0.0. Bearer credentials are no longer copied to disk by the default native storage, and Node 24 becomes the tooling floor.
- **29 October 2026**: 3.1.0 fixes Google sign-in on Play-installed Android builds that refused the request before showing an account picker.
- **9 November 2026**: 3.2.0 adds the web button flow, which waits for a token from Google's own button without opening One Tap or a popup.
- **1 December 2026**: 4.0.0 moves to Capacitor 9, with iOS 16 and Android SDK 26 as the native floors. Apps on Capacitor 7 or 8 stay on 3.x until they upgrade.

The [changelog](/changelog/) has every release in between.

## How it is built {#how-it-is-built}

- **One call on every platform.** `auth.signIn(AuthProvider.GOOGLE)` uses Google Identity Services in a browser and the native Google SDK through the Capacitor bridge on iOS and Android.
- **Providers load when used.** Each provider is a dynamic import, so the code for a provider arrives only when your app asks for it.
- **No credential copies on disk.** Since 3.0.0 the default native storage keeps bearer tokens out of the app's files.
- **Errors you can branch on.** A provider that exists but isn't enabled yet throws `PROVIDER_NOT_ENABLED`, distinct from a name the package doesn't know.
- **Typed throughout.** The library builds under strict TypeScript with no `any` left in its public types.
- **MIT-licensed and open.** The [source](https://github.com/aoneahsan/capacitor-auth-manager) and [issues](https://github.com/aoneahsan/capacitor-auth-manager/issues) are public, and pull requests are welcome.

## More from Ahsan and Zaions {#more}

`capacitor-auth-manager` is one of the products Ahsan builds at Zaions. The rest, and where he publishes his work:

- [Every product from Zaions](/ecosystem/)
- [His projects on aoneahsan.com](https://aoneahsan.com/projects)
- [zaions.com](https://zaions.com)
- [GitHub](https://github.com/aoneahsan) · [LinkedIn](https://www.linkedin.com/in/aoneahsan) · [npm](https://www.npmjs.com/~aoneahsan)

## Getting in touch {#contact}

A bug, a provider you need next, or a question about setup: open an issue on the [GitHub repository](https://github.com/aoneahsan/capacitor-auth-manager/issues), where the work is tracked in the open. The [questions page](/faq/) may already have the answer.
