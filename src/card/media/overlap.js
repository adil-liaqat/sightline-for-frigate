/**
 * Overlapping clips: find clips from different cameras that happened at the same time.
 *
 * Pure functions with no card state, so the rules are easy to test.
 *
 * Two clips belong together when they come from different cameras and overlap at all, or start no more than
 * `gap` seconds after the other one ended (a person walking from one camera's view into the next leaves a gap of a
 * few seconds). Clips chain: A is close to B and B is close to C is one group of three, but a group never spans more
 * than `maxSpan` seconds, so a busy afternoon does not become one huge group. Clips of one camera are never grouped
 * with each other on their own (the timeline already merges those), but they can join a group through a clip of
 * another camera.
 */

/** Defaults: how far apart (seconds) two clips may be and still belong together, and the longest a group may run. */
export const OVERLAP_DEFAULT_GAP = 5;
export const OVERLAP_MAX_SPAN = 120;

/** End of a clip in unix seconds; an event without an end (still running) lasts until `now`. */
export function overlapClipEnd(ev, now = Date.now() / 1000) {
  const start = Number(ev?.start_time);
  const end = Number(ev?.end_time);
  if (Number.isFinite(end) && end > start) return end;
  return Math.max(start + 1, now);
}

/**
 * @param {Array} events        clips in display order (newest first)
 * @param {object} [options]    { gap: seconds a clip may start after another one ended (default 5, 0 = only clips
 *   that overlap), maxSpan: longest a group may run in seconds (default 120), now: unix seconds }
 * @returns {Array} the same clips in the same order, where each group of clips that belong together
 *   is replaced (at the place of its first member) by { group: true, id, events, start, end }
 *   and every other clip stays { group: false, ev }.
 */
export function groupOverlappingClips(events, options = {}) {
  const gap = Number.isFinite(options.gap) ? Math.max(0, options.gap) : OVERLAP_DEFAULT_GAP;
  const maxSpan = Number.isFinite(options.maxSpan) ? options.maxSpan : OVERLAP_MAX_SPAN;
  const now = Number.isFinite(options.now) ? options.now : Date.now() / 1000;
  const list = Array.isArray(events) ? events : [];
  // Only clips that can be played together: they need a video and a camera.
  const items = list
    .map((ev, index) => ({ ev, index, start: Number(ev?.start_time), end: overlapClipEnd(ev, now) }))
    .filter((x) => x.ev && x.ev.has_clip && x.ev.camera && Number.isFinite(x.start));
  items.sort((a, b) => a.start - b.start);
  // Walk the clips from the oldest. A clip joins the newest open group that holds a clip of another camera ending
  // within `gap` seconds of its start, as long as the group stays within `maxSpan`; otherwise it opens a group.
  const groups = [];
  let open = [];
  for (const x of items) {
    open = open.filter((g) => g.end + gap >= x.start); // sorted by start: an older group that is out of reach stays out
    let home = null;
    for (let i = open.length - 1; i >= 0 && !home; i--) {
      const g = open[i];
      if (!g.members.some((m) => m.ev.camera !== x.ev.camera && m.end + gap >= x.start)) continue;
      const span = Math.max(g.end, x.end) - g.start;
      if (span <= Math.max(maxSpan, g.firstSpan)) home = g; // a single long clip may still pair with its neighbours
    }
    if (home) { home.members.push(x); home.end = Math.max(home.end, x.end); continue; }
    const g = { members: [x], start: x.start, end: x.end, firstSpan: x.end - x.start };
    groups.push(g);
    open.push(g);
  }
  const groupOf = new Map(); // clip -> group
  for (const g of groups) {
    if (g.members.length < 2 || new Set(g.members.map((m) => m.ev.camera)).size < 2) continue;
    const id = 'ovg-' + g.members.map((m) => String(m.ev.id)).sort().join('|');
    const out = { group: true, id, events: g.members.map((m) => m.ev), start: g.start, end: g.end };
    for (const m of g.members) groupOf.set(m.ev, out);
  }
  const out = [];
  const placed = new Set();
  for (const ev of list) {
    const g = groupOf.get(ev);
    if (!g) { out.push({ group: false, ev }); continue; }
    if (placed.has(g)) continue; // the group already stands where its first member was
    placed.add(g);
    out.push(g);
  }
  return out;
}

/**
 * Where a clip stands against the shared clock.
 * @param {number} t shared time (unix seconds), @param {object} ev the clip,
 * @param {number} [videoDuration] the loaded video's real length, when known
 * @returns {{state:'before'|'playing'|'after', rel:number, end:number}} rel = seconds into the clip
 */
export function togetherClipState(t, ev, videoDuration, now = Date.now() / 1000) {
  const start = Number(ev.start_time);
  const end = Number.isFinite(videoDuration) && videoDuration > 0 ? start + videoDuration : overlapClipEnd(ev, now);
  const rel = t - start;
  if (rel < 0) return { state: 'before', rel, end };
  if (t > end) return { state: 'after', rel, end };
  return { state: 'playing', rel, end };
}
