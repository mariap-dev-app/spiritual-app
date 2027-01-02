// All texts and content of the app live in this file, so they can change
// (or be translated later) without touching the screens in App.js.
// Source: Notion "Finalise content (texts and audio)", content table and decisions of 22 Nov 2026.
// Lines marked [Placeholder] are temporary and need Maria's content.
// Titles: where a title has two phrases, \n starts the second phrase on a new line
// (the second phrase is shown smaller, as in the graphic chart).

// Settings for outside services. Leave a value empty to switch the service off.
export const CONFIG = {
  // PostHog project API key (starts with "phc_"). Empty = no analytics sent.
  posthogKey: '',
  posthogHost: 'https://eu.i.posthog.com',
  // Link to the beta feedback form (for example a Tally or Google Form). Empty = button shows a message.
  // Tally form "Mousse beta: your feedback", set on 5 Dec 2026 (replaces the Notion form of 27 Nov).
  feedbackUrl: 'https://tally.so/r/jeQ1A4', // no longer shown in the app (24 Dec, survey card removed)
  // Privacy policy (public Notion page), linked from Settings > About (24 Dec 2026)
  privacyUrl: 'https://flint-art-165.notion.site/Mousse-Privacy-policy-42fec6d3977a81f1bfc0e05675c6272a',
  // Test tools: "Test: remind me in 10 seconds" (S9a) and "Reset the app" (S12).
  // false for the beta build (decided 22 Nov 2026); set to true while testing.
  showTestTools: false, // false in the TestFlight build (5 Dec 2026); true only for local testing
};

// App name: still to confirm. Used in the welcome texts below.
export const APP_NAME = 'Mousse';

