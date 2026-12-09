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
  feedbackUrl: 'https://tally.so/r/jeQ1A4',
  // Test tools: "Test: remind me in 10 seconds" (S9a) and "Reset the app" (S12).
  // false for the beta build (decided 22 Nov 2026); set to true while testing.
  showTestTools: false, // false in the TestFlight build (5 Dec 2026); true only for local testing
};

// App name: still to confirm. Used in the welcome texts below.
export const APP_NAME = 'Mousse';

export const TEXTS = {
  welcomeTitle: `Welcome to ${APP_NAME}`, // 7 Dec (no exclamation mark)
  // Two paragraphs, split by a blank line (\n\n)
  welcomeBody: `You cannot control everything that happens, but you can choose your attitude and how you respond. When life gets in the way, it is easy to forget this.\n\n${APP_NAME} is here to bring more mindfulness into each day, to help you stay aware of your feelings, and to gently support your state with a short technique whenever you need one.`, // 7 Dec (additional comment)
  methodTitle: 'How it works',
  // 7 Dec: six steps (were four)
  methodSteps: [
    'A few times a day, a reminder invites you to check in and notice how you feel.',
    'Breathe in and out slowly, then tap the bubble that matches your state.',
    'The app suggests a couple of practices that are most relevant to your state and the time you have.',
    'Choose the practice that feels best to you in the moment.',
    'After the practice, record how you feel, so you can track your progress over time in your Mood tracker.', // 7 Dec (additional comment)
    'Repeat the process with the next reminder or whenever you need support.',
  ],
  welcomeButton: 'Continue',

  permissionTitle: 'Allow notifications',
  permissionBody:
    'Mousse needs your permission to send notifications, so that it can remind you to check in. You can change this later in Settings.', // 7 Dec (additional comment)
  permissionAllow: 'Allow',
  permissionLater: 'Not now', // 2 Dec

  frequencyTitle: 'How often you receive reminders', // 2 Dec (evening)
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

  homeTap: 'Tap the bubble to check in',
  // 7 Dec: spotlight on the main bubble, first Home after onboarding
  homeHintTitle: 'Your moment starts here',
  homeHintBody: 'Whenever you want to check in, tap the bubble. Try it now.',
  homeHintClose: 'Not now',
  menuLink: 'Menu',
  menuTitle: 'Menu',
  menuTracker: 'Mood tracker',
  menuJournaling: 'Journal', // 2 Dec
  menuVisionBoard: 'Inspiration board', // 2 Dec
  menuResources: 'Resources', // 7 Dec, coming after the beta
  madeBy: 'Made by MousseApp', // 8 Dec, bottom of Settings
  menuSettings: 'Settings',
  menuSoon: 'Coming after the beta',

  checkInQuestion: 'Take a deep breath in.\nHow are you feeling?',
  afterQuestion: 'How are you feeling after the practice?',
  afterSkip: 'Skip',
  // S15 answers (1 Dec)
  afterBetter: 'A little more settled', // 2 Dec
  afterSame: 'The same',
  afterWorse: 'A little less settled', // 2 Dec
  // S15 note (2 Dec): saved with the check-in; shown in the mood tracker until the journal exists
  afterNotePlaceholder: 'You can write here a note about things you noticed or realised. It will appear in your Journal.', // 7 Dec
  afterContinue: 'Save', // 7 Dec (was Continue)
  afterNoteLabel: 'Note',

  specifyQuestion: 'Would you like to be more specific?', // 2 Dec
  specifySkip: 'Skip',

  answerNope: "No, I'm good for now", // 2 Dec
  answerYes: 'Yes, please', // 2 Dec

  // S6: one intro line for all four groups, then the steps of one "under 1 min" practice
  quickIntro: "That's ok. You can practice later.\nHere is something you can do in the meantime.", // 2 Dec
  quickContinue: 'Continue',

  reminderAsk: 'Would you like a reminder to do a full practice later?', // 2 Dec (evening)
  reminderAskYes: 'Yes, please', // 2 Dec
  reminderAskNo: 'No, thanks', // 2 Dec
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
  reminderCancelExisting: 'Cancel reminder', // S9a when changing an existing reminder: removes it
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
  settingsOneOffNote: "One reminder you set yourself, when you can't practise right away.",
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
  settingsOneOffSet: 'Set a practice reminder',
  settingsOneOffChange: 'Change practice reminder',
  settingsQuiet: 'Quiet hours',
  settingsStopAt: 'Reminders stop at',
  settingsFrom: 'From', // Settings, daily reminders: "From 09:00 to 22:00"
  settingsTo: 'to',
  settingsSound: 'Sound',
  settingsBeta: 'Beta',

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
      'Joyful', 'Excited', 'Enthusiastic', 'Inspired', 'Passionate',
      'Proud', 'Confident', 'Energised', 'Eager',
    ],
    explanation:
      'Strong positive emotions carry a lot of energy. This is a good moment to let the feeling settle in your body.', // 7 Dec
    question: 'Would you like to make the most of it?', // 2 Dec
  },
  {
    id: 'lowPositive',
    label: 'Low positive',
    colors: ['#76495C', '#56364A'],
    emotions: [
      'Calm', 'Peaceful', 'Content', 'Relaxed', 'Grateful',
      'Serene', 'At ease', 'Secure', 'Fulfilled',
    ],
    explanation:
      'You feel calm and steady. A short practice can help you come back to this state later.', // 7 Dec
    question: 'Would you like to take a moment to anchor this feeling?', // 2 Dec
  },
  {
    id: 'lowNegative',
    label: 'Low negative',
    colors: ['#684458', '#4C2F41'],
    emotions: [
      'Sad', 'Tired', 'Bored', 'Lonely', 'Disappointed',
      'Discouraged', 'Empty', 'Numb', 'Drained',
    ],
    explanation:
      "Low emotions are part of life. You don't need to change them right away: acknowledging them is the first step.",
    question: 'Would you like to soften this feeling a little?', // 7 Dec
  },
  {
    id: 'strongNegative',
    label: 'Strong negative',
    colors: ['#864A66', '#5E3450'],
    emotions: [
      'Angry', 'Anxious', 'Stressed', 'Frustrated', 'Overwhelmed',
      'Afraid', 'Irritated', 'Restless', 'Jealous',
    ],
    explanation:
      'Strong emotions often come first. Accepting and softly feeling them in your body can bring more ease.', // 7 Dec
    question: 'Would you like to settle it a little?', // 2 Dec
  },
];

