# Een nieuw scherm (feature) toevoegen

1. Zet het scherm in `index.html` als `<section class="view" id="vMijnScherm" hidden>…</section>`.
2. Maak `site/js/features/mijn-scherm.js`:
   ```js
   import { $ } from '../ui/dom.js?v=26';
   let ctx;
   /** @type {import('../app/feature.js').Feature} */
   export default {
     id: 'mijn-scherm',
     views: ['vMijnScherm'],
     match: h => h === 'mijnscherm',          // #mijnscherm
     setup(c) { ctx = c; $('mijnKnop').onclick = () => { /* … */ }; },
     enter(h) { /* tekenen met ctx.session.data */ },
     leave(next) { /* timers stoppen e.d. */ }
   };
   ```
3. Meld hem aan in `site/js/main.js`: importeren, aan `features` toevoegen (voor `setup`) en aan de lijst van `createRouter` (voor de route).
4. Stijl in een nieuw `site/css/mijn-scherm.css`, gelinkt in `index.html` vóór `kid.css` en `layout.css`.
5. Regels: geen andere feature importeren (gebruik `ctx.events`), geen adapter importeren (gebruik `ctx`), pure logica in `core/` met een test.
6. Gebruik bij nieuwe imports het huidige `?v=`-nummer; het releasescript hoogt alles op.
