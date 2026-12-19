// Het contract van een feature. Alleen JSDoc; zie docs/how-to/nieuwe-feature.md.

/**
 * Gedeelde context die elke feature bij setup krijgt.
 * @typedef {object} Ctx
 * @property {ReturnType<import('../state/session.js').createSession>} session  actief profiel + vandaag
 * @property {import('../ports/index.js').SoundOut} sound
 * @property {import('../ports/index.js').Storage} storage
 * @property {ReturnType<import('./events.js').createEvents>} events  'settings', 'data', 'onboarding'
 * @property {{ prev: string }} nav   vorige #hash (voor terugknoppen)
 */

/**
 * @typedef {object} Feature
 * @property {string} id
 * @property {string[]} [views]       id's van de schermen (section) die bij deze feature horen
 * @property {(hash: string) => boolean} [match]  hoort deze #hash (zonder #) bij mij?
 * @property {(ctx: Ctx) => void} [setup]          eenmalig: knoppen koppelen
 * @property {(hash: string) => void} [enter]      scherm openen (ook bij wisselen binnen dezelfde feature)
 * @property {(nextHash: string) => void} [leave]  scherm verlaten naar een andere feature
 */
export {};
