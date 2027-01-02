// Mousse (working name): prototype, version 4 (final content of 22 Nov and berry graphic chart of 25 Nov 2026).
// Screen numbers (S0, S1...) match the FigJam user flow and its Notion text version.
// Data stays on the phone (AsyncStorage). Content lives in src/content.js.

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  AppState,
  Animated,
  Easing,
  Image,
  Keyboard,
  Linking,
  Pressable as RNPressable,
  ScrollView,
  StyleSheet,
  Switch as RNSwitch,
  Text,
  TextInput,
  Vibration,
  LogBox,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Ellipse, G as SvgG, LinearGradient as SvgLinearGradient, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import * as Notifications from 'expo-notifications';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Asset } from 'expo-asset';
import Constants from 'expo-constants';
import * as SplashScreen from 'expo-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  APP_NAME,
  CONFIG,
  CONSISTENT_DAY_CHECKINS,
  DEFAULT_MINUTES,
  GROUPS,
  RENAMED_TECHNIQUES,
  TECHNIQUE_CATEGORIES,
  TECHNIQUE_INFO,
  TECHNIQUES,
  TEXTS,
} from './src/content';
import { journalItems, practiceDone } from './src/journal';

// ---------- Notifications setup ----------

// 16 Dec (0.9.53): keep the phone's own launch screen up until the saved Light/Dark choice
// is known, so the app never shows the light colours first and then switches to dark.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Follows the "Sound" setting (updated by the app when settings change).
let playSound = true;

// ----- Sounds (1.1.0, 16 Dec 2026) -----
// Sounds as of 17 Dec 2026 (Maria's go, 5:35 PM):
// loading: Mixkit bubbles loop (1 min), on the loading screen. ambient: "Calm A" (same bubbles, slower
// and deeper), in the background on every other screen.
//   18 Dec (4): Calm A is replaced by "Calm A in parts" (short parts with a soft start, a slow 4 s
//   fade-out, pauses between them) on every screen after the loading screen, home page included.
// tick: soft electronic tick (low tone), once on each full second of the practice timer. Made by Claude.
// chime: end of the practice timer (Pixabay "Clear Bell Chime", 1.6 s, made softer twice 17 Dec).
// click: Pixabay "Bubble Pop 06" (very short, quiet), on every button and switch.
// The expanding breathing bubble has no sound (removed 17 Dec).
// All follow the "Sound" setting. Licences: assets/sounds/LICENCES.md.
const SOUND_FILES = {
  // 18 Dec: testing Pixabay "Bubble Pop 07" (Maria) instead of the bell, which felt too strong.
  // Same peak level as the bell. Also the lock-screen notification sound (app.json).
  chime: require('./assets/sounds/end-bubble-pop.wav'),
  tick: require('./assets/sounds/timer-tick-low.wav'),
  click: require('./assets/sounds/click-bubble-pop.wav'),
  // 17 Dec (4): the loading screen keeps the original bubbles; every other screen uses "Calm A"
  // (the same bubbles at 70 % speed, deeper, peaks evened out), chosen by Maria.
  loading: require('./assets/sounds/loading-mixkit-bubbles-loop.m4a'),
  parts: require('./assets/sounds/ambient-calm-parts.m4a'),
};
// Background volume. 17 Dec (5): Calm A plays at one soft level on every screen from the home page
// on (Maria: "the same volume everywhere"); only the loading screen is louder.
// 18 Dec: 40 % louder (Maria: "all other sounds are too quiet now").
// 18 Dec (2): no background once the main bubble is tapped ("quiet" = 0: it fades out and stops);
// it comes back on the home screen.
// 18 Dec (3): after the main bubble, "parts" plays at the same volume as the home page.
const AMBIENT_LEVELS = { loading: 0.7, parts: 0.19 };
// Short sounds get 2 copies, so quick taps never wait for each other
const SHORT_SOUNDS = ['click', 'tick'];
const TIMER_CHIME_FILE = 'end-bubble-pop.wav'; // lock-screen notification (needs a build). 18 Dec: Bubble Pop 07 replaces the bell, same as in the app
const soundPlayers = {};
const soundWanted = {};
// 17 Dec: set the audio mode once, before the first sound. Before, it was set at the same
// moment as the first play, so the first sound could start before "play in silent mode"
// was on and stay silent with the silent switch on.
const audioReady = setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false })
  .catch((e) => console.warn('[sound] audio mode', e));
// 17 Dec (2): the sound file is copied onto the phone first, then played from there.
// In Expo Go the files otherwise stream from the computer (slow or silent over --tunnel).
const soundLoading = {};
const shortPool = {};
const shortNext = {};
let ambientKey = 'loading'; // 'loading' (E1) then 'ambient'
let ambientQuiet = false; // true once the main bubble is tapped: "parts" instead of Calm A
let ambientAllowed = false; // true once the saved settings are read (so Sound off is respected)
const BACKGROUND_KEYS = ['loading', 'parts'];
// 18 Dec (4): the home screen uses "parts" too (Maria), so after the loading screen it is always "parts"
const backgroundKey = () => (ambientKey === 'loading' ? 'loading' : 'parts');
const ambientTarget = (key) => AMBIENT_LEVELS[key];
function soundPlayer(key) {
  if (!soundLoading[key]) {
    soundLoading[key] = (async () => {
      try {
        const asset = Asset.fromModule(SOUND_FILES[key]);
        await asset.downloadAsync();
        const make = () => {
          const p = createAudioPlayer({ uri: asset.localUri || asset.uri });
          p.volume = 1;
          // 17 Dec: rewind as soon as a short sound ends, so it is ready to play at once next time
          if (SHORT_SOUNDS.includes(key)) {
            p.addListener('playbackStatusUpdate', (st) => { if (st.didJustFinish) p.seekTo(0).catch(() => {}); });
          }
          return p;
        };
        const player = make();
        if (BACKGROUND_KEYS.includes(key)) { player.loop = true; player.volume = 0; }
        if (SHORT_SOUNDS.includes(key)) { shortPool[key] = [player, make()]; shortNext[key] = 0; }
        soundPlayers[key] = player;
        console.log('[sound] ready', key);
        return player;
      } catch (e) {
        console.warn('[sound] cannot load', key, e);
        soundLoading[key] = null; // try again next time
        return null;
      }
    })();
  }
  return soundLoading[key];
}
async function startSound(key) {
  if (!playSound) return;
  soundWanted[key] = true;
  await audioReady;
  const player = await soundPlayer(key);
  if (!player || !soundWanted[key] || !playSound) return; // stopped while loading
  try {
    if (player.currentTime > 0) await player.seekTo(0);
    player.play();
    console.log('[sound] play', key);
  } catch (e) {
    // a sound that cannot play must never block the app
    console.warn('[sound] cannot play', key, e);
  }
}
// Load the files at start, so the first sound is not late
Object.keys(SOUND_FILES).forEach((key) => { soundPlayer(key); });
function stopSound(key) {
  soundWanted[key] = false;
  const players = shortPool[key] || (soundPlayers[key] ? [soundPlayers[key]] : []);
  players.forEach((player) => {
    try {
      player.pause();
      player.seekTo(0).catch(() => {});
    } catch (e) {
      // ignore
    }
  });
}
// 17 Dec: soft bubble pop on every button and switch. Every Pressable and Switch in the app
// goes through these two wrappers, so new buttons get the sound too.
// 17 Dec (2): short sounds (click, tick) play at once, without the waits of startSound (they made them late).
// 17 Dec (3): 2 copies used in turn; each is rewound when it ends, so play() starts at once.
function playNow(key) {
  if (!playSound) return;
  const pool = shortPool[key];
  if (!pool) { startSound(key); return; } // not loaded yet (first seconds after opening)
  const player = pool[shortNext[key]];
  shortNext[key] = (shortNext[key] + 1) % pool.length;
  try {
    if (player.playing) player.seekTo(0).catch(() => {}); // still playing from a very quick tap
    player.play();
  } catch (e) {
    // ignore
  }
}
// Background bubbles: start (if Sound is on) and glide between volumes
const ambientFades = {};
function fadeVolume(key, target, ms, then) {
  const player = soundPlayers[key];
  if (!player) return;
  if (ambientFades[key]) clearInterval(ambientFades[key]);
  const from = player.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  ambientFades[key] = setInterval(() => {
    i += 1;
    try { player.volume = from + ((target - from) * i) / steps; } catch (e) { /* ignore */ }
    if (i >= steps) {
      clearInterval(ambientFades[key]);
      ambientFades[key] = null;
      if (then) then();
    }
  }, 50);
}
// Fade one background out and stop it (unless it became the wanted one again meanwhile)
function fadeOutBackground(key) {
  const player = soundPlayers[key];
  if (player && player.playing) fadeVolume(key, 0, 1000, () => { if (backgroundKey() !== key) stopSound(key); });
}
// 18 Dec (3): quiet = after the main bubble: Calm A fades out, "parts" fades in (and back on home)
function setAmbientQuiet(quiet) {
  const oldKey = backgroundKey();
  ambientQuiet = quiet;
  if (backgroundKey() === oldKey) return;
  fadeOutBackground(oldKey);
  startAmbient();
}
async function startAmbient() {
  if (!playSound) return;
  const key = backgroundKey();
  if (!ambientAllowed) return; // settings not read yet
  const player = await soundPlayer(key);
  if (!player || !playSound || key !== backgroundKey()) return;
  if (ambientFades[key]) fadeVolume(key, ambientTarget(key), 500); // was fading out: back up
  if (player.playing) return;
  try {
    await audioReady;
    player.volume = 0;
    player.play();
    soundWanted[key] = true;
    fadeVolume(key, ambientTarget(key), 1500); // soft fade in
  } catch (e) {
    console.warn('[sound] cannot play background', e);
  }
}
// After the loading screen: the original bubbles fade out while "parts" fades in
function switchToCalmAmbient() {
  if (ambientKey === 'ambient') return;
  const old = soundPlayers.loading;
  ambientKey = 'ambient';
  if (old && old.playing) fadeVolume('loading', 0, 1500, () => stopSound('loading'));
  startAmbient(); // "parts"
}
function Pressable({ onPress, ...props }) {
  return (
    <RNPressable
      {...props}
      onPress={onPress ? (e) => { playNow('click'); onPress(e); } : undefined}
    />
  );
}
function Switch({ onValueChange, ...props }) {
  return (
    <RNSwitch
      {...props}
      onValueChange={onValueChange ? (v) => { playNow('click'); onValueChange(v); } : undefined}
    />
  );
}
function stopAllSounds() {
  Object.keys(soundPlayers).forEach(stopSound);
}

// Expo Go can't use the app's own notification sound (only a real build can), so it uses the
// default sound there, and its warning about it is hidden (17 Dec).
const IN_EXPO_GO = Constants.executionEnvironment === 'storeClient';
if (IN_EXPO_GO) LogBox.ignoreLogs(['expo-notifications: Custom sound']);

// This runs only when a notification arrives while the app is open.
// 17 Dec: the timer-end notification is silent then, because the app plays the bell itself
// (before, both played). With the phone locked, the notification still plays the bell.
// 18 Dec: no banner either then, since the app already shows "How are you feeling after the practice?".
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const timerEnd = notification?.request?.content?.data?.kind === 'timerEnd';
    return {
      shouldShowAlert: !timerEnd,
      shouldShowBanner: !timerEnd,
      shouldShowList: !timerEnd,
      shouldPlaySound: playSound && !timerEnd,
      shouldSetBadge: false,
    };
  },
});

const TRIGGER = Notifications.SchedulableTriggerInputTypes || {};
const DATE_TRIGGER = TRIGGER.DATE || 'date';
const DAILY_TRIGGER = TRIGGER.DAILY || 'daily';
const INTERVAL_TRIGGER = TRIGGER.TIME_INTERVAL || 'timeInterval';

async function hasPermission() {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

// Notification kinds used by this version:
// 'random' (random reminders), 'checkin' (the one-off reminder, S9a), 'timerEnd'.
// Anything else (for example the daily reminders from prototype v1) is cancelled at launch.
async function cancelOldNotifications(keepReminderId) {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled
        .filter((n) => {
          const kind = n.content?.data?.kind;
          if (kind === 'timerEnd' || kind === 'random') return false;
          return n.identifier !== keepReminderId;
        })
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
    );
  } catch (e) {
    // Ignore for the prototype.
  }
}

// ---------- Random reminders (⚙️) ----------

// iOS keeps at most 64 scheduled notifications per app. Random reminders use up to
// 50, leaving room for the one-off reminder and a timer alert.
const MAX_RANDOM = 50;
const MAX_DAYS_AHEAD = 7;
const MIN_LEAD_MS = 10 * 60 * 1000; // never less than 10 minutes from now

// Returns the planned times: within each day, the active hours (quiet hours end → quiet
// hours start) are cut into periods of `frequencyHours`, with one random time per period.
// 1 Dec: no check-in reminder within 30 minutes of the practice reminder.
const PRACTICE_GAP_MS = 30 * 60 * 1000;
// 1 Dec: every floating bubble (background and Home) moves at the same speed, in px per second.
const FLOAT_SPEED = 25;
const floatDuration = (dx, dy) => Math.max(3000, (Math.hypot(dx, dy) / FLOAT_SPEED) * 1000);
// 1 Dec: two check-in reminders are always at least 1 hour apart.
const MIN_GAP_MS = 60 * 60 * 1000;

// 11 Dec fix: `busy` = times already used in a period (reminders already sent, check-ins made):
// that period gets no new reminder. `keep` = reminders already planned for later: kept as they
// are, so opening the app no longer re-draws the current period's reminder. Before this fix,
// each opening planned a new reminder in the current period, so with "every 3 hours" Maria got
// three reminders between 9:00 and 12:00 (11 Dec).
// 23 Dec (Maria): "At set times": every switched-on time, every day, for the next 7 days.
// A time is skipped when the person checked in during the hour before it (same idea as random
// reminders: a check-in you start yourself counts).
const MAX_SET_TIMES = 5;
function planSetTimes(setTimes, from, checkinTimes) {
  const times = [];
  const on = (setTimes || []).filter((t) => t.on);
  for (let d = 0; d < MAX_DAYS_AHEAD; d += 1) {
    for (const t of on) {
      const at = new Date(from.getFullYear(), from.getMonth(), from.getDate() + d, t.h, t.m, 0, 0);
      if (at.getTime() <= from.getTime() + 60 * 1000) continue;
      if (checkinTimes.some((c) => c >= at.getTime() - MIN_GAP_MS && c < at.getTime())) continue;
      times.push(at);
    }
  }
  times.sort((a, b) => a - b);
  // two set times at the same minute give one reminder
  return times.filter((t, i) => i === 0 || t.getTime() !== times[i - 1].getTime()).slice(0, MAX_RANDOM);
}

function planRandomTimes({ frequencyHours, quietStart, quietEnd, reminder }, from = new Date(), busy = [], keep = []) {
  const times = [];
  if (!frequencyHours) return times; // "No reminders"
  const practiceAt = reminder ? new Date(reminder.at).getTime() : null;
  // Repeating practice reminder (1 Dec): same time every day
  const practiceMin = reminder && reminder.repeat ? new Date(reminder.at).getHours() * 60 + new Date(reminder.at).getMinutes() : null;
  const clash = (t) => {
    if (practiceMin != null) {
      const d = new Date(t);
      const diff = Math.abs(d.getHours() * 60 + d.getMinutes() - practiceMin);
      return Math.min(diff, 1440 - diff) <= 30;
    }
    return practiceAt != null && Math.abs(t - practiceAt) <= PRACTICE_GAP_MS;
  };
  const earliest = from.getTime() + MIN_LEAD_MS;
  for (let d = 0; d < MAX_DAYS_AHEAD && times.length < MAX_RANDOM; d += 1) {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + d);
    let start = new Date(day);
    start.setHours(quietEnd, 0, 0, 0);
    const end = new Date(day);
    end.setHours(quietStart, 0, 0, 0);
    while (start < end && times.length < MAX_RANDOM) {
      const periodEnd = new Date(Math.min(start.getTime() + frequencyHours * 3600 * 1000, end.getTime()));
      const inPeriod = (t) => t >= start.getTime() && t < periodEnd.getTime();
      if (busy.some(inPeriod)) {
        start = periodEnd; // a reminder was already sent, or the person checked in: none needed
        continue;
      }
      // 12 Dec: a planned reminder is kept even if it is less than 10 minutes away
      const kept = keep.find((t) => inPeriod(t) && t > from.getTime() && !clash(t));
      if (kept != null) {
        times.push(new Date(kept));
        start = periodEnd;
        continue;
      }
      const last = times.length ? times[times.length - 1].getTime() : 0;
      const lo = Math.max(start.getTime(), earliest, last + MIN_GAP_MS);
      const hi = periodEnd.getTime();
      if (hi - lo > 5 * 60 * 1000) {
        const at = lo + Math.random() * (hi - lo);
        if (!clash(at)) times.push(new Date(at));
      }
      start = periodEnd;
    }
  }
  return times;
}

// Cancels the planned random reminders and plans them again from now.
// Returns the planned times (ISO strings) so Home can show the next one.
// keepPlan (11 Dec): keep the reminders already planned (app opening, practice reminder saved).
// false when the frequency or the hours change: then everything is planned again.
// 12 Dec: plans run one after the other. Two plans at the same time (a quick double tap on a
// stepper in Settings, or a check-in while the app is still planning at launch) could each
// cancel the old reminders and then both schedule theirs, so every reminder came twice.
let planQueue = Promise.resolve([]);
function planRandomReminders(settings, options) {
  const run = planQueue.then(() => planRandomRemindersNow(settings, options));
  planQueue = run.catch(() => []);
  return run;
}

async function planRandomRemindersNow(settings, { keepPlan = true, checkins = [] } = {}) {
  try {
    const now = Date.now();
    const dayAgo = now - 24 * 3600 * 1000;
    const prev = (settings.randomPlan || []).map((t) => new Date(t).getTime()).filter((t) => !Number.isNaN(t));
    const busy = [
      ...prev.filter((t) => t <= now && t > dayAgo),
      // 12 Dec: a check-in that answers a check-in reminder doesn't count here: that reminder is
      // already in the list. Before, a reminder at 14:57 answered at 15:03 also used up the
      // 15:00-18:00 period, so that period got no reminder.
      ...checkins
        .filter((c) => c.source !== 'random_reminder')
        .map((c) => new Date(c.createdAt).getTime())
        .filter((t) => t <= now && t > dayAgo),
    ];
    const keep = keepPlan ? prev.filter((t) => t > now) : [];
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled
        .filter((n) => n.content?.data?.kind === 'random')
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
    );
    if (!settings.notificationsOn || !(await hasPermission())) return [];
    const times =
      settings.reminderMode === 'set'
        ? planSetTimes(settings.setTimes, new Date(now), checkins.map((c) => new Date(c.createdAt).getTime()).filter((t) => t <= now && t > dayAgo))
        : planRandomTimes(settings, new Date(now), busy, keep);
    for (const at of times) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: TEXTS.reminderNotificationTitle || undefined,
          body: TEXTS.reminderNotificationBody,
          sound: settings.sound,
          data: { kind: 'random' },
        },
        trigger: { type: DATE_TRIGGER, date: at },
      });
    }
    // 12 Dec: the reminders already sent in the last 24 hours stay in the plan. Before, they were
    // dropped at the first replan, so the second opening of the app in the same period (without a
    // check-in) no longer saw that period's reminder and planned another one.
    const sent = prev.filter((t) => t <= now && t > dayAgo).map((t) => new Date(t));
    return [...sent, ...times].map((t) => t.toISOString());
  } catch (e) {
    return [];
  }
}

// ---------- Analytics (⚙️, anonymous) ----------

