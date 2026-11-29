# Demo video script (final, November 28)

This is the script the video is built from: `tools/make-video.mjs` holds the same words. The first build runs 2:29.
To change the video, change a line here and in the builder's scene list, then build again; the footage is kept, so a
change of words needs no new recording.

- 9 scenes. The times beside each scene were estimates; the built scenes run a little shorter. The limit is 3:00, and
  the build stops above 2:55.
- "Say" is the narration, word for word. "On screen" is what the footage shows. "Heading" is the text beside it.
- The screen carries the numbers. The narration says why they matter.
- One story: Jordan does not know who still has a way in; finds out; learns which changes could alert Sam; ends with a
  plan that says what to record, who to talk to, and what waits.

## The four moments to hold on screen

1. **Discovery.** One read-only check finds all 24 planted ways in. (Scene 2)
2. **Removing a way in can alert the other person.** The plan holds a change back. (Scene 3)
3. **The privacy, shown.** Eleven requests in the recorded run. Not a single name. (Scene 4)
4. **AI recovers what code cannot.** 3 of 12 checks, then 10, then 12. (Scene 5)

## Footage

| Scene | Footage | Status |
|---|---|---|
| 2, 3, 4, 9 | The Chrome extension on the practice pages, with Gemini Nano | Recorded November 28 |
| 5 | "Break the pages first" on the site, with Gemini Nano | Recorded November 28 |
| 6 | The real check on a real Android phone, app names blurred | Recorded November 28 |
| 4 (last 6 s) | The site's practice check in a Chrome without Gemini Nano, sorted by Gemini in the cloud (`tools/record-site.mjs`) | Recorded November 28 |
| 6 (last 4 s) | The practice phone's plan in the Android app, current build, on the emulator (`tools/android-record.mjs`) | Recorded November 28 |
| 7 | The step-by-step phone check on the site (`tools/record-site.mjs`); it sent 0 requests after loading | Recorded November 28 |

## 1. Hook (about 13 s)

- **On screen:** a slide. "You left. Did they lose access?" Three chips, each shown as it is named: your location,
  still shared; your mail, still copied; your account, still signed in.
- **Say:** Imagine leaving an abusive partner, but they can still see your location, read your mail, or open your
  accounts. Even changing your password may not be enough. Meet Spare Key.

## 2. Find the ways in (about 19 s)

- **On screen:** the Chrome extension. Its first screen with Quick exit at the top, the check opening the practice
  pages (sped up, with the speed shown), then the results, ending on Sam's shared location.
- **Heading:** One check. Thirteen settings pages.
- **Numbers on screen:** 13 settings pages. 24 of 24 planted ways in found. 0 settings changed.
- **Say:** Meet Jordan, our fictional example. Instead of searching thirteen settings pages, Jordan runs one read-only
  check. Code reads the pages and Gemini Nano sorts what it finds, on this device. Spare Key finds all 24 planted ways
  in, including a shared location, forwarded mail, and signed-in devices.

## 3. The moment that matters (about 25 s)

- **On screen:** Sam's location share, with what removing it does. Then the plan questions: Jordan answers that now is
  not a good time for changes. Then the plan: screenshots first, an advocate, "Leave these for a better time". Then
  "What would they see?" pressed on Sam's location share, and held for two seconds: "Sam may notice when you disappear
  from their map."
- **Heading:** Removing a way in can alert the other person.
- **Small line on screen:** Eleven safety rules in code check every plan.
- **Say:** But finding the access is only half the problem. Removing it could alert Sam. *(pause)* Jordan says now is
  not a good time for changes. So Spare Key helps Jordan record what is there, reach an advocate, and delay the changes
  Sam might notice. Gemini Nano even writes what Sam might see, privately, on this device.

## 4. Why hybrid (about 25 s)

- **On screen:** Under the hood in the extension: "Reading your pages: Gemini Nano, this computer" and "Ordering your
  plan: Gemini in the cloud. Finding codes only." Then the list of what left the computer, with one real request open
  (finding codes such as `google.devices.other`) and the count on screen: 0 of 11 held a name. For the last five
  seconds, the site's practice check in a Chrome without Gemini Nano: "Gemini Nano is not in this browser, so the
  practice entries are sorted by Gemini in the cloud."
- **Heading:** Private pages stay on the device. The cloud gets codes.

  | What | Where it runs |
  |---|---|
  | Pages and names | `ONLY_ON_DEVICE` |
  | Finding codes | `ONLY_IN_CLOUD` |
  | Fictional or public text | `PREFER_ON_DEVICE` |

- **Small line on screen:** App Check on every cloud call. The server checks the inputs again.
- **Say:** This is why Spare Key uses Firebase AI Logic. Private pages stay on the device, with Gemini Nano. Gemini in
  the cloud orders the plan from finding codes, not names. Eleven requests in this run. Not a single name. For
  fictional or public text, the same call falls back to the cloud when a device has no Gemini Nano.