export const TEXTS = {
  welcomeTitle: `Welcome to ${APP_NAME}`, // 7 Dec (no exclamation mark)
  // Two paragraphs, split by a blank line (\n\n)
  welcomeBody: `Not everything that happens in life is in your hands, but how you respond often is. When things get busy, it's easy to forget this.\n\n${APP_NAME} is here to bring more mindfulness into each day, to help you stay aware of your feelings, and to gently support you with a practice that suits your mood and the time you have.\n\nGradually, these small pauses add up, so you're more likely to feel positive and balanced.`, // 28 Dec (Maria): last sentence in its own paragraph; 30 Dec: "a practice" (no "short"); 31 Dec: "Gradually," (was "Over time,", "time" was repeated)
  methodTitle: 'How it works',
  // 7 Dec: six steps (were four)
  methodSteps: [
    'A few times a day, a reminder invites you to check in and notice how you feel.',
    'Breathe in and out slowly, then tap the bubble that matches your state.',
    'The app suggests a couple of practices that are most relevant to your state and the time you have.',
    'Choose the practice that feels best to you in the moment. Each practice comes with a short explanation of how it works, behind the "i" next to its name.', // 2 Jan 2027 (Maria)
    'After the practice, record how you feel, so you can track your progress over time in your Mood tracker.', // 7 Dec (additional comment)
    'Repeat the process with the next reminder or whenever you need support.',
  ],
  welcomeButton: 'Continue',
  // 23 Dec (Maria): one screen after the welcome, the three benefits in separate cards appearing one by one
  benefitsTitle: `${APP_NAME} helps you`, // 2 Jan 2027 (Maria): each card completes the title (was "How Mousse can help") // Maria: "Key benefits or something"
  benefits: [ // 23 Dec (Maria), final wording
    'Get better at staying mindful throughout the day, with gentle reminders.',
    'Discover practices that suit any mood and the time you have.',
    'Understand why each practice works, so the habit is easier to keep.', // 2 Jan 2027 (Maria): replaces the mood tracker benefit (her Notion key benefit 4)
  ],

  permissionTitle: 'Allow notifications',
  permissionBody:
    'Mousse needs your permission to send notifications, so that it can remind you to check in. You can change this later in Settings.', // 7 Dec (additional comment)
  permissionAllow: 'Allow',
  permissionLater: 'Not now', // 2 Dec

  frequencyTitle: 'When would you like your reminders?', // 23 Dec (Maria): fits both random and set times (was 'How often you receive reminders')
  frequencyBody:
    "Each check-in reminder comes at a random time between the hours below. When you don't have time for a practice, you can also set a practice reminder later.",
  // S0b note under the options (1 Dec)
  frequencyNote:
    'We recommend starting with every 3 hours. Every session may vary between 1 minute and 15 minutes depending on your availability.',
  frequencyOptions: [
    { hours: 3, label: 'Every 3 hours' },
    { hours: 2, label: 'Every 2 hours' },
    { hours: 1, label: 'Every hour' },
    { hours: 0, label: 'No reminders' },
  ],
  // S0b line under the title (1 Dec)
  // 2 Dec: one line, which now also holds the recommendation (the separate note is no longer shown)
  checkinHow: `${APP_NAME} will send you one reminder in each period, at a surprise moment, so you check in with how you really feel. Every 3 hours is a good starting point.`, // 2 Dec (evening)
  frequencyContinue: 'Continue',
  // 23 Dec (Maria): choose between random reminders and set times (up to 5 a day).
  // Maria chose "Random times" / "Set times" (23 Dec).
  reminderModeRandom: 'Random times', // 23 Dec (Maria): short enough for the button
  reminderModeSet: 'Set times',
  setTimesNote: 'Choose up to 5 moments in your day when you can check in. Set reminders repeat daily.', // 24 Dec (Maria), Settings
  setTimesOnboarding: 'Choose up to 5 moments in your day when you can check in. Set reminders repeat daily.', // 24 Dec (Maria): onboarding line under "Set times"
  setTimesAdd: '+ Add a time',
  // 23 Dec (Maria): onboarding shows the default and a summary of what the person will get
  reminderRecommended: 'Recommended',
  reminderSummaryRandom: (every, from, to) => `You'll get a reminder at a random moment about ${every}, from ${from} to ${to}.`,
  reminderSummaryEvery: (h) => (h === 1 ? 'every hour' : `every ${h} hours`),
  reminderSummarySet: (times) => `You'll get a reminder every day at ${times}.`,
  reminderSummaryNone: "You won't get any check-in reminders.",
  setTimesRemove: 'Remove',

  reminderOpening: 'Slow down.\nYour emotions shape the way you see things.', // 23 Dec (Maria): short screen after tapping a reminder, slowly appearing; 28 Dec: second sentence on a new line; 30 Dec (Maria): new second sentence, says why to pause
  homeTap: 'Tap any bubble to check in', // 29 Dec (Maria): "bubble", no s (22 Dec: was "Tap the bubble to check in")
  // 7 Dec: spotlight on the main bubble, first Home after onboarding
  homeHintTitle: 'Your moment starts here',
  homeHintBody: 'Whenever you want to check in, tap any bubble. Try it now.', // 22 Dec (Maria), was "tap the bubble"
  homeHintClose: 'Not now',
  // 28 Dec (Maria): one-time pop-up on Home announcing the 1.1.0 features (people who already used the app)
  whatsNewTitle: `New in ${APP_NAME}`,
  whatsNewItems: [
    { lead: 'Journal:', text: "write freely whenever you like, and find the notes you wrote after your practices. It's in the Menu." },
    { lead: 'Set times for reminders:', text: 'choose the moments that suit you, in Settings.' },
  ],
  whatsNewClose: 'Close',
  // 2 Jan 2027 (Maria): "i" pop-up on the practice screen (drawing i-as-popup.png)
  infoTitle: 'Why it works',
  infoClose: 'Close',
  infoOpen: 'Why it works', // read aloud by VoiceOver for the "i" button
  menuLink: 'Menu',
  menuTitle: 'Menu',
  menuTracker: 'Mood tracker',
  menuJournaling: 'Journal', // 2 Dec
  menuVisionBoard: 'Inspiration board', // 2 Dec
  menuResources: 'Resources', // 7 Dec, coming after the beta
  madeBy: 'Made by MousseApp', // 8 Dec, bottom of Settings
  menuSettings: 'Settings',
  menuSoon: 'Coming soon', // 24 Dec: no more "beta" in the app (was 'Coming after the beta')

  checkInQuestion: 'Take a deep breath in.\nHow are you feeling?',
  afterQuestion: 'How are you feeling after the practice?',
  afterSkip: 'Skip',
  // S15 answers (1 Dec)
  afterBetter: 'A little more settled', // 2 Dec
  afterSame: 'The same',
  afterWorse: 'A little less settled', // 2 Dec
  // S15 note (2 Dec): saved with the check-in; shown in the mood tracker until the journal exists
  afterNotePlaceholder: 'You can write here a note about things you noticed or realised.', // 24 Dec: Journal mention removed until the Journal exists
  afterContinue: 'Save', // 7 Dec (was Continue)
  afterNoteLabel: 'Note',

  // Journal (28 Dec, texts from the drawing "Mousse Journal page")
  journalTitle: 'Journal',
  journalWrite: 'Write a new entry',
  journalFree: 'Free entry', // written on the Journal page, without a state
  journalMonthEmpty: 'No entries this month.',
  journalEmptyTitle: 'Your journal starts here',
  journalEmptyBody: 'Notes you add after a practice are kept on this page. You can also write whenever you like.',
  journalQuestion: 'What would you like to write down?',
  journalPlaceholder: 'Something you noticed, what helped, or how your day is going.',
  journalSave: 'Save',
  journalEdit: 'Edit',
  journalDelete: 'Delete this entry',
  journalDeleteTitle: 'Delete this entry?',
  journalDeleteBody: "You can't undo this.",
  journalDeleteCancel: 'Cancel',
  journalDeleteConfirm: 'Delete',
  journalLeaveTitle: 'Leave without saving?',
  journalLeaveBody: 'What you wrote will be lost.',
  journalLeaveStay: 'Keep writing',
  journalLeaveGo: 'Leave',

  specifyQuestion: 'Would you like to be more specific?', // 2 Dec
  specifySkip: 'Skip',

  answerNope: 'Not now', // 22 Dec (Maria, CTA consistency; was "No, I'm good for now")
  answerYes: 'Yes, please', // 2 Dec

  // S6: one intro line for all four groups, then the steps of one "under 1 min" practice
  quickIntro: "That's ok. You can practice later.\nHere is something you can do in the meantime.", // 2 Dec
  quickContinue: 'Continue', // no longer shown on S6 (22 Dec)
  quickHome: 'End this session', // S6, same as S17 (Maria, 22 Dec; was "Go back to Home")
  quickReminder: 'Set up a reminder for later', // S6, opens the reminder date and time (Maria, 22 Dec)

  thanksTitle: 'Thanks for checking in.', // S17 title (7 Dec, was "Thanks for recording!")
  thanksBody: "It's consistency that matters. Come back whenever you need a moment.", // 2 Dec (evening)
  anotherSessionAsk: 'Do you want a reminder for your next session?',
  endSession: 'End this session', // S17 (1 Dec)
  yes: 'Yes!',
  no: 'No',

  timeQuestion: 'How much time do you have?',
  timeUnder5: 'Under 5 min',
  time15: 'Around 15 min',

  optionsTitle: 'Choose a practice',
  optionsLine: 'Pick the one that speaks to you most right now.', // S8a (2 Dec, evening)

  timerLabel: 'Timer',
  timerStart: 'Start',
  timerStop: 'Stop',

  reminderTitle: 'Set up a reminder', // 2 Dec (evening)
  reminderSave: 'Save reminder',
  reminderSetTitle: 'All good.', // S9b, shown about 3 s after saving a reminder
  reminderCancel: 'Cancel',
  reminderCancelExisting: 'Delete reminder', // S9a when changing an existing reminder: removes it (22 Dec, was "Cancel reminder")
  reminderPast: 'Choose a date and time in the future.',
  // S9a quick choices (1 Dec)
  reminderIn30: 'In 30 min',
  reminderIn60: 'In 1 hour',
  reminderEvening: 'This evening (19:00)',
  reminderTomorrowEvening: 'Tomorrow evening (19:00)',
  reminderChooseTime: 'Choose a time',
  reminderSetLine: 'Reminder set for', // S9b: + "Fri 28 Nov, 19:00." (2 Dec)
  // Practice reminder notification (1 Dec); tapping it opens the check-in
  // 7 Dec: one line each, no title (iOS shows "Mousse" above the line)
  practiceNotificationTitle: '',
  practiceNotificationBody: 'Mousse is inviting you to take time for your practice.',
  reminderNotificationTitle: '',
  reminderNotificationBody: 'Mousse is inviting you to check in and notice how you feel.',
  timerNotificationTitle: 'Your practice time is finished', // 2 Dec
  timerNotificationBody: 'Tap to see how you are feeling now.', // 2 Dec
  notificationsBlocked:
    'Notifications are turned off for this app. You can turn them on in the iPhone Settings app, under Notifications.',

  // Settings (S12)
  settingsNotifications: 'Notifications',
  settingsOpenPhoneSettings: 'Open iPhone Settings',
  settingsFrequency: 'Check-in reminders',
  settingsFrequencyNote: 'One reminder in each period, at a surprise moment.',
  settingsOneOffNote: "One reminder you set yourself, when you can't practice right away.", // 22 Dec: US spelling as in the rest of the app
  settingsRepeatDaily: 'Repeat every day', // practice reminder (1 Dec)
  settingsAppearance: 'Appearance', // light-mode branch (1 Dec)
  lookTitle: 'Light or dark?', // S0c onboarding (7 Dec, was "Choose your look")
  lookBody: 'Choose what feels calmer to you. You can change it at any time in Settings.',
  settingsAppearanceNote: 'Automatic follows your iPhone setting.',
  appearanceSystem: 'Automatic',
  appearanceLight: 'Light',
  appearanceDark: 'Dark',
  settingsEveryDayAt: 'Every day at',
  settingsStartingAt: 'Starting at',
  settingsOneOff: 'Practice reminder',
  settingsOneOffNone: 'No practice reminder set.',
  settingsOneOffSet: 'Set up a practice reminder', // 22 Dec (was "Set a practice reminder")
  settingsOneOffChange: 'Change practice reminder',
  settingsQuiet: 'Quiet hours',
  settingsStopAt: 'Reminders stop at',
  settingsFrom: 'From', // Settings, daily reminders: "From 09:00 to 22:00"
  settingsTo: 'to',
  settingsSound: 'Sound',
  settingsBeta: 'Beta', // no longer shown (24 Dec)
  // 24 Dec 2026: Settings card that replaces the beta card
  settingsAbout: 'About',
  privacyButton: 'Privacy policy',
  notMedicalAdvice: `${APP_NAME} offers mindfulness practices. It is not medical advice and does not replace professional care.`, // same wording as the App Backlog row and the App Store text

  feedbackButton: 'Take the beta survey (4 min)', // 8 Dec (was "Send feedback"): clearly the survey, not TestFlight's Send Feedback
  feedbackNotSet: 'The feedback form is not set up yet.',

  trackerTitle: 'Mood tracker',
  consistentDay: 'At least 3 check-ins',
  inconsistentDay: '1 or 2 check-ins',
  noCheckin: 'No check-in on this day.',
};

