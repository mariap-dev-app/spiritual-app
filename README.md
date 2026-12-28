# Mousse (working name): prototype

> **Benefits screen (23 Dec 2026)**: one new onboarding screen right after the welcome. Title "How Mousse can help", then three cards that fade in one after the other: "Get better at staying mindful throughout the day, with gentle reminders.", "Discover practices that suit any mood and the time you have.", "Learn how you usually feel and see how it changes over the weeks, with the mood tracker." (standard font, like How it works) Continue appears only after the last card. Then Light or dark as before. Maria's text, to answer beta feedback that people didn't understand why they check in several times a day.

> **Journal (28 Dec 2026, branch `journal`, to check in Expo Go)**: Menu > Journal. One list by month with the notes written after a practice and the entries written on the Journal page. Entries written on the Journal page are "Free entry", without a state; notes written after a practice show the state chosen in that check-in. Entries can be edited and deleted (deleting a note written after a practice keeps the check-in). Saved on the phone only (`journal_v1`); logic in src/journal.js. No Face ID lock in this version (Maria, 28 Dec). After Maria's first test: no bubble or pencil on the entries; in the Journal and the Mood tracker a practice shows only when its timer went to the end.

> **Reminder times (23 Dec 2026)**: in the first-time setup and in Settings > Check-in reminders, people choose "Random times" (as before: one reminder per period, at a random moment) or "Set times" (up to 5 daily times, each with an on/off switch, "+ Add a time" and "Remove"; tap a time to change it). A set time is skipped if you checked in during the hour before it. Buttons: "Random times" / "Set times", shown as one two-part switch. Onboarding title "When would you like your reminders?", "Recommended" under Random times, and a box above Continue that says exactly which reminders you'll get (updated 23 Dec). Maria's choice, for version 1.1.0.

> **Reminder opening screen (23 Dec 2026)**: tapping a check-in or random reminder now shows a short screen (about 3 s) where "Slow down. Take a few moments for yourself." slowly appears, then the check-in opens. Normal openings still show the app name. From 15 to 22 Dec a reminder tap skipped this screen. Maria's choice.

> **Practice names (22 Dec 2026)**: "Notice things you are grateful for" and "Notice things you can appreciate" (without "right now"), as in the Approved techniques database. Steps unchanged.

> **Consistent buttons (22 Dec 2026)**: "Skip" for optional steps (S4, S15) and "Not now" for invitations (S0a, Home hint, S5), both as pink links; S5 "No, I'm good for now" became "Not now". S9a "Cancel reminder" became "Delete reminder". Settings "Set up a practice reminder". "practice" spelling everywhere. The unused S9 question (reminder for a full practice) was removed. S6 and S17 both say "End this session". Home link: "Tap any bubbles to check in". Maria's Notion comments.

> **Emotion bubble placement (22 Dec 2026)**: the centre bubble on S4 is now average size (not the biggest), to avoid biased taps. Long words sit in big bubbles instead of shrinking: Discouraged takes Drained's old bubble (bottom right), Disappointed moves to the top right, Overwhelmed to the middle right. Maria's request.

> **Bubble colours (22 Dec 2026)**: the second-biggest background bubble is now green (was blue) and the 60 px bubble is blue (was green). Maria's request.

> **Static screens (22 Dec 2026)**: no screen stretches up and down when you drag it any more (the page bounce is off everywhere; long pages such as Settings or the Mood tracker still scroll). Bubbles keep floating on their own.

> **Skip a practice in fewer steps (22 Dec 2026)**: on S6 (the short practice shown after "not now"), "Continue" is replaced by "Go back to Home" and "Set up a reminder for later" (opens the reminder date and time). The extra S9 question is skipped. Maria's Notion comment.

> **Home bubbles and Back icon (22 Dec 2026)**: on Home every floating bubble comes to the front at full strength and tapping any of them opens the check-in (a bubble over "Menu" still opens the Menu); other screens unchanged. Back is now a double arrow (<<). Maria's Notion comments.

> **Icons and emotion sizes (22 Dec 2026)**: Back and Home are now simple line icons (arrow, house) with no bubble around them. On S4 the emotion bubbles have fixed but varied sizes set by position, not by word length; long words shrink slightly to fit and a single word never breaks onto two lines. Beta feedback.

> **Calendar fix (21 Dec 2026)**: Mood tracker calendar built as one row per week, so Sunday can no longer drop onto a new line (same fix as 0.9.54).

> **1.1.0 fix (17 Dec 2026)**: Maria heard no sound in Expo Go. The "play with the silent switch on" setting is now applied when the app starts, before any sound, instead of at the same moment as the first sound (so the first sound could stay silent). Sound problems now show as "[sound] ..." warnings in the Terminal where Expo runs.

> **1.1.0 (16 Dec 2026, to check in Expo Go)**: sounds. Singing bowl chime at the end of the practice timer; Mixkit bubbles loop while the timer runs; Mixkit bubbles swelling in step with the main bubble on the check-in (S2). All follow the "Sound" setting, play with the silent switch on and mix with other music. The timer-end notification uses the chime once the app is a real build (Expo Go plays the default sound). Adds expo-audio, so it needs a new build (version 1.1.0): never publish it as an over-the-air update to the current 1.0.0 build. Based on 0.9.53.