// Sends anonymous usage events to PostHog through its public capture endpoint.
// Never sends the content of a check-in (no state, emotion or technique).
// Does nothing while CONFIG.posthogKey is empty.
async function track(distinctId, event, properties = {}) {
  if (!CONFIG.posthogKey || !distinctId) return;
  try {
    await fetch(`${CONFIG.posthogHost}/capture/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: CONFIG.posthogKey,
        event,
        distinct_id: distinctId,
        properties: { ...properties, app_version: '1.1.0-sounds' },
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (e) {
    // No network: the event is dropped (fine for the beta).
  }
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

async function askPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  if (current.canAskAgain === false) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ---------- Storage ----------

const KEYS = { settings: 'settings_v2', checkins: 'checkins_v2', journal: 'journal_v1' };
const DEFAULT_SETTINGS = {
  onboarded: false,
  whatsNew110Seen: false, // 28 Dec (Maria): 1.1.0 'New in Mousse' pop-up (journal, set times); no longer shown since 2 Jan 2027
  whatsNewInfoSeen: false, // 2 Jan 2027 (Maria): 'New in Mousse' pop-up for the "i" (Why it works), shown once to people who already used the app
  homeHintSeen: false, // 7 Dec: the spotlight on the main bubble shows once, on the first Home after onboarding
  notificationsOn: true,
  reminder: null, // one-off reminder (S9a): { id, at }
  frequencyHours: 3,
  // 23 Dec (Maria): 'random' (one reminder per period, at a random moment) or 'set' (up to 5
  // daily times the person chooses, each with its own on/off switch)
  reminderMode: 'random',
  setTimes: [{ id: 't1', h: 9, m: 0, on: true }],
  quietStart: 22,
  quietEnd: 9, // "Starting at" in Settings: first possible reminder of the day
  sound: true,
  appearance: 'light', // light-mode branch: 'light' (default, 2 Dec) or 'dark'
  randomPlan: [], // planned random reminder times (ISO), for "Next reminder" on Home
  analyticsId: null, // random anonymous ID, not linked to the person
};

async function loadJSON(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

async function saveJSON(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Ignore for the prototype.
  }
}

// ---------- Helpers ----------

const groupById = (id) => GROUPS.find((g) => g.id === id);

function pickRandom(list, count) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// 27 Dec 2026 (Maria): pick two random practices from two different categories when possible.
function pickTwoCategories(list) {
  const [first, ...rest] = pickRandom(list, list.length);
  if (!first) return [];
  const cat = (t) => TECHNIQUE_CATEGORIES[t.name] || t.name;
  const second = rest.find((t) => cat(t) !== cat(first)) || rest[0];
  return second ? [first, second] : [first];
}

const pad = (n) => String(n).padStart(2, '0');
const formatTime = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;
const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Date and time format (decided 20 November 2026): "Fri 20 Nov, 08:30", 24-hour clock.
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatReminder(iso) {
  const at = new Date(iso);
  return `${WEEKDAYS[at.getDay()]} ${at.getDate()} ${MONTHS[at.getMonth()]}, ${formatTime(at)}`;
}

function formatCountdown(seconds) {
  const s = Math.max(0, Math.ceil(seconds - 0.001)); // 17 Dec: counts down on each full second (was rounded)
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

// ---------- Small UI pieces ----------

// Buttons (dark chart, 1 Dec): primary = soft pastel gradient pill, secondary = light blue outlined
// pill, link = accent text.
// Glass buttons (30 Nov, dark): thin iridescent outline, like the bubble rims. The stroke is
// 1.4 px centred on the edge, so 0.7 px shows inside the button.
let frameIds = 0;
function IriFrame({ radius }) {
  const id = useRef(null);
  if (!id.current) {
    frameIds += 1;
    id.current = `if${frameIds}`;
  }
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <SvgLinearGradient id={id.current} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={B.rim[0]} stopOpacity={0.8} />
          <Stop offset="0.35" stopColor={B.rim[1]} stopOpacity={0.6} />
          <Stop offset="0.65" stopColor={B.rim[2]} stopOpacity={0.8} />
          <Stop offset="1" stopColor={B.rim[3]} stopOpacity={0.6} />
        </SvgLinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" rx={radius} ry={radius} fill="none" stroke={`url(#${id.current})`} strokeWidth={1.4} />
    </Svg>
  );
}

function Button({ label, onPress, kind = 'primary', disabled }) {
  if (kind === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [styles.buttonWrap, (pressed || disabled) && { opacity: 0.7 }]}
      >
        {/* Soft pastel (1 Dec): pale pink → lavender → light blue at 25 %, light text */}
        <LinearGradient colors={G.cta} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.button}>
          <Text style={styles.buttonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        kind === 'secondary' ? styles.buttonSecondary : styles.buttonLink,
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text style={kind === 'secondary' ? styles.buttonTextSecondary : styles.buttonTextLink}>{label}</Text>
    </Pressable>
  );
}

// Spacing scale (27 Nov): visible gaps of 16 (title → content, blocks of a group, cards),
// 32 (content → buttons, bubble → state bubbles), 24 (bubbles → Skip), 12 (stacked buttons,
// steps). Texts inside screens use styles.m0 so the gaps come only from <Gap>.
function Gap({ h }) {
  return <View style={{ height: h }} />;
}

// Numbered steps (S00, S6, S8): number in pink 14 Semi Bold, text 16, 12 px between steps.
// 16 Dec: `note` is an unnumbered line under the steps (for example the dizziness warning).
function Steps({ steps, note }) {
  return (
    <View style={{ gap: 12 }}>
      {steps.map((step, i) => (
        <View key={i} style={styles.stepRow}>
          <Text style={styles.stepNumber}>{i + 1}</Text>
          <Text style={[styles.body, styles.m0, { flex: 1 }]}>{step}</Text>
        </View>
      ))}
      {note ? <Text style={[styles.body, styles.m0]}>{note}</Text> : null}
    </View>
  );
}

// Title: serif, centred. A second phrase (after \n) starts on a new line in the same
// font and size (feedback of 26 Nov). small: 20 px for long one-sentence titles.
function Title({ children, small, style }) {
  return <Text style={[styles.title, small && styles.titleSmallSize, style]}>{children}</Text>;
}

// ---------- Organic shapes (graphic chart 25 Nov 2026) ----------
// Each shape is written like a CSS border-radius "a b c d / e f g h" (percentages):
// horizontal then vertical radius of the top-left, top-right, bottom-right and
// bottom-left corners. Unequal radii give the soft, slightly uneven bubble outline.
const SHAPES = {
  main: [52, 48, 55, 45, 50, 55, 45, 50],
  strongPositive: [50, 50, 46, 54, 56, 44, 56, 44],
  lowPositive: [48, 52, 45, 55, 55, 45, 55, 45],
  lowNegative: [52, 48, 50, 50, 45, 55, 45, 55],
  strongNegative: [50, 50, 56, 44, 48, 52, 48, 52],
  blobA: [55, 45, 50, 50, 45, 55, 45, 55],
  blobB: [48, 52, 45, 55, 55, 45, 55, 45],
  blobC: [52, 48, 55, 45, 50, 55, 45, 50],
  blobD: [50, 50, 46, 54, 56, 44, 56, 44],
};

// SVG path for a shape of width w and height h.
function shapePath(w, h, r) {
  const [tlx, trx, brx, blx, tly, try_, bry, bly] = r.map((v) => v / 100);
  const n = (v) => v.toFixed(1);
  return [
    `M ${n(tlx * w)} 0`,
    `L ${n(w - trx * w)} 0`,
    `A ${n(trx * w)} ${n(try_ * h)} 0 0 1 ${n(w)} ${n(try_ * h)}`,
    `L ${n(w)} ${n(h - bry * h)}`,
    `A ${n(brx * w)} ${n(bry * h)} 0 0 1 ${n(w - brx * w)} ${n(h)}`,
    `L ${n(blx * w)} ${n(h)}`,
    `A ${n(blx * w)} ${n(bly * h)} 0 0 1 0 ${n(h - bly * h)}`,
    `L 0 ${n(tly * h)}`,
    `A ${n(tlx * w)} ${n(tly * h)} 0 0 1 ${n(tlx * w)} 0`,
    'Z',
  ].join(' ');
}

// Light graphic chart (30 Nov, branch light-bubbles): soap bubbles drawn as images.
const BUBBLE_IMG = {
  main: require('./assets/bubbles/main.png'),
  blue: require('./assets/bubbles/blue.png'),
  green: require('./assets/bubbles/green.png'),
  yellow: require('./assets/bubbles/yellow.png'),
  red: require('./assets/bubbles/red.png'),
  pink: require('./assets/bubbles/pink.png'),
  peach: require('./assets/bubbles/peach.png'),
  lavender: require('./assets/bubbles/lavender.png'),
  stateGreen: require('./assets/bubbles/state-green.png'),
  stateLavender: require('./assets/bubbles/state-lavender.png'),
  statePeach: require('./assets/bubbles/state-peach.png'),
  statePink: require('./assets/bubbles/state-pink.png'),
  tintGrey: require('./assets/bubbles/tint-grey.png'),
  tintOlive: require('./assets/bubbles/tint-olive.png'),
  tintTeal: require('./assets/bubbles/tint-teal.png'),
};
// The four states (light chart v2, S2)
const GROUP_BUBBLE = {
  strongPositive: BUBBLE_IMG.stateGreen,
  lowPositive: BUBBLE_IMG.stateLavender,
  lowNegative: BUBBLE_IMG.statePeach,
  strongNegative: BUBBLE_IMG.statePink,
};
// The nine emotions take soft tints in turn, as on the v2 S4 screen
const EMOTION_BUBBLES = [
  BUBBLE_IMG.tintGrey, BUBBLE_IMG.stateGreen, BUBBLE_IMG.tintOlive,
  BUBBLE_IMG.stateLavender, BUBBLE_IMG.tintTeal, BUBBLE_IMG.statePink,
];

let shapeIds = 0;
// An organic shape filled with a radial gradient centred at 40 % / 35 %, as in the chart.
// stops: [[offset 0-1, colour, opacity], ...]
function OrganicShape({ width, height, shape, stops }) {
  const id = useRef(`g${(shapeIds += 1)}`).current;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={id} cx="40%" cy="35%" rx="65%" ry="65%" fx="40%" fy="35%">
          {stops.map(([offset, color, opacity = 1]) => (
            <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
          ))}
        </RadialGradient>
      </Defs>
      <Path d={shapePath(width, height, shape)} fill={`url(#${id})`} />
    </Svg>
  );
}

// Soap bubble drawn in code (30 Nov, dark): no white arc. A soft highlight spot (top left)
// that stays still like a reflected window, a thin iridescent rim whose colours slowly swirl
// around the edge, and a faint inner glow at the bottom where light passes through.
// Soap film colours (light mode, 1 Dec; 0.9.28: only the button colours): pink, lavender, blue,
// lavender, pink, so the gradient loops smoothly.
const RAINBOW = ['#F7B6D2', '#CDB8FF', '#A8D8FF', '#CDB8FF', '#F7B6D2'];

const BUBBLE_TINT = {
  main: '#9FCBEB', blue: '#9FCBEB',
  strongPositive: '#9FE3B8', lowPositive: '#C3B5F5', lowNegative: '#F5C99A', strongNegative: '#F2A3B8',
  green: '#9FE3B8', lavender: '#C3B5F5', peach: '#F5C99A', pink: '#F2A3B8',
};

function SoapBubble({ size, tint = '#9FCBEB', showSpot = true }) {
  const still = useReduceMotion();
  const ids = useRef(null);
  if (!ids.current) {
    shapeIds += 1;
    ids.current = { body: `sb${shapeIds}`, glow: `sg${shapeIds}`, spot: `ss${shapeIds}`, rim: `sr${shapeIds}`, film: `sf${shapeIds}`, film2: `sf2${shapeIds}`, fade: `sm${shapeIds}`, mask: `sk${shapeIds}` };
  }
  const id = ids.current;
  const spin = useRef(new Animated.Value(0)).current;
  const cfg = useRef({ dur: 14000 + Math.random() * 8000, dir: Math.random() < 0.5 ? 1 : -1 }).current;
  useEffect(() => {
    if (still) return undefined;
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: cfg.dur, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [still, spin, cfg]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${cfg.dir * 360}deg`] });
  // 9 Dec (light-saturated): light mode can use deeper versions of the bubble colours
  tint = (B.tints && B.tints[tint]) || tint;
  const r = size / 2;
  const sw = B.rimWidth; // rim width: 0.7 px on every bubble (30 Nov)
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, width: size, height: size }}>
      {/* Body and inner glow */}
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={id.body} cx="50%" cy="45%" r="50%">
            <Stop offset="0" stopColor={tint} stopOpacity={B.body[0]} />
            <Stop offset="0.75" stopColor={tint} stopOpacity={B.body[1]} />
            <Stop offset="1" stopColor={tint} stopOpacity={B.body[2]} />
          </RadialGradient>
          <RadialGradient id={id.glow} cx="50%" cy="88%" r="45%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={B.glow} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={r} cy={r} r={r - sw / 2} fill={`url(#${id.body})`} />
        <Circle cx={r} cy={r} r={r - sw / 2} fill={`url(#${id.glow})`} />
      </Svg>
      {/* Iridescent rim, slowly swirling */}
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        <Svg width={size} height={size}>
          <Defs>
            <SvgLinearGradient id={id.rim} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={B.rimTint ? tint : B.rim[0]} stopOpacity={B.rimOpacity[0]} />
              <Stop offset="0.35" stopColor={B.rimTint ? tint : B.rim[1]} stopOpacity={B.rimOpacity[1]} />
              <Stop offset="0.65" stopColor={B.rimTint ? tint : B.rim[2]} stopOpacity={B.rimOpacity[2]} />
              <Stop offset="1" stopColor={B.rimTint ? tint : B.rim[3]} stopOpacity={B.rimOpacity[3]} />
            </SvgLinearGradient>
          </Defs>
          {B.film > 0 ? (
            // Rainbow film (light mode, option B, 1 Dec): pastel rainbow over the bubble's own
            // colour, clear in the centre and stronger towards the edge, turning with the rim.
            <>
              <Defs>
                <SvgLinearGradient id={id.film} x1="0.1" y1="0" x2="0.9" y2="1">
                  {RAINBOW.map((c, i) => <Stop key={i} offset={i / (RAINBOW.length - 1)} stopColor={c} />)}
                </SvgLinearGradient>
                <SvgLinearGradient id={id.film2} x1="1" y1="0.2" x2="0" y2="0.8">
                  {RAINBOW.map((c, i) => <Stop key={i} offset={i / (RAINBOW.length - 1)} stopColor={c} />)}
                </SvgLinearGradient>
                <RadialGradient id={id.fade} cx="50%" cy="50%" r="50%">
                  <Stop offset="0.35" stopColor="#FFFFFF" stopOpacity={0.15} />
                  <Stop offset="0.8" stopColor="#FFFFFF" stopOpacity={0.75} />
                  <Stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
                </RadialGradient>
                <Mask id={id.mask}>
                  <Circle cx={r} cy={r} r={r} fill={`url(#${id.fade})`} />
                </Mask>
              </Defs>
              <SvgG mask={`url(#${id.mask})`} opacity={B.film}>
                <Circle cx={r} cy={r} r={r - sw / 2} fill={`url(#${id.film})`} />
                <Circle cx={r} cy={r} r={r - sw / 2} fill={`url(#${id.film2})`} opacity={0.5} />
              </SvgG>
            </>
          ) : null}
          <Circle cx={r} cy={r} r={r - sw / 2} fill="none" stroke={`url(#${id.rim})`} strokeWidth={sw} />
        </Svg>
      </Animated.View>
      {showSpot ? <BubbleSpot size={size} /> : null}
    </View>
  );
}

// Soft highlight spot, top left. Drawn on its own so that, on labelled bubbles, it can sit
// over the text: the shine is on the surface and the label looks inside the bubble.
function BubbleSpot({ size }) {
  const id = useRef(null);
  if (!id.current) {
    shapeIds += 1;
    id.current = `sp${shapeIds}`;
  }
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
      <Defs>
        <RadialGradient id={id.current} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={B.spot} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse
        cx={size * 0.33}
        cy={size * 0.28}
        rx={size * 0.12}
        ry={size * 0.07}
        fill={`url(#${id.current})`}
        transform={`rotate(-35 ${size * 0.33} ${size * 0.28})`}
      />
    </Svg>
  );
}

// Gentle drift around a place (30 Nov, dark): state and emotion bubbles float a few pixels
// in every direction, each at its own pace (2.5 to 4.5 s per move).
function Drift({ range = 8, children }) {
  const still = useReduceMotion();
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  useEffect(() => {
    if (still) return undefined;
    let stopped = false;
    let anim = null;
    const step = () => {
      if (stopped) return;
      const target = { x: (Math.random() * 2 - 1) * range, y: (Math.random() * 2 - 1) * range };
      anim = Animated.timing(pos, { toValue: target, duration: 2500 + Math.random() * 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
      anim.start(({ finished }) => finished && step());
    };
    step();
    return () => {
      stopped = true;
      if (anim) anim.stop();
    };
  }, [still, pos, range]);
  return <Animated.View style={{ transform: [{ translateX: pos.x }, { translateY: pos.y }] }}>{children}</Animated.View>;
}

// Mood bubbles: organic shape and berry gradient of the emotion group, soft shadow, light label.
function Bubble({ label, groupId, img, size = 130, fontSize = 16, onPress }) {
  return (
    <Drift range={size <= 100 ? 6 : 8}>
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bubbleShadow,
        { width: size, height: size },
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      {/* Explicit size (an Image only filling its parent showed at its full size on the iPhone) */}
      <SoapBubble size={size} tint={BUBBLE_TINT[groupId] || BUBBLE_TINT.blue} showSpot={false} />
      {/* Text kept inside the visible circle: side padding of 14 % (6 % on small bubbles) */}
      <View style={[styles.bubble, { paddingHorizontal: Math.round(size * (size <= 100 ? 0.06 : 0.14)) }]}>
        {/* Text inside the bubble (30 Nov): 88 %, Medium, soft glow in the bubble's colour */}
        <Text
          numberOfLines={/\s/.test(label) ? 2 : 1} // 22 Dec: a single word never breaks in the middle ("Discourage-d")
          adjustsFontSizeToFit // safety only: long words are placed in big bubbles (22 Dec)
          minimumFontScale={0.85}
          style={[
            styles.bubbleText,
            { fontSize, lineHeight: Math.round(fontSize * 1.3), opacity: 0.88, fontWeight: '500', textShadowColor: BUBBLE_TINT[groupId] || BUBBLE_TINT.blue, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6 },
          ]}
        >
          {label}
        </Text>
      </View>
      {/* The highlight is drawn over the text */}
      <BubbleSpot size={size} />
    </Pressable>
    </Drift>
  );
}

// Transition timings (27 Nov 2026, calmer): one set for the whole app.
const MOTION = {
  fadeOut: 1200, // text or screen going away
  fadeIn: 1400, // text or screen arriving
  overlap: 600, // the arriving text starts while the leaving one is halfway out
  appear: 1600, // mood bubbles appearing after one breath in
  breathIn: 3000, // 30 Nov: a bit faster (was 4 s)
  breathOut: 4500, // was 6 s
  rise: 0, // no movement: content only fades (27 Nov: "use only fading in")
};

// Main bubble: 220 px organic berry shape, no ring. It breathes: grows by 10 % on the
// breath in (4 s) and returns on the breath out (6 s). Still when "Reduce motion" is on.
// restartKey: when it changes, the breath starts again from a breath in (S1 → S2).
function BreathingBubble({ size = 220, restartKey, breathing = true }) {
  const scale = useRef(new Animated.Value(1)).current;
  const still = useReduceMotion();
  useEffect(() => {
    if (still) {
      return undefined;
    }
    if (!breathing) {
      // Home (30 Nov): the bubble only floats; it does not breathe
      const rest = Animated.timing(scale, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true });
      rest.start();
      return () => rest.stop();
    }
    const run = () =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.25, duration: MOTION.breathIn, // 30 Nov: grows by 25 % (was 10 %)
            easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: MOTION.breathOut, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      );
    let loop = null;
    // Back to the resting size gently (0.4 s), then breathe in at once
    const settle = Animated.timing(scale, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true });
    settle.start(({ finished }) => {
      if (!finished) return;
      loop = run();
      loop.start();
    });
    return () => {
      settle.stop();
      if (loop) loop.stop();
    };
  }, [scale, still, restartKey, breathing]);
  return (
    <Animated.View
      style={[
        styles.bubbleShadow,
        { width: size, height: size, alignSelf: 'center', marginVertical: 24 },
        { transform: [{ scale }] },
      ]}
    >
      {/* Explicit size, so the bubble is exactly 220 px and centred */}
      <SoapBubble size={size} tint={BUBBLE_TINT.main} />
    </Animated.View>
  );
}