// A consistent day = at least this many check-ins (decided 15 November 2026).
export const CONSISTENT_DAY_CHECKINS = 3;

// The four emotion groups, with 9 emotions each (one 3 x 3 grid).
// colors: bubble gradient (top-left to bottom-right) from the graphic chart of 25 Nov 2026.
// Questions and explanations: Notion table "Emotion groups (current, 2 Dec 2026)", as of 7 Dec 2026.
export const GROUPS = [
  {
    id: 'strongPositive',
    label: 'Strong positive',
    colors: ['#74465A', '#55324A'],
    emotions: [
      // 30 Dec (Maria): Excited -> Playful, Eager -> Optimistic (Notion 5.3 "Emotion groups")
      'Joyful', 'Playful', 'Enthusiastic', 'Inspired', 'Passionate',
      'Proud', 'Confident', 'Energised', 'Optimistic',
    ],
    explanation:
      'Strong positive emotions carry a lot of energy. This is a good moment to enjoy it fully, and to set an intention for what you want next in your life.', // 27 Dec (Maria)
    question: 'Would you like to make the most of it?', // 2 Dec
  },
  {
    id: 'lowPositive',
    label: 'Low positive',
    colors: ['#76495C', '#56364A'],
    emotions: [
      // 30 Dec (Maria): Peaceful -> Relieved, Serene -> Hopeful, At ease -> Loved
      'Calm', 'Relieved', 'Content', 'Relaxed', 'Grateful',
      'Hopeful', 'Loved', 'Secure', 'Fulfilled',
    ],
    explanation:
      'You feel calm and steady. If you focus on this state now, it can get easier to return to it after a difficult moment.', // 30 Dec (Maria)
    question: 'Would you like to anchor this feeling?', // 2 Dec; 31 Dec (Maria): shorter, "moment" was repeated
  },
  {
    id: 'lowNegative',
    label: 'Low negative',
    colors: ['#684458', '#4C2F41'],
    emotions: [
      // 22 Dec (Maria): order set so long words sit in big bubbles (Discouraged in Drained's old bubble)
      // 30 Dec (Maria): Tired -> Guilty
      'Sad', 'Guilty', 'Disappointed', 'Lonely', 'Bored',
      'Drained', 'Empty', 'Numb', 'Discouraged',
    ],
    explanation:
      "Low emotions are part of life. You don't need to change them right away: acknowledging them is the first step.",
    question: 'Would you like a little support right now?', // 16 Dec
  },
  {
    id: 'strongNegative',
    label: 'Strong negative',
    colors: ['#864A66', '#5E3450'],
    emotions: [
      // 22 Dec: Overwhelmed moved out of the centre into a big bubble
      'Angry', 'Anxious', 'Stressed', 'Frustrated', 'Afraid',
      // 30 Dec (Maria): Irritated -> Hurt
      'Overwhelmed', 'Hurt', 'Restless', 'Jealous',
    ],
    explanation:
      'Strong emotions can feel like a lot at first. Accepting them and gently focusing on them in your body can bring more ease.', // 16 Dec
    question: 'Would you like to soften this feeling a little?', // 16 Dec
  },
];