> **0.9.53-testflight (16 Dec 2026)**: opening the app (from a reminder or not) no longer shows the light colours for a moment before switching to dark. The phone's launch screen now stays until the saved Light/Dark choice is loaded (3 s at most). Over-the-air update.

> **0.9.52-testflight (16 Dec 2026, to check in Expo Go)**: technique steps reworked by Maria (Notion database "Approved techniques", 15 Dec). Each emotion group and each duration (under 1 min, 2 to 5 min, 6 to 15 min) now has its own steps, and the techniques offered per group and duration follow that database. New practice for low negative: "Notice things you can appreciate right now". An unnumbered line can follow the steps (`note`): the dizziness warning on the calming breath. Strong positive, around 15 min: "Send loving kindness to yourself and others" added next to the gratitude list (Maria, 16 Dec), so that screen offers two practices again. Includes 0.9.51 (whiter light-mode cards, icons E6b and E7b). Also new S5 explanations for strong positive, low positive and strong negative (Maria, 16 Dec; 5.4 "Emotion groups" table). Questions of the two negative groups swapped (Maria, 16 Dec).

> **0.9.51-testflight (16 Dec 2026)**: light mode cards (Mood tracker, Settings, practice steps) are more opaque, white at 80 % instead of 60 %, so the deeper background bubbles no longer show through the text (Maria: "yes, a bit"). Dark mode unchanged. Over-the-air update. Also new app icons for the next build (Maria, 16 Dec): E6b light (assets/icon.png: E6 with the soap film on the green bubble lowered from 70 % to 20 %, so it reads mint-green) and E7b dark (assets/icon-dark.png: peach bubble at the top, rims in each bubble's colour, tint 12 to 60 %). Icons only change with a new build.

> **0.9.50-testflight (15 Dec 2026)**: tapping a check-in reminder or a random reminder while the app is closed now skips the E1 loading screen and opens straight on S2 ("Take a deep breath in. How are you feeling?"). Normal openings keep the loading screen. Reminder rules are unchanged. Over-the-air update.

> **0.9.49-testflight (12 Dec 2026)**: bug fix, check-in reminders (second part). (1) A reminder already sent was forgotten at the next planning, so opening the app a second time in the same period without checking in planned another reminder in that period. Sent reminders now stay in the plan for 24 hours. (2) Two plannings running at once (quick taps on the Settings steppers, or a check-in while the app was still planning at launch) could each schedule a full set, so reminders came two or three times. Plannings now run one after the other. (3) A check-in made from a check-in reminder no longer uses up the next period: a reminder at 14:57 answered at 15:03 used to leave 15:00-18:00 with no reminder. Only check-ins made on your own skip a period. (4) A reminder less than 10 minutes away is kept instead of being moved. Over-the-air update.

> **0.9.48-testflight (11 Dec 2026)**: bug fix, check-in reminders. Each time the app opened, the reminder of the current period was planned again, so with "every 3 hours" Maria received three reminders between 9:00 and 12:00. Now reminders already planned are kept, and a period where a reminder was already sent or the person checked in gets no other one. After a check-in, the reminder of that period is cancelled. Everything is planned again only when the frequency, the hours or notifications on/off change. Over-the-air update.

> **0.9.47-testflight (10 Dec 2026)**: new Welcome text (S0) from Maria's comment on 5.4. Over-the-air update.

> **0.9.46-testflight (9 Dec 2026)**: light-saturated 0.9.44 and 0.9.45 merged (Maria: "let's roll with it"): deeper bubble colours in both modes (blue #7DB8EA, lavender #A994F2, green #7DD9A0, peach #F4B677, pink #EE87A4); light mode tint 8 / 28 / 60 %. Goes out as an over-the-air update. App icons replaced with E6 (assets/icon.png light, assets/icon-dark.png dark: E5 and E2 dark in the new colours); the icons only change with the next build.

> **light-saturated 0.9.45 (9 Dec 2026)**: dark mode uses the same deeper bubble colours as light mode, for testing (Maria). Dark-mode tint strength and rainbow rims unchanged.

> **light-saturated 0.9.44 (9 Dec 2026)**: test branch from testflight 0.9.43 (Maria: light mode too pale). One colour per bubble as before, but deeper colours in light mode only (blue #7DB8EA, lavender #A994F2, green #7DD9A0, peach #F4B677, pink #EE87A4) and a stronger tint (centre 8 %, 75 % radius 28 %, edge 60 %; was 5 / 20 / 45 %). Rims follow the new colours. Dark mode unchanged. The iridescent branch is kept separately.

> **0.9.43-testflight (9 Dec 2026)**: practice name "Accept your negative emotions as part of life" (was "as a part of life"), to match "part of life" in the other texts. Over-the-air update.

> **0.9.42-testflight (8 Dec 2026)**: Settings button "Send feedback" renamed "Take the beta survey (4 min)" (next update).

> **0.9.41-testflight (8 Dec 2026)**: "Repeat every day" switch on the reminder screen (S9a), as in Settings; S9b says "Reminder set for every day at 19:00." when it is on; a daily reminder may use a time already past today (it starts the next day).

> **0.9.40-testflight (8 Dec 2026)**: "Made by MousseApp" at the bottom of Settings (studio name decided by Maria, 8 Dec).

> **0.9.39-testflight (7 Dec 2026)**: additional comments on 5.4: new Welcome text, How it works step 5, notification permission text (S0a).

> **testflight 0.9.38 (7 Dec 2026)**: light-mode 0.9.36 and 0.9.37 merged: spotlight on the first Home (S1a) and the text changes of 7 Dec. Test tools stay hidden.

> **light-mode 0.9.37 (7 Dec 2026)**: texts from Maria's comments on 5.4: Welcome (no "!", new body), S0c "Light or dark?", How it works in six steps, S0a permission text, S15 note text and "Save", S17 "Thanks for checking in.", check-in and practice notifications as one line without a title, Menu item "Resources" (coming after the beta); emotion group explanations and question from the Notion table; technique steps aligned with the Changes column (Salzberg step 1, Singer steps 1 and 3).

> **light-mode 0.9.36 (7 Dec 2026)**: spotlight on the first Home after onboarding (option 2 chosen by Maria, with the texts of option 1): the screen dims except around the main bubble, which stops drifting; card "Your moment starts here" / "Whenever you want to check in, tap the bubble. Try it now." / "Not now". Tapping the bubble starts the check-in; tapping elsewhere or "Not now" closes it. Shown once (setting `homeHintSeen`, cleared by Reset). Also includes the light-white changes of 5 and 6 Dec.
> **testflight 0.9.37 (6 Dec 2026)**: light-white merged (Maria's choice, 6 Dec): white background in light mode; background bubbles at 50 % in light mode and 100 % on the loading screen; rims in each bubble's own colour, 0.5 pt, in light mode; Back, Home and Menu in the main bubble colour; dark-mode bubble values set explicitly. App icon E5 (assets/icon.png: E3b with thinner rims in each bubble's colour), dark version E2 dark unchanged. Launch screen and root background white.

> **testflight 0.9.36 (5 Dec 2026)**: branch for the TestFlight build (step 7.5, sub-step 5), based on light-mode 0.9.35. Test tools hidden (`showTestTools: false`); home-screen name "Mousse"; app version 1.0.0 for Apple (the internal 0.9.x number stays in App.js and this README, and changes with each over-the-air update); build numbers managed by EAS (`appVersionSource: remote`, auto-increment); export compliance answered in app.json (no non-exempt encryption); launch screen in the light background colour; expo-updates with `runtimeVersion` = app version, channel `production` (eas.json). App icon (5 Dec evening): assets/icon.png = E3b (overlapping light bubbles on white, one peach bubble), and assets/icon-dark.png = E2 dark, shown by iOS 18 and later when the home screen icons are set to Dark (ios.icon light / dark in app.json). Both 1024 × 1024, no transparency. Replaces C3 and D3.

> **light-white (5 Dec 2026)**: test branch from light-mode 0.9.35, with a plain white background in light mode instead of the light blue gradient. All other colours unchanged. For comparison only. Background bubbles in light mode: 70 % on 5 Dec, then 50 % on 6 Dec (35 % before; dark mode unchanged). 6 Dec: bubble rims in the bubble's own colour instead of the rainbow, in light mode only; background bubbles at 100 % on the loading screen (both modes), back to their usual opacity as the first screen appears; Home and Menu pills tried in light purple, then back to the main bubble colour (#9FCBEB at 55 %) like Back; bubble rims 0.5 pt in light mode (0.7 in dark mode); dark mode values set explicitly so switching from light no longer keeps light-mode bubble settings.

> **light-mode 0.9.35 (5 Dec 2026)**: Send feedback now opens the Tally form https://tally.so/r/jeQ1A4 (replaces the Notion form).

> **light-mode 0.9.34 (4 Dec 2026)**: new onboarding screen S0c "Choose your look" after Welcome: Light or Dark, applied at once, changeable later in Settings. Flow: S0 → S0c → S00 → S0a → S0b.

> **4 Dec 2026**: iOS bundle ID set to `com.mousseapp.mousse` in app.json (permanent; registered on developer.apple.com and used for the App Store Connect app record, step 7.5). Domain and contact: mousseapp.com, contact@mousseapp.com.

> **0.9.33 (2 Dec 2026, evening)**: when notifications are not allowed on S0a ("Not now" or a refusal in the iOS prompt), S0b is skipped and the app goes straight to Home; the check-in frequency stays at every 3 hours and can be changed in Settings. On light-mode: the Back, Home and Menu pills are blue instead of the pastel rainbow.

> **0.9.32 (2 Dec 2026, evening)**: S6 intro ("That's ok. You can practice later. …") in the text colour, like the other explanations, instead of the accent blue.

> **0.9.31 (2 Dec 2026, evening)**: S0b title and line in the same fonts as S0a (title 22/30, line in body 16); How it works step 4 "Afterwards, you note how you feel, and your mood tracker keeps a record over time."

> **0.9.30 (2 Dec 2026, evening), Maria's Notion comments**: S0b title "How often you receive reminders" and "Every 3 hours is a good starting point."; S5 explanation in the smaller title size (19/27); S8a line "Pick the one that speaks to you most right now."; S9 "Would you like a reminder to do a full practice later?"; S9a title "Set up a reminder"; S15 without the breathing bubble; S17 "It's consistency that matters. Come back whenever you need a moment."; loving kindness "May I be safe, happy, and at ease."; self-compassion step 3 "Repeat during the day whenever you need it." On light-mode: Appearance is Light or Dark, Light by default (Automatic removed).

> **0.9.29 (2 Dec 2026), content from Notion "Finalise content (texts and audio)"**: Maria's comments in the current content table (welcome text, step 4 of How it works, "Not now", S0b title and line with the recommendation, "Would you like to be more specific?", S5 buttons "Yes, please" / "No, I'm good for now", S6 intro, S9 question and buttons "Yes, please" / "No, thanks", S8a line "The practice that speaks to you most right now.", S15 answers "A little more settled" / "The same" / "A little less settled", S17 body, S9a title, S9b "Reminder set for …", notification texts, menu "Journal" and "Inspiration board"); new S5 questions from the Emotion groups table; technique steps from the "Changes" column, with two new names ("Notice your body, one part at a time", "Practice calming breath"). S15 now: pills select an answer, a note field (saved with the check-in, shown in the mood tracker until the journal exists), Continue, and Skip. On `light-mode` too (0.9.29-light-mode).

> **Branch `light-mode` (0.9.24, 1 Dec 2026): dark and light mode to try**, built on `dark-bubbles` 0.9.23. Same content, sizes, spacing and motion. The app follows the iPhone setting (Settings → Display & Brightness → Light / Dark) unless a choice is made in the app: new Settings card "Appearance" with Automatic / Light / Dark. Light mode (from the preview of 1 Dec): soft pearl diagonal background (#F6F8FC → #EDF2F8 → #F5F1F8); titles #3E5873, text #3A4C5E, links #4E86B5; bubbles with a stronger tint (0.1 / 0.22 / 0.55), deeper iridescent rim 1 px and a brighter highlight; buttons in the same pastel gradient at 50 % with dark labels; white glass cards. Dark mode is unchanged. `dark-bubbles` stays as it is. 0.9.25: light mode: bubble outline 0.7 px in the bubble's own colour (no iridescent rim); light blue background (#F2F7FC → #E4EFF9 → #ECF4FB). 0.9.26: stronger light blue background (#E1EEF9 → #D2E5F4 → #DDECF8); the previous one looked white on the iPhone. 0.9.27 (option B of the rainbow preview): light mode bubbles get a soft pastel rainbow film (pink, peach, yellow, green, blue, lavender) at 45 %, clear in the centre and stronger towards the edge, over the bubble's own colour (emotion groups keep their colour); the film turns slowly with the rim; rim 0.7 px in the rainbow colours. 0.9.28: film and rim use only the button colours: pink #F7B6D2, lavender #CDB8FF, blue #A8D8FF.

> **Branch `dark-bubbles` (0.9.6, 30 Nov 2026): dark graphic chart to try**, following the artifact "Mousse app flow (bubble chart)". Built on `light-bubbles` 0.9.6: same content, font sizes, spacing, layout, soap-bubble images and motion (rising bubbles on the loading screen, floating Home bubble, deeper breath). Only colours change: near-black navy diagonal background (#05070B → #0A0D14 → #070A10); text #EAF6FD, accent #9FCBEB; primary buttons and the back pill in a light blue gradient (#C9EBFF → #9FCBEB at 60 %) with dark labels #0A1A2E; secondary buttons outlined in light blue; cards light blue 12 %; dividers #3E5A7A; emotion bubbles in the colour of their group, as in the dark mockup; mood tracker dark blue #2E6A93 for at least 3 check-ins, light blue #C9EBFF for 1 or 2. The light version stays on `light-bubbles`, the berry version on `main`. 0.9.7 (dark only): loading screen as on `main` (no rising flow; the background bubbles show behind "Mousse"); background bubbles wander slowly across the whole screen (14 to 22 s per move); state bubbles (S2/S3, S15) and emotion bubbles (S4, S16) drift gently around their place; emotion bubbles have different sizes (82 % to 100 %, longer words in bigger bubbles); the reflection in every bubble moves (the image turns slowly back and forth by 10 to 18°). 0.9.8 (dark only): bubbles drawn in code instead of images, without the white arc: a faint tinted body, a soft highlight spot top left that stays still, a thin iridescent rim (pink, green, blue, lavender) that slowly swirls (one turn in 14 to 22 s), and a faint glow at the bottom. Background calmer: 8 bubbles instead of 17, either small (14 to 40 px) or large (150 to 210 px), never the size of the mood bubbles. 0.9.9: iridescent rim 0.7 px wide on every bubble. 0.9.10: background bubbles drawn like the tappable bubbles, at 35 %. 0.9.11: labels look inside the bubbles: text at 88 %, Medium weight, soft glow in the bubble's colour, highlight spot drawn over the text. 0.9.12: glass buttons: primary in translucent light blue (20 %) with a 0.7 px iridescent outline, a faint glow and light text #EAF6FD; secondary with the outline only; the "‹ Home" / "Menu" pill in the same glass. 0.9.13: buttons in a soft pastel gradient instead of glass (pale pink → lavender → light blue at 25 %, light text, faint light outline; secondary with a lavender outline; same for the back pill). Daily reminders (Settings and S0b): "From" and "to" each take one half of the row, aligned with the two columns of pills; the time pills fill their half. 0.9.14: Home: "Tap the bubble to check in" is a pink text link at the bottom of the page (it also starts the check-in) instead of a title above the bubble. S8: the timer runs on the same screen, under the instructions (large countdown and Stop instead of the timer setting and Start); no separate S8b screen. 0.9.15: softer titles: pale blue-grey #D6E6F2, 22/30 (long titles 19/27); body text #DCE9F3. 0.9.16: Stop under the timer is a blue text link, like Skip. S5: the explanation comes first, in the title font, and the question below it, in the body font. 0.9.17: two kinds of reminder (decisions of 1 Dec, Notion "Finalise content"): check-in reminders (recurring, set in onboarding and Settings) and a practice reminder (one, set on S9a from S9, S17 or Settings). New texts on S0a, S0b (with a recommendation note under the options), S9, S9a ("When should we remind you?" with quick choices In 30 min, In 1 hour, This evening (19:00), Choose a time), S9b ("All good." + "We'll remind you on …"), S17 and Settings (cards "Check-in reminders" and "Practice reminder", each with a note). Practice reminder notification "Time for your practice"; it opens the check-in. No check-in reminder within 30 minutes of the practice reminder. 0.9.18 (comments of 1 Dec): new welcome text (S0); S00 step 4 "You register your new emotional state."; S0a title "Allow notifications" with Allow / Don't allow; S0b note "every 3 hours" after "From … to …"; S15 "How are you feeling after the practice?" with three pills (Slightly better, The same, Slightly worse), shown in the mood tracker; S16 removed; S17 without a reminder offer, button "End this session"; Settings: new check-in note and "Repeat every day" for the practice reminder (daily notification at the same time). 0.9.19: "‹ Back" on the left of the top bar (one step back) with "Home" on the right, on S00, S0a, S0b, S4, S5, S6, S9, S7, S8a, S8 (before Start), S9a, mood tracker and Settings; going back from S6 or S8 removes the check-in record created for it. S9a centred, with "In 30 min" and "In 1 hour" and the day / hour / minute picker directly on the page ("This evening" removed). Option pills: text centred on one line; "From" and "to" above two time buttons aligned with the columns of options. 0.9.20: S0b without the explanation under the title. 0.9.21: check-in reminders at least 1 hour apart; S0b and Settings: "One reminder in each period, at a surprise moment, so you check in with how you really feel." 0.9.22: Settings note shortened to "One reminder in each period, at a surprise moment."; two medium background bubbles (60 and 72 px); the Home bubble and the background bubbles float at the same speed (25 px per second). 0.9.23: fix: the S0b title "How often should we invite you to check in?" had been deleted by mistake in 0.9.18.

> **Branch `light-bubbles` (0.9.6, 30 Nov 2026): light graphic chart to try**, following the artifact "Mousse app flow (light bubble chart v2)". Same content, font sizes, spacing and layout as `main` (0.8.3); only colours and shapes change: white to very light blue background with drifting soap bubbles at 40 %; soap-bubble images for the main bubble (blue), the four states (green, lavender, peach, pink) and the emotions (six soft tints in turn); navy text #1E3A5F, accent #2E6A93; cream pill buttons #FFF6EC (60 %) with a thin beige outline and dark labels #0A1A2E; secondary buttons outlined in light blue; cards light blue 12 %, radius 22; "‹ Home" and "Menu" in a cream pill; reminder picker on a navy panel. Bubble labels stay inside the visible circle. Loading screen: a flow of bubbles of every tint rising from the bottom to the top, all at the same speed (3.2 s to cross the screen). 0.9.2: bubble images cropped to the bubble, so the main bubble (220 px) and the state and emotion bubbles have the same visible size and place as on `main`. 0.9.3: fix: the bubble images now have an explicit size; on the iPhone they were shown at the full image size (main bubble about 380 px and off-centre). 0.9.4: the drifting background bubbles stay hidden on the loading screen (only the rising flow moves) and fade in with the first screen; on Home the main bubble drifts slowly to random places until it is tapped, then glides back to its place; the breath is deeper and a bit faster (grows by 25 % in 3 s, back in 4.5 s; the state bubbles appear after 3 s). 0.9.5: background bubbles a bit faster (6 s per cycle instead of 9 s); the Home bubble moves every 2.5 to 4 s. 0.9.6: slower again: background bubbles 7.5 s per cycle, Home bubble 3 to 4.5 s per move; on Home the main bubble only floats and no longer breathes (it breathes from the check-in). Images in `assets/bubbles/`. The berry version stays on `main`.

Prototype, version 5 (26 Nov 2026: content and design feedback applied, final S5 explanations). Version 4 base: the user flow of 20 November 2026, the final content of 22 November 2026 (Notion "Finalise content (texts and audio)") and the berry graphic chart of 25 November 2026 (artifact "Mousse app flow").
Screen numbers (S0–S17, E1–E3) match the FigJam board and the text version on the Notion "User Flow" page.

## Files

- `App.js`: screens and logic.
- `src/content.js`: all texts, emotion groups, emotions, approved techniques, `APP_NAME` and `CONFIG` (PostHog key, feedback form link, test tools). Edit content here, not in `App.js`.
- `package.json`, `app.json`: project settings. If versions are out of date, run `npx expo install --fix`.

Data stays on the phone (AsyncStorage). No server, no account. Each check-in has an ID and timestamps, for a later sync.

## Test on the iPhone (Expo Go, SDK 58)

The App Store version of Expo Go supports only SDK 58. Expo Snack stops at SDK 56, so the app now runs from the computer with Expo CLI.

First time:
1. Install Node.js 22.13 or newer (the LTS version from nodejs.org).
2. Download this repository (GitHub: Code → Download ZIP, then unzip) or clone it.
3. In a terminal, go to the project folder and run:
   ```
   npm install
   npx expo install --fix
   npx expo start
   ```
   `npx expo install --fix` sets every package to the exact version that matches SDK 58.
4. Scan the QR code in the terminal with the iPhone camera; it opens in Expo Go. The phone and the computer must be on the same Wi-Fi. If they cannot be, use `npx expo start --tunnel`.

Next times: `npx expo start` in the project folder. Saving a file reloads the app on the phone.

## Behaviour built in

### Reminders
- Random reminders: every 3 hours by default (or every 2 or 1 hour). Each day's active hours (end of quiet hours → start of quiet hours) are cut into periods of that length, with one reminder at a random time in each period, at least 10 minutes from now.
- Quiet hours: 22:00 to 08:00 by default; adjustable in Settings (start 18:00–23:00, end 05:00–11:00).
- The app plans up to 50 random reminders, at most 7 days ahead (about 4 days at "every hour"), and plans them again each time it opens and each time a reminder setting changes. iOS allows at most 64 scheduled notifications per app.
- One-off reminder (S9a): set with one scrolling picker row (day, hour, minute in 5-minute steps, 24-hour time; next 60 days), optional, on top of the random ones; one at a time (a new one replaces the previous).
- On launch, the app cancels every scheduled notification except random reminders, the one-off reminder and a timer-end alert (this removes the daily reminders from prototype v1).
- Tapping any reminder opens the check-in (S2).

### Check-in and practice
- S2 and S3 share one screen: "Take a deep breath in. / How are you feeling?", then the 4 state bubbles appear after one breath in (4 seconds).
- S4 and S16 show the 9 emotions of the chosen group (3 x 3 grid), plus Skip.
- The intention follows from the state (negative → improve it, positive → make the most of it); no separate question.
- S8a: two techniques picked at random from the approved table for the group and duration.
- S8a and S8 show the practice name without its source.
- S8: timer adjustable from 1 to 30 minutes; default 5 ("Under 5 min") or 15 ("Around 15 min"). While it runs (S8b), the screen shows only a large timer and Stop. Locking the phone does not stop it; the end arrives as a notification. Stop returns to Home.
- Timer end with the app open: a soft vibration (if "Vibration" is on). No sound in the app yet; the end notification uses the "Sound" setting.
- After-check (S15) can be skipped: the practice stays saved as done, without the after state.

### Home and Menu
- Home (S1): "Menu" link on the left, the breathing bubble at the same height as the check-in bubble, and "Tap the bubble to check in" as the only text.
- Menu (S19): Mood tracker, Journaling, Vision board, Settings. Journaling and Vision board are shown as "Coming after the beta" and cannot be opened.

### Mood tracker (S13)
- Opened from the Menu. Month calendar; each day takes the pastel colour of its last check-in. Days with 3 or more check-ins get a ✓ (consistent day).

### Onboarding
- S0 welcome and method steps → S0a notification permission → S0b reminder frequency → first check-in.

### Beta feedback and analytics
- "Send feedback" (Settings) opens `CONFIG.feedbackUrl` (planned: the public link of the Notion form "Beta feedback (form answers)"). Empty = the app shows "The feedback form is not set up yet."
- Anonymous usage events are sent to PostHog only when `CONFIG.posthogKey` is set: app_opened, onboarding_done, reminder_opened (random / oneoff), checkin_started (source), quick_practice_shown, practice_chosen, practice_done, practice_stopped, after_check_done, after_check_skipped, oneoff_reminder_set, feedback_opened. The ID is random and not linked to the person. No state, emotion or technique is sent.

## Content (Notion, 22 Nov 2026)

- Welcome, permission, frequency, check-in, question, quick practice, time, thanks and notification texts as in the Notion content table. App name in `APP_NAME` ("Mousse", still to confirm).
- 12 techniques with one author and their final steps (shown on S6 and S8). Steps for Midal, Singer and the "slow down" practice are marked "to check" in Notion.
- S6 quick practice: one "under 1 min" practice of the group, at random, never the same as the last one shown, after the line "That's ok! You can practice later. Here is what you can do meanwhile."
- Test tools ("Test: remind me in 10 seconds" and "Reset the app") are hidden in the beta build. Set `CONFIG.showTestTools` to `true` in `src/content.js` to show them while testing.

## Placeholders

None in the screens. The "i" card (author and source) comes later.

## Changes of 26 Nov 2026 (feedback on the content table)

- Loading screen of about 2 s at each opening (background, blobs, app name). Background blobs twice as fast (9 s cycle).
- Two-phrase titles: both lines in the same serif font and size. Long one-sentence titles (S0b, S9, S17) at 20 px.
- Emotion bubbles 100 px, all labels 12 px.
- S5, S6, S7, S8: buttons right after the text, with a 32 px gap (second round of comments). S6 and S8: practice name in pink, steps in white, appearing one by one (first after 0.5 s, then every 1.5 s); the buttons (and the timer on S8) come one interval after the last step, with the same animation.
- Emotion bubbles: always 3 per row; their size follows the screen width (at most 100 px).
- S9a: "Remove reminder" link when a reminder exists (moved from Settings).
- S8a: practice names in pink. S9a: no date line under the picker.
- Settings: "Reminder frequency" renamed "Daily reminders"; the note "At a random time within each period" removed.
- S15: "Your practice is over. / How are you feeling now?"; Skip as a text link.
- S17: "Thanks for recording! / It's consistency that matters!"
- Settings: notification message and "Open iPhone Settings" under the switch; "No reminders" option; "Starting at" (default 09:00, replaces the end of the quiet hours); one-off reminder before quiet hours; quiet hours as "Reminders stop at" on one line.
- Mood tracker: days coloured by consistency (light pink = 3 or more check-ins, dark berry = 1 or 2); one row per day with check-ins that opens to show them.
- Final S5 explanations from Notion (table 2).

## Changes of 27 Nov 2026

- Calmer transitions, one set of timings for the whole app (`MOTION` in App.js): leaving text or screen fades out in 1.2 s; arriving text or screen fades in over 1.4 s, starting 0.6 s after the leaving one, and rises 8 px; mood bubbles appear over 1.6 s after one breath in (4 s). No animation with "Reduce motion" on.
- Loading screen → first screen: cross-fade with these timings.
- Home (S1) and the check-in (S2 + S3) share one layout: "Tap the bubble to check in" sits above the bubble, in the title font. Tapping the bubble changes everything in place: the text cross-fades to the check-in question, "Menu" becomes "‹ Home", the bubble starts a breath in at once, and the four state bubbles appear as the breath in ends.
- Every other screen change fades the new screen in (1.4 s) over the background, which stays in place.
- Practice steps (S6, S8): shown at once in a card since the second round of 27 Nov.
- The background and blobs are drawn once for the whole app, so they no longer restart when the screen changes.

### Comments of 27 Nov (second round)

- No movement on content anywhere: screens, texts, steps and buttons only fade in (the background blobs still drift).
- Loading screen: the blobs move three times faster while it shows, then slow down to their normal speed; "Mousse" fades in and grows very slightly (94 % → 100 %).
- Welcome split in two: S0 (title, text, Continue) and S00 "How it works" (the 4 steps in a card, Continue).
- S0b: "Starting at" time on the onboarding screen too, with the text adjusted.
- S4 and S16: centred and more airy (32 px under the title and above Skip, 16 px between bubbles, still 3 per row).
- S8a: more airy (more space under the title and between the cards).
- S6 and S8: steps shown at once in a card (like the practice cards on S8a); Continue (S6) and the timer and Start (S8) fade in.
- S9a: only two buttons: "Save reminder", and "Cancel" for a new reminder or "Cancel reminder" (removes it) when changing an existing one; "‹ Home" leaves without changes.
- S0b text: "Each reminder comes at a random time within the period, from the time you choose below. You can change this later in Settings."

### Comments of 27 Nov (third round)

- Loading screen: blobs at their normal speed; "Mousse" appears after 1 s with the same slow fade as the other animations (1.4 s), and stays about 0.8 s before the cross-fade.
- S5: "Yes!" first, "Nope, I am good for now" below.
- S8: the timer starts even if its end notification cannot be scheduled.
- S9b (0.7.5): after saving a reminder, "You are set up!" in the centre for about 3 s (tap to skip), then back to where the reminder was opened from (Home or Settings).
- Easing (0.7.6): every fade (screen changes, loading cross-fade, buttons, bubble grids) now uses the same ease-in-out curve as "Mousse": slow start, slow end. Durations unchanged.
- Settings (0.7.8): "Vibration" (was "Vibration at the end of the timer"); Sound and Vibration in bold. Daily reminders: "From 09:00 to 22:00" on one line, replacing "Starting at" and "Reminders stop at"; tapping a time opens an hour picker under the line (from 05:00–12:00, to 18:00–23:00).
- Mood tracker (0.7.8): dark berry #963F62 (white number) for days with at least 3 check-ins, light pink #EFA7BA (dark number) for 1 or 2; legend "At least 3 check-ins" / "1 or 2 check-ins"; the selected day has a white outline.
- Test tools (27 Nov): `showTestTools` is `true` for testing ("Reset the app" at the bottom of Settings). Set it back to `false` before the beta.
- S16 (0.7.7): Skip 16 px under the bubbles (32 px on S4).
- Settings (0.7.7): "Notifications" centred on the same line as its switch. Grouped in four cards, like the practice cards: Notifications (switch, Sound, Vibration); Daily reminders (frequency, "Starting at", "Reminders stop at"); One-off reminder; Beta feedback. "Reminders stop at" moved into the Daily reminders card, as it only applies to them; the "Quiet hours" heading is no longer shown.
- Fix (0.7.4): the timer stepper on S8 had been deleted by mistake in 0.7.1, which caused the error "Property 'Stepper' doesn't exist" after choosing a practice.

### Final screen specs (0.8.0, 28 Nov)

- One spacing scale on every screen (visible gaps): 16 px title → content, between blocks of a group and between cards; 32 px content → buttons and bubble → state bubbles; 24 px bubbles → Skip; 12 px between stacked buttons and between steps. In the code: titles have no bottom margin, texts use `styles.m0`, and gaps come from `<Gap h={...} />`.
- S0: welcome text in two short paragraphs. S00, S6, S8: step numbers in pink (14 Semi Bold).
- S0b and Settings: the four frequency options as a 2 x 2 grid of equal pills, 16 px text.
- S4, S16: Skip as a pink text link, as on S15. S15: same layout as the check-in, so the bubble stays at the same height.
- S6: intro line in pink. S9b: the saved date and time under "You are set up!".
- S17: "Thanks for recording!" as the title, then "It's consistency that matters!", then the question in Semi Bold above the buttons.
- S13: month view and legend in one card.
- Not applied: chevron on the S8a practice cards (declined).
- 0.8.3: after the reminder frequency (S0b), Continue goes to Home (S1) instead of the check-in. Selected option pills are no longer bold (the label wrapped in Settings); the pink fill and outline show the choice.
- 0.8.2: loading screen "Mousse" in the logo's style (serif Regular, pink #EFA7BA), fading in slowly over 2.4 s after 1 s; the loading screen lasts about 4.2 s.
- 0.8.1: S0b text "Choose how often you would like to receive reminders to check in with yourself. You can change this later in Settings." and "From … to …" as in Settings. S17: "Thanks for recording!" as the title, then one text in the body font: "It's consistency that matters! / Do you want to schedule another session?". Settings: Vibration setting removed; the app always vibrates when the timer ends with the app open; notifications vibrate according to the iPhone settings.

## Design (graphic chart of 25 Nov 2026)

- Background: vertical gradient #3A2B52 → #42323C → #3A2A20, with four soft organic berry blobs (radial gradients) that drift up and down by 40 px, sway slightly and grow by 6 % over an 18 s cycle. Still when "Reduce motion" is on.
- Shapes: bubbles and blobs are organic, slightly uneven outlines drawn with `react-native-svg`, from the chart's border-radius values (for example the main bubble 52% 48% 55% 45% / 50% 55% 45% 50%), filled with a radial gradient centred at 40 % / 35 %.
- Text #FBEFF2; accent #EFA7BA (links, secondary text); lines #7A4357.
- Main bubble: 220 px organic shape, radial gradient #B86A88 → #963F62 → #72294A, soft shadow, no ring. It grows by 10 % on the breath in (4 s) and returns on the breath out (6 s).
- Mood bubbles: 130 px (states, 2 x 2) and 96 px (emotions, 3 x 3), one organic shape and radial gradient per group: strong positive #74465A → #55324A, low positive #76495C → #56364A, low negative #684458 → #4C2F41, strong negative #864A66 → #5E3450.
- Buttons: 56 px pills. Primary: gradient #B0587A → #8F3A5E, text #FFF5F6. Secondary: 1 px outline #7A4357.
- Type: titles in a serif, Regular 24/32 (Newsreader in the chart; the app uses Georgia, built into iOS). The second phrase of a title, body and labels: system sans serif 16/24 (Inter in the chart). Card and section titles Semi Bold 16; small text 14 in the accent colour.
- Cards rgba(239,167,186,0.12), radius 16. Menu as rows with a divider line. Reminder picker with a pink band on the selected row.
- Timer running: 96 px numbers and Stop.
- Titles are centred; where a title has two phrases, the second starts on a new line (`\n` in `src/content.js`).
- Screens 08 to 12 and 15: the text block sits in the middle of the screen, slightly above the exact centre.
- Dates and times: 24-hour clock, "Fri 20 Nov, 08:30".
