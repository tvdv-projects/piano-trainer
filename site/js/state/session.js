// Sessie: het actieve profiel plus kleine hulpjes om vandaag bij te houden. Wordt als ctx aan elke feature gegeven.
import { dayKey } from '../core/util.js?v=35';

/**
 * @param {ReturnType<import('./repository.js').createRepository>} repo
 */
export function createSession(repo) {
  const today = dayKey(new Date());
  const s = {
    today,
    get data() { return repo.profile; },
    get settings() { return repo.profile.settings; },
    /** Statistiek per noot van het actieve profiel (zie core/notestats.js). */
    get stats() { return (repo.profile.noteStats ||= {}); },
    /** Gegevens van vandaag (maakt ze aan). */
    day() { return (repo.profile.days[today] ||= {}); },
    /** Teller van vandaag ophogen. */
    inc(k, v = 1) { const d = s.day(); d[k] = (d[k] || 0) + v; },
    /** Instelling wijzigen en bewaren. */
    set(k, v) { repo.profile.settings[k] = v; repo.save(); },
    persist: () => repo.save()
  };
  return s;
}
