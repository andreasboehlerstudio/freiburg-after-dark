import { VOICE_CATALOG } from './voice-catalog.js';

export const VOICE_URLS = Object.fromEntries(Object.values(VOICE_CATALOG).flat().map(line => [
  line.id, new URL('../assets/audio/lines/' + line.id + '.mp3', import.meta.url).href
]));

// Keep the first four recordings available to existing previews and boot code.
export const SIGNATURE_LINES = {};
export const LINE_URLS = {};
export const LINES_BY_TRIGGER = {};
for (const [hero, recordings] of Object.entries(VOICE_CATALOG)) {
  SIGNATURE_LINES[hero] = recordings[0];
  LINE_URLS[hero] = VOICE_URLS[hero];
  const groups = LINES_BY_TRIGGER[hero] = {};
  for (const line of recordings) (groups[line.trigger] ??= []).push(line);
}

// Each actor cycles through a full set before repeating. The campaign owns
// the counters so changing levels keeps the next line, even in co-op.
export function nextLine(counts, hero, trigger) {
  const group = LINES_BY_TRIGGER[hero]?.[trigger];
  if (!group?.length) return;
  const count = counts.get(hero + '/' + trigger) || 0;
  return group[count % group.length];
}

export function upcomingLineIds(heroes, counts) {
  const ids = [];
  for (const {heroId} of heroes) {
    for (const trigger of Object.keys(LINES_BY_TRIGGER[heroId] || {})) {
      ids.push(nextLine(counts, heroId, trigger).id);
    }
  }
  return ids;
}

// Give the impact transient room, then keep the subtitle through the fade.
export const LINE_DELAY = .09;
