#!/usr/bin/env python3
"""Rooktest: doorloopt alle schermen en de belangrijkste stromen van de app in een echte browser.

Gebruik:  python3 tools/smoke.py [--chrome /pad/naar/chrome] [--shots map]
Vereist:  pip install playwright  (en een Chromium/Chrome)
Start zelf een lokale server op een vrije poort. Exitcode 0 = alles goed.
"""
import argparse, functools, http.server, json, os, socketserver, sys, threading, re
from pathlib import Path
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parent.parent / 'site'

# Nep-microfoon: een oscillator waarvan de toonhoogte de test kan instellen (window.__osc).
FAKE_MIC = """
navigator.mediaDevices.getUserMedia = async () => {
  const c = new AudioContext(); const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 261.63;
  const g = c.createGain(); g.gain.value = 0.3; const d = c.createMediaStreamDestination();
  o.connect(g).connect(d); o.start(); window.__osc = o; window.__oscGain = g; return d.stream;
};
"""

# Tikt de toets met dit MIDI-nummer aan op het schermklavier (zwart: data-m, wit: data-k).
CLICK_MIDI = """m => { const p = document.getElementById('piano');
  const b = p.querySelector(`[data-m="${m}"]`) || [...p.querySelectorAll('[data-k]')].find(x => { const k = +x.dataset.k; return 12 * (Math.floor(k / 7) + 1) + [0, 2, 4, 5, 7, 9, 11][k % 7] == m; });
  b.click(); }"""

# Startgegevens voor de slimme herhaling (vóór het laden, één keer per tabblad): noten in de vioolsleutel gaan goed,
# A2 in de bas (b:19) gaat vaak mis en wordt aangezien voor C.
SEED_STATS = """if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1');
  const good = { seen: 8, correct: 8, ms: 1500, recent: [1, 1, 1, 1, 1, 1, 1, 1], conf: {} };
  localStorage.setItem('piano:v2', JSON.stringify({ schema: 2, activeProfile: 'p1', profiles: { p1: { name: 'Ik',
    settings: { onboarded: true }, days: {}, lessons: [0, 1, 2], practiced: [0, 1, 2],
    noteStats: { 't:28': good, 't:29': good, 't:30': good, 't:31': good, 't:32': good,
      'b:19': { seen: 8, correct: 3, ms: 3200, recent: [0, 1, 0, 0, 1, 0, 1, 0], conf: { C: 4 } } } } } })); }"""

# Woorden die in de Engelse versie niet meer mogen voorkomen (zichtbare tekst).
DUTCH_WORDS = ['Instellingen', 'Oefenen', 'Volgende', 'Leerpad', 'noten', 'Vandaag', 'Terug', 'Klaar', 'Benoemen', 'Gehoor', 'Spelen', 'lessen', 'tik', 'de', 'het', 'een', 'van', 'naar']

results = []

def check(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('OK   ' if cond else 'FOUT ') + name + (f'  ({detail})' if detail else ''))


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=str(SITE))
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://localhost:{srv.server_address[1]}/'


def note_idx(page, svg):
    """Leest de getekende noot en rekent terug naar de diatonische index (C4 = 28)."""
    info = page.evaluate(f"""(() => {{
      const e = document.querySelector('#{svg} ellipse'); if (!e) return null;
      const paths = document.querySelectorAll('#{svg} path'); const clef = paths.length ? paths[0].getAttribute('transform') : '';
      return {{ cy: +e.getAttribute('cy'), bass: clef.includes(' 59)') }};
    }})()""")
    if not info: return None
    base = 18 if info['bass'] else 30
    return round(base + (100 - info['cy']) / 5)