## 5. When websites change (about 19 s)

- **On screen:** "Break the pages first" on the site: all four changes chosen, the result line, then the fix from
  Remote Config ticked and the new result.
- **Heading:** Websites change. Spare Key adapts.
- **Numbers on screen, one after the other:** Code alone, 3 of 12. With Gemini Nano, 10 of 12. After the fix, 12 of 12.
- **Lines on screen:** AI recovers what code cannot. The 2 it could not read are listed as not checked, and stay on
  screen before the fix is applied.
- **Say:** When websites change, readers break. Here, code reads only three checks. Gemini Nano recovers seven more,
  entirely on the device. The remaining two are marked not checked. A fix fetched from Firebase Remote Config restores
  all twelve, without an app update.

## 6. The phone itself (about 18 s)

- **On screen:** the real check on a real Android phone: "Gemini Nano is ready on this phone", the check running, the
  summary with the app cards blurred, then Under the hood: the Gemini Nano 4 Fast model and the request that left the
  phone. For the last three seconds, the practice phone's plan, with the label "Practice phone: a made-up example".
- **Heading:** The same check, on the phone itself.
- **Numbers on screen:** 73 apps with special access read. 14 listed for review. Gemini Nano 4 Fast, on the phone.
- **Small line on screen:** App names blurred for privacy.
- **Say:** But what about the phone itself? On this real Android phone, Spare Key lists fourteen apps for review, from
  the special access each one holds. Gemini Nano 4 sorts them on the phone, and only finding types reach the cloud.
  The same plan rules apply.

## 7. Any phone (about 9 s)

- **On screen:** the step-by-step phone check on the site: iPhone chosen, one question answered, the plan.
- **Heading:** No Gemini Nano? Still useful.
- **Say:** Even without Gemini Nano, the step-by-step phone check makes a plan right in the browser, and sends your
  answers nowhere.

## 8. The evidence (about 16 s)

- **On screen:** a slide with few words.
  - Heading: A real problem. Measured results.
  - The problem: 23 of 44 survivors had a real risk on their devices or accounts when a clinic team checked them
    (Havron and others, USENIX Security 2019).
  - Big, the chatbot's bar first and then Spare Key's: a plain chatbot, 7 of 38. Spare Key, 38 of 38. "Plans that
    start with a record of the settings."
  - Smaller: 0 of 21 test requests held a name, email, phone number, device or place.
  - Footer, large enough to read: Tests on made-up situations. The chatbot's answers were read against a written
    rubric by an AI reviewer. This measures one step of a plan, not how things turn out for a person. Review by
    advocates and survivors is the next step.
- **Say:** Researchers who checked 44 survivors found a risk for 23. In our tests, a plain chatbot said to record
  settings first in just 7 of 38 situations. Spare Key's plans do in all 38. Every run is in the repository.

## 9. Jordan's outcome, and the close (about 12 s)

- **On screen:** Jordan's finished plan for three seconds. Then a slide, held after the last word: "Leaving should mean
  leaving digitally, too." Free. Read-only. Chrome and Android. spare-key-app.web.app. Built with Firebase AI Logic.
  National Domestic Violence Hotline: 1-800-799-7233 (shown, not read out).
- **Say:** Jordan now knows who still has access, what to record, who to talk to, and which changes should wait.
  Because leaving should mean leaving digitally, too.

## What changed from draft 3

The third review approved the script with five changes. All five are in:

1. Scene 4 says less, so the three modes and the real requests on screen can be taken in.
2. Scene 3 says what Jordan gains: a record, an advocate, and changes that wait.
3. Scene 5 keeps the two unread checks on screen before the fix, and its narration is shorter.
4. The evidence slide drops 24 of 24 (scene 2 already shows it) and gives the room to the study and the chatbot
   comparison.
5. The close names the whole journey: who still has access, what to record, who to talk to, what waits.

Three small differences from the review's wording, with the reason:

- "Record what is there", where the review wrote "document what's happening": the screenshots are of settings, and
  "record" is the app's word.
- "The same call falls back to the cloud when a device has no Gemini Nano", where the review wrote "AI falls back to
  the cloud when needed": this is the hybrid fallback the contest asks for, so it is said exactly.
- The evidence footer adds that the comparison measures one step of a plan, not how things turn out for a person.

Kept from the earlier drafts, as the reviews agreed: code and Gemini Nano each get their real part in finding the 24;
the recorded answer ("not a good time for changes") is used as it is; Android apps are listed for review, not called
harmful; the practice phone is labelled as made up; request counts are from the recorded run; the Remote Config fix is
"fetched", not rolled out live; and review by advocates and survivors is named as the next step.

## Before the build

- Every number said or shown is checked against the footage it sits on: 24 of 24, 0 of 11, 3 then 10 then 12, 73 and
  14.
- No real name, address, app name or notification is in any frame.
- The warning in scene 3 is held for two seconds, and the closing slide after the last word.
- The total is under 2:55.
