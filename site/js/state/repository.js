// Repository: laden en bewaren van het document, via een opslag-adapter (de Storage-poort).
// Features krijgen alleen het actieve profiel te zien; profielen wisselen kan later zonder dat zij veranderen.
import { upgrade } from './migrations.js?v=35';

export const KEYS = { v2: 'piano:v2', v1: 'piano:v1', oldLessons: 'piano:lessen' };

/**
 * @param {import('../ports/index.js').Storage} storage
 */
export function createRepository(storage) {
  const read = k => { try { const r = storage.get(k); return r ? JSON.parse(r) : null; } catch (e) { return null; } };
  const v2 = read(KEYS.v2);
  const doc = upgrade({ v2, v1: read(KEYS.v1), oldLessons: read(KEYS.oldLessons) || [] });
  const repo = {
    /** Het actieve profiel (hetzelfde object zolang er niet gewisseld wordt). */
    get profile() { return doc.profiles[doc.activeProfile]; },
    /** Het hele document (voor later: profielen kiezen). */
    get doc() { return doc; },
    /** Schrijft alles weg onder piano:v2. piano:v1 blijft staan als vangnet. */
    save() { try { storage.set(KEYS.v2, JSON.stringify(doc)); return true; } catch (e) { return false; } }
  };
  // Net gemigreerd: meteen wegschrijven, zodat het nieuwe schema vaststaat.
  if (!v2 || v2.schema !== doc.schema) repo.save();
  return repo;
}