// Background (graphic chart 25 Nov 2026): purple-to-chocolate vertical gradient, with four
// soft organic berry blobs that drift up and down and sway slightly (9 s per cycle).
// Still when "Reduce motion" is on.
// Positions and sizes of the visible bubbles (images cropped to the bubble, 30 Nov)
// 30 Nov (dark): fewer background bubbles (8 instead of 17), clearly smaller (14 to 40 px) or
// larger (150 to 210 px) than the mood bubbles, so the background is calmer.
const BG_BLOBS = [
  { left: 20, top: 120, size: 22, img: 'pink' },
  { left: 300, top: 90, size: 14, img: 'blue' },
  { left: 250, top: 300, size: 36, img: 'lavender' },
  { left: 40, top: 560, size: 18, img: 'peach' },
  { left: 320, top: 640, size: 28, img: 'green' },
  { left: -60, top: 380, size: 170, img: 'green' }, // 22 Dec (Maria): was blue
  { left: 230, top: 20, size: 150, img: 'lavender' },
  { left: 180, top: 690, size: 210, img: 'pink' },
  // 1 Dec: two medium bubbles (60 and 72 px, still smaller than the emotion bubbles)
  { left: 290, top: 470, size: 72, img: 'peach' },
  { left: 40, top: 230, size: 60, img: 'blue' }, // 22 Dec (Maria): was green
];
const BG_BUBBLE_OPACITY = 0.35; // same drawing as the tappable bubbles, at 35 % (30 Nov)

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => active && setReduce(v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      active = false;
      sub?.remove?.();
    };
  }, []);
  return reduce;
}

// fast: quicker drift on the loading screen (1.5 s each way instead of 4.5 s). Changing the
// speed continues from where each blob is, so there is no jump.
// Background bubbles (30 Nov, dark): each one wanders slowly across the whole screen, gliding to
// a random point (14 to 22 s per move), then to another; the reflection moves too.
function Blob({ left, top, size, img, still, splash, front, onTap }) {
  const { width, height } = useWindowDimensions();
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  useEffect(() => {
    if (still) return undefined;
    let stopped = false;
    let anim = null;
    const step = () => {
      if (stopped) return;
      const x = -size * 0.3 + Math.random() * (width - size * 0.4);
      const y = -size * 0.3 + Math.random() * (height - size * 0.4);
      const from = { x: pos.x.__getValue(), y: pos.y.__getValue() };
      const to = { x: x - left, y: y - top };
      anim = Animated.timing(pos, { toValue: to, duration: floatDuration(to.x - from.x, to.y - from.y), easing: Easing.inOut(Easing.ease), useNativeDriver: true });
      anim.start(({ finished }) => finished && step());
    };
    step();
    return () => {
      stopped = true;
      if (anim) anim.stop();
    };
  }, [still, pos, size, left, top, width, height]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        // 6 Dec: 100 % on the loading screen, then back to the usual opacity with the cross-fade
        // 22 Dec: on Home every bubble comes to the front (100 %) and can be tapped
        opacity: splash
          ? splash.interpolate({ inputRange: [0, 1], outputRange: [B.bgOpacity ?? BG_BUBBLE_OPACITY, 1] })
          : front
            ? front.interpolate({ inputRange: [0, 1], outputRange: [B.bgOpacity ?? BG_BUBBLE_OPACITY, 1] })
            : (B.bgOpacity ?? BG_BUBBLE_OPACITY),
        transform: [{ translateX: pos.x }, { translateY: pos.y }],
      }}
      pointerEvents={onTap ? 'auto' : 'none'}
    >
      <Pressable disabled={!onTap} onPress={onTap} style={{ width: size, height: size, borderRadius: size / 2 }}>
        <SoapBubble size={size} tint={BUBBLE_TINT[img] || BUBBLE_TINT.blue} />
      </Pressable>
    </Animated.View>
  );
}

function Background() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Near-black navy, diagonal (dark chart) */}
      <LinearGradient colors={G.background} locations={[0, 0.45, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

// The floating bubbles, drawn once for the whole app. 22 Dec (beta feedback): on Home they
// come in front of the screen at full strength, and tapping any of them opens the check-in.
// On every other screen they stay in the background as before.
function BackgroundBubbles({ splash, onHome, onTap }) {
  const still = useReduceMotion();
  const front = useRef(new Animated.Value(onHome ? 1 : 0)).current;
  useEffect(() => {
    if (still) {
      front.setValue(onHome ? 1 : 0);
      return undefined;
    }
    const a = Animated.timing(front, { toValue: onHome ? 1 : 0, duration: onHome ? MOTION.fadeIn : MOTION.fadeOut, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [onHome, still, front]);
  return (
    <View pointerEvents={onHome ? 'box-none' : 'none'} style={[StyleSheet.absoluteFill, { zIndex: onHome ? 2 : 0 }]}>
      {BG_BLOBS.map((b, i) => (
        <Blob key={i} {...b} still={still} splash={splash} front={splash ? null : front} onTap={onHome ? onTap : undefined} />
      ))}
    </View>
  );
}

// Every screen: a top bar with "‹ Home" on the left
// (or another link, such as "Menu" on Home) and an optional action on the right.
// centered: the text block sits in the middle, slightly above the exact centre
// (screens 08 to 12 and 15 in Figma).
// Back button (1 Dec): App provides the step to go back to for the current screen.
const BackContext = createContext(null);

function Screen({ children, onBack, left, right, centered = false, after, scroll = true, footer }) {
  const onPrev = useContext(BackContext);
  const Body = scroll ? ScrollView : View;
  const bodyStyle = [styles.content, centered && styles.centered];
  const content = (
    <>
      {children}
      {/* after: buttons placed after the text with a 32 px gap (S5, S6, S7, S8; feedback of 26 Nov) */}
      {after ? <View style={styles.after}>{after}</View> : null}
    </>
  );
  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        {left ||
          (onPrev ? (
            // "‹ Back" on the left, one step back
            <Pressable onPress={onPrev} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
              <NavIcon kind="back" />
            </Pressable>
          ) : onBack ? (
            <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Home">
              <NavIcon kind="home" />
            </Pressable>
          ) : (
            <View />
          ))}
        {right ||
          (onPrev && onBack ? (
            // "Home" on the right when Back is shown
            <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Home">
              <NavIcon kind="home" />
            </Pressable>
          ) : null)}
      </View>
      <Body
        style={{ flex: 1 }}
        contentContainerStyle={scroll ? bodyStyle : undefined}
        // 22 Dec (Maria): bounces off, so no screen stretches when dragged; long pages still scroll
        {...(scroll ? { keyboardShouldPersistTaps: 'handled', automaticallyAdjustKeyboardInsets: true, bounces: false } : {})}
      >
        {scroll ? content : <View style={bodyStyle}>{content}</View>}
      </Body>
      {/* footer: a text link at the bottom of the page (S1 "Tap the bubble to check in", 1 Dec) */}
      {footer ? <View style={styles.footer} pointerEvents="box-none">{footer}</View> : null}
    </View>
  );
}

// Fades its content in over 1.4 s (no movement); used for the
// timer and buttons that come after the steps on S6 and S8.
function FadeIn({ visible, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: visible ? 1 : 0, duration: MOTION.fadeIn, delay: visible ? MOTION.overlap : 0, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [visible, v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [MOTION.rise, 0] });
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY }] }} pointerEvents={visible ? 'auto' : 'none'}>
      {children}
    </Animated.View>
  );
}

// Shows `on` content when active, fading out (1.2 s) or in (1.4 s, after a 0.6 s overlap).
function CrossFade({ active, children, style }) {
  const v = useRef(new Animated.Value(active ? 1 : 0)).current;
  const still = useReduceMotion();
  useEffect(() => {
    if (still) {
      v.setValue(active ? 1 : 0);
      return;
    }
    Animated.timing(v, {
      toValue: active ? 1 : 0,
      duration: active ? MOTION.fadeIn : MOTION.fadeOut,
      delay: active ? MOTION.overlap : 0,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [active, v, still]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [active ? MOTION.rise * 0.75 : -MOTION.rise * 0.75, 0] });
  return (
    <Animated.View pointerEvents={active ? 'auto' : 'none'} style={[style, { opacity: v, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

// 22 Dec: Back (double arrow, Maria's comment) and Home are simple line icons, with no bubble around them (beta feedback).
function NavIcon({ kind }) {
  const stroke = { stroke: C.text, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };
  return (
    <View style={styles.navIcon}>
      <Svg width={26} height={26} viewBox="0 0 24 24">
        {kind === 'back' ? (
          <Path d="M12 5 L5 12 L12 19 M19 5 L12 12 L19 19" {...stroke} />
        ) : (
          <Path d="M3.5 11 L12 4 L20.5 11 M6 9 V19.5 H10 V14.5 H14 V19.5 H18 V9" {...stroke} />
        )}
      </Svg>
    </View>
  );
}

// Top-left link on Home and the check-in: "Menu" cross-fades into "‹ Home".
function StageTopLink({ phase, onMenu, onHome }) {
  return (
    <View style={{ minWidth: 90, height: 34 }}>
      <CrossFade active={phase === 'home'} style={StyleSheet.absoluteFill}>
        <Pressable onPress={onMenu} hitSlop={8}>
          <LinearGradient colors={G.pillHome} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.backPill}><Text style={styles.backText}>{TEXTS.menuLink}</Text></LinearGradient>
        </Pressable>
      </CrossFade>
      <CrossFade active={phase === 'checkin'} style={StyleSheet.absoluteFill}>
        <Pressable onPress={onHome} hitSlop={12} accessibilityRole="button" accessibilityLabel="Home">
          <NavIcon kind="home" />
        </Pressable>
      </CrossFade>
    </View>
  );
}

// S1 + S2/S3 in one place (27 Nov): same layout for Home and the check-in. Tapping the
// bubble keeps everything in place: the text above the bubble cross-fades, the bubble starts
// a breath in at once, and the four state bubbles appear as the breath in ends.
// 7 Dec: spotlight on the main bubble, once, on the first Home after onboarding. The screen dims
// except around the bubble, with a short card. Tapping the bubble starts the check-in;
// tapping anywhere else (or "Not now") closes it.
function HomeHint({ rect, onTapBubble, onClose }) {
  const { width, height } = useWindowDimensions();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [fade]);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const r = Math.max(rect.w, rect.h) / 2 + 14;
  const cardBelow = cy + r + 150 < height;
  const light = currentMode === 'light';
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade, zIndex: 10 }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={TEXTS.homeHintClose}>
        <Svg width={width} height={height}>
          <Defs>
            <Mask id="hintHole" maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
              <Rect x="0" y="0" width={width} height={height} fill="#FFFFFF" />
              <Circle cx={cx} cy={cy} r={r} fill="#000000" />
            </Mask>
          </Defs>
          <Rect x="0" y="0" width={width} height={height} fill={light ? 'rgba(30,58,95,0.45)' : 'rgba(0,0,0,0.6)'} mask="url(#hintHole)" />
        </Svg>
      </Pressable>
      <Pressable
        onPress={onTapBubble}
        accessibilityLabel={TEXTS.homeTap}
        style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: r }}
      />
      <View
        pointerEvents="box-none"
        style={[styles.hintCard, { backgroundColor: light ? '#FFFFFF' : '#141A24' }, cardBelow ? { top: cy + r + 20 } : { bottom: height - (cy - r) + 20 }]}
      >
        <Text style={[styles.hintTitle]}>{TEXTS.homeHintTitle}</Text>
        <Text style={[styles.body, styles.m0, styles.center, { marginTop: 8 }]}>{TEXTS.homeHintBody}</Text>
        <View style={{ marginTop: 8 }}>
          <Button label={TEXTS.homeHintClose} kind="link" onPress={onClose} />
        </View>
      </View>
    </Animated.View>
  );
}

// 28 Dec (Maria): one-time "New in Mousse" card on Home, same style as the Home hint, with only a Close button
function WhatsNew({ onClose }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [fade]);
  const light = currentMode === 'light';
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade, zIndex: 10, justifyContent: 'center' }]}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: light ? 'rgba(30,58,95,0.45)' : 'rgba(0,0,0,0.6)' }]} onPress={onClose} accessibilityLabel={TEXTS.whatsNewClose} />
      <View style={[styles.whatsNewCard, { backgroundColor: light ? '#FFFFFF' : '#141A24' }]}>
        <Text style={styles.hintTitle}>{TEXTS.whatsNewTitle}</Text>
        {TEXTS.whatsNewItems.map((it) => (
          <Text key={it.lead} style={[styles.body, styles.m0, styles.center, { marginTop: 12 }]}>
            <Text style={{ fontWeight: '600' }}>{it.lead}</Text> {it.text}
          </Text>
        ))}
        <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
          <Button label={TEXTS.whatsNewClose} onPress={onClose} />
        </View>
      </View>
    </Animated.View>
  );
}

// 2 Jan 2027 (Maria): "Why it works" pop-up, opened by the "i" next to the practice name.
// Same style as the "New in Mousse" pop-up; the text comes from TECHNIQUE_INFO (Notion "i" column).
function PracticeInfo({ text, onClose }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [fade]);
  const light = currentMode === 'light';
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade, zIndex: 10, justifyContent: 'center' }]}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: light ? 'rgba(30,58,95,0.45)' : 'rgba(0,0,0,0.6)' }]} onPress={onClose} accessibilityLabel={TEXTS.infoClose} />
      <View style={[styles.whatsNewCard, { backgroundColor: light ? '#FFFFFF' : '#141A24' }]}>
        <Text style={styles.hintTitle}>{TEXTS.infoTitle}</Text>
        <Text style={[styles.body, styles.m0, styles.center, { marginTop: 12 }]}>{text}</Text>
        <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
          <Button label={TEXTS.infoClose} onPress={onClose} />
        </View>
      </View>
    </Animated.View>
  );
}