// 27 Dec 2026: 9 new techniques added from the Notion tab "Go techniques: draft steps" (Maria OK 27 Dec).
// Approved techniques (16 Dec 2026): from the Notion database "Approved techniques" (5.2),
// reworked by Maria on 15 Dec. Each group and duration has its own steps.
// under1 = under 1 min (quick practice, S6); under5 = 2 to 5 min ("Under 5 min" on S7);
// under15 = 6 to 15 min ("Around 15 min" on S7). `note` = an unnumbered line shown under the steps.
export const TECHNIQUES = {
  "strongPositive": {
    "under1": [
      {
        "name": "Notice what you are grateful for",
        "by": "Martin Seligman",
        "steps": [
          "Name one thing you feel grateful for right now.",
          "Reflect on why it matters to you.",
          "If you have time, think of another thing to be grateful for."
        ]
      },
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Think of someone you care about.",
          "Wish them love and happiness.",
          "Repeat with as many people as you feel inspired to."
        ]
      },
      {
        "name": "Feel happiness in your body",
        "by": "Rick Hanson",
        "steps": [
          "Focus on this moment that you are enjoying.",
          "Notice where the positive feeling sits in your body.",
          "Let the feeling spread through your body and settle in."
        ]
      }
    ],
    "under5": [
      {
        "name": "Notice what you are grateful for",
        "by": "Martin Seligman",
        "steps": [
          "Name one thing you feel grateful for right now.",
          "Reflect on why it matters to you.",
          "Think of 4 more things that bring you joy."
        ]
      },
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Silently repeat several times: \"May my happiness and ease multiply.\"",
          "Think of someone you care about, and wish them the same.",
          "Extend the same wish to another person who comes to mind."
        ]
      },
      {
        "name": "Write a gratitude list",
        "by": "Martin Seligman",
        "steps": [
          "Write down 3 things you love about your life and why they matter to you.",
          "Write down another thing you intend to have and why.",
          "When you are finished, read your list slowly, feeling grateful for what you have and for what you're moving towards."
        ]
      },
      {
        "name": "Feel happiness in your body",
        "by": "Rick Hanson",
        "steps": [
          "Focus on this moment that you are enjoying.",
          "Notice where the positive feeling sits in your body.",
          "Let the feeling spread through your body and settle in."
        ]
      },
      {
        "name": "Imagine your future self",
        "by": "Joe Dispenza",
        "steps": [
          "Sit, close your eyes and take a few slow breaths.",
          "Picture the person you want to become, living the life you want.",
          "Feel gratitude and joy now, as if it had already happened.",
          "Stay with this for a few minutes, then open your eyes."
        ]
      },
      {
        "name": "Write about your future self",
        "by": "Nicole LePera",
        "steps": [
          "Choose one small habit or quality your future self has.",
          "Write one way you will practise it today: \"Today I will...\"",
          "Write how you would like to feel as you do it.",
          "Write why you are grateful for the chance to make this change."
        ]
      }
    ],
    "under15": [
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Silently repeat several times: \"May my happiness and ease multiply.\"",
          "Think of someone you care about, and wish them the same.",
          "Extend the same wish to another person who comes to mind.",
          "Repeat with as many people as you like.",
          "Stay with this deep sense of love inside you for several minutes."
        ]
      },
      {
        "name": "Write a gratitude list",
        "by": "Martin Seligman",
        "steps": [
          "Write down 5 things you love about your life and why they matter to you.",
          "Write down 2 other things you intend to have and why.",
          "When you are finished, read your list slowly, feeling grateful for what you have and for what you're moving towards."
        ]
      },
      {
        "name": "Imagine your future self",
        "by": "Joe Dispenza",
        "steps": [
          "Sit comfortably, close your eyes and slow down your breath.",
          "Let go of your usual thoughts, worries and plans for a moment.",
          "Picture the person you intend to become: how you think, act and feel.",
          "Feel gratitude and joy now, as if this future had already happened.",
          "Stay with this gratitude and joy for several minutes, and let your body take it in.",
          "Before you open your eyes, think of one way to live as this person today."
        ]
      },
      {
        "name": "Write about your future self",
        "by": "Nicole LePera",
        "steps": [
          "Choose one habit or quality your future self has.",
          "Write one way you will practise it today: \"Today I will...\"",
          "Write when in your day you will do it.",
          "Write how you would like to feel as you do it.",
          "Write why you are grateful for the chance to make this change."
        ]
      }
    ]
  },
  "lowPositive": {
    "under1": [
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Think of someone you care about.",
          "Wish them love and happiness.",
          "Repeat with as many people as you feel inspired to."
        ]
      },
      {
        "name": "Notice what you are grateful for",
        "by": "Martin Seligman",
        "steps": [
          "Name one thing you feel grateful for right now.",
          "Reflect on why it matters to you.",
          "If you have time, think of another thing to be grateful for."
        ]
      },
      {
        "name": "Feel happiness in your body",
        "by": "Rick Hanson",
        "steps": [
          "Focus on this moment and how comfortable you feel.",
          "Notice where the positive feeling sits in your body.",
          "Let the feeling spread through your body and settle in."
        ]
      }
    ],
    "under5": [
      {
        "name": "Write a gratitude list",
        "by": "Martin Seligman",
        "steps": [
          "Write down 3 things you enjoyed today or yesterday.",
          "Write down another thing you intend to have or experience and why.",
          "When you are finished, read your list slowly, feeling grateful for what you have and for what you're moving towards."
        ]
      },
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Silently repeat several times: \"May my happiness and ease multiply.\"",
          "Think of someone you care about, and wish them the same.",
          "Extend the same wish to another person who comes to mind."
        ]
      },
      {
        "name": "Feel happiness in your body",
        "by": "Rick Hanson",
        "steps": [
          "Focus on this moment and how comfortable you feel.",
          "Notice where the positive feeling sits in your body.",
          "Let the feeling spread through your body and settle in."
        ]
      },
      {
        "name": "Pause and widen your attention",
        "by": "Mark Williams; Zindel Segal; John Teasdale",
        "steps": [
          "Sit upright and close your eyes if that feels comfortable.",
          "For about a minute, notice what is here: your thoughts, feelings and body sensations, without changing them.",
          "For the next minute, gather your attention on your breath, following each inhale and exhale.",
          "For the last minute, widen your attention to your whole body, including your posture and face.",
          "Open your eyes and carry this wider awareness into the next moment."
        ]
      },
      {
        "name": "Write about your future self",
        "by": "Nicole LePera",
        "steps": [
          "Choose one small habit or quality your future self has.",
          "Write one way you will practise it today: \"Today I will...\"",
          "Write how you would like to feel as you do it.",
          "Write why you are grateful for the chance to make this change."
        ]
      }
    ],
    "under15": [
      {
        "name": "Write a gratitude list",
        "by": "Martin Seligman",
        "steps": [
          "Write down 5 things you enjoyed today or yesterday.",
          "Write down 2 other things you intend to have or experience and why.",
          "When you are finished, read your list slowly, feeling grateful for what you have and for what you're moving towards."
        ]
      },
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Silently repeat several times: \"May my happiness and ease multiply.\"",
          "Think of someone you care about, and wish them the same.",
          "Extend the same wish to another person who comes to mind.",
          "Repeat with as many people as you like.",
          "Stay with this deep sense of love inside you for several minutes."
        ]
      },
      {
        "name": "Write about your future self",
        "by": "Nicole LePera",
        "steps": [
          "Choose one habit or quality your future self has.",
          "Write one way you will practise it today: \"Today I will...\"",
          "Write when in your day you will do it.",
          "Write how you would like to feel as you do it.",
          "Write why you are grateful for the chance to make this change."
        ]
      }
    ]
  },
  "lowNegative": {
    "under1": [
      {
        "name": "Allow yourself to do nothing",
        "by": "Fabrice Midal",
        "steps": [
          "Notice what you are feeling right now.",
          "Give yourself a few quiet moments, with nothing to do.",
          "Stay here for a couple of moments, without needing to feel differently."
        ]
      },
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Repeat silently: \"May I be safe, happy and at ease.\"",
          "Stay with this feeling of love and support for yourself as you continue your day."
        ]
      },
      {
        "name": "Accept your difficult emotions",
        "by": "Kristin Neff",
        "steps": [
          "Acknowledge and name the negative feeling in this moment.",
          "Remind yourself that difficult feelings are part of life.",
          "Repeat during the day whenever you need it."
        ]
      },
      {
        "name": "Question your negative thoughts",
        "by": "Byron Katie",
        "steps": [
          "Name one negative thought that disturbs you in the moment.",
          "Challenge it and ask yourself if you know for sure that it is true.",
          "Think of one piece of evidence, no matter how small, that a better outcome or conclusion is possible."
        ]
      },
      {
        "name": "Bring attention to your body",
        "by": "Jon Kabat-Zinn",
        "steps": [
          "Actively move your fingers and wrists.",
          "Focus on your hands for several moments and notice the warmth or tingling in them.",
          "Stay with this feeling as you continue your day."
        ]
      },
      {
        "name": "Notice what you can appreciate",
        "by": "Martin Seligman",
        "steps": [
          "Find one thing around you that you appreciate right now, however small.",
          "Notice why it matters to you.",
          "If you have time, find another thing to be grateful for."
        ]
      },
      {
        "name": "Focus on a calming word",
        "by": "Herbert Benson",
        "steps": [
          "Choose a word or short phrase that describes what you need right now, such as \"peace\" or \"calm\".",
          "Repeat it silently for several moments, and notice how it feels.",
          "Come back to it whenever you need during the day."
        ]
      },
      {
        "name": "Name what you feel",
        "by": "Dan Siegel",
        "steps": [
          "Pause and notice what is going on inside you.",
          "Name the emotion in one or two words: \"this is sadness\", \"this is disappointment\".",
          "Take a breath and notice if the intensity has shifted."
        ]
      }
    ],
    "under5": [
      {
        "name": "Allow yourself to do nothing",
        "by": "Fabrice Midal",
        "steps": [
          "Notice what you are feeling right now.",
          "Give yourself a few quiet moments, with nothing to do.",
          "Stay here for several minutes, without needing to feel differently."
        ]
      },
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Silently repeat several times: \"May I be safe, happy and at ease.\"",
          "Think of someone you care about, and wish them the same.",
          "Extend the same wish to another person who comes to mind."
        ]
      },
      {
        "name": "Question your negative thoughts",
        "by": "Byron Katie",
        "steps": [
          "Name and write down one negative thought that disturbs you in the moment.",
          "Ask yourself 3 questions: Can I know for certain that it is true? How do I react when I believe it? How would I feel if the opposite were true?",
          "Write down at least one piece of evidence that the opposite might also be true."
        ]
      },
      {
        "name": "Bring attention to your body",
        "by": "Jon Kabat-Zinn",
        "steps": [
          "Sit or lie down.",
          "Close your eyes if that feels comfortable, and bring your attention to your body.",
          "Find one area that feels tense or painful.",
          "Focus on it for a while without any judgement and relax it as much as possible."
        ]
      },
      {
        "name": "Notice what you can appreciate",
        "by": "Martin Seligman",
        "steps": [
          "Find one thing around you that you appreciate right now, however small.",
          "Notice why it matters to you.",
          "Think of 4 more things you appreciate."
        ]
      },
      {
        "name": "Observe difficult feelings in your body",
        "by": "Pema Chödrön",
        "steps": [
          "Pause, and notice where the negative emotion sits in your body.",
          "Breathe in and out while you stay with the physical sensation, without trying to change it.",
          "Let the feeling pass in its own time, without adding a story about it."
        ]
      },
      {
        "name": "Focus on a calming word",
        "by": "Herbert Benson",
        "steps": [
          "Choose a word or short phrase that describes what you need right now, such as \"peace\" or \"calm\".",
          "Repeat it silently for several minutes, and notice how it feels.",
          "If related words come to mind, welcome them too.",
          "Come back to it whenever you need during the day."
        ]
      },
      {
        "name": "Pause and widen your attention",
        "by": "Mark Williams; Zindel Segal; John Teasdale",
        "steps": [
          "Sit upright and close your eyes if that feels comfortable.",
          "For about a minute, notice what is here: your thoughts, feelings and body sensations, without changing them.",
          "For the next minute, gather your attention on your breath, following each inhale and exhale.",
          "For the last minute, widen your attention to your whole body, including your posture and face.",
          "Open your eyes and carry this wider awareness into the next moment."
        ]
      }
    ],
    "under15": [
      {
        "name": "Send kindness to yourself and others",
        "by": "Sharon Salzberg",
        "steps": [
          "Silently repeat several times: \"May I be safe, happy and at ease.\"",
          "Think of someone you care about, and wish them the same.",
          "Extend the same wish to another person who comes to mind."
        ]
      },
      {
        "name": "Question your negative thoughts",
        "by": "Byron Katie",
        "steps": [
          "Name and write down one negative thought that disturbs you in the moment.",
          "Ask yourself 3 questions: Can I know for certain that it is true? How do I react when I believe it? How would I feel if the opposite were true?",
          "Write down at least one piece of evidence that the opposite might also be true.",
          "Repeat with 2 more thoughts."
        ]
      },
      {
        "name": "Bring attention to your body",
        "by": "Jon Kabat-Zinn",
        "steps": [
          "Sit or lie down.",
          "Close your eyes if that feels comfortable, and bring your attention to your body.",
          "Move your attention slowly, one area at a time, from your feet upwards.",
          "If an area feels tense or painful, stay with it a bit longer without any judgement and relax it as much as possible.",
          "Scan your whole body, then open your eyes slowly."
        ]
      },
      {
        "name": "Observe difficult feelings in your body",
        "by": "Pema Chödrön",
        "steps": [
          "Pause, and notice where the emotion sits in your body.",
          "Breathe in and out while you stay with the physical sensation, without trying to change it.",
          "Let the feeling pass in its own time, without adding a story about it."
        ]
      },
      {
        "name": "Talk your body into calm",
        "by": "Johannes Heinrich Schultz",
        "steps": [
          "Sit or lie down, and close your eyes if that feels comfortable.",
          "Silently repeat \"My arms are heavy\" several times, while noticing your arms.",
          "Repeat \"My arms are warm\", and notice any warmth.",
          "Repeat \"My breathing is calm\", and let it settle on its own.",
          "To finish, bend and stretch your arms, take a deep breath and open your eyes."
        ]
      },
      {
        "name": "Write freely about your feelings",
        "by": "James Pennebaker",
        "steps": [
          "Find a quiet place and sit with a piece of paper and a pen.",
          "Write about your deepest thoughts and feelings about something difficult on your mind.",
          "Keep going without stopping, and don't worry about spelling, grammar or style.",
          "Stop whenever you like, especially if it feels like too much. The text is only for you: keep it or throw it away."
        ]
      }
    ]
  },
  "strongNegative": {
    "under1": [
      {
        "name": "Practice calming breath",
        "by": "Andrew Huberman",
        "steps": [
          "Breathe in through your nose.",
          "Take a second breath in, deeper, to fill your lungs fully.",
          "Breathe out slowly through your mouth, letting all the air out.",
          "Repeat 5 times."
        ],
        "note": "Stop and return to normal breathing if you feel dizzy."
      },
      {
        "name": "Bring attention to your body",
        "by": "Jon Kabat-Zinn",
        "steps": [
          "Actively move your fingers and wrists.",
          "Focus on your hands for several moments and notice the warmth or tingling in them.",
          "Stay with this feeling as you continue your day."
        ]
      },
      {
        "name": "Slow down your breath and movements",
        "by": "Thich Nhat Hanh",
        "steps": [
          "Stand or sit, and take a moment to breathe.",
          "Intentionally slow down your movements and your breath.",
          "Continue your day at a slower pace."
        ]
      },
      {
        "name": "Relax your shoulders and chest",
        "by": "Michael Singer",
        "steps": [
          "Allow your shoulders to drop.",
          "Open your chest and let your breath move through it.",
          "Release any tension in your shoulders, chest, and back."
        ]
      },
      {
        "name": "Ask yourself if you can let go",
        "by": "Hale Dwoskin",
        "steps": [
          "Notice what you are feeling right now, and welcome it as best you can.",
          "Ask yourself: \"Can I loosen my grip on this feeling, even a little?\"",
          "Then ask: \"Am I ready to do it now?\" Any honest answer is fine, even \"no\".",
          "Check how you feel, and repeat the questions if the emotion is still strong."
        ]
      },
      {
        "name": "Focus on a calming word",
        "by": "Herbert Benson",
        "steps": [
          "Choose a word or short phrase that describes what you need right now, such as \"peace\" or \"calm\".",
          "Repeat it silently for several moments, and notice how it feels.",
          "Come back to it whenever you need during the day."
        ]
      },
      {
        "name": "Name what you feel",
        "by": "Dan Siegel",
        "steps": [
          "Pause and notice what is going on inside you.",
          "Name the emotion in one or two words: \"this is anger\", \"this is fear\".",
          "Take a breath and notice if the intensity has shifted."
        ]
      },
      {
        "name": "Tense and release your muscles",
        "by": "Edmund Jacobson",
        "steps": [
          "Make tight fists for 5 seconds, then let go.",
          "Lift your shoulders to your ears for 5 seconds, then drop them.",
          "Scrunch your face for 5 seconds, then relax it and notice the difference."
        ],
        "note": "Skip any area that hurts."
      }
    ],
    "under5": [
      {
        "name": "Practice calming breath",
        "by": "Andrew Huberman",
        "steps": [
          "Breathe in through your nose.",
          "Take a second breath in, deeper, to fill your lungs fully.",
          "Breathe out slowly through your mouth, letting all the air out.",
          "Continue for about 5 minutes."
        ],
        "note": "Stop and return to normal breathing if you feel dizzy."
      },
      {
        "name": "Bring attention to your body",
        "by": "Jon Kabat-Zinn",
        "steps": [
          "Sit or lie down.",
          "Close your eyes if that feels comfortable, and bring your attention to your body.",
          "Find one area that feels tense or painful.",
          "Focus on it for a while without any judgement and relax it as much as possible."
        ]
      },
      {
        "name": "Slow down your breath and movements",
        "by": "Thich Nhat Hanh",
        "steps": [
          "Stand or sit, and take a moment to breathe.",
          "Intentionally slow down your movements and your breath.",
          "For the next several minutes, do what you need to do while focusing on being slow."
        ]
      },
      {
        "name": "Relax your shoulders and chest",
        "by": "Michael Singer",
        "steps": [
          "Allow your shoulders to drop.",
          "Open your chest and let your breath move through it.",
          "Take several minutes to gradually release any tension in your shoulders, chest, and back."
        ]
      },
      {
        "name": "Observe difficult feelings in your body",
        "by": "Pema Chödrön",
        "steps": [
          "Pause, and notice where the negative emotion sits in your body.",
          "Breathe in and out while you stay with the physical sensation, without trying to change it.",
          "Let the feeling pass in its own time, without adding a story about it."
        ]
      },
      {
        "name": "Focus on a calming word",
        "by": "Herbert Benson",
        "steps": [
          "Choose a word or short phrase that describes what you need right now, such as \"peace\" or \"calm\".",
          "Repeat it silently for several minutes, and notice how it feels.",
          "If related words come to mind, welcome them too.",
          "Come back to it whenever you need during the day."
        ]
      },
      {
        "name": "Pause and widen your attention",
        "by": "Mark Williams; Zindel Segal; John Teasdale",
        "steps": [
          "Sit upright and close your eyes if that feels comfortable.",
          "For about a minute, notice what is here: your thoughts, feelings and body sensations, without changing them.",
          "For the next minute, gather your attention on your breath, following each inhale and exhale.",
          "For the last minute, widen your attention to your whole body, including your posture and face.",
          "Open your eyes and carry this wider awareness into the next moment."
        ]
      },
      {
        "name": "Tense and release your muscles",
        "by": "Edmund Jacobson",
        "steps": [
          "Sit or lie down comfortably.",
          "Make tight fists for 5 seconds, then let go and notice the difference for about 10 seconds. Repeat once.",
          "Lift your shoulders to your ears for 5 seconds, then drop them and notice the difference for about 10 seconds. Repeat once.",
          "Scrunch your face for 5 seconds, then relax it and notice the difference for about 10 seconds. Repeat once."
        ],
        "note": "Skip any area that hurts."
      }
    ],
    "under15": [
      {
        "name": "Bring attention to your body",
        "by": "Jon Kabat-Zinn",
        "steps": [
          "Sit or lie down.",
          "Close your eyes if that feels comfortable, and bring your attention to your body.",
          "Move your attention slowly, one area at a time, from your feet upwards.",
          "If an area feels tense or painful, stay with it a bit longer without any judgement and relax it as much as possible.",
          "Scan your whole body, then open your eyes slowly."
        ]
      },
      {
        "name": "Observe difficult feelings in your body",
        "by": "Pema Chödrön",
        "steps": [
          "Pause, and notice where the emotion sits in your body.",
          "Breathe in and out while you stay with the physical sensation, without trying to change it.",
          "Let the feeling pass in its own time, without adding a story about it."
        ]
      },
      {
        "name": "Talk your body into calm",
        "by": "Johannes Heinrich Schultz",
        "steps": [
          "Sit or lie down, and close your eyes if that feels comfortable.",
          "Silently repeat \"My arms are heavy\" several times, while noticing your arms.",
          "Repeat \"My arms are warm\", and notice any warmth.",
          "Repeat \"My breathing is calm\", and let it settle on its own.",
          "To finish, bend and stretch your arms, take a deep breath and open your eyes."
        ]
      },
      {
        "name": "Tense and release your muscles",
        "by": "Edmund Jacobson",
        "steps": [
          "Sit or lie down comfortably.",
          "Start with your feet: tense the muscles for about 5 seconds.",
          "Release them all at once, and notice the difference for about 10 seconds.",
          "Move up through your body in the same way: legs, belly, hands, arms, shoulders, then face.",
          "Finish by noticing how relaxed your whole body feels."
        ],
        "note": "Skip any area that hurts."
      },
      {
        "name": "Write freely about your feelings",
        "by": "James Pennebaker",
        "steps": [
          "Find a quiet place and sit with a piece of paper and a pen.",
          "Write about your deepest thoughts and feelings about something difficult on your mind.",
          "Keep going without stopping, and don't worry about spelling, grammar or style.",
          "Stop whenever you like, especially if it feels like too much. The text is only for you: keep it or throw it away."
        ]
      }
    ]
  }
};

