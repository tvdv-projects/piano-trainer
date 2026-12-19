// Tests voor opslag en schemamigratie (met een nep-opslag in plaats van localStorage).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate1to2, upgrade, SCHEMA, DEFAULT_SETTINGS } from '../site/js/state/migrations.js';
import { createRepository, KEYS } from '../site/js/state/repository.js';
import { createSession } from '../site/js/state/session.js';

const memory = init => { const m = new Map(Object.entries(init)); return { get: k => m.get(k) ?? null, set: (k, v) => m.set(k, v), persist() {}, m }; };

// Zoals het echt in piano:v1 staat (versie 25).
const V1 = { version: 1, lessons: [0, 1], practiced: [0], settings: { phase: '2', kid: false, sensitivity: 0.7, voice: 'rhodes', onboarded: true }, days: { '2026-12-18': { rush: 300, playNotes: 40, playAvgMs: 1800 } } };

test('migratie 1 → 2 behoudt alles', () => {
  const doc = migrate1to2(V1, [3]);
  assert.equal(doc.schema, SCHEMA);
  const p = doc.profiles[doc.activeProfile];
  assert.deepEqual(p.days, V1.days);
  assert.deepEqual(p.lessons, [0, 1, 3]);
  assert.deepEqual(p.practiced, [0]);
  assert.equal(p.settings.voice, 'rhodes');
  assert.equal(p.settings.theme, DEFAULT_SETTINGS.theme, 'nieuwe instelling krijgt standaard');
});

test('upgrade: leeg, kapot en al nieuw', () => {
  assert.equal(Object.keys(upgrade().profiles).length, 1);
  const bad = upgrade({ v2: { schema: 2, activeProfile: 'x', profiles: {} } });
  assert.ok(bad.profiles[bad.activeProfile]);
  const v2 = upgrade({ v2: migrate1to2(V1), v1: { days: { '2020-01-01': { rush: 9 } } } });
  assert.ok(!('2020-01-01' in v2.profiles.p1.days), 'v2 gaat voor v1');
});

test('repository: leest v1, schrijft v2, laat v1 staan', () => {
  const st = memory({ [KEYS.v1]: JSON.stringify(V1) });
  const repo = createRepository(st);
  assert.equal(repo.profile.settings.phase, '2');
  repo.profile.days['2026-12-19'] = { name: 60 };
  repo.save();
  assert.equal(st.m.get(KEYS.v1), JSON.stringify(V1), 'v1 onveranderd (vangnet)');
  const again = createRepository(st);
  assert.equal(again.profile.days['2026-12-19'].name, 60);
});

test('repository: kapotte opslag geeft een leeg profiel', () => {
  const repo = createRepository(memory({ [KEYS.v2]: '{kapot', [KEYS.v1]: 'ook kapot' }));
  assert.deepEqual(repo.profile.days, {});
});

test('sessie: tellers van vandaag', () => {
  const repo = createRepository(memory({}));
  const s = createSession(repo);
  s.inc('rush'); s.inc('rush', 4);
  assert.equal(s.day().rush, 5);
  s.set('kid', true);
  assert.equal(repo.profile.settings.kid, true);
});
