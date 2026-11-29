# Spare Key

![Spare Key: You left. Did they lose access?](docs/img/spare-key.png)

**You left. Did they lose access?** Spare Key finds who still has a key to your accounts, then helps you decide what to
record, who to talk to, and what should wait.

It is a free, read-only Chrome extension and Android app for people leaving an abusive partner, with a step-by-step
phone check for any phone. It was built for #BuildHybridAI 2026 with Firebase AI Logic.

| | |
|---|---|
| Demo video (2:41) | <https://www.youtube.com/watch?v=LcP-OSBdSB8> |
| Try it, no install | <https://spare-key-app.web.app/try.html> |
| Chrome Web Store | <https://chromewebstore.google.com/detail/pnfdfbkaabiminifnpmgpljlmoocbbge> |
| Android app | [spare-key-android.apk](https://github.com/usv240/spare-key/releases/download/android-v0.1.0/spare-key-android.apk) |
| Site | <https://spare-key-app.web.app> |

**Help now:** National Domestic Violence Hotline, call 1-800-799-7233 or text START to 88788. Free, 24/7.

## The problem

Leaving an abusive partner does not log them out. A phone still signed in to your Google account, mail quietly copied
to their address, a location share you forgot about, an app on your phone: each one is a way in.

- In 2019, 3.4 million people in the US were stalked. Those stalked both in person and with technology were most often
  stalked by an intimate partner [1].
- When researchers checked the phones and accounts of 44 survivors by hand, they found a real risk for 23 [2].
- In interviews with 39 survivors and 50 professionals, people described 47 times how an abuser tracked a phone's
  location [3].
- When researchers asked AI chatbots 193 real questions from survivors, 60% of the answers left out critical safety
  warnings [4].

There is a second problem that most security tools miss: **removing a way in can alert the other person**, and that is
most dangerous right after leaving. A chatbot also cannot look at your settings, and pasting them in sends away the
very names that are the danger.

## What it does

1. **It checks.** One check reads thirteen of your own settings pages: Google, Gmail, location sharing, Google Photos,
   Amazon and Chrome. It never clicks, changes or removes anything.
2. **It shows who still has a way in**, grouped by what the other person could do: see your location, read your mail,
   open your account. A page it could not read is listed as "Not checked", never shown as empty.
3. **It makes a plan in the order advocates teach.** Record what is there first. Talk to an advocate. Then the changes,
   with the ones the other person may notice held for a better time.
4. **"What would they see?"** For any step, it writes what the other person would notice, with their name.
5. **The phone itself.** The Android app lists the apps that hold the kind of access a phone-watching app needs, and
   gives the same plan.
6. **Any phone, no AI needed.** The [phone check](https://spare-key-app.web.app/phone-check.html) walks an iPhone or
   Android owner through Find My, family sharing, Life360, tracker alerts and the phone plan.
7. **Built for the moment.** Quick exit is on every screen. There is no sign-in, and nothing is kept unless you ask.

![What would they see? Sam may notice when you disappear from their map.](docs/img/what-would-they-see.png)

## How it works

The settings pages name the other person. So each step runs where its data is allowed to go: names stay on the device,
and the cloud only ever gets the kind of thing that was found.

```mermaid
flowchart TD
  subgraph device["On your computer or phone"]
    pages["Your settings pages and phone apps<br/>names, addresses, devices"]
    readers["Code readers<br/>read each page, change nothing"]
    nano["Gemini Nano<br/>ONLY_ON_DEVICE<br/>sorts entries, reads pages code cannot,<br/>writes 'What would they see?'"]
    codes["Findings, kept as codes<br/>for example google.devices.other"]
    gate{"Allow-list in code<br/>only codes may leave"}
    codeplan["Plan made by code<br/>always there, needs no cloud"]
    rules["Eleven safety rules in code<br/>check every plan"]
    plan["Your plan<br/>record, talk to an advocate, changes that wait"]
  end
  subgraph cloud["Firebase"]
    gemini["Gemini in the cloud<br/>ONLY_IN_CLOUD<br/>orders the plan from codes"]
    rc["Remote Config<br/>reader fixes, no app update"]
    fs["Cloud Firestore<br/>public steps library"]
  end
  pages --> readers --> nano --> codes
  codes --> codeplan --> rules
  codes --> gate
  gate -->|"codes only, with App Check"| gemini
  gemini --> rules
  rules --> plan
  rc -.-> readers
  fs -.-> codeplan
```

Firebase AI Logic is used in all three of its modes, on both platforms:

| Data | Mode | What runs |
|---|---|---|
| Pages and names | `ONLY_ON_DEVICE` | Gemini Nano in Chrome, Gemini Nano 4 through AICore on Android. No cloud fallback, on purpose. |
| Finding codes | `ONLY_IN_CLOUD` | Gemini, through a server prompt template with function calling (`ask_device`, `ask_user`, `get_steps`). |
| Public or made-up text | `PREFER_ON_DEVICE` | "Say it more simply" and the website's practice check: Gemini Nano when the device has it, the cloud when it does not. |

Also used: **App Check** (reCAPTCHA Enterprise, enforced on every cloud call), **Remote Config**, **Cloud Firestore**
and **Firebase Hosting**.

Where to look in the code:

- Web: [extension/src/ai.js](extension/src/ai.js), also used by the site.
- Android: [Ai.kt](android/app/src/main/java/app/web/sparekey/ai/Ai.kt).
- The only exit to the cloud: [shared/cloud-safe.js](shared/cloud-safe.js).
- The eleven rules: [shared/plan/invariants.js](shared/plan/invariants.js).
- "What would they see?": [shared/they-see.js](shared/they-see.js).

**Every step has a backup, and the last one never needs the cloud.** If Gemini Nano is missing, code reads the pages.
If the cloud does not answer, the plan made by code is already on screen.

### What AI does here that code cannot

- **It keeps working when websites change.** With every practice page changed four ways at once, code alone read 3 of
  12 checks. Gemini Nano read 7 or 8 more on the device, depending on the run, and the rest were listed as "Not
  checked". A fix sent through Remote Config brought code back to 12 of 12 with no app update
  ([record](docs/evidence/try-html-live-chrome.md)).
- **It explains the consequence, for this person.** "What would they see?" needs the other person's name, so it is
  written on the device only.
- **It understands plain words.** "He bought this phone" or "we're on his plan" becomes a step in the plan.

![Websites change. Spare Key adapts: 3 of 12, then 10 of 12, then 12 of 12.](docs/img/websites-change.png)

## Try it

No sign-in or credentials are needed. Everything below uses made-up practice data.

1. **No install, 2 minutes.** Open <https://spare-key-app.web.app/try.html> and press **Start the practice check**. It
   reads 13 made-up settings pages for a person called Jordan and finds the 24 planted ways in. Then make the plan and
   open **Under the hood** to read every request that left the page.
2. **Break the pages.** On the same page, open **Break the pages first**, choose a change and run it. Then tick **Apply
   the fix sent through Remote Config** and run it again.
3. **Any phone, 3 minutes.** Open <https://spare-key-app.web.app/phone-check.html>, choose iPhone or Android, answer a
   few questions, and get the plan. The page sends nothing after it loads.
4. **The Chrome extension.** Add it from the
   [Chrome Web Store](https://chromewebstore.google.com/detail/pnfdfbkaabiminifnpmgpljlmoocbbge), click the puzzle
   piece, then the key, and choose **Try a practice check first**. For the newest build, download
   [spare-key-extension.zip](https://spare-key-app.web.app/downloads/spare-key-extension.zip), unzip it, open
   `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick the `spare-key` folder.
5. **The Android app.** On an Android 8 or newer phone, download the signed
   [spare-key-android.apk](https://github.com/usv240/spare-key/releases/download/android-v0.1.0/spare-key-android.apk),
   allow the install for that one file, and choose **Try a practice phone first**.

Good to know:

- Gemini Nano is used when Chrome or the phone has it. Without it, code reads the pages and the results say so.
- A very private or automated browser may be refused by App Check. The check then runs with code, and **Show results
  now** is always there.

## What we measured

These are our own tests, on made-up pages and situations unless a line says otherwise. Every saved run is in
[docs/evidence/](docs/evidence/), and the full account, with what went wrong on the way, is in
[docs/accuracy.md](docs/accuracy.md).

| What | Result | Saved run |
|---|---|---|
| Planted ways in found on the practice pages | 24 of 24 | [e2e](docs/evidence/e2e-e2e-practice-nano.json) |
| Plans that start with a record of the settings | Spare Key 38 of 38; a plain chatbot on the same model 7 of 38 | [plans](docs/evidence/chatbot-hand-grade.json) |
| Requests to the cloud that held a name, email, phone number, device or place | 0 of 21 | [privacy](docs/evidence/privacy-report.json) |
| "What would they see?" on Gemini Nano | 54 of 54 answered, a median of 2.9 s; 51 of the 52 shown had who is who right | [they see](docs/evidence/they-see-eval.json) |
| Ways in found in 60 typed statements | Gemini Nano 93 of 99; code's keyword reader 75 of 99 | [own words](docs/evidence/told-eval-told-fresh.json) |
| Android, with a planted test app on an emulator | 34 of 34 checks | [android](docs/evidence/android-e2e.json) |
| Android, a real phone (the builder's own) | 73 apps with special access read, 14 listed, sorted by Gemini Nano 4 Fast in 10.5 s | [phone](docs/evidence/android-real.json) |
| Phone check in the browser | 40 of 40 checks; nothing sent after the page loads | [phone check](docs/evidence/phone-check.json) |
| Accessibility and reading level | 0 issues in 78 axe-core runs; median reading grade 4.2 | [a11y](docs/evidence/a11y.json), [grade](docs/evidence/reading-grade.json) |

What comes next: review by domestic violence advocates and survivors, readers for Apple and social media accounts, and
a Play Store listing for the Android app.

## Run it yourself

You need Node 20 or later and Chrome.

```
npm install
RELEASE=1 node build.mjs            # builds the extension (load extension/ unpacked) and the site (web/dist)
node --test tests/*.test.mjs        # unit tests, no cloud calls
node tools/reader-test.mjs          # the readers and rules on the practice pages, no cloud calls
node tools/phone-check-test.mjs     # the step-by-step phone check, no cloud calls
```

The Android app:

```
npm install && node build.mjs       # bundles shared/ into the app's assets
cd android && ./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk
```

More commands, including the tests that call the cloud, are in [docs/dev.md](docs/dev.md).

## What is in this repository

| Folder | What it holds |
|---|---|
| `extension/` | The Chrome extension (Manifest V3): the side panel, the page readers, and the Firebase AI Logic calls |
| `android/` | The Android app (Kotlin, Jetpack Compose) and a planted test app for the emulator tests |
| `web/` | The site: the practice check, the phone check, and the pages that explain it |
| `shared/` | One rules engine used by all three: findings, the plan, the eleven rules, the allow-list |
| `data/` | The steps library: for each kind of way in, the steps and what the other person sees, from official help pages |
| `api/`, `mcp/` | The steps library as a small public JSON API and an MCP server. Neither takes personal data |
| `tests/`, `tools/` | Unit tests, and the scripts behind every number above |
| `docs/` | [accuracy.md](docs/accuracy.md), the saved runs, and the [technical design](docs/TECHNICAL-DESIGN.md) written before the code |

## Research and sources

1. Bureau of Justice Statistics, *Stalking Victimization, 2019* (February 2022).
   <https://bjs.ojp.gov/content/pub/pdf/sv19.pdf>
2. Havron and others, *Clinical Computer Security for Victims of Intimate Partner Violence*, USENIX Security 2019.
   <https://www.usenix.org/system/files/sec19-havron.pdf>
3. Freed and others, *A Stalker's Paradise: How Intimate Partner Abusers Exploit Technology*, CHI 2018.
   <https://rist.tech.cornell.edu/papers/stalkers-paradise-intimate.pdf>
4. NYU Tandon School of Engineering, on a study at USENIX Security 2026 (October 20, 2026).
   <https://engineering.nyu.edu/news/ai-chatbots-often-give-unsafe-or-incomplete-advice-survivors-tech-enabled-abuse-study-finds>

The steps in the plan, and what the other person sees when a setting changes, come from each company's own help pages.
The source for each one is in [data/steps.json](data/steps.json) and on
<https://spare-key-app.web.app/what-they-see.html>.

## Notes

- **Shared code.** The Firebase AI Logic wrapper pattern, the App Check bridge for a Chrome extension and the Android
  shell come from our other #BuildHybridAI entry, Still Recalled. Everything else is new. Both were built inside the
  contest's submission period: Still Recalled from November 15, 2026, and Spare Key from November 20, 2026.
- **Keys in the repository.** `firebase-config.js` and `google-services.json` hold the public app identifiers that
  every Firebase app ships. They are not secrets: a call to the models without an App Check token is refused. App Check
  debug tokens, signing keys and test account details are kept out of the repository.
- **Not affiliated.** Spare Key is an independent project. It is not made by or connected with Google, Amazon or the
  National Domestic Violence Hotline.

## License

[Apache-2.0](LICENSE).
