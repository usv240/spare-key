# Demo video script (under 3 minutes)

## The generated video

`node tools/record-demo.mjs --nano` records the real extension running the practice check (the made-up person
Jordan, no real account), and `node tools/make-video.mjs` turns it into `spare-key-demo.mp4` (1920 x 1080, under
3:00) with narration (edge-tts) and burned-in captions, plus `spare-key-demo.srt`. Every number in it is from
README.md "Results". Footage that runs faster than real time is labeled with its speed. The Android scene comes from
`android-practice.mp4` in the same folder: the app's practice phone, recorded from the emulator with
`adb shell screenrecord` while `node tools/android-shots.mjs` drives it. Without that file the scene is left out. The
caption says "a real phone" only when the build is run with `--real-phone` (a clip from `tools/android-record.mjs`).
The build stops if the scenes add up to more than 2:55, because the rules judge only the first 3:00.

The Android scene can be the real check on a real phone instead. `node tools/android-record-real.mjs` records it
(ask the phone's owner first; the raw recordings name the phone's apps, so they are written outside the repository
and never published), and `node tools/android-real-clip.mjs` cuts the public clip `android-real.mp4` from them: only
the screens with no app name (the check running, the summary, Under the hood with the real request that left the
phone), the list of apps blurred, and the status bar cropped away. When that file is in the folder, the video uses it
and its caption gives that phone's numbers from `docs/evidence/android-real.json`. Look at every part of a phone
recording before using it: a floating video and the notification shade were caught, and cut, in the first take.

To publish: upload to YouTube as **Public**, title "Spare Key: who still has a key to your accounts? (#BuildHybridAI)",
upload the `.srt` as English captions, paste the description below, then put the link in Devpost and the README.

Description: Spare Key is a free, read-only Chrome extension and Android app for people leaving an abusive partner in
the US. It reads your own Google, Gmail and Amazon settings pages, and on Android the phone itself, lists who can still
see your location, mail or account, and makes a plan in a safety-first order. Gemini Nano sorts the private pages on the device through Firebase AI Logic; the cloud sees finding
codes only. Everything shown uses made-up practice pages. Try it: https://spare-key-app.web.app. Hotline:
1-800-799-7233.

## The script below

The current script is [video-script.md](video-script.md): nine scenes, one story. The table below is the first
hand-written script, kept for the record.

The table is the first hand-written script. The generated video uses the narration in `tools/make-video.mjs`, in this
order: the problem, the idea (the private pages are read on the device, with no cloud fallback, on purpose), the check,
the results, a site changing its pages and the Remote Config fix, the plan, "What would they see?", the Android app, what
left the computer,
the chatbot comparison, the numbers, and the close.

For YouTube, public, English. Record at 1920x1080 in Chrome with Gemini Nano available. Use only the practice check and
your own test accounts: never a real survivor's account, and keep test account names, emails and passwords out of the
frame (Spare Key masks addresses until "Show details"; do not press it on a real test account). Speak slowly; the
words below, the Android part included, are about 2 minutes 35 seconds at a calm pace, and the times add up to 2:50.

The rules ask for a video that is public on YouTube, in English, 3:00 or less, and that shows the project working on
each platform entered: here the Chrome extension and the Android app. Show the practice pages and the practice phone
only, so no other company's logo or screen and no real account is in the frame.

| Time | On screen | Say |
|---|---|---|
| 0:00 to 0:15 | The landing page, then the 60% and "3 clinics" facts | "When someone leaves an abusive partner, that person often still has a way in: a phone signed in to your account, mail forwarded to them, a location share. Researchers found AI chatbots left out critical safety warnings in 60% of answers to survivors' questions." |
| 0:15 to 0:28 | The extension side panel: safety screen, Quick exit button | "Spare Key is a free Chrome extension and Android app. It reads your own settings pages, changes nothing, and nothing that names a person ever leaves your computer. Quick exit is on every screen." |
| 0:28 to 0:50 | Start the check on a test account (or the practice check): pages open in the scan tab, the progress line | "It opens each settings page and reads it. Gemini Nano, running on this computer through Firebase AI Logic, sorts every entry: whose it is, and what it can see. That mode is on-device only, on purpose: these pages are the private data." |
| 0:50 to 1:08 | Results: groups, a finding card with "If you remove it, they may notice", Mine / Not mine | "It lists what it found by what the other person could do, and says what they will see if you remove it, quoted from Google's own help pages. Anything it could not read is listed as not checked, never shown as empty." |
| 1:08 to 1:35 | Make my plan: Start here, the screenshot step, the advocate step, a folded wait block with the linked-mail note | "The plan follows the field's advice: screenshot first, talk to an advocate, and wait on changes they may notice. Gemini in the cloud orders it, but it only ever sees finding codes like gmail forwarding external. Code checks every plan with eleven safety rules. One of them: if your mail is copied to someone else, stop that first, or Google's alert emails reach them." |
| 1:35 to 1:52 | The Android app on the made-up practice phone: the results, the plan, Under the hood | "An account check cannot see an app hidden on the phone. So there is an Android app too. It lists every app that could let someone watch the phone, and gives the same plan. The cloud never sees an app's name." |
| 1:52 to 2:07 | Under the hood: "What left this computer", the ledger, one request opened | "Every request to the cloud is shown here, word for word, with where it went. A test searched every request for made-up names and addresses: zero of twenty-one held one." |
| 2:07 to 2:28 | try.html: open "Break the pages first", choose all four, run; then the result line | "Sites change their pages. When the code reader can't read one, Gemini Nano reads it instead, and a fix can reach everyone through Remote Config with no update. A page nobody can read is never reported as empty." |
| 2:28 to 2:40 | The plan's "Say it more simply", then the hotline on screen | "Any step can be put in simpler words. And the hotline is always one tap away: 1-800-799-7233." |
| 2:40 to 2:50 | Site address | "Spare Key. Find out who still has a key to your accounts. Try it at spare-key-app.web.app." |

Before uploading: check the video is 3:00 or less (aim for 2:55), is set to Public, has English captions (YouTube auto
captions, corrected), shows both the Chrome extension and the Android app working, and shows no real names, emails or
phone numbers.