// Approved techniques: names, single author and steps from table 3 of the Notion content page
// (final, 22 Nov 2026; steps and two names updated from Maria's "Changes" column, 2 Dec 2026). Steps marked "to check" in Notion: doNothing (Midal), relax (Singer),
// slowDown (source for Nestor not found; author kept as Thich Nhat Hanh).
// under1 = under 1 min (quick practice, S6)
// under5 = 2 to 5 min ("Under 5 min" on S7)
// under15 = 6 to 15 min ("Around 15 min" on S7)
const T = {
  anchor: {
    name: 'Notice where your happiness lives in the body',
    by: 'Rick Hanson',
    steps: [
      'Think of a good moment that is happening now.',
      'Stay with the feeling, and notice where it sits in your body.',
      'Let the feeling settle, and allow it to become part of you.',
    ],
  },
  list5: {
    name: 'Notice 5 things you are grateful for right now',
    by: 'Martin Seligman',
    steps: [
      'Name one thing you feel grateful for right now.',
      'Notice why it matters to you.',
      'Continue until you have five things.',
    ],
  },
  gratitudeList: {
    name: 'Write a gratitude list',
    by: 'Martin Seligman',
    steps: [
      'Write down three good things you enjoyed today or yesterday.',
      'Next to each one, write how it made you feel.',
      'When you are finished, read your list slowly.',
    ],
  },
  lovingKindness: {
    name: 'Send loving kindness to yourself and others',
    by: 'Sharon Salzberg',
    steps: [
      'Repeat silently: "May I be safe, happy and at ease."', // 7 Dec, as in Changes
      'Think of someone you care about, and wish them the same.',
      'Extend the same wish to someone you feel neutral about.',
    ],
  },
  accept: {
    name: 'Accept your negative emotions as part of life', // 9 Dec (was "as a part of life")
    by: 'Kristin Neff',
    steps: [
      'Acknowledge the difficulty: "This is a difficult moment."',
      'Remind yourself: "Struggle is part of life."',
      'Repeat during the day whenever you need it.', // 2 Dec (evening)
    ],
  },
  doNothing: {
    name: 'Allow yourself to do nothing',
    by: 'Fabrice Midal',
    steps: [
      'Notice what you are feeling right now.',
      'Give yourself a few quiet moments, with nothing to do.',
      'Stay here for one minute, without needing to feel differently.',
    ],
  },
  observe: {
    name: 'Observe the difficult feelings in your body',
    by: 'Pema Chödrön',
    steps: [
      'Pause, and notice where the emotion sits in your body.',
      'Breathe in and out while you stay with it, without trying to change it.',
      'Let the feeling pass in its own time, without adding a story about it.',
    ],
  },
  reframe: {
    name: 'Reframe your negative thoughts',
    by: 'Byron Katie',
    steps: [
      'Write down the stressful thought in one short sentence.',
      'Ask yourself the four questions: Is it true? Can you know for certain that it is true? How do you react when you believe it? How would you feel without it?',
      'Turn the thought around to its opposite, and find a real example that it is also true.',
    ],
  },
  bodyScan: {
    name: 'Notice your body, one part at a time', // 2 Dec (was "Do your body scan")
    by: 'Jon Kabat-Zinn',
    steps: [
      'Sit or lie down. Close your eyes if that feels comfortable, and bring your attention to your body.',
      'Move your attention slowly, one area at a time, from your feet upwards.',
      'Notice your whole body, then open your eyes slowly.',
    ],
  },
  cyclicSighing: {
    name: 'Practice calming breath', // 2 Dec (was "Practise cyclic sighing")
    by: 'Andrew Huberman',
    steps: [
      'Breathe in through your nose.',
      'Take a second breath in, deeper, to fill your lungs fully.',
      'Breathe out slowly through your mouth, letting all the air out. Continue for about 5 minutes. Stop and return to normal breathing if you feel dizzy.',
    ],
  },
  relax: {
    name: 'Relax your shoulders and chest area',
    by: 'Michael Singer',
    steps: [
      'Allow your shoulders to drop.', // 7 Dec, as in Changes
      'Open your chest, and let your breath move through it.',
      'Release any tension, letting it pass through you and out.',
    ],
  },
  slowDown: {
    name: 'Slow down your breath and movements',
    by: 'Thich Nhat Hanh',
    steps: [
      'Stand or sit, and take a moment to breathe.',
      'Slow your movements down, and notice what you do with each one.',
    ],
  },
};

export const TECHNIQUES = {
  strongPositive: {
    under1: [T.anchor, T.list5],
    under5: [T.anchor, T.gratitudeList, T.lovingKindness],
    under15: [T.gratitudeList, T.lovingKindness],
  },
  lowPositive: {
    under1: [T.anchor, T.list5],
    under5: [T.anchor, T.gratitudeList, T.lovingKindness],
    under15: [T.gratitudeList, T.lovingKindness],
  },
  lowNegative: {
    under1: [T.accept, T.doNothing, T.list5],
    under5: [T.observe, T.reframe, T.accept, T.lovingKindness],
    under15: [T.observe, T.reframe, T.bodyScan, T.lovingKindness],
  },
  strongNegative: {
    under1: [T.cyclicSighing, T.relax, T.slowDown],
    under5: [T.cyclicSighing, T.slowDown, T.observe],
    under15: [T.observe, T.bodyScan],
  },
};

// Default timer length (minutes) for each choice on S7.
// The user can adjust it on S8.
export const DEFAULT_MINUTES = { under5: 5, under15: 15 };