// 27 Dec 2026 (Maria): techniques renamed in Notion ("Used techniques with steps").
// Check-ins saved before then keep the old name on the phone, so the mood tracker
// shows the new name instead.
// 27 Dec 2026 (Maria): the two practices proposed together must come from two different categories.
// Categories from the Category column of the Notion table "Techniques by author" (matched by author and technique).
// Edit a category here if it changes in Notion.
export const TECHNIQUE_CATEGORIES = {
  'Accept your difficult emotions': 'Acceptance/ feeling the feelings',
  'Allow yourself to do nothing': 'Acceptance/ feeling the feelings',
  'Ask yourself if you can let go': 'Acceptance/ feeling the feelings',
  'Name what you feel': 'Acceptance/ feeling the feelings',
  'Observe difficult feelings in your body': 'Acceptance/ feeling the feelings',
  'Slow down your breath and movements': 'Acceptance/ feeling the feelings',
  'Bring attention to your body': 'Body scan/ Body relaxation',
  'Feel happiness in your body': 'Body scan/ Body relaxation',
  'Relax your shoulders and chest': 'Body scan/ Body relaxation',
  'Talk your body into calm': 'Body scan/ Body relaxation',
  'Tense and release your muscles': 'Body scan/ Body relaxation',
  'Focus on a calming word': 'No-thought/ stillness', // 27 Dec (Maria)
  'Practice calming breath': 'Breathing',
  'Imagine your future self': 'Gratitude',
  'Notice what you are grateful for': 'Gratitude',
  'Notice what you can appreciate': 'Gratitude',
  'Write a gratitude list': 'Gratitude',
  'Pause and widen your attention': 'Guided meditation',
  'Write about your future self': 'Journaling',
  'Write freely about your feelings': 'Journaling',
  'Question your negative thoughts': 'Positive reframe',
  'Send kindness to yourself and others': 'Sending love',
};