def run(chrome, shots):
    srv, url = serve()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome, args=['--autoplay-policy=no-user-gesture-required'])
        errors = []

        def page(**kw):
            kw.setdefault('locale', 'nl-NL')  # Nederlands apparaat; deel 15 test Engels
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, permissions=['clipboard-read', 'clipboard-write'], **kw)
            pg = ctx.new_page()
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.add_init_script(FAKE_MIC)
            return pg

        shot = lambda pg, n: shots and pg.screenshot(path=os.path.join(shots, n + '.png'), full_page=True)

        # 1. Eerste keer: welkomstgids en startscherm
        pg = page()
        pg.goto(url); pg.wait_for_timeout(600)
        check('welkomstgids bij eerste bezoek', pg.is_visible('#welcome'))
        check('welkomstgids heeft 3 schermen (browser)', pg.locator('#wDots i').count() == 3)
        pg.click('#wNext'); pg.wait_for_timeout(100)
        check('installatiestap met tabbladen', pg.is_visible('#wInstall [data-tabs]'))
        pg.click('#wSkip'); pg.wait_for_timeout(200)
        check('gids sluit', pg.is_hidden('#welcome'))
        check('startscherm: 7 tegels', pg.locator('.menu .tile').count() == 7)
        check('volgende stap = eerste les', 'Handhouding' in pg.inner_text('#today'))
        check('versienummer zichtbaar', pg.inner_text('#ver').startswith('Versie'))
        shot(pg, '01-home')

        # 2. Uitleg: lijst, les afspelen, einde, oefening
        pg.goto(url + '#uitleg'); pg.wait_for_timeout(300)
        check('uitleg: 15 lessen in leerpad (Deel 1 t/m 3)', pg.locator('#lessonList a.lrow').count() == 15)
        pg.goto(url + '#les-0'); pg.wait_for_timeout(300)
        check('les toont tekst', len(pg.inner_text('#lsText')) > 20)
        for _ in range(7): pg.click('#lsNext'); pg.wait_for_timeout(50)
        check('les eindscherm', pg.is_visible('#lsEnd'))
        check('knop oefen dit nu', pg.get_attribute('#lsPractice', 'href') == '#oefen-0')
        pg.goto(url); pg.wait_for_timeout(300)
        check('volgende stap = oefenen', 'Oefen' in pg.inner_text('#today'))
        check('dashboard leerpad', 'nog oefenen' in pg.inner_text('#dPathTxt'))

        # 3. Oefening bij les 2 (benoemen) tot het doel
        pg.goto(url + '#oefen-2'); pg.wait_for_timeout(300)
        check('oefening: titel', pg.inner_text('#pTitle').startswith('Oefenen'))
        for _ in range(22):
            i = note_idx(pg, 'nameSvg')
            if i is None: break
            pg.click(f'#keys button >> nth={i % 7}'); pg.wait_for_timeout(650)
        check('oefening haalt doel', pg.is_visible('#oefenDone'), pg.inner_text('#oefenTxt'))

        # 4. Benoemen met schermklavier
        pg.goto(url + '#benoemen'); pg.wait_for_timeout(300)
        pg.click('#nPiano'); pg.wait_for_timeout(200)
        check('schermklavier: 11 toetsen (staande telefoon)', pg.locator('#piano button').count() == 11)
        i = note_idx(pg, 'nameSvg')
        pg.click(f'#piano [data-k="{i}"]'); pg.wait_for_timeout(200)
        check('klavier: goed antwoord', 'Goed' in pg.inner_text('#fb'))
        pg.click('#nText'); pg.wait_for_timeout(100)
        shot(pg, '02-benoemen')

        # 5. Note Rush met nep-microfoon
        pg.goto(url + '#noterush'); pg.wait_for_timeout(300)
        pg.click('#mic'); pg.wait_for_timeout(1200)
        check('microfoon luistert', pg.inner_text('#micLbl') == 'Luistert')
        check('spectrumpaneel zichtbaar', pg.is_visible('#scope'))
        i = note_idx(pg, 'playSvg')
        freq = 440 * 2 ** ((12 * (i // 7 + 1) + [0, 2, 4, 5, 7, 9, 11][i % 7] - 69) / 12)
        pg.evaluate(f"window.__oscGain.gain.value = 0"); pg.wait_for_timeout(200)
        pg.evaluate(f"window.__osc.frequency.value = {freq}; window.__oscGain.gain.value = 0.3"); pg.wait_for_timeout(900)
        check('noot herkend (sterren)', '★' in pg.inner_text('#stars'), pg.inner_text('#hz'))
        shot(pg, '03-noterush')

        # 6. Spelen: liedjes, afspelen, terugspoelen
        pg.goto(url + '#spelen'); pg.wait_for_timeout(300)
        pg.click('#mOde'); pg.select_option('#songSel', 'kortjakje'); pg.wait_for_timeout(100)
        check('liedjeslijst', pg.locator('#songSel option').count() >= 13)
        pg.click('#songNext'); pg.wait_for_timeout(100)
        check('terugspoelen: regel 2', 'regel 2' in pg.inner_text('#playInfo'))
        pg.click('#playBtn'); pg.wait_for_timeout(600)
        check('afspelen loopt', pg.inner_text('#playBtn') == 'Stop')
        pg.click('#playBtn'); pg.wait_for_timeout(100)

        # 7. Gehoor
        pg.goto(url + '#gehoor'); pg.wait_for_timeout(300)
        pg.click('#earPlay'); pg.wait_for_timeout(1200)
        pg.click('#earKeys button >> nth=0'); pg.wait_for_timeout(300)
        check('gehoor: antwoord en noot zichtbaar', 'Vandaag' in pg.inner_text('#earInfo') and pg.locator('#earSvg ellipse').count() == 1)

        # 8. Dagtraining: start, gaat vanzelf door
        # Eigen pagina, en de microfoon na het starten weer uit: anders draait de spectrumtekening (requestAnimationFrame) 5 minuten
        # nagebootste tijd lang mee, en dat kostte ruim 2,5 minuut echte tijd. De microfoon zelf is al getest bij Note Rush.
        pgt = page(); pgt.goto(url); pgt.wait_for_timeout(300)
        if pgt.is_visible('#wSkip'): pgt.click('#wSkip')
        pgt.clock.install()
        pgt.goto(url + '#training'); pgt.wait_for_timeout(300)
        pgt.click('#go'); pgt.wait_for_timeout(300)
        check('dagtraining: microfoon gaat vanzelf aan', pgt.inner_text('#micLbl') == 'Luistert')
        pgt.click('#mic'); pgt.wait_for_timeout(200)
        pgt.clock.run_for(301000); pgt.wait_for_timeout(200)
        check('dagtraining: door naar blok 2', 'door naar' in pgt.inner_text('#msg') and pgt.inner_text('#go') == 'Pauze')
        pgt.click('#go'); pgt.wait_for_timeout(100)
        pgt.reload(); pgt.wait_for_timeout(500)
        check('dagtraining: voortgang blijft na herladen (update)', pgt.inner_text('#st-rush small') == 'Klaar' and pgt.inner_text('#clock') != '5:00', pgt.inner_text('#clock'))

        # 9. Instellingen, back-up, updates
        pg2 = page(); pg2.goto(url); pg2.wait_for_timeout(400)
        if pg2.is_visible('#welcome'): pg2.click('#wSkip')
        pg2.goto(url + '#instellingen'); pg2.wait_for_timeout(300)
        pg2.select_option('#theme', 'dark'); pg2.check('#colorNotes'); pg2.select_option('#keyLabels', 'all')
        pg2.select_option('#voice', 'rhodes'); pg2.click('#voiceTry'); pg2.wait_for_timeout(300)
        check('thema donker', pg2.evaluate("document.documentElement.dataset.theme") == 'dark')
        pg2.click('#expCopy'); pg2.wait_for_timeout(200)
        txt = pg2.evaluate('navigator.clipboard.readText()')
        check('back-up kopiëren', json.loads(txt).get('app') == 'piano-trainer')
        pg2.fill('#impText', txt); pg2.click('#impGo'); pg2.wait_for_timeout(200)
        check('back-up terugzetten', 'Teruggezet' in pg2.inner_text('#setMsg'))
        pg2.fill('#impText', '{"x":1}'); pg2.click('#impGo'); pg2.wait_for_timeout(100)
        check('ongeldige back-up geweigerd', 'geen back-up' in pg2.inner_text('#setMsg'))
        pg2.click('#updCheck'); pg2.wait_for_timeout(400)
        check('updatecheck', 'nieuwste' in pg2.inner_text('#updState'))
        pg2.click('#installBtn'); pg2.wait_for_timeout(100)
        check('installatie-uitleg', pg2.is_visible('#installModal'))
        shot(pg2, '04-instellingen')

        # 10. App op beginscherm: geen installatiestap
        pg3 = page(); pg3.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
        pg3.goto(url); pg3.wait_for_timeout(400)
        check('beginscherm: gids zonder installatiestap', pg3.locator('#wDots i').count() == 2)
        pg3.click('#wSkip'); pg3.goto(url + '#instellingen'); pg3.wait_for_timeout(200)
        check('beginscherm: installatieblok verborgen', pg3.is_hidden('#installBox'))

        # 11. Bestaande gebruiker (opslag van versie 25 en ouder): migratie naar schema 2
        pg4 = page(); pg4.goto(url + 'version.json')
        today = pg4.evaluate("(()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())})()")
        v1 = {'version': 1, 'lessons': [0, 1], 'practiced': [0], 'settings': {'phase': '2', 'onboarded': True, 'voice': 'rhodes'},
              'days': {today: {'rush': 600, 'correct': 9, 'total': 10}}}
        pg4.evaluate("v => { localStorage.setItem('piano:v1', JSON.stringify(v)); localStorage.setItem('piano:lessen', '[2]'); }", v1)
        pg4.goto(url); pg4.wait_for_timeout(500)
        check('migratie: geen welkomstgids', pg4.is_hidden('#welcome'))
        check('migratie: minuten en score behouden', pg4.inner_text('#dToday') == '10' and pg4.inner_text('#dAcc') == '90%')
        check('migratie: lessen behouden', 'Oefen:' in pg4.inner_text('#today') or 'lessen afgerond' in pg4.inner_text('#dPathTxt'))
        pg4.goto(url + '#instellingen'); pg4.wait_for_timeout(200)
        check('migratie: instellingen behouden', pg4.input_value('#phase') == '2' and pg4.input_value('#voice') == 'rhodes')
        pg4.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        pg4.goto(url); pg4.wait_for_timeout(300)
        st = pg4.evaluate("({v2: JSON.parse(localStorage.getItem('piano:v2')||'null'), v1: localStorage.getItem('piano:v1')})")
        p1 = (st['v2'] or {}).get('profiles', {}).get('p1', {})
        check('migratie: piano:v2 geschreven', st['v2'] and st['v2'].get('schema') == 2 and sorted(p1.get('lessons', [])) == [0, 1, 2])
        check('migratie: piano:v1 blijft als vangnet', json.loads(st['v1']) == v1)

        # 12. Ritme: les met maatsoort en noten, en de tik-oefening
        pg5 = page(); pg5.goto(url + '#les-10'); pg5.wait_for_timeout(400)
        if pg5.is_visible('#wSkip'): pg5.click('#wSkip'); pg5.wait_for_timeout(200)
        svg = pg5.inner_html('#lsStaff')
        check('ritmeles: maatsoort en noten getekend', '>4</text>' in svg and svg.count('<ellipse') >= 2)
        pg5.click('#lsNext'); pg5.wait_for_timeout(200); pg5.click('#lsNext'); pg5.wait_for_timeout(300)
        check('ritmeles: puntje getekend', 'r="2"' in pg5.inner_html('#lsStaff'))
        if shots: pg5.screenshot(path=f'{shots}/12-ritmeles.png', full_page=True)
        pg5.goto(url + '#oefen-9'); pg5.wait_for_timeout(400)
        check('ritme-oefening: paneel zichtbaar, rest verborgen', pg5.is_visible('#pRhythm') and pg5.is_hidden('#pPlay') and pg5.is_hidden('#pName'))
        check('ritme-oefening: maat getekend', pg5.inner_html('#rhSvg').count('<line') >= 6)
        pg5.click('#rhStart'); pg5.wait_for_timeout(400)
        check('ritme-oefening: tikknop actief na Start', pg5.is_enabled('#rhTap'))
        pg5.wait_for_timeout(int(8 * 60000 / 72) + 300)
        check('ritme-oefening: oordeel na zonder tikken', 'van' in pg5.inner_text('#rhFb') and pg5.inner_text('#rhStart') == 'Nog eens', pg5.inner_text('#rhFb'))
        if shots: pg5.screenshot(path=f'{shots}/13-ritme-oefening.png', full_page=True)
        pg5.goto(url + '#instellingen'); pg5.wait_for_timeout(200)
        check('instelling scherm aan laten: standaard aan', pg5.is_checked('#awake'))

        # 13. Deel 3: kruizen en mollen in de les en in de oefening
        pg6 = page(); pg6.goto(url + '#les-12'); pg6.wait_for_timeout(400)
        if pg6.is_visible('#wSkip'): pg6.click('#wSkip'); pg6.wait_for_timeout(200)
        pg6.click('#lsNext'); pg6.wait_for_timeout(150); pg6.click('#lsNext'); pg6.wait_for_timeout(300)
        check('les kruizen: kruis getekend en zwarte toets licht op', 'stroke-width="3"' in pg6.inner_html('#lsStaff') and pg6.locator('#lsKeys .b.hl').count() == 1)
        if shots: pg6.screenshot(path=f'{shots}/14-les-kruis.png', full_page=True)
        pg6.goto(url + '#les-13'); pg6.wait_for_timeout(400); pg6.click('#lsNext'); pg6.wait_for_timeout(300)
        check('les voortekening: kruis na de sleutel, F♯ licht op', 'stroke-width="3"' in pg6.inner_html('#lsStaff') and pg6.locator('#lsKeys .b.hl').count() == 2)
        if shots: pg6.screenshot(path=f'{shots}/15-les-voortekening.png', full_page=True)
        for oid, goal in ((12, 15), (14, 20)):
            pg6.goto(url + f'#oefen-{oid}'); pg6.wait_for_timeout(400)
            check(f'oefening {oid}: zwarte toetsen zijn knoppen', pg6.locator('#piano button.bk').count() >= 5)
            for _ in range(goal + 2):
                if pg6.is_visible('#oefenDone'): break
                m = pg6.get_attribute('#nameSvg', 'data-midi')
                pg6.evaluate(CLICK_MIDI, m)
                pg6.wait_for_timeout(650)
            check(f'oefening {oid}: doel gehaald met kruizen/mollen', pg6.is_visible('#oefenDone'), pg6.inner_text('#oefenTxt'))
            if shots: pg6.screenshot(path=f'{shots}/16-oefening-{oid}.png', full_page=True)

        # 14. Slimme herhaling: kaart op het beginscherm, Mijn noten, oefening lastige noten, hint en ‘Lastig nu’
        pg7 = page(); pg7.add_init_script(SEED_STATS); pg7.goto(url); pg7.wait_for_timeout(400)
        check('beginscherm: kaart lastige noten met A (bas)', pg7.is_visible('#weakCard') and 'A (bas)' in pg7.inner_text('#weakCard'), pg7.inner_text('#weakCard')[:80])
        check('beginscherm: verwisseling genoemd', 'vaak aan voor C' in pg7.inner_text('#weakCard'))
        pg7.goto(url + '#noten'); pg7.wait_for_timeout(300)
        check('mijn noten: twee balken en lijst', pg7.locator('#notesBody svg').count() == 2 and 'A (bas)' in pg7.inner_text('#notesBody'))
        if shots: pg7.screenshot(path=f'{shots}/17-mijn-noten.png', full_page=True)
        pg7.goto(url + '#lastig'); pg7.wait_for_timeout(400)
        check('lastige noten: oefening start', pg7.inner_text('#pTitle') == 'Oefenen: lastige noten' and pg7.is_visible('#pName'))
        check('lastige noten: alleen de lastige noot', pg7.get_attribute('#nameSvg', 'data-midi') == '45')  # A2 in de bas
        # Twee keer fout (C in plaats van A), dan goed tot het doel. Geen tekens: dus letterknoppen.
        for _ in range(2):
            pg7.click('#keys button >> nth=0'); pg7.wait_for_timeout(150)
            hint = pg7.inner_text('#fbHint'); pg7.wait_for_timeout(2300)
        check('hint vanaf de ankernoot bij een fout', 'boven de G (onderste lijn)' in hint, hint)
        for _ in range(22):
            if pg7.is_visible('#oefenDone'): break
            pg7.click('#keys button >> nth=5'); pg7.wait_for_timeout(650)
        check('lastige noten: doel gehaald', pg7.is_visible('#oefenDone'), pg7.inner_text('#oefenTxt'))
        check('lastig nu: regel na een paar antwoorden', pg7.is_visible('#weakNow') and 'A (bas)' in pg7.inner_text('#weakNow'))
        if shots: pg7.screenshot(path=f'{shots}/18-lastige-noten.png', full_page=True)
        st = pg7.evaluate("() => { const d = JSON.parse(localStorage.getItem('piano:v2')); return d.profiles[d.activeProfile].noteStats['b:19']; }")
        check('statistiek per noot bijgewerkt', st and st['seen'] >= 30, str(st)[:80])

        # 15. Engels: automatisch op een Engelstalig apparaat, en terug naar Nederlands via Instellingen
        pge = page(locale='en-US'); pge.goto(url); pge.wait_for_timeout(400)
        check('Engels: welkomstgids', 'Welcome to Piano Trainer' in pge.inner_text('#welcome'), pge.inner_text('#welcome')[:60])
        if pge.is_visible('#wSkip'): pge.click('#wSkip'); pge.wait_for_timeout(200)
        home = pge.inner_text('#vHome')
        check('Engels: beginscherm', 'Daily training' in home and 'Learning path' in home and 'Tricky notes' in home, home[:80])
        if shots: pge.screenshot(path=f'{shots}/19-engels-home.png', full_page=True)
        for h in ('', '#instellingen', '#benoemen', '#uitleg', '#noten', '#training'):
            pge.goto(url + h); pge.wait_for_timeout(300)
            txt = pge.inner_text('body')
            dutch = [w for w in DUTCH_WORDS if re.search(r'\b' + w + r'\b', txt)]
            check(f'Engels: geen Nederlands op {h or "#"}', not dutch, ', '.join(dutch))
        pge.goto(url + '#les-3'); pge.wait_for_timeout(300)
        check('Engels: les in het Engels', 'treble clef' in pge.inner_text('#lsText'), pge.inner_text('#lsText')[:60])
        pge.goto(url + '#benoemen'); pge.wait_for_timeout(300)
        pge.click('#keys button >> nth=0'); pge.wait_for_timeout(150)
        check('Engels: terugkoppeling bij benoemen', re.match(r"^(Correct|That’s a)", pge.inner_text('#fb')) is not None, pge.inner_text('#fb'))
        pge.goto(url + '#instellingen'); pge.wait_for_timeout(300)
        pge.select_option('#lang', 'nl'); pge.wait_for_timeout(800)
        pge.goto(url + '#'); pge.wait_for_timeout(300)
        check('taal wisselen naar Nederlands', 'Dagtraining' in pge.inner_text('#vHome'))

        check('geen JavaScript-fouten', not errors, '; '.join(errors[:3]))
        b.close()
    srv.shutdown()
    bad = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(bad)} van {len(results)} geslaagd')
    return 1 if bad else 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--chrome', default=os.environ.get('CHROME', '/usr/bin/google-chrome'))
    ap.add_argument('--shots', default='')
    a = ap.parse_args()
    if a.shots: os.makedirs(a.shots, exist_ok=True)
    sys.exit(run(a.chrome, a.shots))
