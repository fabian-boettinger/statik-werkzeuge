// Gemeinsamer Plankopf für alle Ausdrucke.
// Eigene Kopfangaben (Büroname, Zeilen, Logo) können im Browser unter dem localStorage-Schlüssel
// "werkzeugkiste.plankopf" abgelegt werden; ohne Eintrag bleibt der Büroname leer.
// Einbinden im <head> eines Tools:  <script src="../assets/plankopf.js"></script>
// Optional im Tool:  window.wkPlankopf = () => ({ position: 'Pos. 1 – Unterzug', projekt: '' });
(function () {
  'use strict';
  const KEY = 'werkzeugkiste.plankopf';
  const STANDARD = {
    aktiv: true, vorlage: 'standard', farbe: '#1f4e79',
    buero: { name: '', zeile2: '', zeile3: '', logo: '', logoPos: 'links' },
    bearbeiter: '', zeigeDatum: true, zeigeSeite: true, fusstext: '',
    projekte: [{ id: 'p1', nr: '', name: '', bauvorhaben: '', bauherr: '' }], aktivesProjekt: 'p1',
  };
  function laden() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    const d = JSON.parse(JSON.stringify(STANDARD));
    if (!s) return d;
    return Object.assign(d, s, { buero: Object.assign(d.buero, s.buero || {}) });
  }
  const q = s => '"' + String(s ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\A ') + '"';
  // Logo als SVG-Hülle mit fester Größe (Randboxen skalieren Bilder nicht)
  function logoUrl(p, hmm) {
    if (!p.buero.logo) return '';
    const h = Math.round(hmm / 25.4 * 96), w = Math.round(h * (p.buero.logoVerh || 3));
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='${w}' height='${h}'><image width='${w}' height='${h}' preserveAspectRatio='xMinYMid meet' href='${p.buero.logo}' xlink:href='${p.buero.logo}'/></svg>`;
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  function werte(p, info) {
    const pr = (p.projekte || []).find(x => x.id === p.aktivesProjekt) || {};
    const projekt = [pr.nr, pr.name].filter(Boolean).join(' · ') || info.projekt || '';
    const heute = new Date().toLocaleDateString('de-DE');
    return {
      buero: [p.buero.name, p.buero.zeile2, p.buero.zeile3].filter(Boolean).join('\n'),
      projekt: [projekt, pr.bauvorhaben].filter(Boolean).join('\n'),
      position: info.position || document.querySelector('meta[name="tool-title"]')?.content || document.title || '',
      bearbeiter: [p.bearbeiter ? 'Bearbeiter: ' + p.bearbeiter : '', p.zeigeDatum ? heute : ''].filter(Boolean).join(' · '),
      fuss: p.fusstext || (document.querySelector('meta[name="tool-title"]')?.content || document.title),
    };
  }
  // CSS für die Druckseiten erzeugen (auch für eine Vorschau nutzbar)
  function css(p, info) {
    if (!p.aktiv || p.vorlage === 'ohne') return '';
    const w = werte(p, info), f = p.farbe || '#1f4e79', font = 'font-family:Arial,Helvetica,sans-serif;color:#222;';
    const seite = p.zeigeSeite ? ' "Seite " counter(page) " / " counter(pages)' : '';
    const logo = logoUrl(p, p.vorlage === 'kompakt' ? 7 : 11);
    const linie = `border-bottom:.6pt solid ${f};`;
    let top = '', mTop = '30mm';
    if (p.vorlage === 'kompakt') {
      mTop = '20mm';
      top = `@top-left{content:${logo && p.buero.logoPos === 'links' ? logo + ' ' : ''}${q(p.buero.name)};${font}font-size:8pt;font-weight:bold;vertical-align:bottom;padding-bottom:1.5mm;${linie}}
 @top-center{content:${q([w.projekt.split('\n')[0], w.position].filter(Boolean).join('  ·  '))};${font}font-size:8pt;vertical-align:bottom;padding-bottom:1.5mm;${linie}}
 @top-right{content:${seite ? seite.trim() : q('')};${font}font-size:8pt;text-align:right;vertical-align:bottom;padding-bottom:1.5mm;${linie}}`;
    } else {
      const rahmen = p.vorlage === 'rahmen' ? `border:.6pt solid ${f};padding:1.5mm 2mm;` : `${linie}padding-bottom:2mm;`;
      const links = logo && p.buero.logoPos === 'links' ? `${logo} "\\A " ${q(w.buero)}` : q(w.buero);
      const rechtsLogo = logo && p.buero.logoPos === 'rechts';
      top = `@top-left{content:${links};white-space:pre;${font}font-size:8pt;line-height:1.35;vertical-align:bottom;width:34%;${rahmen}}
 @top-center{content:${q(w.projekt || ' ')};white-space:pre;${font}font-size:8.5pt;line-height:1.35;text-align:left;vertical-align:bottom;width:40%;${rahmen}}
 @top-right{content:${rechtsLogo ? logo + ' "\\A "' : ''}${q(w.position)}${seite ? ' "\\A "' + seite : ''};white-space:pre;${font}font-size:8.5pt;font-weight:bold;line-height:1.35;text-align:right;vertical-align:bottom;width:26%;${rahmen}}`;
    }
    const fuss = `@bottom-left{content:${q(w.bearbeiter)};${font}font-size:7.5pt;color:#555;vertical-align:top;padding-top:1.5mm;border-top:.4pt solid #bbb}
 @bottom-right{content:${q(w.fuss)};${font}font-size:7.5pt;color:#555;text-align:right;vertical-align:top;padding-top:1.5mm;border-top:.4pt solid #bbb}`;
    return `@media print{@page{size:A4;margin:${mTop} 12mm 16mm 15mm;
 ${top}
 ${fuss}}
 .rhead,[data-wk-eigenkopf]{display:none!important}}`;
  }
  function info() {
    let i = {};
    try { if (typeof window.wkPlankopf === 'function') i = window.wkPlankopf() || {}; } catch (e) { i = {}; }
    if (!i.position) { const e = document.querySelector('[data-wk-pos]'); if (e) i.position = e.getAttribute('data-wk-pos') || e.textContent.trim(); }
    return i;
  }
  let el = null;
  function anwenden() {
    const p = laden();
    if (!el) { el = document.createElement('style'); el.id = 'wk-plankopf'; }
    el.textContent = css(p, info());
    (document.body || document.head).appendChild(el); // ans Ende, damit es eigene @page-Regeln des Tools überstimmt
  }
  window.WK_PLANKOPF = { laden, css, werte, STANDARD, KEY, anwenden, speichern: p => localStorage.setItem(KEY, JSON.stringify(p)) };
  window.addEventListener('beforeprint', anwenden);
  if (window.matchMedia) { const mq = window.matchMedia('print'); if (mq.addEventListener) mq.addEventListener('change', e => { if (e.matches) anwenden(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', anwenden); else anwenden();
  window.addEventListener('storage', e => { if (e.key === KEY) anwenden(); });
})();
