// Journal (28 Dec 2026): one list with the notes written after a practice (saved in the
// check-in as `afterNote`) and the entries written on the Journal page itself.

const timeOf = (iso) => new Date(iso).getTime();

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
    checkin: null, // never a state here: the person did not choose one for this entry (Maria, 28 Dec)
  }));
  return [...notes, ...own].sort((a, b) => timeOf(b.at) - timeOf(a.at));
}

// The practice to show with a check-in or an entry: only if its timer went to the end
// (Maria, 28 Dec). After "Not now" the app saves the short practice it displays, without
// knowing whether the person did it, so that one is never shown as done.
export function practiceDone(checkin) {
  return checkin && checkin.completed === true ? checkin.technique || null : null;
}
