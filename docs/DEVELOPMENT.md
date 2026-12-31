# Notes for developers

- **Build** with JDK 17 or later, the Android SDK (platform 35), and Gradle 8.13: `gradle assembleRelease`. The APK is in `app/build/outputs/apk/release/`.
- **Keep the signing key.** Releases are signed with `~/.local/share/explain-build/explain.keystore`, which stays out of the repository. Without it, the build uses the debug key, and an update cannot be installed over a released version.
- **The application ID is `app.explain`**, the first name of the app. Changing it would install a second app beside the first.
- **How it is made.** `CardActivity.kt` is a transparent window over the current app, with a WebView that shows `assets/card.html` and `card.js`. `OpenRouter.kt` sends the questions. The page itself has no network access, and it never reads the key back.
- **The translation is its own request**, so it is always there and always first. If the model answers in Japanese, it is asked once more.
- **Grammar Deep Dive goes by a reference**, `assets/grammar.js`, sent with the question. The conjugations are always sent, and each pattern only when its regular expression matches the line. Without the reference, the model sometimes makes up a rule. More thinking also helps, but takes up to 40 seconds and costs several times more. When an explanation is wrong, correct or complete the reference.
- **Watch the hidden thinking.** OpenRouter bills the reasoning of the model even though it is not shown. Translations use the `minimal` effort, and explanations use `low`. `max_tokens` also matters: without it, OpenRouter reserves the price of the longest possible answer.
- **Old WebViews.** E-readers often have one, so `card.html` uses margins instead of `gap` in flex rows.
- **Kept answers** are in `localStorage` under `answers.N`. Increase `N` after changing the model or the questions.
- **Test without a key** by running `python3 -I tools/standin.py 18799` and building with `-Papi=http://10.0.2.2:18799` for the emulator. Never release that build.
- **New version:** increase `versionCode` and `versionName` in `app/build.gradle.kts`.
