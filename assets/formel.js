// Einheitlicher Formelsatz für die Sammlung: schreibt Indizes in der Schreibweise
// „f_c,0,k“, „W_el,y“, „γ_M0“ als tiefgestellten Text (f<sub>c,0,k</sub>) und Exponenten „^0,37“ hochgestellt.
// Läuft lokal, lädt nichts nach. Eingabefelder, Auswahllisten und Skripte bleiben unberührt; in SVG werden nur <text>/<tspan> umgesetzt.
// Ein Bereich lässt sich mit dem Attribut data-keine-formel ausnehmen.
(function () {
  'use strict';
  // Grundzeichen: 1–3 Buchstaben (lateinisch/griechisch) oder ein Buchstabe mit Strich; Index: Buchstaben, Ziffern, Komma, Punkt-Trenner
  const MUSTER = /(^|[^A-Za-z0-9_\u0370-\u03FF])([A-Za-z\u0370-\u03FF]{1,3}'?)_(\{[^}]{1,20}\}|[A-Za-z0-9\u0370-\u03FF]+(?:,[A-Za-z0-9\u0370-\u03FF]+)*)/g;
  const HOCH = /\^(\([^)]{1,20}\)|-?[0-9]+(?:,[0-9]+)?)/g;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const AUS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE', 'PRE', 'TITLE', 'title', 'style', 'script', 'foreignObject']);
  function ausgenommen(el) {
    for (let e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (AUS.has(e.nodeName) || e.hasAttribute('data-keine-formel') || e.isContentEditable) return true;
    }
    return false;
  }
  // In SVG nur Text in <text>/<tspan> umsetzen
  function svgText(el) { return el.namespaceURI === SVGNS && (el.nodeName === 'text' || el.nodeName === 'tspan'); }
  // Text mit ^-Exponenten anhängen (Klammern um einen Exponenten entfallen)
  function hoch(ziel, text, imSvg) {
    let pos = 0, m; HOCH.lastIndex = 0;
    while ((m = HOCH.exec(text))) {
      ziel.appendChild(document.createTextNode(text.slice(pos, m.index)));
      const ex = m[1].replace(/^\(|\)$/g, '');
      let el;
      if (imSvg) { el = document.createElementNS(SVGNS, 'tspan'); el.setAttribute('baseline-shift', 'super'); el.setAttribute('font-size', '75%'); }
      else el = document.createElement('sup');
      el.textContent = ex; ziel.appendChild(el);
      pos = m.index + m[0].length;
    }
    ziel.appendChild(document.createTextNode(text.slice(pos)));
  }
  function textknoten(t) {
    const s = t.nodeValue;
    if (!s || (s.indexOf('_') < 0 && s.indexOf('^') < 0)) return;
    if (!t.parentNode || ausgenommen(t.parentNode)) return;
    MUSTER.lastIndex = 0; HOCH.lastIndex = 0;
    if (!MUSTER.test(s) && !HOCH.test(s)) return;
    MUSTER.lastIndex = 0;
    const p = t.parentNode, imSvg = p.namespaceURI === SVGNS;
    if (imSvg && !svgText(p)) return;
    // Hülle hält den Text als ein Element zusammen (wichtig in Flex-Containern)
    const huelle = imSvg ? document.createElementNS(SVGNS, 'tspan') : document.createElement('span');
    let pos = 0, m;
    while ((m = MUSTER.exec(s))) {
      const start = m.index + m[1].length;
      hoch(huelle, s.slice(pos, start) + m[2], imSvg);
      const idx = m[3].replace(/^\{|\}$/g, '');
      if (imSvg) {
        const ts = document.createElementNS(SVGNS, 'tspan');
        ts.setAttribute('baseline-shift', 'sub'); ts.setAttribute('font-size', '75%'); ts.textContent = idx;
        huelle.appendChild(ts);
      } else {
        const sub = document.createElement('sub'); sub.textContent = idx; huelle.appendChild(sub);
      }
      pos = m.index + m[0].length;
    }
    hoch(huelle, s.slice(pos), imSvg);
    p.replaceChild(huelle, t);
  }
  function bearbeiten(wurzel) {
    if (!wurzel) return;
    if (wurzel.nodeType === 3) { textknoten(wurzel); return; }
    if (wurzel.nodeType !== 1 || ausgenommen(wurzel)) return;
    const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
    const liste = []; let n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('_') >= 0 || n.nodeValue.indexOf('^') >= 0) liste.push(n);
    liste.forEach(textknoten);
  }
  let geplant = false; const warte = new Set();
  function planen(n) { warte.add(n); if (!geplant) { geplant = true; requestAnimationFrame(() => { geplant = false; const l = [...warte]; warte.clear(); l.forEach(bearbeiten); }); } }
  function start() {
    bearbeiten(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') planen(m.target); else m.addedNodes.forEach(planen); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    // Vor dem Drucken sofort alles setzen
    window.addEventListener('beforeprint', () => bearbeiten(document.body));
  }
  window.SW_FORMEL = { bearbeiten };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