// 2 Jan 2027 (Maria): "i" next to the practice name on the practice screen opens a pop-up
// "Why it works" with this text. Copied word for word from the Notion database "Approved techniques",
// view "Used techniques with steps", column "Information about the technique aka i" (read again 2 Jan 2027, 17:30 Paris, after Maria's updates).
// One text per emotion group and practice. Edit in Notion first, then copy here.
export const TECHNIQUE_INFO = {
  strongPositive: {
    'Feel happiness in your body': "Feeling a positive emotion in your body makes it easier to come back to, even when nothing special is happening. Gradually, it becomes part of who you are rather than a passing sensation.",
    'Imagine your future self': "Picturing your desired self while feeling strong positive emotions gives you more confidence that you can become it. You also see more possibilities to get where you want to be.",
    'Notice what you are grateful for': "Focusing on what you're grateful for helps you notice more pleasant things in other areas of your life. Over time, this makes your outlook more positive.",
    'Send kindness to yourself and others': "When you feel fulfilled, thinking of someone with kindness makes you feel more connected to them and to other people. This increases your sense of love and belonging.",
    'Write a gratitude list': "Writing down what you're grateful for, and why, focuses you on these things and on how they make you feel. It then becomes easier to see similar things in other areas of your life. Writing down something you intend to have keeps it in your mind, so you notice more opportunities to actually get it.",
    'Write about your future self': "Writing about your future self while feeling strong positive emotions helps you clarify your intentions and feel more confident about getting there.",
  },
  lowPositive: {
    'Feel happiness in your body': "Feeling a positive emotion in your body makes it easier to come back to, even when nothing special is happening. Gradually, it becomes part of who you are rather than a passing sensation.",
    'Notice what you are grateful for': "Focusing on what you're grateful for helps you notice more pleasant things in other areas of your life. Over time, this makes your outlook more positive.",
    'Pause and widen your attention': "Moving your attention from your thoughts to your breath, then to your whole body, brings you fully into the present moment. This lets you notice your calm and enjoy it for longer.",
    'Send kindness to yourself and others': "When you feel fulfilled, thinking of someone with kindness makes you feel more connected to them and to other people. This increases your sense of love and belonging.",
    'Write a gratitude list': "Writing down what you're grateful for, and why, focuses you on these things and on how they make you feel. It then becomes easier to see similar things in other areas of your life. Writing down something you intend to have keeps it in your mind, so you notice more opportunities to actually get it.",
    'Write about your future self': "Writing about your future self while feeling positive emotions helps you clarify your intentions and feel more confident about getting there.",
  },
  lowNegative: {
    'Accept your difficult emotions': "Resisting or justifying a negative emotion can leave you even more tense and exhausted. Gently accepting it as it is helps it pass and brings your energy back.",
    'Allow yourself to do nothing': "Resisting or justifying a negative emotion can leave you even more tense and exhausted. Gently accepting it as it is helps it pass and brings your energy back.",
    'Bring attention to your body': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily.",
    'Focus on a calming word': "Choosing the word you need most, like \"peace\" or \"calm\", shows you what matters to you right now and helps you stop spiralling. Repeating it calmly gives your mind a single thing to rest on, so your body can move out of stress.",
    'Name what you feel': "Putting a feeling into words calms the brain's alarm centre. The more specific you are, the quicker your mind settles.",
    'Notice what you can appreciate': "Focusing on what you can appreciate right now helps you notice even more pleasant things in other areas of your life. Over time, this makes your outlook more positive.",
    'Observe difficult feelings in your body': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily. The heavier the feeling, the longer it might take to go away.",
    'Pause and widen your attention': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily.",
    'Question your negative thoughts': "Past negative experiences can make you see new situations in the same way. Pausing to challenge your perspective opens your mind to other possibilities, so your mood and reaction can shift.",
    'Send kindness to yourself and others': "Talking to yourself in a gentle, loving way helps you calm down and feel lighter. Once you're more fulfilled, sending love and kindness to others multiplies this feeling inside you.",
    'Talk your body into calm': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily.",
    'Write freely about your feelings': "Putting your thoughts on paper can stop your brain from overthinking the situation. It also clarifies your understanding and your intentions to move forward.",
  },
  strongNegative: {
    'Ask yourself if you can let go': "Fighting a strong feeling keeps your body tense. Welcoming it first, then asking if you can let it go, brings you back a sense of control and signals your brain that it has a choice.",
    'Bring attention to your body': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily.",
    'Focus on a calming word': "Choosing the word you need most, like \"peace\" or \"calm\", shows you what matters to you right now and helps you stop spiralling. Repeating it calmly gives your mind a single thing to rest on, so your body can move out of stress.",
    'Name what you feel': "Putting a feeling into words calms the brain's alarm centre. The more specific you are, the quicker your mind stops panicking and settles.",
    'Observe difficult feelings in your body': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily. The heavier the feeling, the longer it might take to go away.",
    'Pause and widen your attention': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily.",
    'Practice calming breath': "Your heart naturally slows a little each time you breathe out. This sends your brain the signal that all is fine and helps it calm down.",
    'Relax your shoulders and chest': "Relaxing as much as you can releases the sense of urgency and signals to your brain that you are safe. Staying with this feeling lets you choose better thoughts and actions.",
    'Slow down your breath and movements': "Slowing down as much as you can releases the sense of urgency and signals to your brain that you are safe. Staying with this feeling lets you choose better thoughts and actions.",
    'Talk your body into calm': "Moving your attention from your thoughts to the sensations in your body stops feeding the negative emotion. This lets it pass more easily.",
    'Tense and release your muscles': "Tensing and releasing your muscles focuses your attention on your body, so your mind can pause and turn off its alarm. Afterwards, you can feel calmer and make better decisions.",
    'Write freely about your feelings': "Putting your thoughts on paper can stop your brain from overthinking the situation. It also clarifies your understanding and your intentions to move forward.",
  },
};

export const RENAMED_TECHNIQUES = {
  'Notice things you are grateful for': 'Notice what you are grateful for',
  'Notice things you can appreciate': 'Notice what you can appreciate',
  'Send loving kindness to yourself and others': 'Send kindness to yourself and others',
  'Notice where your happiness lives in the body': 'Feel happiness in your body',
  'Accept your negative emotions as part of life': 'Accept your difficult emotions',
  'Reframe your negative thoughts': 'Question your negative thoughts',
  'Notice your body, one part at a time': 'Bring attention to your body',
  'Observe the difficult feelings in your body': 'Observe difficult feelings in your body',
  'Relax your shoulders and chest area': 'Relax your shoulders and chest',
};

// Default timer length (minutes) for each choice on S7.
// The user can adjust it on S8.
export const DEFAULT_MINUTES = { under5: 5, under15: 15 };
