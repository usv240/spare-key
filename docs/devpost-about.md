# Devpost: About the project

The text of the "About the project" field on Devpost, as saved in the draft on November 28. The longer account, with
every test and number, is `docs/submission.md` and `docs/accuracy.md`.

---

**You left. Did they lose access?** Spare Key finds who still has a key to your accounts, then helps you decide what to record, who to talk to, and what should wait.

**Try it now, no install:** https://spare-key-app.web.app/try.html · **Chrome Web Store:** https://chromewebstore.google.com/detail/pnfdfbkaabiminifnpmgpljlmoocbbge · **Code:** https://github.com/usv240/spare-key

## Inspiration

Leaving an abusive partner does not log them out. A phone still signed in to your Google account, mail quietly copied to their address, a location share you forgot about, an app on your phone: each one is a way in.

- In 2019, 3.4 million people in the US were stalked. Those stalked both in person and with technology were most often stalked by an intimate partner ([Bureau of Justice Statistics, 2022](https://bjs.ojp.gov/content/pub/pdf/sv19.pdf)).
- When researchers checked the phones and accounts of 44 survivors by hand, they found a real risk for 23 ([Havron and others, USENIX Security 2019](https://www.usenix.org/system/files/sec19-havron.pdf)).
- When researchers asked AI chatbots 193 real questions from survivors, 60% of the answers left out critical safety warnings ([NYU Tandon, 2026](https://engineering.nyu.edu/news/ai-chatbots-often-give-unsafe-or-incomplete-advice-survivors-tech-enabled-abuse-study-finds)).

And there is a second problem that most security tools miss: **removing a way in can alert the other person**, and that is most dangerous right after leaving. A chatbot also cannot look at your settings, and pasting them in sends away the very names that are the danger.

## What it does

Spare Key is a free, read-only Chrome extension and Android app, with a step-by-step phone check for any phone.

1. **It checks.** One check reads thirteen of your own settings pages: Google, Gmail, location sharing, Google Photos, Amazon and Chrome. It never clicks, changes or removes anything.
2. **It shows who still has a way in**, grouped by what the other person could do: see your location, read your mail, open your account. A page it could not read is listed as "Not checked", never shown as empty.
3. **It makes a plan in the order advocates teach.** Record what is there first. Talk to an advocate. Then the changes, with the ones the other person may notice held for a better time.
4. **"What would they see?"** For any step, it writes what the other person would notice, with their name: "Sam may notice when you disappear from their map, and their alerts for your arrivals or departures stop working."
5. **The phone itself.** The Android app lists the apps that hold the kind of access a phone-watching app needs, and gives the same plan. On a phone, the plan asks for a record that does not stay on that phone.
6. **Any phone, no AI needed.** The step-by-step phone check walks an iPhone or Android owner through Find My, family sharing, Life360, tracker alerts and the phone plan, and makes the plan in the page.
7. **Built for the moment.** Quick exit is on every screen. There is no sign-in, and nothing is kept unless you ask.

## How we used Firebase AI Logic: the data decides where the model runs

Most hybrid apps treat the cloud as the backup for everything. Spare Key cannot: the settings pages name the other person. So each step runs where its data is allowed to go.

- **Pages and names: `ONLY_ON_DEVICE`.** Gemini Nano (Gemini Nano 4 on Android) sorts every entry, reads a page the code could not, and writes "What would they see?". There is no cloud fallback here, on purpose.
- **Finding codes: `ONLY_IN_CLOUD`.** Gemini in the cloud orders the plan from codes such as `google.devices.other`, through a server prompt template with function calling. It never sees a name.
- **Public or made-up text: `PREFER_ON_DEVICE`.** "Say it more simply" and the website's practice check run on the device when it has Gemini Nano, and fall back to the cloud when it does not.

You do not have to take our word for it. **"Under the hood" lists every request that left the device, word for word.**

Also used: **App Check** on every cloud call, **Remote Config** for page readers and model settings, **Cloud Firestore** for the public steps library, and **Firebase Hosting**.

## What AI does here that code cannot

- **It keeps working when websites change.** We changed every practice page four ways at once. Code alone could read 3 of 12 checks. Gemini Nano read 7 more, on the device, and the other 2 were marked "Not checked". A fix sent through Remote Config brought code back to 12 of 12, with no app update.
- **It explains the consequence, for this person.** "What would they see?" needs the other person's name, so it can only be written on the device.
- **It understands plain words.** "He bought this phone" or "we're on his plan" becomes a step in the plan, read on the device.

## What code does that a model must not

Advice like "record first" is easy for a model to drop. So it lives in code. **Eleven safety rules check every plan**, whoever wrote it, and one allow-list is the only way anything reaches the cloud. The same rules engine, the extension's own JavaScript, runs on Android too.

## Does it work?

- All **24 of 24** planted ways in were found on the practice pages.
- **38 of 38** plans started with the record. A plain chatbot on the same model did that in 7 of 38.
- **0 of 21** test requests to the cloud held a name, email, phone number, device or place.
- On a real Android phone, Gemini Nano 4 sorted 14 apps on the phone in about 10 seconds.

These are our own tests on made-up pages and situations, and every run is in the repository. Review by advocates and survivors is the next step.

## What we learned

The field's advice is simple to say and easy for a model to forget. Putting it in code, and letting the models read, order and explain inside it, made Spare Key more useful and more honest about what each part does.

## What's next

- Review by domestic violence advocates and survivors.
- More accounts: Apple and social media sign-ins are guided by hand today, and readers for them come next.
- A Play Store listing for the Android app.

## Built with

Firebase AI Logic, Gemini Nano, Gemini, Firebase App Check, Remote Config, Cloud Firestore, Firebase Hosting, Chrome Extensions (Manifest V3), Android, Kotlin, Jetpack Compose, JavaScript.

## A note on shared code

The Firebase AI Logic wrapper, the App Check bridge for a Chrome extension and the Android shell come from our other #BuildHybridAI entry, Still Recalled. Everything else is new, and both were built inside the submission period.

**If you or someone you know needs help:** National Domestic Violence Hotline, 1-800-799-7233, or text START to 88788. Free, 24/7.
