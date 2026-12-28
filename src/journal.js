// Journal (28 Dec 2026): one list with the notes written after a practice (saved in the
// check-in as `afterNote`) and the entries written on the Journal page itself.

// An entry started within this time after a check-in is linked to it (Maria, 28 Dec)
export const LINK_WINDOW_MS = 60 * 60 * 1000;

const timeOf = (iso) => new Date(iso).getTime();

// The latest check-in of the hour before `at` (ISO), or null: then it is a "Free entry".
export function checkinToLink(checkins, at) {
  const end = timeOf(at);
  const recent = checkins.filter((c) => {
    const age = end - timeOf(c.createdAt);
    return age >= 0 && age <= LINK_WINDOW_MS;
  });
  return recent.reduce((last, c) => (!last || timeOf(c.createdAt) >= timeOf(last.createdAt) ? c : last), null);
}

// Everything the Journal shows, newest first.
// source 'note': written after a practice; source 'entry': written in the Journal.
export function journalItems(checkins, entries) {
  const notes = checkins
    .filter((c) => (c.afterNote || '').trim())
    .map((c) => ({ key: `note-${c.id}`, source: 'note', id: c.id, at: c.createdAt, text: c.afterNote, checkin: c }));
  const own = entries.map((e) => ({
    key: `entry-${e.id}`,
    source: 'entry',
    id: e.id,
    at: e.createdAt,
    text: e.text,
    checkin: (e.checkinId && checkins.find((c) => c.id === e.checkinId)) || null,
  }));
  return [...notes, ...own].sort((a, b) => timeOf(b.at) - timeOf(a.at));
}

// The practice to show with an entry: none if a full practice was chosen but never started.
export function practiceDone(checkin) {
  if (!checkin || !checkin.technique) return null;
  if (checkin.path === 'B' && checkin.completed == null) return null;
  return checkin.technique;
}