function CheckinStage({ phase, question, onTapBubble, onPick, hint, onBubbleRect }) {
  const fade = useRef(new Animated.Value(0)).current;
  const still = useReduceMotion();
  const { width } = useWindowDimensions();
  // Home (30 Nov): the main bubble drifts slowly to random places on the screen until it is
  // tapped; then it glides back to its place (0.9 s) for the check-in.
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  useEffect(() => {
    if (phase !== 'home' || still || hint) {
      const back = Animated.timing(pos, { toValue: { x: 0, y: 0 }, duration: still ? 0 : 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
      back.start();
      return () => back.stop();
    }
    let stopped = false;
    let anim = null;
    const maxX = Math.max(0, (width - 220) / 2 - 8);
    const step = () => {
      if (stopped) return;
      const target = { x: (Math.random() * 2 - 1) * maxX, y: -40 + Math.random() * 300 };
      const from = { x: pos.x.__getValue(), y: pos.y.__getValue() };
      // same pace as the background bubbles (1 Dec)
      anim = Animated.timing(pos, { toValue: target, duration: floatDuration(target.x - from.x, target.y - from.y), easing: Easing.inOut(Easing.ease), useNativeDriver: true });
      anim.start(({ finished }) => finished && step());
    };
    step();
    return () => {
      stopped = true;
      if (anim) anim.stop();
    };
  }, [phase, still, width, pos, hint]);
  useEffect(() => {
    if (phase !== 'checkin') {
      fade.setValue(0);
      return undefined;
    }
    if (still) {
      fade.setValue(1);
      return undefined;
    }
    const a = Animated.timing(fade, { toValue: 1, duration: MOTION.appear, delay: MOTION.breathIn, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [phase, fade, still]);
  const rise = fade.interpolate({ inputRange: [0, 1], outputRange: [MOTION.rise, 0] });
  // 7 Dec: where the main bubble is on the screen, for the spotlight (measured once the screen
  // has settled, since the screen fades and rises in)
  const bubbleRef = useRef(null);
  const measureBubble = () => {
    if (!hint || !onBubbleRect) return;
    setTimeout(() => {
      bubbleRef.current?.measureInWindow?.((x, y, w, h) => {
        if (w > 0) onBubbleRect({ x, y, w, h });
      });
    }, 1200);
  };
  useEffect(() => {
    if (hint) measureBubble();
  }, [hint]);
  return (
    <>
      <View style={styles.stageTitles}>
        <CrossFade active={phase === 'checkin'} style={StyleSheet.absoluteFill}>
          <Title>{question}</Title>
        </CrossFade>
      </View>
      <Animated.View ref={bubbleRef} onLayout={measureBubble} style={{ zIndex: 1, transform: [{ translateX: pos.x }, { translateY: pos.y }] }}>
        <Pressable disabled={phase !== 'home'} onPress={onTapBubble}>
          <BreathingBubble restartKey={phase} breathing={phase !== 'home'} />
        </Pressable>
      </Animated.View>
      {/* 28 Dec (Maria, TestFlight): the four groups are removed on Home instead of only made
          invisible, because the iPhone sometimes kept showing them after the check-in */}
      {phase === 'checkin' ? (
        <Animated.View
          style={[styles.bubbleGrid, styles.bubbleGrid2, { opacity: fade, transform: [{ translateY: rise }] }]}
        >
          {GROUPS.map((g) => (
            <Bubble key={g.id} label={g.label} groupId={g.id} onPress={() => onPick(g.id)} />
          ))}
        </Animated.View>
      ) : null}
    </>
  );
}

// S2/S3 and S15/S15a: breathing question, then the 4 state bubbles appear.
function StateQuestion({ question, onPick }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: MOTION.appear, delay: MOTION.breathIn, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [fade]);
  return (
    <>
      {/* Same layout as the check-in (27 Nov): text area of the same height, so the bubble
          sits exactly where it was on S2 */}
      <View style={styles.stageTitles}>
        <Title>{question}</Title>
      </View>
      <BreathingBubble />
      <Animated.View style={[styles.bubbleGrid, styles.bubbleGrid2, { opacity: fade }]}>
        {GROUPS.map((g) => (
          <Bubble key={g.id} label={g.label} groupId={g.id} onPress={() => onPick(g.id)} />
        ))}
      </Animated.View>
    </>
  );
}

// 22 Dec: bubble size on S4 by position in the 3 x 3 grid (share of the cell)
// 22 Dec (Maria): the centre bubble is average size (no longer the biggest), to avoid biased taps.
// Big slots: corners and middle right. Grid: 0 1 2 / 3 4 5 / 6 7 8
const EMOTION_SIZES = [1, 0.84, 0.96, 0.88, 0.9, 1, 0.94, 0.82, 0.98];

// S4 and S16: optional emotion within the chosen group. Always 3 bubbles per row: the
// bubble size follows the screen width (at most 100 px).
function SpecifyEmotion({ groupId, onPick }) {
  const group = groupById(groupId);
  const { width } = useWindowDimensions();
  const gap = 16;
  const size = Math.min(100, Math.floor((width - 2 * 28 - 2 * gap) / 3));
  return (
    <>
      <Title>{TEXTS.specifyQuestion}</Title>
      <View style={[styles.bubbleGrid, { gap, marginTop: 32, marginBottom: 0 }]}>
        {/* 22 Dec (beta feedback): fixed but varied sizes, set by position and not by the
            length of the word, so a short word can sit in a big bubble and size doesn't nudge
            the choice. Long words are placed in big bubbles (word order in content.js); the centre is average size. */}
        {group.emotions.map((e, i) => {
          const bubbleSize = Math.round(size * EMOTION_SIZES[i % EMOTION_SIZES.length]);
          return (
            <View key={e} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
              <Bubble label={e} groupId={group.id} size={bubbleSize} fontSize={12} onPress={() => onPick(e)} />
            </View>
          );
        })}
      </View>
      {/* Skip as a pink text link, 24 px under the bubbles (as on S15) */}
      <View style={{ marginTop: 20 }}>
        <Button label={TEXTS.specifySkip} kind="link" onPress={() => onPick(null)} />
      </View>
    </>
  );
}

// Timer stepper (S8): round − / + buttons, value and label below.
function Stepper({ label, value, onMinus, onPlus }) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={onMinus} style={styles.stepButton}>
        <Text style={styles.stepButtonText}>−</Text>
      </Pressable>
      <View style={{ alignItems: 'center', minWidth: 90 }}>
        <Text style={styles.stepValue}>{value}</Text>
        {label ? <Text style={styles.small}>{label}</Text> : null}
      </View>
      <Pressable onPress={onPlus} style={styles.stepButton}>
        <Text style={styles.stepButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

// Settings, daily reminders (27 Nov): "From 09:00 to 22:00" on one line. Tapping a time
// opens a one-column hour picker under the line; tapping it again closes it.
const FROM_HOURS = [5, 6, 7, 8, 9, 10, 11, 12];
const TO_HOURS = [18, 19, 20, 21, 22, 23];

function HoursRange({ from, to, onFrom, onTo, style }) {
  const [open, setOpen] = useState(null); // 'from' | 'to' | null
  const hours = open === 'from' ? FROM_HOURS : TO_HOURS;
  const value = open === 'from' ? from : to;
  const timePill = (key, h) => (
    <Pressable
      onPress={() => setOpen(open === key ? null : key)}
      style={[styles.timePill, open === key && styles.choiceSelected]}
      hitSlop={6}
    >
      <Text style={styles.stepValue}>{`${pad(h)}:00`}</Text>
    </Pressable>
  );
  return (
    <>
      {/* 1 Dec: "From" and "to" each take one half, aligned with the two columns of pills above */}
      <View style={[styles.hoursRange, style]}>
        <View style={styles.hoursHalf}>
          <Text style={[styles.small, styles.hoursLabel]}>{TEXTS.settingsFrom}</Text>
          {timePill('from', from)}
        </View>
        <View style={styles.hoursHalf}>
          <Text style={[styles.small, styles.hoursLabel]}>{TEXTS.settingsTo}</Text>
          {timePill('to', to)}
        </View>
      </View>
      {open ? (
        <View style={[styles.wheel, { width: 120, alignSelf: 'center' }]}>
          <View pointerEvents="none" style={styles.wheelBand} />
          <WheelColumn
            key={open}
            items={hours.map((h) => `${pad(h)}:00`)}
            index={Math.max(0, hours.indexOf(value))}
            onChange={(i) => (open === 'from' ? onFrom(hours[i]) : onTo(hours[i]))}
          />
        </View>
      ) : null}
    </>
  );
}

// 23 Dec (Maria): "At set times": up to 5 daily times. Each row: the time (tap it to open an
// hour + minute picker under it), an on/off switch and "Remove" (when there is more than one).
const SET_HOURS = Array.from({ length: 24 }, (_, i) => i);
const SET_MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);
const NEW_TIME_HOURS = [9, 13, 18, 21, 11, 15, 20];

function SetTimes({ times, onChange }) {
  const [open, setOpen] = useState(null); // id of the time being changed
  const list = times && times.length ? times : DEFAULT_SETTINGS.setTimes;
  const change = (id, patch) => onChange(list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const add = () => {
    const used = list.map((t) => t.h);
    const h = NEW_TIME_HOURS.find((x) => !used.includes(x)) ?? 12;
    const id = `t${Date.now().toString(36)}`;
    onChange([...list, { id, h, m: 0, on: true }]);
    setOpen(id);
  };
  return (
    <>
      {list.map((t) => (
        <View key={t.id}>
          <View style={styles.cardRow}>
            <Pressable
              onPress={() => setOpen(open === t.id ? null : t.id)}
              style={[styles.timePill, open === t.id && styles.choiceSelected]}
              hitSlop={6}
            >
              <Text style={styles.stepValue}>{`${pad(t.h)}:${pad(t.m)}`}</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              {list.length > 1 ? (
                <Pressable
                  onPress={() => {
                    if (open === t.id) setOpen(null);
                    onChange(list.filter((x) => x.id !== t.id));
                  }}
                  hitSlop={8}
                >
                  <Text style={[styles.small, { color: C.accent }]}>{TEXTS.setTimesRemove}</Text>
                </Pressable>
              ) : null}
              <Switch trackColor={{ true: C.toggle, false: C.line }} value={Boolean(t.on)} onValueChange={(v) => change(t.id, { on: v })} />
            </View>
          </View>
          {open === t.id ? (
            <View style={[styles.wheel, { width: 160, alignSelf: 'center', flexDirection: 'row', marginTop: 8 }]}>
              <View pointerEvents="none" style={styles.wheelBand} />
              <WheelColumn
                key={`${t.id}-h`}
                items={SET_HOURS.map(pad)}
                index={SET_HOURS.indexOf(t.h)}
                onChange={(i) => change(t.id, { h: SET_HOURS[i] })}
              />
              <WheelColumn
                key={`${t.id}-m`}
                items={SET_MINUTES.map(pad)}
                index={Math.max(0, SET_MINUTES.indexOf(t.m - (t.m % 5)))}
                onChange={(i) => change(t.id, { m: SET_MINUTES[i] })}
              />
            </View>
          ) : null}
        </View>
      ))}
      {list.length < MAX_SET_TIMES ? (
        <>
          <Gap h={12} />
          <Button label={TEXTS.setTimesAdd} kind="link" onPress={add} />
        </>
      ) : null}
    </>
  );
}

// 23 Dec (Maria): the three benefit cards of onboarding, fading in one after the other.
function BenefitCards({ reduceMotion, onStart, onDone }) {
  const fades = useRef(TEXTS.benefits.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    onStart();
    if (reduceMotion) {
      fades.forEach((f) => f.setValue(1));
      onDone();
      return undefined;
    }
    const anim = Animated.stagger(
      1200,
      fades.map((f) => Animated.timing(f, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }))
    );
    const timer = setTimeout(() => anim.start(() => onDone()), 400);
    return () => {
      clearTimeout(timer);
      anim.stop();
    };
  }, []);
  return (
    <>
      {TEXTS.benefits.map((b, i) => (
        <Animated.View
          key={i}
          style={[styles.card, { opacity: fades[i], transform: [{ translateY: fades[i].interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }]}
        >
          {/* 23 Dec (Maria): standard font, like How it works */}
          <Text style={[styles.body, styles.m0, styles.center]}>{b}</Text>
        </Animated.View>
      ))}
    </>
  );
}

// One-line setting with a small − / + stepper (Settings: "Starting at", "Reminders stop at").
function InlineStepper({ label, value, onMinus, onPlus, style }) {
  return (
    <View style={[styles.inlineStepper, style]}>
      <Text style={[styles.body, { flex: 1 }]}>{label}</Text>
      <Pressable onPress={onMinus} style={styles.stepButtonSmall} hitSlop={6}>
        <Text style={styles.stepButtonText}>−</Text>
      </Pressable>
      <Text style={[styles.stepValue, { minWidth: 64, textAlign: 'center' }]}>{value}</Text>
      <Pressable onPress={onPlus} style={styles.stepButtonSmall} hitSlop={6}>
        <Text style={styles.stepButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

// A row of options where one is selected (frequency).
// 23 Dec (Maria): random or set times as one two-part switch, so it reads as one choice
function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.seg}>
      {options.map((o) => (
        <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.segItem, value === o.value && styles.segOn]}>
          <Text numberOfLines={1} style={[styles.choiceText, styles.center, value === o.value && styles.segTextOn]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// 23 Dec (Maria): one line that says exactly which reminders the person will get
function reminderSummary(settings) {
  if (settings.reminderMode === 'set') {
    const on = (settings.setTimes || []).filter((t) => t.on).map((t) => t.h * 60 + t.m);
    const list = [...new Set(on)].sort((a, b) => a - b).map((x) => `${pad(Math.floor(x / 60))}:${pad(x % 60)}`);
    if (!list.length) return TEXTS.reminderSummaryNone;
    const joined = list.length === 1 ? list[0] : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
    return TEXTS.reminderSummarySet(joined);
  }
  if (!settings.frequencyHours) return TEXTS.reminderSummaryNone;
  return TEXTS.reminderSummaryRandom(
    TEXTS.reminderSummaryEvery(settings.frequencyHours),
    `${pad(settings.quietEnd)}:00`,
    `${pad(settings.quietStart)}:00`
  );
}

function Choice({ options, value, onChange, thirds }) {
  return (
    <View style={styles.choiceRow}>
      {options.map((o) => (
        <Pressable
          key={String(o.value)}
          onPress={() => onChange(o.value)}
          style={[styles.choice, thirds ? styles.choiceThird : styles.choiceHalf, value === o.value && styles.choiceSelected]}
        >
          <Text numberOfLines={1} style={[styles.choiceText, styles.center, value === o.value && styles.choiceTextSelected]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// S9a: one scrolling picker row with day, hour and minute columns (24-hour time).
// The selected value sits in the highlighted band in the middle.
const WHEEL_ROW = 40;
const WHEEL_VISIBLE = 5; // odd number: the middle row is the selected one
const REMINDER_DAYS = 60; // days offered from today

function WheelColumn({ items, index, onChange, flex = 1 }) {
  const ref = useRef(null);
  const settle = (y) => {
    const i = Math.max(0, Math.min(items.length - 1, Math.round(y / WHEEL_ROW)));
    if (i !== index) onChange(i);
  };
  return (
    <ScrollView
      ref={ref}
      style={{ flex, height: WHEEL_ROW * WHEEL_VISIBLE }}
      contentContainerStyle={{ paddingVertical: WHEEL_ROW * ((WHEEL_VISIBLE - 1) / 2) }}
      contentOffset={{ x: 0, y: index * WHEEL_ROW }}
      showsVerticalScrollIndicator={false}
      snapToInterval={WHEEL_ROW}
      decelerationRate="fast"
      nestedScrollEnabled
      onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.y)}
      onScrollEndDrag={(e) => {
        if (Math.abs(e.nativeEvent.velocity?.y || 0) < 0.05) settle(e.nativeEvent.contentOffset.y);
      }}
    >
      {items.map((label, i) => (
        <Pressable
          key={`${label}-${i}`}
          style={styles.wheelRow}
          onPress={() => {
            ref.current?.scrollTo({ y: i * WHEEL_ROW, animated: true });
            onChange(i);
          }}
        >
          <Text
            style={[
              styles.wheelText,
              i === index && styles.wheelTextSelected,
              { opacity: i === index ? 1 : Math.abs(i - index) === 1 ? 0.6 : 0.35 },
            ]}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function ReminderPicker({ value, onChange }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: REMINDER_DAYS }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
  const valueDay = new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const dayIndex = Math.max(0, Math.min(REMINDER_DAYS - 1, Math.round((valueDay - today) / (24 * 3600 * 1000))));
  const hours = Array.from({ length: 24 }, (_, i) => pad(i));
  const minutes = Array.from({ length: 12 }, (_, i) => pad(i * 5));

  const set = (patch) => {
    const day = days[patch.day ?? dayIndex];
    const d = new Date(day);
    d.setHours(patch.hour ?? value.getHours(), patch.minute ?? value.getMinutes(), 0, 0);
    onChange(d);
  };

  return (
    <View style={styles.wheel}>
      <View pointerEvents="none" style={styles.wheelBand} />
      <WheelColumn
        flex={1.6}
        items={days.map((d) => `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`)}
        index={dayIndex}
        onChange={(i) => set({ day: i })}
      />
      <WheelColumn items={hours} index={value.getHours()} onChange={(i) => set({ hour: i })} />
      <WheelColumn
        items={minutes}
        index={Math.round(value.getMinutes() / 5) % 12}
        onChange={(i) => set({ minute: i * 5 })}
      />
    </View>
  );
}

// S13: Mood tracker (feedback of 26 Nov). Calendar coloured by consistency: light pink for
// consistent days (3 or more check-ins), dark berry for 1 or 2, empty otherwise. Below, one
// row per day with check-ins (most recent first) that opens to show that day's check-ins.
const formatDay = (d) => `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

function MoodTracker({ checkins }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [open, setOpen] = useState(() => ({ [dayKey(new Date())]: true }));
  const [emptyDay, setEmptyDay] = useState(null);

  const byDay = {};
  checkins.forEach((c) => {
    const k = dayKey(new Date(c.createdAt));
    (byDay[k] = byDay[k] || []).push(c);
  });

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7; // Monday first
  const cells = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(month.getFullYear(), month.getMonth(), d));

  const daysWithCheckins = cells
    .filter((d) => d && byDay[dayKey(d)])
    .sort((a, b) => b - a);

  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  return (
    <>
      <Title>{TEXTS.trackerTitle}</Title>
      <Gap h={16} />
      {/* Month view and legend in one card, as in Settings (27 Nov) */}
      <View style={[styles.card, styles.m0]}>
      <View style={styles.monthRow}>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
          <Text style={styles.monthNav}>‹</Text>
        </Pressable>
        <Text style={styles.subtitle}>
          {month.toLocaleString('en-GB', { month: 'long', year: 'numeric' })}
        </Text>
        <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
          <Text style={styles.monthNav}>›</Text>
        </Pressable>
      </View>
      {/* 21 Dec: one row per week, 7 equal columns. The old single wrapping row could push
          Sunday onto a new line on some iPhone widths, moving every date one column. */}
      <View style={styles.calendar}>
        <View style={styles.calendarWeek}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <Text key={`h${i}`} style={styles.calendarHead}>{d}</Text>
          ))}
        </View>
        {Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) => (
        <View key={`w${w}`} style={styles.calendarWeek}>
        {Array.from({ length: 7 }, (_, j) => cells[w * 7 + j] || null).map((date, j) => {
          const i = w * 7 + j;
          if (!date) return <View key={`e${i}`} style={styles.calendarCell} />;
          const k = dayKey(date);
          const count = (byDay[k] || []).length;
          const consistent = count >= CONSISTENT_DAY_CHECKINS;
          return (
            <Pressable
              key={k}
              onPress={() => {
                if (count) {
                  setEmptyDay(null);
                  setOpen((o) => ({ ...o, [k]: true }));
                } else {
                  setEmptyDay(k);
                }
              }}
              style={styles.calendarCell}
            >
              <View
                style={[
                  styles.calendarDot,
                  { backgroundColor: consistent ? C.consistent : count ? C.inconsistent : C.surfaceSoft },
                  (open[k] && count) || emptyDay === k ? styles.calendarSelected : null,
                ]}
              >
                <Text style={[styles.calendarDay, consistent ? { color: C.onConsistent } : count ? { color: C.onInconsistent } : null]}>{date.getDate()}</Text>
              </View>
            </Pressable>
          );
        })}
        </View>
        ))}
      </View>
      <Gap h={16} />
      <View style={styles.legendRow}>
        <View style={[styles.legendSwatch, { backgroundColor: C.consistent }]} />
        <Text style={styles.small}>{TEXTS.consistentDay}</Text>
      </View>
      <View style={styles.legendRow}>
        <View style={[styles.legendSwatch, { backgroundColor: C.inconsistent }]} />
        <Text style={styles.small}>{TEXTS.inconsistentDay}</Text>
      </View>
      </View>
      {emptyDay ? <Text style={[styles.body, styles.m0, { marginTop: 16 }]}>{TEXTS.noCheckin}</Text> : null}
      <View style={{ marginTop: 16 }}>
        {daysWithCheckins.map((date) => {
          const k = dayKey(date);
          const entries = byDay[k].slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          return (
            <View key={k}>
              <Pressable onPress={() => toggle(k)} style={styles.menuRow}>
                <Text style={[styles.menuText, { flex: 1 }]}>
                  {formatDay(date)} · {entries.length} check-in{entries.length === 1 ? '' : 's'}
                  {entries.length >= CONSISTENT_DAY_CHECKINS ? ' ✓' : ''}
                </Text>
                <Text style={styles.chevron}>{open[k] ? '⌄' : '›'}</Text>
              </Pressable>
              {open[k]
                ? entries.map((c) => (
                    <View key={c.id} style={styles.entry}>
                      <Text style={styles.entryTitle}>
                        {formatTime(new Date(c.createdAt))} · {groupById(c.group)?.label}
                        {c.emotion ? ` (${c.emotion})` : ''}
                      </Text>
                      {/* 28 Dec (Maria): a practice shows only when its timer went to the end */}
                      {practiceDone(c) ? <Text style={styles.small}>Practice: {techniqueLabel(practiceDone(c))}</Text> : null}
                      {practiceDone(c) ? (
                        <Text style={styles.small}>
                          {`Done, ${Math.round((c.timeSpentSec || 0) / 60)} min`}
                          {c.afterChange
                            ? ` · After: ${{ better: TEXTS.afterBetter, same: TEXTS.afterSame, worse: TEXTS.afterWorse }[c.afterChange]}`
                            : c.afterGroup
                            ? ` · After: ${groupById(c.afterGroup)?.label}${c.afterEmotion ? ` (${c.afterEmotion})` : ''}`
                            : ''}
                        </Text>
                      ) : null}
                      {c.afterNote ? <Text style={styles.small}>{`${TEXTS.afterNoteLabel}: ${c.afterNote}`}</Text> : null}
                    </View>
                  ))
                : null}
            </View>
          );
        })}
      </View>
    </>
  );
}

// ---------- Journal (28 Dec 2026, from the drawing "Mousse Journal page") ----------

const AFTER_LABEL = { better: TEXTS.afterBetter, same: TEXTS.afterSame, worse: TEXTS.afterWorse };
const stateLabel = (c) => `${groupById(c.group)?.label || ''}${c.emotion ? ` (${c.emotion})` : ''}`;
const techniqueLabel = (name) => RENAMED_TECHNIQUES[name] || name;

function JournalList({ items, month, onMonth, onWrite, onOpen }) {
  const shown = items.filter((item) => {
    const d = new Date(item.at);
    return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
  });
  const days = [];
  shown.forEach((item) => {
    const k = dayKey(new Date(item.at));
    const last = days[days.length - 1];
    if (last && last.k === k) last.items.push(item);
    else days.push({ k, items: [item] });
  });
  const move = (step) => onMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  return (
    <>
      <Title>{TEXTS.journalTitle}</Title>
      <Gap h={10} />
      <Button label={TEXTS.journalWrite} onPress={onWrite} />
      <Gap h={8} />
      <View style={styles.monthRow}>
        <Pressable onPress={() => move(-1)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Previous month">
          <Text style={styles.monthNav}>‹</Text>
        </Pressable>
        <Text style={[styles.subtitle, styles.m0]}>{month.toLocaleString('en-GB', { month: 'long', year: 'numeric' })}</Text>
        <Pressable onPress={() => move(1)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Next month">
          <Text style={styles.monthNav}>›</Text>
        </Pressable>
      </View>
      {days.length ? null : <Text style={[styles.body, styles.center, { marginTop: 24 }]}>{TEXTS.journalMonthEmpty}</Text>}
      {days.map((day) => (
        <View key={day.k} style={{ marginTop: 12 }}>
          <Text style={[styles.small, { marginBottom: 4 }]}>{formatDay(new Date(day.items[0].at))}</Text>
          {day.items.map((item) => {
            const practice = practiceDone(item.checkin);
            return (
              <Pressable
                key={item.key}
                onPress={() => onOpen(item.key)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.entry, styles.journalCard, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.entryTitle}>
                  {formatTime(new Date(item.at))} · {item.checkin ? stateLabel(item.checkin) : TEXTS.journalFree}
                </Text>
                <Text style={[styles.body, styles.m0]} numberOfLines={4}>{item.text}</Text>
                {practice ? <Text style={styles.small}>Practice: {techniqueLabel(practice)}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </>
  );
}

function JournalEmpty({ onWrite }) {
  return (
    <>
      <View style={{ width: 150, height: 150, alignSelf: 'center' }}>
        <SoapBubble size={150} />
      </View>
      <Title>{TEXTS.journalEmptyTitle}</Title>
      <Gap h={16} />
      <Text style={[styles.body, styles.m0, styles.center, { paddingHorizontal: 32 }]}>{TEXTS.journalEmptyBody}</Text>
      <View style={styles.after}>
        <Button label={TEXTS.journalWrite} onPress={onWrite} />
      </View>
    </>
  );
}

function JournalEntry({ item, onEdit, onDelete }) {
  const c = item.checkin;
  const practice = practiceDone(c);
  const at = new Date(item.at);
  const row = (label, value) => (
    <View style={styles.journalRow}>
      <Text style={[styles.small, styles.journalRowLabel]}>{label}</Text>
      <Text style={[styles.body, styles.m0, { flex: 1 }]}>{value}</Text>
    </View>
  );
  return (
    <>
      <Title>{`${formatDay(at)}, ${formatTime(at)}`}</Title>
      <Gap h={10} />
      {c ? (
        <View style={[styles.entry, styles.journalCard]}>
          <Text style={styles.entryTitle}>{stateLabel(c)}</Text>
          {practice ? row('Practice', techniqueLabel(practice)) : null}
          {AFTER_LABEL[c.afterChange] ? row('After', AFTER_LABEL[c.afterChange]) : null}
        </View>
      ) : null}
      <View style={styles.entry}>
        <Text style={[styles.body, styles.m0]}>{item.text}</Text>
      </View>
      <View style={styles.after}>
        <Button label={TEXTS.journalEdit} kind="secondary" onPress={onEdit} />
        <Pressable onPress={onDelete} accessibilityRole="button" style={({ pressed }) => [styles.buttonLink, pressed && { opacity: 0.6 }]}>
          <Text style={[styles.buttonTextLink, { color: C.warning }]}>{TEXTS.journalDelete}</Text>
        </Pressable>
      </View>
    </>
  );
}

// New entry, or an existing one being edited. The writing space gets shorter while the
// keyboard is open, so that Save stays visible above it.
function JournalWriter({ draft, onChange, onSave }) {
  const { height } = useWindowDimensions();
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', (e) => setKeyboard(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardWillHide', () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const at = new Date(draft.at);
  return (
    <>
      <Title>{TEXTS.journalQuestion}</Title>
      <Gap h={8} />
      <Text style={[styles.small, styles.center]}>{`${formatDay(at)}, ${formatTime(at)}`}</Text>
      <Gap h={16} />
      <TextInput
        style={[styles.noteInput, styles.journalInput, { height: Math.max(140, Math.min(400, height - keyboard - 330)) }]}
        multiline
        value={draft.text}
        onChangeText={onChange}
        placeholder={TEXTS.journalPlaceholder}
        placeholderTextColor={C.accent}
        accessibilityLabel={TEXTS.journalQuestion}
      />
      <Gap h={16} />
      <Button label={TEXTS.journalSave} onPress={onSave} disabled={!draft.text.trim()} />
    </>
  );
}

// Every screen change fades the new screen in (1.4 s), with no movement, over the
// background that stays in place. Home and the check-in share one key: no fade between them.
function ScreenFadeInner({ children }) {
  const v = useRef(new Animated.Value(0)).current;
  const still = useReduceMotion();
  useEffect(() => {
    if (still) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, { toValue: 1, duration: MOTION.fadeIn, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
  }, [v, still]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [MOTION.rise, 0] });
  return <Animated.View style={{ flex: 1, opacity: v, transform: [{ translateY }] }}>{children}</Animated.View>;
}

function ScreenFade({ screenKey, children }) {
  return <ScreenFadeInner key={screenKey}>{children}</ScreenFadeInner>;
}

// ---------- App ----------

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [themeReady, setThemeReady] = useState(false); // 0.9.53: saved Light/Dark choice known
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [hintRect, setHintRect] = useState(null); // 7 Dec: main bubble position for the spotlight
  // Light or dark mode (light-mode branch): chosen in Settings, Light by default.
  // The colours are switched before anything below draws, so every screen uses the new ones.
  // 2 Dec (evening): no Automatic option; Light by default (older saved 'system' counts as Light)
  const appearance = settings.appearance === 'dark' ? 'dark' : 'light';
  const mode = appearance;
  applyTheme(mode);
  const [checkins, setCheckins] = useState([]);
  const [screen, setScreen] = useState('home');
  const [session, setSession] = useState({});
  // Journal (28 Dec): entries written on the Journal page; notes after a practice stay in the check-ins
  const [journal, setJournal] = useState([]);
  const [journalMonth, setJournalMonth] = useState(new Date());
  const [journalOpen, setJournalOpen] = useState(null); // key of the entry being read
  const [journalDraft, setJournalDraft] = useState(null); // { at, text, saved, item }; item: the entry being edited
  const [reminderReturn, setReminderReturn] = useState('home');
  const [reminderDraft, setReminderDraft] = useState(new Date());
  const [reminderOrigin, setReminderOrigin] = useState('settings');
  const [reminderBack, setReminderBack] = useState('home'); // screen S9a was opened from (for Back)
  const [reminderRepeat, setReminderRepeat] = useState(false); // 8 Dec: "Repeat every day" on S9a too
  const [reminderChoice, setReminderChoice] = useState(null); // S9a quick choice: 'in30', 'in60', 'evening', 'custom'
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(Date.now());
  const [notifMessage, setNotifMessage] = useState('');
  const [splashTimeUp, setSplashTimeUp] = useState(false);
  const splashFade = useRef(new Animated.Value(0)).current; // app name on the loading screen
  const contentFade = useRef(new Animated.Value(0)).current; // first screen, revealed under it
  const [splashGone, setSplashGone] = useState(false);
  const [reminderOpening, setReminderOpening] = useState(false); // 23 Dec: opened from a reminder
  const [infoOpen, setInfoOpen] = useState(false); // 2 Jan 2027: "Why it works" pop-up on the practice screen
  const [benefitsDone, setBenefitsDone] = useState(false); // 23 Dec: benefit cards all shown
  useEffect(() => {
    if (screen !== 'technique') setInfoOpen(false); // 2 Jan 2027: the pop-up never stays open on another screen
  }, [screen]);
  const benefitsCta = useRef(new Animated.Value(0)).current; // 23 Dec: Continue fades in after the last card
  const reduceMotion = useReduceMotion();

  const checkinsRef = useRef([]);
  const journalRef = useRef([]);
  const settingsRef = useRef(DEFAULT_SETTINGS);
  const handledResponses = useRef(new Set());

  const t = (event, properties) => track(settingsRef.current.analyticsId, event, properties);

  // ----- E1 Loading screen: about 2 seconds at each opening -----
  useEffect(() => {
    // "Mousse" appears after 1 s, with the same slow fade as the other animations
    // 28 Nov: slower fade (2.4 s), in the logo's pink
    Animated.timing(splashFade, { toValue: 1, duration: 2400, delay: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
    const timer = setTimeout(() => setSplashTimeUp(true), 4200); // 1 s + 2.4 s fade + 0.8 s to read it
    return () => clearTimeout(timer);
  }, [splashFade]);

  // E1 → first screen: cross-fade (27 Nov). The background and blobs stay in place (they
  // are drawn once for the whole app); the app name fades out while the first screen
  // fades in and rises 8 px, as the practice steps do.
  useEffect(() => {
    if (!loaded || !splashTimeUp || splashGone) return;
    if (reduceMotion) {
      splashFade.setValue(0);
      contentFade.setValue(1);
      setSplashGone(true);
      return;
    }
    Animated.parallel([
      Animated.timing(splashFade, { toValue: 0, duration: MOTION.fadeOut, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(contentFade, { toValue: 1, duration: MOTION.fadeIn, delay: MOTION.overlap, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]).start(() => setSplashGone(true));
  }, [loaded, splashTimeUp, splashGone, reduceMotion, splashFade, contentFade]);

  // 0.9.53: hide the phone's launch screen once the right colours are in place
  // (and after 3 s at the latest, so the app can never stay hidden)
  useEffect(() => {
    if (themeReady) {
      const id = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 50);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setThemeReady(true), 3000);
    return () => clearTimeout(id);
  }, [themeReady]);

  // S9b "You are set up!" (27 Nov): stays about 3 s, then goes on to where the reminder was opened from
  useEffect(() => {
    if (screen !== 'reminderSet') return undefined;
    const timer = setTimeout(() => setScreen(reminderReturn), 3000);
    return () => clearTimeout(timer);
  }, [screen, reminderReturn]);

  // ----- Load saved data, clean up and top up the random reminders -----
  useEffect(() => {
    (async () => {
      // 23 Dec (Maria): opened by tapping a check-in or random reminder → a short screen
      // (about 3 s) where "Slow down. Take a few moments for yourself." slowly appears,
      // then S2 "Take a deep breath in". Normal openings keep E1 with the app name.
      // (15 Dec to 22 Dec a reminder tap skipped this screen.)
      const launch = await Notifications.getLastNotificationResponseAsync().catch(() => null);
      const launchKind = launch?.notification?.request?.content?.data?.kind;
      const fromReminder = launchKind === 'checkin' || launchKind === 'random';
      // 2 Jan 2027 (Maria): opened by tapping the "practice is over" notification → no loading
      // screen, straight to "How are you feeling after the practice?" (checked below, once the
      // check-ins are loaded).
      const practiceOverId = launchKind === 'timerEnd' ? launch?.notification?.request?.content?.data?.recordId : null;
      if (practiceOverId) splashFade.stopAnimation();
      if (fromReminder) {
        splashFade.stopAnimation();
        splashFade.setValue(0);
        setReminderOpening(true);
        Animated.timing(splashFade, { toValue: 1, duration: 1800, delay: 200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
        setTimeout(() => setSplashTimeUp(true), 3000); // 0.2 s + 1.8 s fade + 1 s to read it
      }
      const s = { ...DEFAULT_SETTINGS, ...(await loadJSON(KEYS.settings, DEFAULT_SETTINGS)) };
      // 0.9.53: apply the saved Light/Dark choice before anything is drawn
      setSettings((prev) => ({ ...prev, appearance: s.appearance }));
      setThemeReady(true);
      if (s.reminder && !s.reminder.repeat && new Date(s.reminder.at).getTime() < Date.now()) s.reminder = null;
      if (!s.analyticsId) s.analyticsId = newId();
      playSound = s.sound;
      // 17 Dec: background bubbles from the loading screen on (quiet straight away when opened from a reminder)
      if (fromReminder || practiceOverId) { ambientQuiet = true; ambientKey = 'ambient'; } // reminder opening: "parts" straight away (no loading sound)
      ambientAllowed = true;
      startAmbient();
      await cancelOldNotifications(s.reminder?.id);
      const c = await loadJSON(KEYS.checkins, []);
      const entries = await loadJSON(KEYS.journal, []);
      journalRef.current = entries;
      setJournal(entries);
      if (s.onboarded) s.randomPlan = await planRandomReminders(s, { checkins: c });
      settingsRef.current = s;
      setSettings(s);
      saveJSON(KEYS.settings, s);
      setCheckins(c);
      checkinsRef.current = c;
      // The tap itself is handled below (handleResponse), as before; here we only open on S2
      // so the home screen never shows first.
      setScreen(!s.onboarded ? 'welcome' : fromReminder ? 'checkin' : 'home');
      const practiceOver = s.onboarded && practiceOverId ? c.find((x) => x.id === practiceOverId && x.completed == null) : null;
      if (practiceOver) {
        // Skip the loading screen and open the after-practice question (handleResponse sets S15).
        splashFade.setValue(0);
        contentFade.setValue(1);
        setSplashTimeUp(true);
        setSplashGone(true);
        handleResponse(launch);
      } else if (practiceOverId) {
        splashFade.setValue(0);
        Animated.timing(splashFade, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
      }
      setLoaded(true);
      track(s.analyticsId, 'app_opened');
    })();
  }, []);

  // 17 Dec (4): when the loading screen has gone, the background changes to Calm A
  useEffect(() => {
    if (splashGone) switchToCalmAmbient();
  }, [splashGone]);

  // 18 Dec (3): once the main bubble is tapped (check-in and after) the background changes to
  // "parts"; Calm A again on the home screen
  useEffect(() => {
    if (screen === 'home') setAmbientQuiet(false);
    else if (screen === 'checkin') setAmbientQuiet(true);
  }, [screen]);

  // Back from another app or the lock screen: the background bubbles start again
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') startAmbient();
    });
    return () => sub.remove();
  }, []);

  const updateSettings = (patch) => {
    const next = { ...settingsRef.current, ...patch };
    settingsRef.current = next;
    const wasOn = playSound;
    playSound = next.sound;
    if (!next.sound) stopAllSounds();
    if (next.sound && !wasOn) startAmbient(); // Sound switched back on
    setSettings(next);
    saveJSON(KEYS.settings, next);
    return next;
  };

  // Save settings, then plan the random reminders again (frequency, quiet hours, on/off).
  const updateAndReplan = async (patch) => {
    const before = settingsRef.current;
    const next = updateSettings(patch);
    // 11 Dec: plan everything again only when the frequency, the hours or on/off change
    const keepPlan =
      ['frequencyHours', 'quietStart', 'quietEnd', 'notificationsOn', 'reminderMode'].every((k) => next[k] === before[k]) &&
      JSON.stringify(next.setTimes) === JSON.stringify(before.setTimes); // 23 Dec: set times
    const plan = await planRandomReminders(next, { keepPlan, checkins: checkinsRef.current });
    updateSettings({ randomPlan: plan });
  };

  // ----- Check-in records (background steps ⚙️) -----
  const createRecord = (record) => {
    const next = [...checkinsRef.current, record];
    checkinsRef.current = next;
    setCheckins(next);
    saveJSON(KEYS.checkins, next);
    // 11 Dec: after a check-in, no other check-in reminder in the same period
    if (settingsRef.current.onboarded && settingsRef.current.notificationsOn) updateAndReplan({}).catch(() => {});
  };

  const deleteRecord = (id) => {
    const next = checkinsRef.current.filter((c) => c.id !== id);
    checkinsRef.current = next;
    setCheckins(next);
    saveJSON(KEYS.checkins, next);
  };

  const updateRecord = (id, patch) => {
    const next = checkinsRef.current.map((c) => (c.id === id ? { ...c, ...patch } : c));
    checkinsRef.current = next;
    setCheckins(next);
    saveJSON(KEYS.checkins, next);
  };

  // ----- Journal -----
  const saveJournal = (next) => {
    journalRef.current = next;
    setJournal(next);
    saveJSON(KEYS.journal, next);
  };

  const openJournal = () => {
    setJournalMonth(new Date());
    setScreen('journal');
  };

  const writeEntry = () => {
    // Text left unsaved (for example when a reminder was tapped while writing) is still there
    const kept = journalDraft && !journalDraft.item ? journalDraft.text : '';
    setJournalDraft({ at: new Date().toISOString(), text: kept, saved: '', item: null });
    setScreen('journalWrite');
  };

  const editEntry = (item) => {
    setJournalDraft({ at: item.at, text: item.text, saved: item.text, item });
    setScreen('journalWrite');
  };

  const saveDraft = () => {
    const { at, item } = journalDraft;
    const text = journalDraft.text.trim();
    if (!text) return;
    if (!item) {
      saveJournal([...journalRef.current, { id: newId(), createdAt: at, text }]);
      setJournalMonth(new Date(at));
    } else if (item.source === 'note') {
      updateRecord(item.id, { afterNote: text });
    } else {
      saveJournal(journalRef.current.map((e) => (e.id === item.id ? { ...e, text } : e)));
    }
    Keyboard.dismiss();
    setJournalDraft(null);
    setScreen(item ? 'journalEntry' : 'journal');
  };

  // Back or Home while writing: ask first if there is text that isn't saved
  const leaveDraft = (leave) => {
    const go = () => {
      setJournalDraft(null);
      leave();
    };
    Keyboard.dismiss();
    if (!journalDraft || journalDraft.text.trim() === journalDraft.saved.trim()) {
      go();
      return;
    }
    Alert.alert(TEXTS.journalLeaveTitle, TEXTS.journalLeaveBody, [
      { text: TEXTS.journalLeaveStay, style: 'cancel' },
      { text: TEXTS.journalLeaveGo, style: 'destructive', onPress: go },
    ]);
  };

  const deleteEntry = (item) => {
    Alert.alert(TEXTS.journalDeleteTitle, TEXTS.journalDeleteBody, [
      { text: TEXTS.journalDeleteCancel, style: 'cancel' },
      {
        text: TEXTS.journalDeleteConfirm,
        style: 'destructive',
        onPress: () => {
          // A note written after a practice: only the note goes, the check-in stays in the mood tracker
          if (item.source === 'note') updateRecord(item.id, { afterNote: null });
          else saveJournal(journalRef.current.filter((e) => e.id !== item.id));
          setScreen('journal');
        },
      },
    ]);
  };

  // ----- Notification taps (E3 and timer end) -----
  const handleResponse = (response) => {
    if (!response) return;
    const id = response.notification.request.identifier;
    if (handledResponses.current.has(id)) return;
    handledResponses.current.add(id);
    const data = response.notification.request.content.data || {};
    if (data.kind === 'checkin' || data.kind === 'random') {
      // E3 Tapping a reminder → S2
      if (data.kind === 'checkin' && !settingsRef.current.reminder?.repeat) updateSettings({ reminder: null });
      const source = data.kind === 'random' ? 'random_reminder' : 'oneoff_reminder';
      t('reminder_opened', { type: data.kind === 'random' ? 'random' : 'oneoff' });
      setSession({ source });
      setScreen('checkin');
    } else if (data.kind === 'timerEnd' && data.recordId) {
      const record = checkinsRef.current.find((c) => c.id === data.recordId);
      if (record && record.completed == null) {
        finishTimer(record.id, record.timerMinutes || 0, false);
      }
    }
  };

  useEffect(() => {
    if (!loaded) return undefined;
    Notifications.getLastNotificationResponseAsync().then(handleResponse);
    const sub = Notifications.addNotificationResponseReceivedListener(handleResponse);
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // ----- Timer -----
  const running = screen === 'technique' && session.timerEndAt;
  useEffect(() => {
    if (!running) return undefined;
    // 17 Dec (3): wake up exactly on each full second before the end, so every number (and tick)
    // lasts 1 second. Before, the time was checked every 200 to 500 ms, which felt irregular.
    let id = null;
    const step = () => {
      const t0 = Date.now();
      setNow(t0);
      const left = session.timerEndAt - t0;
      id = setTimeout(step, left > 0 ? (left % 1000 || 1000) + 5 : 1000);
    };
    step();
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, session.timerEndAt]);

  // One soft tick each time the seconds change on screen (same rounding as the countdown)
  const lastTickSecond = useRef(null);
  useEffect(() => {
    if (!running) { lastTickSecond.current = null; return; }
    const shown = Math.max(0, Math.ceil((session.timerEndAt - now) / 1000 - 0.001));
    if (lastTickSecond.current !== null && shown !== lastTickSecond.current && shown > 0) playNow('tick');
    lastTickSecond.current = shown;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, running]);

  useEffect(() => {
    if (running && now >= session.timerEndAt) {
      finishTimer(session.recordId, session.timerMinutes, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, running]);

  const startTimer = async () => {
    const minutes = session.timerMinutes;
    const endAt = Date.now() + minutes * 60 * 1000;
    let notificationId = null;
    // The timer must start even if the end notification cannot be scheduled
    // (permission refused, or a change in the notifications library).
    try {
      if (settings.notificationsOn && (await hasPermission())) {
        notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: TEXTS.timerNotificationTitle,
            body: TEXTS.timerNotificationBody,
            sound: settings.sound ? (IN_EXPO_GO ? true : TIMER_CHIME_FILE) : false, // 1.1.0: clear bell (default sound in Expo Go)
            data: { kind: 'timerEnd', recordId: session.recordId },
          },
          trigger: { type: INTERVAL_TRIGGER, seconds: Math.max(1, minutes * 60), repeats: false },
        });
      }
    } catch (e) {
      notificationId = null;
    }
    updateRecord(session.recordId, { timerMinutes: minutes });
    setSession((s) => ({ ...s, timerEndAt: endAt, timerStartAt: Date.now(), timerNotificationId: notificationId }));
    setNow(Date.now());
  };

  // ⚙️ Timer ends: soft vibration if the app is open → S15
  const finishTimer = (recordId, minutes, appOpen) => {
    stopSound('tick');
    if (appOpen) {
      Vibration.vibrate(400); // no Vibration setting since 28 Nov: notifications follow the iPhone settings
      startSound('chime'); // 1.1.0
    }
    t('practice_done', { minutes, path: 'yes' });
    updateRecord(recordId, { completed: true, timeSpentSec: minutes * 60 });
    const record = checkinsRef.current.find((c) => c.id === recordId) || {};
    setSession((s) => ({
      ...s,
      recordId,
      group: s.group || record.group,
      emotion: s.emotion !== undefined ? s.emotion : record.emotion,
      timerEndAt: null,
    }));
    setScreen('after');
  };

  // Stop / leaves → S1
  const stopTimer = async () => {
    if (session.timerNotificationId) {
      await Notifications.cancelScheduledNotificationAsync(session.timerNotificationId).catch(() => {});
    }
    stopSound('tick');
    const spent = session.timerStartAt ? (Date.now() - session.timerStartAt) / 1000 : 0;
    t('practice_stopped', { minutes_spent: Math.round(spent / 60) });
    updateRecord(session.recordId, { completed: false, timeSpentSec: Math.round(spent) });
    setSession({});
    setScreen('home');
  };

  // ----- Reminder (S9a) -----
  // origin: 's9' (after the quick practice), 's17' (after a practice) or 'settings' (1 Dec)
  const openReminder = (returnTo, origin = 'settings') => {
    const base = settings.reminder ? new Date(settings.reminder.at) : new Date(Date.now() + 60 * 60 * 1000);
    base.setMinutes(Math.ceil(base.getMinutes() / 5) * 5, 0, 0);
    setReminderDraft(base);
    setReminderReturn(returnTo);
    setReminderOrigin(origin);
    setReminderBack(screen);
    setReminderChoice(null);
    setReminderRepeat(false); // 24 Dec (Maria): a new or changed practice reminder comes once
    setMessage('');
    setScreen('reminder');
  };

  // ⚙️ Save the reminder and schedule the notification
  // Schedules the practice reminder: once at `at`, or every day at that time when `repeat` is on.
  const schedulePractice = (at, repeat, body, testInSeconds) =>
    Notifications.scheduleNotificationAsync({
      content: { title: TEXTS.practiceNotificationTitle || undefined, body, sound: settingsRef.current.sound, data: { kind: 'checkin' } },
      trigger: testInSeconds
        ? { type: INTERVAL_TRIGGER, seconds: testInSeconds, repeats: false }
        : repeat
        ? { type: DAILY_TRIGGER, hour: at.getHours(), minute: at.getMinutes() }
        : { type: DATE_TRIGGER, date: at },
    });

  // Settings (1 Dec): "Repeat every day" for the practice reminder
  const togglePracticeRepeat = async (repeat) => {
    const r = settingsRef.current.reminder;
    if (!r) return;
    if (r.id) await Notifications.cancelScheduledNotificationAsync(r.id).catch(() => {});
    let at = new Date(r.at);
    if (!repeat && at.getTime() <= Date.now()) {
      // back to a single reminder: the next time it comes at that hour
      const next = new Date();
      next.setHours(at.getHours(), at.getMinutes(), 0, 0);
      if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
      at = next;
    }
    const body = TEXTS.practiceNotificationBody; // 7 Dec: always the current practice text
    const id = await schedulePractice(at, repeat, body);
    await updateAndReplan({ reminder: { ...r, id, at: at.toISOString(), repeat } });
  };

  const saveReminder = async (testInSeconds) => {
    // A daily reminder can use a time already past today: it starts the next day (8 Dec)
    if (!testInSeconds && !reminderRepeat && reminderDraft.getTime() <= Date.now()) {
      setMessage(TEXTS.reminderPast);
      return;
    }
    const ok = await askPermission();
    if (!ok) {
      setMessage(TEXTS.notificationsBlocked);
      return;
    }
    if (settings.reminder?.id) {
      await Notifications.cancelScheduledNotificationAsync(settings.reminder.id);
    }
    const at = testInSeconds ? new Date(Date.now() + testInSeconds * 1000) : reminderDraft;
    // Practice reminder (1 Dec): its own title; from S9 it also mentions the planned moment.
    // Tapping it opens the check-in, like every reminder. Keeps "Repeat every day" if it was on.
    const body = TEXTS.practiceNotificationBody; // 7 Dec: same text from S9 and from Settings
    const repeat = reminderRepeat && !testInSeconds; // 8 Dec: the switch on S9a
    const id = await schedulePractice(at, repeat, body, testInSeconds);
    t('oneoff_reminder_set', { test: Boolean(testInSeconds) });
    const wasOff = !settingsRef.current.notificationsOn;
    updateSettings({ reminder: { id, at: at.toISOString(), repeat, body }, notificationsOn: true });
    await updateAndReplan({}); // plan the check-in reminders again around the practice reminder
    void wasOff;
    setScreen('reminderSet');
  };

  const removeReminder = async () => {
    if (settings.reminder?.id) await Notifications.cancelScheduledNotificationAsync(settings.reminder.id);
    await updateAndReplan({ reminder: null });
  };

  // ----- Settings (S12) -----
  const toggleNotifications = async (value) => {
    setNotifMessage('');
    if (value) {
      const ok = await askPermission();
      if (!ok) {
        // iOS refuses: notifications are off for this app in the iPhone settings
        setNotifMessage(TEXTS.notificationsBlocked);
        return;
      }
      await updateAndReplan({ notificationsOn: true });
    } else {
      await Notifications.cancelAllScheduledNotificationsAsync();
      updateSettings({ notificationsOn: false, reminder: null, randomPlan: [] });
    }
  };

  const openPhoneSettings = () => {
    Linking.openSettings().catch(() => {});
  };

  const openFeedback = async () => {
    t('feedback_opened');
    if (!CONFIG.feedbackUrl) {
      setMessage(TEXTS.feedbackNotSet);
      return;
    }
    try {
      await Linking.openURL(CONFIG.feedbackUrl);
    } catch (e) {
      setMessage(TEXTS.feedbackNotSet);
    }
  };

  const resetApp = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await AsyncStorage.multiRemove([KEYS.settings, KEYS.checkins, KEYS.journal]);
    journalRef.current = [];
    setJournal([]);
    setJournalDraft(null);
    checkinsRef.current = [];
    setCheckins([]);
    settingsRef.current = { ...DEFAULT_SETTINGS, analyticsId: newId() };
    setSettings(settingsRef.current);
    setSession({});
    setMessage('');
    setScreen('welcome');
  };

  const goHome = () => {
    setSession({});
    setMessage('');
    setScreen('home');
  };

  const group = session.group ? groupById(session.group) : null;

  // Back targets (1 Dec). No Back on Home, the check-in, while the timer runs, after the
  // practice, or on the confirmation screen. Going back before a practice starts removes the
  // check-in record created for it, so nothing is saved twice.
  const BACK = {
    benefits: 'welcome', // 23 Dec
    look: 'benefits',
    method: 'look',
    permission: 'method',
    frequency: 'permission',
    specify: 'checkin',
    explain: 'specify',
    quick: 'explain',
    time: 'explain',
    options: 'time',
    technique: 'options',
    tracker: 'menu',
    journal: 'menu',
    journalEntry: 'journal',
    settings: 'menu',
  };
  let backHandler = null;
  if (screen === 'reminder') backHandler = () => setScreen(reminderBack);
  else if (screen === 'journalWrite') backHandler = () => leaveDraft(() => setScreen(journalDraft?.item ? 'journalEntry' : 'journal'));
  else if (screen === 'technique' && session.timerEndAt) backHandler = null;
  else if (BACK[screen]) {
    backHandler = () => {
      if ((screen === 'technique' || screen === 'quick') && session.recordId) {
        deleteRecord(session.recordId);
        setSession((s) => ({ ...s, recordId: null }));
      }
      setMessage('');
      setScreen(BACK[screen]);
    };
  }
  // End of onboarding → Home (S1). Called by S0b Continue, or by S0a when notifications are not
  // allowed (2 Dec evening: S0b is skipped then; the frequency stays at every 3 hours, changeable in Settings).
  const finishOnboarding = async (extra = {}) => {
    await updateAndReplan({ ...extra, onboarded: true, whatsNew110Seen: true, whatsNewInfoSeen: true }); // new users never see the 'New in Mousse' pop-ups (onboarding tells them about the "i")
    t('onboarding_done', {
      frequency_hours: settingsRef.current.frequencyHours,
      reminder_mode: settingsRef.current.reminderMode,
      set_times: (settingsRef.current.setTimes || []).filter((x) => x.on).length,
      notifications: settingsRef.current.notificationsOn,
    });
    setSession({});
    setScreen('home');
  };

  let body = null;

  switch (loaded ? screen : null) {
    // S0 Welcome and short presentation of the method
    case 'welcome':
      body = (
        <Screen centered after={<Button label={TEXTS.welcomeButton} onPress={() => setScreen('benefits')} />}>
          <Title>{TEXTS.welcomeTitle}</Title>
          <Gap h={16} />
          {/* Two short paragraphs, 12 px apart (27 Nov) */}
          {TEXTS.welcomeBody.split('\n\n').map((para, i) => (
            <React.Fragment key={i}>
              {i ? <Gap h={12} /> : null}
              <Text style={[styles.body, styles.m0, styles.center]}>{para}</Text>
            </React.Fragment>
          ))}
        </Screen>
      );
      break;

    // 23 Dec (Maria): one screen after the welcome: a title and the three benefits in separate
    // cards that fade in one after the other. Continue appears only after the last card.
    case 'benefits':
      body = (
        <Screen
          centered
          after={
            // 23 Dec (Maria): Continue appears only at the end, after the last card
            <Animated.View style={{ opacity: benefitsCta }} pointerEvents={benefitsDone ? 'auto' : 'none'}>
              <Button label={TEXTS.welcomeButton} onPress={() => setScreen('look')} />
            </Animated.View>
          }
        >
          <Title>{TEXTS.benefitsTitle}</Title>
          <Gap h={16} />
          <BenefitCards
            reduceMotion={reduceMotion}
            onStart={() => {
              benefitsCta.setValue(0);
              setBenefitsDone(false);
            }}
            onDone={() => {
              setBenefitsDone(true);
              if (reduceMotion) benefitsCta.setValue(1);
              else Animated.timing(benefitsCta, { toValue: 1, duration: 900, delay: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
            }}
          />
        </Screen>
      );
      break;

    // S0c Choose your look (light-mode branch, 4 Dec): Light or Dark, applied at once as a preview
    case 'look':
      body = (
        <Screen centered after={<Button label={TEXTS.welcomeButton} onPress={() => setScreen('method')} />}>
          <Title>{TEXTS.lookTitle}</Title>
          <Gap h={16} />
          <Text style={[styles.body, styles.m0, styles.center]}>{TEXTS.lookBody}</Text>
          <Gap h={16} />
          <Choice
            options={[
              { value: 'light', label: TEXTS.appearanceLight },
              { value: 'dark', label: TEXTS.appearanceDark },
            ]}
            value={appearance}
            onChange={(v) => updateSettings({ appearance: v })}
          />
        </Screen>
      );
      break;

    // S00 How it works (split from S0, 27 Nov)
    case 'method':
      body = (
        <Screen centered after={<Button label={TEXTS.welcomeButton} onPress={() => setScreen('permission')} />}>
          <Title>{TEXTS.methodTitle}</Title>
          <Gap h={16} />
          <View style={[styles.card, styles.m0]}>
            <Steps steps={TEXTS.methodSteps} />
          </View>
        </Screen>
      );
      break;

    // S0a Notification permission request → S0b
    case 'permission':
      body = (
        <Screen
          centered
          after={
            <>
              <Button
                label={TEXTS.permissionAllow}
                onPress={async () => {
                  const ok = await askPermission();
                  // 2 Dec (evening): S0b only when notifications are allowed; otherwise straight to Home
                  if (ok) {
                    updateSettings({ notificationsOn: true });
                    setScreen('frequency');
                  } else {
                    await finishOnboarding({ notificationsOn: false });
                  }
                }}
              />
              <Button
                label={TEXTS.permissionLater}
                kind="link" // 22 Dec: "Not now" as a pink link (CTA consistency)
                onPress={() => finishOnboarding({ notificationsOn: false })}
              />
            </>
          }
        >
          <Title>{TEXTS.permissionTitle}</Title>
          <Gap h={16} />
          <Text style={[styles.body, styles.m0, styles.center]}>{TEXTS.permissionBody}</Text>
        </Screen>
      );
      break;

    // S0b Reminder frequency → ⚙️ plan random reminders → S2
    case 'frequency':
      body = (
        <Screen
          centered
          after={
            <>
              {/* 23 Dec (Maria): summary of what the person will get, above Continue */}
              <View style={styles.reminderSummary}>
                <Text style={[styles.body, styles.m0, styles.center, { fontSize: 15, lineHeight: 22 }]}>{reminderSummary(settings)}</Text>
              </View>
              <Button
                label={TEXTS.frequencyContinue}
                onPress={() => finishOnboarding()}
              />
            </>
          }
        >
          {/* 2 Dec (evening): same fonts as S0a: title 22/30, line in body text */}
          <Title>{TEXTS.frequencyTitle}</Title>
          <Gap h={16} />
          {/* 23 Dec (Maria): random times or set times */}
          <Segmented
            options={[
              { value: 'random', label: TEXTS.reminderModeRandom },
              { value: 'set', label: TEXTS.reminderModeSet },
            ]}
            value={settings.reminderMode}
            onChange={(v) => updateSettings({ reminderMode: v })}
          />
          {/* 23 Dec (Maria): shows the default */}
          <View style={{ flexDirection: 'row', marginTop: 6 }}>
            <Text style={[styles.small, styles.center, { flex: 1, fontSize: 13 }]}>{TEXTS.reminderRecommended}</Text>
            <View style={{ flex: 1 }} />
          </View>
          <Gap h={16} />
          <Text style={[styles.body, styles.m0, styles.center]}>
            {settings.reminderMode === 'set' ? TEXTS.setTimesOnboarding : TEXTS.checkinHow}
          </Text>
          <Gap h={16} />
          {settings.reminderMode === 'set' ? (
            <SetTimes times={settings.setTimes} onChange={(v) => updateSettings({ setTimes: v })} />
          ) : (
          <Choice
            options={TEXTS.frequencyOptions.map((o) => ({ value: o.hours, label: o.label }))}
            value={settings.frequencyHours}
            onChange={(hours) => updateSettings({ frequencyHours: hours })}
          />
          )}
          {settings.reminderMode !== 'set' && settings.frequencyHours ? (
            // "From ... to ..." as in Settings (28 Nov)
            <HoursRange
              from={settings.quietEnd}
              to={settings.quietStart}
              onFrom={(h) => updateSettings({ quietEnd: h })}
              onTo={(h) => updateSettings({ quietStart: h })}
            />
          ) : null}
          {/* 2 Dec: the recommendation is now part of the line under the title */}
        </Screen>
      );
      break;

    // S1 Home and S2 + S3 check-in share one stage, so the change happens in place.
    case 'home':
    case 'checkin': {
      const phase = screen === 'home' ? 'home' : 'checkin';
      const showHint = phase === 'home' && settings.onboarded && !settings.homeHintSeen;
      body = (
        <Screen
          footer={
            // 1 Dec: "Tap the bubble to check in" as a pink text link at the bottom of Home
            <CrossFade active={phase === 'home'}>
              <Button
                label={TEXTS.homeTap}
                kind="link"
                onPress={() => {
                  setSession({ source: 'home' });
                  setScreen('checkin');
                }}
              />
            </CrossFade>
          }
          left={
            <StageTopLink
              phase={phase}
              onMenu={() => setScreen('menu')}
              onHome={goHome}
            />
          }
        >
          <CheckinStage
            phase={phase}
            question={TEXTS.checkInQuestion}
            hint={showHint}
            onBubbleRect={setHintRect}
            onTapBubble={() => {
              setSession({ source: 'home' });
              setScreen('checkin');
            }}
            onPick={(groupId) => {
              t('checkin_started', { source: session.source || 'home' });
              setSession((s) => ({ source: s.source || 'home', group: groupId, startedAt: new Date().toISOString() }));
              setScreen('specify');
            }}
          />
        </Screen>
      );
      break;
    }

    // S19 Menu: Mood tracker, Journaling, Vision board, Settings
    case 'menu':
      body = (
        <Screen onBack={goHome}>
          <Title>{TEXTS.menuTitle}</Title>
          <View style={{ marginTop: 16 }}>
            {[
              { label: TEXTS.menuTracker, onPress: () => setScreen('tracker') },
              { label: TEXTS.menuJournaling, onPress: openJournal }, // 28 Dec
              { label: TEXTS.menuVisionBoard, soon: true },
              { label: TEXTS.menuResources, soon: true }, // 7 Dec
              { label: TEXTS.menuSettings, onPress: () => { setMessage(''); setNotifMessage(''); setScreen('settings'); } },
            ].filter((item) => !item.soon).map((item) => ( // 24 Dec (Maria): unfinished items hidden until they exist
              <Pressable
                key={item.label}
                disabled={item.soon}
                onPress={item.onPress}
                style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.menuText, item.soon && { opacity: 0.5 }]}>{item.label}</Text>
                  {item.soon ? <Text style={styles.small}>{TEXTS.menuSoon}</Text> : null}
                </View>
                {item.soon ? null : <Text style={styles.chevron}>›</Text>}
              </Pressable>
            ))}
          </View>
        </Screen>
      );
      break;

    // S4 Do you want to specify?
    case 'specify':
      body = (
        <Screen onBack={goHome} centered>
          <SpecifyEmotion
            groupId={session.group}
            onPick={(emotion) => {
              setSession((s) => ({ ...s, emotion }));
              setScreen('explain');
            }}
          />
        </Screen>
      );
      break;

    // S5 Question, then explanation (title above the text, 20 November 2026)
    case 'explain': {
      const chooseQuick = () => {
        // S6 + ⚙️ Save the check-in (date/time, emotion group, emotion)
        // One "under 1 min" practice, at random, never the same as the last one shown
        const list = TECHNIQUES[session.group].under1;
        const fresh = list.filter((x) => x.name !== settingsRef.current.lastQuick);
        const quick = pickRandom(fresh.length ? fresh : list, 1)[0];
        updateSettings({ lastQuick: quick.name });
        const id = newId();
        t('quick_practice_shown', { source: session.source });
        createRecord({
          id,
          createdAt: new Date().toISOString(),
          source: session.source,
          path: 'A',
          group: session.group,
          emotion: session.emotion || null,
          technique: quick.name,
          timeChoice: 'under1',
        });
        setSession((s) => ({ ...s, recordId: id, technique: quick }));
        setScreen('quick');
      };
      body = (
        <Screen
          onBack={goHome}
          centered
          after={
            <>
              <Button label={TEXTS.answerYes} onPress={() => setScreen('time')} />
              {/* 22 Dec: "Not now" as a pink link (CTA consistency) */}
              <Button label={TEXTS.answerNope} kind="link" onPress={chooseQuick} />
            </>
          }
        >
          <View style={styles.tag}>
            <Text style={styles.tagText}>
              {group.label}
              {session.emotion ? ` · ${session.emotion}` : ''}
            </Text>
          </View>
          {/* 1 Dec: the explanation first, in the title font; the question below, in the body font */}
          <Gap h={16} />
          {/* 2 Dec (evening): explanation in the smaller title size (19/27) */}
          <Title small style={styles.m0}>{group.explanation}</Title>
          <Gap h={16} />
          <Text style={[styles.body, styles.m0, styles.center]}>{group.question}</Text>
        </Screen>
      );
      break;
    }

    // S6 Suggest a technique from "under 1 min"
    case 'quick':
      body = (
        <Screen
          onBack={goHome}
          centered
          after={
            <FadeIn visible>
              {/* 22 Dec (Maria): two choices instead of "Continue", so skipping takes fewer steps */}
              <Button label={TEXTS.quickHome} onPress={goHome} />
              <Button label={TEXTS.quickReminder} kind="secondary" onPress={() => openReminder('home', 's9')} />
            </FadeIn>
          }
        >
          {/* Intro in pink, so the practice name is the only title (27 Nov) */}
          {/* 2 Dec (evening): intro in the text colour, like the other explanations (was accent blue) */}
          <Text style={[styles.body, styles.m0, styles.center]}>{TEXTS.quickIntro}</Text>
          {/* 24 Dec (Maria): no practice name here, too much text on this screen */}
          <Gap h={16} />
          <View style={[styles.card, styles.m0]}>
            <Steps steps={session.technique.steps} note={session.technique.note} />
          </View>
        </Screen>
      );
      break;


    // S7 How much time do you have?
    case 'time':
      body = (
        <Screen
          onBack={goHome}
          centered
          after={[
            { key: 'under5', label: TEXTS.timeUnder5 },
            { key: 'under15', label: TEXTS.time15 },
          ].map((choice) => (
            <Button
              key={choice.key}
              label={choice.label}
              onPress={() => {
                // ⚙️ Select two technique options (random) from the table
                const options = pickTwoCategories(TECHNIQUES[session.group][choice.key]);
                setSession((s) => ({ ...s, timeChoice: choice.key, options }));
                setScreen('options');
              }}
            />
          ))}
        >
          <Title>{TEXTS.timeQuestion}</Title>
        </Screen>
      );
      break;

    // S8a Technique options
    case 'options':
      body = (
        <Screen onBack={goHome} centered>
          <Title>{TEXTS.optionsTitle}</Title>
          {/* 2 Dec: one line under the title */}
          <Gap h={16} />
          <Text style={[styles.body, styles.m0, styles.center]}>{TEXTS.optionsLine}</Text>
          <Gap h={24} />
          {session.options.map((tech) => (
            <Pressable
              key={tech.name}
              style={[styles.card, { marginVertical: 8 }]}
              onPress={() => {
                // ⚙️ Save the check-in before the practice
                const id = newId();
                const minutes = DEFAULT_MINUTES[session.timeChoice];
                t('practice_chosen', { source: session.source, time_choice: session.timeChoice });
                createRecord({
                  id,
                  createdAt: new Date().toISOString(),
                  source: session.source,
                  path: 'B',
                  group: session.group,
                  emotion: session.emotion || null,
                  technique: tech.name,
                  timeChoice: session.timeChoice,
                  timerMinutes: minutes,
                  completed: null,
                });
                setSession((s) => ({ ...s, recordId: id, technique: tech, timerMinutes: minutes, timerEndAt: null }));
                setScreen('technique');
              }}
            >
              <Text style={[styles.cardTitle, { marginBottom: 0, color: C.accent }]}>{tech.name}</Text>
            </Pressable>
          ))}
        </Screen>
      );
      break;

    // S8 Technique description with timer setup → Start; the timer then runs on the same screen,
    // under the instructions (1 Dec), with Stop below it
    case 'technique': {
      const techniqueInfo = (TECHNIQUE_INFO[session.group] || {})[session.technique.name];
      const remaining = session.timerEndAt ? (session.timerEndAt - now) / 1000 : session.timerMinutes * 60;
      const running = Boolean(session.timerEndAt);
      body = (
        <Screen
          onBack={running ? undefined : goHome}
          centered
          after={
            running ? (
              <FadeIn visible key="running">
                <Text style={[styles.countdown, { marginTop: 6 }]}>{formatCountdown(remaining)}</Text>
                {/* 1 Dec: Stop as a blue text link, like Skip */}
                <Button label={TEXTS.timerStop} kind="link" onPress={stopTimer} />
              </FadeIn>
            ) : (
              <FadeIn visible key="setup">
                <Stepper
                  value={`${session.timerMinutes} min`}
                  label={TEXTS.timerLabel}
                  onMinus={() => setSession((s) => ({ ...s, timerMinutes: Math.max(1, s.timerMinutes - 1) }))}
                  onPlus={() => setSession((s) => ({ ...s, timerMinutes: Math.min(30, s.timerMinutes + 1) }))}
                />
                <Button label={TEXTS.timerStart} onPress={startTimer} />
              </FadeIn>
            )
          }
        >
          {/* 2 Jan 2027 (Maria): "i" next to the practice name opens "Why it works" */}
          {techniqueInfo ? (
            <View style={styles.titleRow}>
              <Title style={[styles.titleInRow, { color: C.accent }]}>{session.technique.name}</Title>
              <Pressable
                onPress={() => {
                  t('practice_info_opened', { group: session.group, technique: session.technique.name });
                  setInfoOpen(true);
                }}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={TEXTS.infoOpen}
                style={({ pressed }) => [styles.infoButton, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.infoButtonText}>i</Text>
              </Pressable>
            </View>
          ) : (
            <Title style={{ color: C.accent }}>{session.technique.name}</Title>
          )}
          <Gap h={16} />
          <View style={[styles.card, styles.m0]}>
            <Steps steps={session.technique.steps} note={session.technique.note} />
          </View>
        </Screen>
      );
      break;
    }

    // S15 After the practice (1 Dec): "How are you feeling after the practice?" with three pills;
    // S16 (specify emotion) is no longer shown
    case 'after': {
      // 2 Dec: the pills now select an answer; a note can be added; Continue saves both
      const finishAfter = () => {
        const note = (session.afterNote || '').trim();
        updateRecord(session.recordId, { afterChange: session.afterChange || null, afterNote: note || null });
        t('after_check_done', { change: session.afterChange || 'none', note: Boolean(note) });
        setScreen('thanks');
      };
      body = (
        <Screen onBack={goHome} centered>
          {/* 2 Dec (evening): no breathing bubble on S15; centred screen, title then the pills */}
          <Title style={styles.m0}>{TEXTS.afterQuestion}</Title>
          <Gap h={32} />
          <View style={{ gap: 12 }}>
            {[
              { key: 'better', label: TEXTS.afterBetter },
              { key: 'same', label: TEXTS.afterSame },
              { key: 'worse', label: TEXTS.afterWorse },
            ].map((o) => (
              <Pressable
                key={o.key}
                onPress={() => setSession((s) => ({ ...s, afterChange: s.afterChange === o.key ? null : o.key }))}
                style={[styles.choice, session.afterChange === o.key && styles.choiceSelected]}
              >
                <Text style={[styles.choiceText, styles.center]}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
          {/* Note (2 Dec): saved with the check-in, shown in the mood tracker until the journal exists */}
          <Gap h={16} />
          <TextInput
            style={styles.noteInput}
            multiline
            value={session.afterNote || ''}
            onChangeText={(v) => setSession((s) => ({ ...s, afterNote: v }))}
            placeholder={TEXTS.afterNotePlaceholder}
            placeholderTextColor={C.accent}
            maxLength={1000}
          />
          <View style={styles.after}>
            <Button label={TEXTS.afterContinue} onPress={finishAfter} />
          </View>
          <View style={{ marginTop: 12 }}>
            <Button
              label={TEXTS.afterSkip}
              kind="link"
              onPress={() => {
                // Skip: the practice stays saved as done, without the after answer → S17
                updateRecord(session.recordId, { afterSkipped: true });
                t('after_check_skipped');
                setScreen('thanks');
              }}
            />
          </View>
        </Screen>
      );
      break;
    }

    // S17 Thanks for recording!
    case 'thanks':
      body = (
        // Title first, as on every screen (27 Nov)
        <Screen
          centered
          after={<Button label={TEXTS.endSession} onPress={goHome} />}
        >
          {/* 1 Dec: no reminder offer after a practice */}
          <Title>{TEXTS.thanksTitle}</Title>
          <Gap h={16} />
          <Text style={[styles.body, styles.m0, styles.center]}>{TEXTS.thanksBody}</Text>
        </Screen>
      );
      break;

    // S9a Set up a reminder (one-off, on a chosen date and time)
    case 'reminder':
      body = (
        <Screen onBack={goHome} centered>
          <Title>{TEXTS.reminderTitle}</Title>
          <Gap h={16} />
          {/* 1 Dec: quick choices (In 30 min, In 1 hour) and the picker directly on the page */}
          <Choice
            options={[
              { value: 'in30', label: TEXTS.reminderIn30 },
              { value: 'in60', label: TEXTS.reminderIn60 },
            ]}
            value={reminderChoice}
            onChange={(key) => {
              const d = new Date(Date.now() + (key === 'in30' ? 30 : 60) * 60 * 1000);
              d.setSeconds(0, 0);
              setReminderChoice(key);
              setReminderDraft(d);
              setMessage('');
            }}
          />
          <Gap h={8} />
          <ReminderPicker
            key={`${reminderChoice}-${reminderChoice ? reminderDraft.getTime() : ''}`}
            value={reminderDraft}
            onChange={(d) => {
              setReminderDraft(d);
              setReminderChoice(null);
              setMessage('');
            }}
          />
          {/* 24 Dec (Maria): no "Repeat every day" here any more; daily reminders are the Set times */}
          {message ? <Text style={styles.warning}>{message}</Text> : null}
          <Gap h={26} />
          <Button label={TEXTS.reminderSave} onPress={() => saveReminder()} />
          {/* Two buttons (27 Nov): for a new reminder "Cancel" goes back; for an existing one
              "Cancel reminder" removes it ("‹ Home" leaves without changes). */}
          {settings.reminder ? (
            <Button
              label={TEXTS.reminderCancelExisting}
              kind="secondary"
              onPress={async () => {
                await removeReminder();
                setScreen(reminderReturn);
              }}
            />
          ) : (
            <Button label={TEXTS.reminderCancel} kind="secondary" onPress={() => setScreen(reminderReturn)} />
          )}
        </Screen>
      );
      break;

    // S9b Reminder saved: text in the centre; tapping anywhere also continues
    case 'reminderSet':
      body = (
        <Pressable style={{ flex: 1 }} onPress={() => setScreen(reminderReturn)}>
          <Screen centered scroll={false}>
            <Title>{TEXTS.reminderSetTitle}</Title>
            {settings.reminder ? (
              <>
                <Gap h={16} />
                <Text style={[styles.body, styles.m0, styles.center, { color: C.accent }]}>
                  {settings.reminder.repeat
                    ? `${TEXTS.reminderSetLine} ${TEXTS.settingsEveryDayAt.toLowerCase()} ${formatTime(new Date(settings.reminder.at))}.`
                    : `${TEXTS.reminderSetLine} ${formatReminder(settings.reminder.at)}.`}
                </Text>
              </>
            ) : null}
          </Screen>
        </Pressable>
      );
      break;

    // S12 Settings
    case 'settings':
      body = (
        <Screen onBack={goHome}>
          <Title>{TEXTS.menuSettings}</Title>
          <Gap h={8} />

          {/* Settings grouped in cards, like the practice cards (27 Nov) */}
          {/* Card 1: notifications in general */}
          <View style={styles.settingsCard}>
            <View style={styles.settingRowTop}>
              <Text style={[styles.subtitle, styles.rowHeading]}>{TEXTS.settingsNotifications}</Text>
              <Switch trackColor={{ true: C.toggle, false: C.line }} value={settings.notificationsOn} onValueChange={toggleNotifications} />
            </View>
            {notifMessage ? (
              <>
                <Text style={styles.warning}>{notifMessage}</Text>
                <Button label={TEXTS.settingsOpenPhoneSettings} kind="secondary" onPress={openPhoneSettings} />
              </>
            ) : null}
            <View style={styles.cardRow}>
              <Text style={[styles.body, styles.m0, styles.bold]}>{TEXTS.settingsSound}</Text>
              <Switch trackColor={{ true: C.toggle, false: C.line }} value={settings.sound} onValueChange={(v) => updateAndReplan({ sound: v })} />
            </View>
          </View>

          {/* Appearance (light-mode branch) */}
          <View style={styles.settingsCard}>
            <Text style={[styles.subtitle, styles.cardHeading]}>{TEXTS.settingsAppearance}</Text>
            <Choice
              options={[
                { value: 'light', label: TEXTS.appearanceLight },
                { value: 'dark', label: TEXTS.appearanceDark },
              ]}
              value={appearance}
              onChange={(v) => updateSettings({ appearance: v })}
            />
          </View>

          {/* Card 2: daily (random) reminders, with when they start and stop */}
          <View style={styles.settingsCard}>
            <Text style={[styles.subtitle, styles.cardHeading]}>{TEXTS.settingsFrequency}</Text>
            {/* 27 Dec (Maria): say in words which reminders are set, as in onboarding */}
            <View style={styles.reminderSummary}>
              <Text style={[styles.body, styles.m0, { fontSize: 15, lineHeight: 22 }]}>{reminderSummary(settings)}</Text>
            </View>
            {/* 23 Dec (Maria): random times or set times */}
            <Segmented
              options={[
                { value: 'random', label: TEXTS.reminderModeRandom },
                { value: 'set', label: TEXTS.reminderModeSet },
              ]}
              value={settings.reminderMode}
              onChange={(v) => updateAndReplan({ reminderMode: v })}
            />
            <Text style={[styles.small, { marginTop: 12, marginBottom: 12 }]}>
              {settings.reminderMode === 'set' ? TEXTS.setTimesNote : TEXTS.settingsFrequencyNote}
            </Text>
            {settings.reminderMode === 'set' ? (
              <SetTimes times={settings.setTimes} onChange={(v) => updateAndReplan({ setTimes: v })} />
            ) : (
            <Choice
              options={TEXTS.frequencyOptions.map((o) => ({ value: o.hours, label: o.label }))}
              value={settings.frequencyHours}
              onChange={(hours) => updateAndReplan({ frequencyHours: hours })}
            />
            )}
            {settings.reminderMode !== 'set' && settings.frequencyHours ? (
              <>
                <HoursRange
                  from={settings.quietEnd}
                  to={settings.quietStart}
                  onFrom={(h) => updateAndReplan({ quietEnd: h })}
                  onTo={(h) => updateAndReplan({ quietStart: h })}
                />
              </>
            ) : null}
          </View>

          {/* Card 3: one-off reminder */}
          <View style={styles.settingsCard}>
            <Text style={[styles.subtitle, styles.cardHeading]}>{TEXTS.settingsOneOff}</Text>
            <Text style={[styles.small, { marginBottom: 12 }]}>{TEXTS.settingsOneOffNote}</Text>
            <Text style={[styles.body, styles.m0]}>
              {settings.reminder
                ? settings.reminder.repeat
                  ? `${TEXTS.settingsEveryDayAt} ${formatTime(new Date(settings.reminder.at))}`
                  : formatReminder(settings.reminder.at)
                : TEXTS.settingsOneOffNone}
            </Text>
            {/* 24 Dec (Maria): "Repeat every day" switch removed; the practice reminder comes once */}
            <Gap h={10} />
            <Button
              label={settings.reminder ? TEXTS.settingsOneOffChange : TEXTS.settingsOneOffSet}
              kind="secondary"
              onPress={() => openReminder('settings')}
            />
          </View>

          {/* 8 Dec: studio name (Maria Pushkina is the seller on the App Store) */}
          <Text style={[styles.small, styles.center, { color: C.text, opacity: 0.6, marginTop: 28 }]}>{TEXTS.madeBy}</Text>
          {/* 28 Dec (Maria): the About card is replaced by small text under "Made by", with the
              privacy policy link right after it, in the same colour, underlined */}
          <Text style={[styles.center, { marginTop: 8, paddingHorizontal: 8, fontSize: 13, lineHeight: 20, color: C.text, opacity: 0.6 }]}>
            {TEXTS.notMedicalAdvice}{' '}
            <Text
              accessibilityRole="link"
              suppressHighlighting={false}
              onPress={() => Linking.openURL(CONFIG.privacyUrl).catch(() => {})}
              style={{ textDecorationLine: 'underline' }}
            >
              {TEXTS.privacyButton}
            </Text>
          </Text>

          {/* 23 Dec (Maria): the reset shows in Expo Go (__DEV__) too, never in the TestFlight / App Store build */}
          {CONFIG.showTestTools || __DEV__ ? (
            <>
              <Text style={[styles.subtitle, { marginTop: 32 }]}>For testing</Text>
              <Button
                label={'Show the "New in Mousse" pop-up'}
                kind="link"
                onPress={async () => {
                  await updateSettings({ whatsNewInfoSeen: false, homeHintSeen: true });
                  goHome();
                }}
              />
              <Button label="Reset the app (deletes all data)" kind="link" onPress={resetApp} />
            </>
          ) : null}
        </Screen>
      );
      break;

    // S13 Mood tracker
    case 'tracker':
      body = (
        <Screen onBack={goHome}>
          <MoodTracker checkins={checkins} />
        </Screen>
      );
      break;

    // Journal (28 Dec)
    case 'journal': {
      const items = journalItems(checkins, journal);
      body = (
        <Screen onBack={goHome} centered={!items.length}>
          {items.length ? (
            <JournalList
              items={items}
              month={journalMonth}
              onMonth={setJournalMonth}
              onWrite={writeEntry}
              onOpen={(key) => {
                setJournalOpen(key);
                setScreen('journalEntry');
              }}
            />
          ) : (
            <JournalEmpty onWrite={writeEntry} />
          )}
        </Screen>
      );
      break;
    }

    case 'journalEntry': {
      const item = journalItems(checkins, journal).find((i) => i.key === journalOpen);
      body = (
        <Screen onBack={goHome}>
          {item ? <JournalEntry item={item} onEdit={() => editEntry(item)} onDelete={() => deleteEntry(item)} /> : null}
        </Screen>
      );
      break;
    }

    case 'journalWrite':
      body = (
        <Screen onBack={() => leaveDraft(goHome)}>
          {journalDraft ? (
            <JournalWriter draft={journalDraft} onChange={(text) => setJournalDraft((d) => (d ? { ...d, text } : d))} onSave={saveDraft} />
          ) : null}
        </Screen>
      );
      break;

    default:
      body = (
        <Screen>
          <Button label="Home" onPress={goHome} />
        </Screen>
      );
  }

  const contentRise = contentFade.interpolate({ inputRange: [0, 1], outputRange: [MOTION.rise, 0] });
  // 0.9.53: nothing is drawn under the launch screen until the Light/Dark choice is known
  if (!themeReady) return <View style={{ flex: 1 }} />;
  return (
    <View style={styles.root}>
      <StatusBar style={mode === 'light' ? 'dark' : 'light'} />
      {/* One background for every screen, so it never restarts when the screen changes */}
      <Background />
      <BackgroundBubbles
        splash={splashGone ? null : contentFade.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })}
        onHome={screen === 'home' && splashGone && !(settings.onboarded && !settings.homeHintSeen)}
        onTap={(e) => {
          // A bubble floating over the "Menu" link still opens the Menu
          const { pageX, pageY } = e?.nativeEvent || {};
          if (pageY < 110 && pageX < 150) {
            setScreen('menu');
            return;
          }
          setSession({ source: 'home' });
          setScreen('checkin');
        }}
      />
      {loaded && splashTimeUp ? (
        <Animated.View style={{ flex: 1, zIndex: 1, opacity: contentFade, transform: [{ translateY: contentRise }] }}>
          <ScreenFade
            screenKey={
              screen === 'home' || screen === 'checkin'
                ? 'stage'
                : screen
            }
          >
            <BackContext.Provider value={backHandler}>{body}</BackContext.Provider>
          </ScreenFade>
        </Animated.View>
      ) : null}
      {!splashGone ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.splash, { zIndex: 3, opacity: contentFade.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}
        >
          <Animated.Text style={[reminderOpening ? styles.reminderOpeningText : styles.splashTitle, { opacity: splashFade }]}>
            {reminderOpening ? TEXTS.reminderOpening : APP_NAME}
          </Animated.Text>
        </Animated.View>
      ) : null}
      {screen === 'technique' && infoOpen && session.technique && (TECHNIQUE_INFO[session.group] || {})[session.technique.name] ? (
        <PracticeInfo text={TECHNIQUE_INFO[session.group][session.technique.name]} onClose={() => setInfoOpen(false)} />
      ) : null}
      {screen === 'home' && splashGone && settings.onboarded && settings.homeHintSeen && !settings.whatsNewInfoSeen ? (
        <WhatsNew
          onClose={() => {
            t('whats_new', { action: 'closed', version: 'why_it_works' });
            updateSettings({ whatsNewInfoSeen: true, whatsNew110Seen: true });
          }}
        />
      ) : null}
      {screen === 'home' && splashGone && settings.onboarded && !settings.homeHintSeen && hintRect ? (
        <HomeHint
          rect={hintRect}
          onTapBubble={() => {
            t('home_hint', { action: 'tapped_bubble' });
            updateSettings({ homeHintSeen: true });
            setHintRect(null);
            setSession({ source: 'home' });
            setScreen('checkin');
          }}
          onClose={() => {
            t('home_hint', { action: 'closed' });
            updateSettings({ homeHintSeen: true });
            setHintRect(null);
          }}
        />
      ) : null}
    </View>
  );
}

// ---------- Styles: dark bubble chart (30 November 2026, branch dark-bubbles) ----------

// Colours. Dark = the dark bubble chart; Light = the light version (light-mode branch, 1 Dec,
// from the preview "mousse-light-preview.png"). C, G and B hold the current mode's values.
const DARK_C = {
  // Dark graphic chart (30 Nov, branch dark-bubbles, artifact "Mousse app flow (bubble chart)")
  text: '#DCE9F3', // body text, softened (1 Dec; was #EAF6FD)
  title: '#D6E6F2', // titles: pale blue-grey (1 Dec)
  accent: '#9FCBEB', // links, small text, tag text
  line: 'rgba(159,203,235,0.6)', // outlines (secondary buttons, pills)
  divider: '#3E5A7A', // menu and settings dividers
  onCta: '#0A1A2E', // text on the light blue buttons and the back pill
  cta: 'rgba(180,219,245,0.6)', // back pill (middle of the button gradient, 60 %)
  ctaBorder: 'rgba(201,235,255,0.5)',
  surface: 'rgba(201,235,255,0.12)', // cards
  surfaceBorder: 'rgba(201,235,255,0.25)',
  surfaceStrong: 'rgba(201,235,255,0.14)', // tag
  stepFill: 'rgba(201,235,255,0.12)', // stepper buttons
  stepBorder: 'rgba(201,235,255,0.3)',
  surfaceSoft: 'rgba(201,235,255,0.10)', // empty calendar days
  band: 'rgba(201,235,255,0.25)', // picker band
  selected: 'rgba(201,235,255,0.25)', // selected option pill
  picker: 'rgba(36,64,106,0.55)', // picker panel #24406A at 55 %
  pickerBorder: '#3E5A7A',
  secondaryFill: 'rgba(201,235,255,0.06)',
  warning: '#F4B6A6',
  consistent: '#2E6A93', // mood tracker: at least 3 check-ins (dark blue)
  onConsistent: '#EAF6FD',
  inconsistent: '#C9EBFF', // mood tracker: 1 or 2 check-ins (light blue)
  onInconsistent: '#0A1A2E',
  toggle: '#9FCBEB', // switch on
  ctaEdge: 'rgba(234,246,253,0.25)', // primary button and back pill outline
  secondaryBorder: 'rgba(205,184,255,0.45)', // secondary button outline (lavender)
  selectedBorder: '#9FCBEB', // selected option pill outline
  segThumb: 'rgba(201,235,255,0.25)', // 23 Dec: selected half of the two-part switch
};

const LIGHT_C = {
  text: '#3A4C5E', // body text: dark blue-grey
  title: '#3E5873', // titles: muted blue-grey
  accent: '#4E86B5', // links, small text, tag text
  line: 'rgba(78,134,181,0.45)',
  divider: '#D3DCE6',
  onCta: '#2E4560',
  cta: 'rgba(205,184,255,0.45)',
  ctaBorder: 'rgba(62,88,115,0.2)',
  surface: 'rgba(255,255,255,0.8)', // cards: white glass (16 Dec: 0.6 → 0.8 so the bubbles no longer show through the text)
  surfaceBorder: 'rgba(62,88,115,0.12)',
  surfaceStrong: 'rgba(78,134,181,0.12)',
  stepFill: 'rgba(255,255,255,0.65)',
  stepBorder: 'rgba(62,88,115,0.2)',
  surfaceSoft: 'rgba(62,88,115,0.06)',
  band: 'rgba(78,134,181,0.12)',
  selected: 'rgba(159,203,235,0.35)',
  picker: 'rgba(255,255,255,0.9)',
  pickerBorder: '#D3DCE6',
  secondaryFill: 'rgba(255,255,255,0.45)',
  warning: '#B5523E',
  consistent: '#2E6A93', // mood tracker: at least 3 check-ins (dark blue)
  onConsistent: '#FFFFFF',
  inconsistent: '#C9E3F5', // mood tracker: 1 or 2 check-ins (light blue)
  onInconsistent: '#2E4560',
  toggle: '#7DB6E6',
  ctaEdge: 'rgba(62,88,115,0.15)',
  secondaryBorder: 'rgba(150,125,220,0.5)',
  selectedBorder: '#7DB6E6',
  segThumb: '#FFFFFF', // 23 Dec: selected half of the two-part switch
};

const DARK_G = {
  background: ['#05070B', '#0A0D14', '#070A10'], // near-black navy, diagonal
  cta: ['rgba(247,182,210,0.25)', 'rgba(205,184,255,0.25)', 'rgba(168,216,255,0.25)'], // pale pink → lavender → light blue (1 Dec)
  pill: ['rgba(247,182,210,0.25)', 'rgba(205,184,255,0.25)', 'rgba(168,216,255,0.25)'], // Back, Home, Menu pills: same as the buttons
  pillHome: ['rgba(247,182,210,0.25)', 'rgba(205,184,255,0.25)', 'rgba(168,216,255,0.25)'], // Home and Menu: same as Back in dark mode
};
const LIGHT_G = {
  background: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], // 5 Dec, light-white branch: plain white to compare (was light blue #E1EEF9 → #D2E5F4 → #DDECF8), diagonal (1 Dec; 0.9.26: stronger, the first one looked white)
  cta: ['rgba(247,182,210,0.5)', 'rgba(205,184,255,0.5)', 'rgba(168,216,255,0.5)'], // same pastels, stronger on light
  pill: ['rgba(159,203,235,0.55)', 'rgba(159,203,235,0.55)'], // Back pill: plain light blue (2 Dec evening)
  pillHome: ['rgba(159,203,235,0.55)', 'rgba(159,203,235,0.55)'], // Home and Menu pills: the main bubble colour, like Back (6 Dec; light purple tried earlier the same day)
};

// Bubble drawing: body tint opacities (centre, 75 %, edge), bottom glow, rim colours, highlight spot.
const BG_BUBBLE_OPACITY_DARK = 0.35;
const DARK_B = {
  // 9 Dec (light-saturated 0.9.45): same deeper colours as light mode, for testing (Maria)
  tints: { '#9FCBEB': '#7DB8EA', '#C3B5F5': '#A994F2', '#9FE3B8': '#7DD9A0', '#F5C99A': '#F4B677', '#F2A3B8': '#EE87A4' },
  body: [0.04, 0.1, 0.3], glow: 0.14, spot: 0.75, rimWidth: 0.7, film: 0,
  rim: ['#F7B6D2', '#B8F0D0', '#A8D8FF', '#CDB8FF'], rimOpacity: [0.75, 0.55, 0.75, 0.55],
  rimTint: false, bgOpacity: BG_BUBBLE_OPACITY_DARK, // explicit, so a switch from light mode resets them (6 Dec)
};
const LIGHT_B = {
  // 9 Dec, branch light-saturated (Maria: light mode too pale): deeper bubble colours and a
  // stronger tint (was [0.05, 0.2, 0.45] with the original colours)
  tints: {
    '#9FCBEB': '#7DB8EA', // blue (main bubble)
    '#C3B5F5': '#A994F2', // lavender
    '#9FE3B8': '#7DD9A0', // green
    '#F5C99A': '#F4B677', // peach
    '#F2A3B8': '#EE87A4', // pink
  },
  body: [0.08, 0.28, 0.6], glow: 0.5, spot: 0.95, rimWidth: 0.5, // 6 Dec: 0.5 (was 0.7, as in dark mode)
  // 1 Dec (0.9.27, option B): soft rainbow film at 45 % over the bubble's colour, rainbow rim 0.7 px
  film: 0.45,
  // 6 Dec, light-white: rim in the bubble's own colour (was the pink / lavender / blue rainbow)
  rimTint: true, rim: ['#F7B6D2', '#CDB8FF', '#A8D8FF', '#CDB8FF'], rimOpacity: [1, 1, 1, 1],
  bgOpacity: 0.5, // 6 Dec, light-white: background bubbles at 50 % on white (70 % on 5 Dec; 35 % in dark mode)
};

const C = { ...DARK_C };
const G = { ...DARK_G };
const B = { ...DARK_B };
let currentMode = 'dark';

// Switch every colour to the given mode ('light' or 'dark') and rebuild the styles.
function applyTheme(mode) {
  if (mode === currentMode) return;
  currentMode = mode;
  Object.assign(C, mode === 'light' ? LIGHT_C : DARK_C);
  Object.assign(G, mode === 'light' ? LIGHT_G : DARK_G);
  Object.assign(B, mode === 'light' ? LIGHT_B : DARK_B);
  styles = makeStyles();
}

// Fonts: titles use a serif (the chart uses Newsreader; Georgia is built into iOS and is
// the chart's fallback), everything else the system sans serif (the chart uses Inter).
const SERIF = 'Georgia';

function makeStyles() {
  return StyleSheet.create({
  root: { flex: 1, backgroundColor: '#E8F5FC' },
  screen: { flex: 1, paddingTop: 56 },
  content: { paddingHorizontal: 28, paddingBottom: 48 },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, minHeight: 36,
  },
  navIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.text },
  // Dark chart: "‹ Home" and "Menu" in a light blue pill, like the primary button
  backPill: {
    alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999,
    borderWidth: 0.7, borderColor: C.ctaEdge, overflow: 'hidden', // pastel gradient fill (1 Dec)
  },
  // Type scale: titles serif Regular 24/32; second phrase of a title, body: Regular 16/24;
  // card and section titles Semi Bold 16; small text Regular 14.
  title: {
    fontFamily: SERIF, fontSize: 22, lineHeight: 30, fontWeight: '400', color: C.title, // 1 Dec: softer (was 24/32, #EAF6FD)
    marginTop: 24, marginBottom: 0, textAlign: 'center', // gaps after a title come from <Gap>
  },
  titleSmallSize: { fontSize: 19, lineHeight: 27 }, // 1 Dec: was 20/28
  // 2 Jan 2027: practice name with the "i" beside it (drawing i-as-popup.png)
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  titleInRow: { marginTop: 0, flexShrink: 1 },
  infoButton: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: C.accent, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  infoButtonText: { fontFamily: SERIF, fontSize: 15, lineHeight: 18, color: C.accent, fontWeight: '600' },
  subtitle: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text, marginTop: 8, marginBottom: 4 },
  titleSpace: { height: 88 },
  stageTitles: { height: 96 }, // room for a two-line title (24 + 64 + 8) above the main bubble
  body: { fontSize: 16, lineHeight: 24, color: C.text, marginVertical: 6 },
  center: { textAlign: 'center' },
  small: { fontSize: 14, lineHeight: 20, color: C.accent },
  warning: { fontSize: 14, lineHeight: 20, color: C.warning, marginVertical: 8 },
  link: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.accent },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 18,
    borderBottomWidth: 1, borderBottomColor: C.divider,
  },
  menuText: { fontSize: 16, lineHeight: 24, color: C.text },
  chevron: { fontSize: 22, color: C.text, marginLeft: 12 },
  buttonWrap: { marginVertical: 6, borderRadius: 999 },
  button: {
    height: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20,
    borderWidth: 0.7, borderColor: C.ctaEdge, overflow: 'hidden', // pastel gradient fill (1 Dec)
  },
  buttonText: { color: C.text, fontSize: 16, fontWeight: '600' },
  buttonSecondary: {
    height: 56, borderRadius: 999, borderWidth: 1, borderColor: C.secondaryBorder, // lavender outline (1 Dec)
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, marginVertical: 6,
  },
  buttonTextSecondary: { color: C.text, fontSize: 16 },
  buttonLink: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginVertical: 4 },
  buttonTextLink: { color: C.accent, fontSize: 16 },
  bubbleGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginVertical: 16 },
  bubbleGrid2: { rowGap: 18, columnGap: 20, marginTop: 8 }, // bubble (24) + 8 = 32
  bubbleShadow: {
    shadowOpacity: 0, elevation: 0, // light chart v2: no shadow, the bubbles have their own rim
  },
  bubble: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 10 },
  bubbleText: { color: C.text, fontWeight: '600', textAlign: 'center' },
  tag: {
    alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginTop: 8,
    backgroundColor: C.surfaceStrong,
  },
  tagText: { color: C.accent, fontSize: 14 },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.surfaceBorder, borderRadius: 22, padding: 20, marginVertical: 6 },
  cardTitle: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text, marginBottom: 4 },
  countdown: {
    fontSize: 96, lineHeight: 112, fontWeight: '400', textAlign: 'center', color: C.text, letterSpacing: -2,
    marginBottom: 26, // + 6 of the button = 32 fontVariant: ['tabular-nums'],
  },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 6, marginBottom: 10, gap: 14 }, // card → 32, → Start 16
  stepButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: C.stepFill, borderWidth: 1, borderColor: C.stepBorder, alignItems: 'center', justifyContent: 'center',
  },
  stepButtonText: { fontSize: 20, color: C.text },
  stepValue: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  monthNav: { fontSize: 28, color: C.accent, paddingHorizontal: 12 },
  calendar: {},
  calendarWeek: { flexDirection: 'row' },
  calendarHead: { flex: 1, textAlign: 'center', fontSize: 13, fontWeight: '600', color: C.accent, marginBottom: 6 },
  calendarCell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  calendarDot: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  wheel: {
    flexDirection: 'row', backgroundColor: C.picker, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: C.pickerBorder, marginVertical: 8, paddingHorizontal: 8,
  },
  wheelBand: {
    position: 'absolute', left: 8, right: 8, top: WHEEL_ROW * ((WHEEL_VISIBLE - 1) / 2), height: WHEEL_ROW,
    backgroundColor: C.band, borderRadius: 10,
  },
  wheelRow: { height: WHEEL_ROW, alignItems: 'center', justifyContent: 'center' },
  wheelText: { fontSize: 16, color: C.text, fontVariant: ['tabular-nums'] },
  wheelTextSelected: { fontWeight: '600' },
  centered: { flexGrow: 1, justifyContent: 'center', paddingBottom: 120 },
  after: { marginTop: 26 }, // + 6 of the first button = 32 px visible gap
  footer: { position: 'absolute', left: 28, right: 28, bottom: 40 },
  m0: { marginTop: 0, marginBottom: 0 },
  stepRow: { flexDirection: 'row', gap: 10 },
  stepNumber: { fontSize: 14, lineHeight: 24, fontWeight: '600', color: C.accent, minWidth: 12 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  choiceHalf: { width: '48%', alignItems: 'center' },
  choiceThird: { width: '31.5%', alignItems: 'center' },
  bold: { fontWeight: '600' },
  hoursRange: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16 },
  hoursHalf: { width: '48%' }, // 1 Dec: label above, time button the width of the column above
  hoursLabel: { textAlign: 'center', marginBottom: 6 },
  timePill: {
    minHeight: 44, alignSelf: 'stretch', paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.line,
    alignItems: 'center', justifyContent: 'center',
  },
  settingsCard: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.surfaceBorder, borderRadius: 22, padding: 20, marginVertical: 8 },
  cardHeading: { marginTop: 0, marginBottom: 8 },
  settingRowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowHeading: { marginTop: 0, marginBottom: 0 }, // no extra margin, so the title is centred on its switch
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hintCard: { position: 'absolute', left: 32, right: 32, borderRadius: 20, paddingVertical: 20, paddingHorizontal: 20, alignItems: 'center' },
  whatsNewCard: { marginHorizontal: 32, borderRadius: 20, paddingTop: 24, paddingBottom: 16, paddingHorizontal: 20, alignItems: 'center' },
  hintTitle: { fontFamily: SERIF, fontSize: 22, lineHeight: 30, fontWeight: '400', color: C.title, textAlign: 'center' },
  splashTitle: { fontFamily: SERIF, fontSize: 44, lineHeight: 52, fontWeight: '400', color: C.text }, // light chart: navy
  reminderOpeningText: { fontFamily: SERIF, fontSize: 28, lineHeight: 38, fontWeight: '400', color: C.text, textAlign: 'center', paddingHorizontal: 40 }, // 23 Dec
  inlineStepper: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 8 },
  stepButtonSmall: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: C.stepFill, borderWidth: 1, borderColor: C.stepBorder, alignItems: 'center', justifyContent: 'center',
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  legendSwatch: { width: 14, height: 14, borderRadius: 4 },
  calendarSelected: { borderWidth: 2, borderColor: C.text }, // navy outline on the selected day
  calendarDay: { color: C.text, fontSize: 14, fontWeight: '600' },
  noteInput: { minHeight: 96, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 14, fontSize: 16, lineHeight: 22, color: C.text, textAlignVertical: 'top' },
  journalCard: { gap: 8, paddingVertical: 16, paddingHorizontal: 18 },
  journalRow: { flexDirection: 'row', gap: 12 },
  journalRowLabel: { width: 64, lineHeight: 24 },
  journalInput: { backgroundColor: C.surface, lineHeight: 24 },
  entry: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.surfaceBorder, borderRadius: 22, padding: 20, marginVertical: 6 },
  entryTitle: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, justifyContent: 'space-between' }, // 2 x 2 grid
  choice: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8, // 1 Dec: room for "Every 3 hours" on one line
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
  },
  choiceSelected: { backgroundColor: C.selected, borderColor: C.selectedBorder },
  choiceText: { color: C.text, fontSize: 16 },
  choiceTextSelected: {},
  // 23 Dec (Maria): two-part switch for random or set times
  seg: { flexDirection: 'row', backgroundColor: C.surfaceSoft, borderWidth: 1, borderColor: C.surfaceBorder, borderRadius: 24, padding: 4 },
  segItem: { flex: 1, minHeight: 40, borderRadius: 20, justifyContent: 'center', paddingHorizontal: 6 },
  segOn: { backgroundColor: C.selected, borderWidth: 1.5, borderColor: C.selectedBorder }, // 27 Dec (Maria): light blue like the selected pills (white was invisible on white)
  segTextOn: { fontWeight: '600' },
  reminderSummary: { backgroundColor: C.selected, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, marginBottom: 12 }, // 28 Nov: no bold when selected (it made the labels wrap); the fill and outline show the choice
});
}
let styles = makeStyles();
