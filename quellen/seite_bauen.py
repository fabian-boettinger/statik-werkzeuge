"""Erzeugt index.html (Startseite) und README.md aus quellen/werkzeuge.json.

Aufruf (im Hauptordner oder hier):  python quellen/seite_bauen.py
Texte nur in werkzeuge.json ändern, dann neu erzeugen.
"""
import html
import json
import os
import re

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)

with open(os.path.join(HIER, "werkzeuge.json"), encoding="utf-8") as f:
    D = json.load(f)

# Werkzeuge mit "veroeffentlicht": false bleiben in werkzeuge.json stehen, erscheinen aber
# weder auf der Startseite noch im README. Leere Gruppen fallen weg.
for _g in D["gruppen"]:
    _g["werkzeuge"] = [w for w in _g["werkzeuge"] if w.get("veroeffentlicht", True)]
D["gruppen"] = [g for g in D["gruppen"] if g["werkzeuge"]]


def md(text):
    """HTML-Inline (sub) bleibt erhalten; GitHub stellt <sub> dar."""
    return text


def alle():
    for g in D["gruppen"]:
        for w in g["werkzeuge"]:
            yield g, w


# ------------------------------------------------------------------ index.html
def karte(w):
    kann = "".join(f"<li>{k}</li>" for k in w["kann"])
    hinweis = f'<p class="hinweis">{w["hinweis"]}</p>' if w.get("hinweis") else ""
    return f"""
    <article class="karte" id="{w['id']}">
      <a class="bild" href="{w['datei']}"><img src="screenshots/{w['id']}.png" alt="Bildschirmfoto: {html.escape(w['name'])}" loading="lazy" width="1600" height="1000"></a>
      <div class="text">
        <h3><a href="{w['datei']}">{w['name']}</a></h3>
        <p class="satz">{w['satz']}</p>
        <details>
          <summary>Mehr erfahren</summary>
          <h4>Wofür</h4>
          <p>{w['wofuer']}</p>
          <h4>Was es kann</h4>
          <ul>{kann}</ul>
          <h4>Grundlage</h4>
          <p>{w['grundlage']}</p>
          {hinweis}
        </details>
        <a class="los" href="{w['datei']}">Im Browser öffnen</a>
      </div>
    </article>"""


gruppen_html = "".join(
    f"""
  <section class="gruppe">
    <h2>{g['name']}</h2>
    <div class="raster">{''.join(karte(w) for w in g['werkzeuge'])}
    </div>
  </section>""" for g in D["gruppen"])

intro_html = "".join(f"<p>{p}</p>" for p in D["intro"])
benutzen_html = "".join(f"<li>{p}</li>" for p in D["benutzen"])

INDEX = f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{D['titel']} – {D['untertitel']}</title>
<meta name="description" content="{D['untertitel']}: Statikskizze, Knicknachweis, Lastzonen, Profiltabelle und weitere Werkzeuge, die direkt im Browser laufen.">
<style>
:root{{--ink:#1f2937;--mute:#5b6875;--blue:#1f4e79;--bg:#f4f6f9;--bd:#dde3ea;--panel:#fff}}
*{{box-sizing:border-box}}
body{{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--bg)}}
a{{color:var(--blue)}}
.kopf{{background:var(--blue);color:#fff}}
.kopf .innen{{max-width:1180px;margin:0 auto;padding:40px 20px 34px}}
.kopf h1{{margin:0 0 4px;font-size:2rem;letter-spacing:.01em}}
.kopf .unter{{margin:0 0 18px;opacity:.85;font-size:1.1rem}}
.kopf p{{max-width:760px;margin:0 0 10px}}
main{{max-width:1180px;margin:0 auto;padding:10px 20px 30px}}
.gruppe h2{{font-size:1.05rem;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);margin:34px 0 14px;border-bottom:1px solid var(--bd);padding-bottom:6px}}
.raster{{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:20px}}
.karte{{background:var(--panel);border:1px solid var(--bd);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 1px 3px rgba(0,0,0,.04)}}
.karte .bild{{display:block;aspect-ratio:16/10;overflow:hidden;border-bottom:1px solid var(--bd);background:#eef1f5}}
.karte img{{width:100%;height:100%;object-fit:cover;object-position:top left;display:block;transition:transform .25s}}
.karte .bild:hover img{{transform:scale(1.03)}}
.karte .text{{padding:14px 16px 16px;display:flex;flex-direction:column;flex:1}}
.karte h3{{margin:0 0 4px;font-size:1.15rem}}
.karte h3 a{{color:var(--ink);text-decoration:none}}
.satz{{margin:0 0 10px;color:var(--mute)}}
details{{margin:0 0 12px;font-size:.93rem}}
summary{{cursor:pointer;color:var(--blue)}}
details h4{{margin:10px 0 2px;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}}
details p,details ul{{margin:0}}
details ul{{padding-left:20px}}
.hinweis{{margin-top:8px!important;font-size:.85rem;color:var(--mute)}}
.los{{margin-top:auto;align-self:flex-start;background:var(--blue);color:#fff;text-decoration:none;padding:7px 14px;border-radius:8px;font-weight:600}}
.los:hover{{background:#163a5b}}
.info{{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:36px}}
.info section{{background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:16px 20px}}
.info h2{{margin:0 0 8px;font-size:1.05rem}}
.info ul{{margin:0;padding-left:20px}}
footer{{max-width:1180px;margin:0 auto;padding:10px 20px 40px;font-size:.88rem;color:var(--mute)}}
sub{{text-transform:none}}
</style>
</head>
<body>
<header class="kopf"><div class="innen">
  <h1>{D['titel']}</h1>
  <p class="unter">{D['untertitel']}</p>
  {intro_html}
</div></header>
<main>{gruppen_html}
  <div class="info">
    <section>
      <h2>So benutzen Sie die Werkzeuge</h2>
      <ul>{benutzen_html}</ul>
    </section>
    <section>
      <h2>Haftungshinweis</h2>
      <p>{D['haftung']}</p>
    </section>
  </div>
</main>
<footer>
  © Fabian Böttinger · <a href="datenschutz.html">Datenschutz</a> · <a href="{D['repo_url']}">Quelltext auf GitHub</a>
</footer>
</body>
</html>
"""

# ------------------------------------------------------------------ README.md
B = D["basis_url"]
zeilen = []
for g, w in alle():
    zeilen.append(
        f"| <a href=\"{B}{w['datei']}\"><img src=\"screenshots/{w['id']}.png\" width=\"240\" alt=\"{w['name']}\"></a> "
        f"| **{w['name']}**<br>{md(w['satz'])} | [Im Browser öffnen]({B}{w['datei']}) |")

einzeln = []
for g in D["gruppen"]:
    einzeln.append(f"### {g['name']}\n")
    for w in g["werkzeuge"]:
        kann = "\n".join(f"- {md(k)}" for k in w["kann"])
        hinweis = f"\n\n{w['hinweis']}" if w.get("hinweis") else ""
        einzeln.append(
            f"#### {w['name']}\n\n{md(w['satz'])}\n\n**Wofür:** {md(w['wofuer'])}\n\n**Was es kann:**\n\n{kann}\n\n"
            f"**Grundlage:** {md(w['grundlage'])}{hinweis}\n\n[Im Browser öffnen]({B}{w['datei']})\n")

with open(os.path.join(HIER, "technischer_aufbau.md"), encoding="utf-8") as f:
    technik = f.read()

README = f"""# {D['titel']}

**{D['untertitel']}**

{chr(10).join(p + chr(10) for p in D['intro'])}
**Startseite mit allen Werkzeugen: <{B}>**

| | Werkzeug | |
|---|---|---|
{chr(10).join(zeilen)}

## So benutzen Sie die Werkzeuge

{chr(10).join('- ' + p for p in D['benutzen'])}

Hinweise zum Datenschutz: [{B}datenschutz.html]({B}datenschutz.html)

## Die Werkzeuge im Einzelnen

{chr(10).join(einzeln)}
## Haftungshinweis

{D['haftung']}

## Lizenz

Keine Open-Source-Lizenz. © Fabian Böttinger, alle Rechte vorbehalten. Die Werkzeuge dürfen im Browser genutzt werden; Kopieren, Verändern und Weitergeben des Quelltexts ist nicht gestattet. Fremdkomponenten stehen unter ihren eigenen Lizenzen (siehe unten).

{technik}"""

with open(os.path.join(WURZEL, "index.html"), "w", encoding="utf-8", newline="\n") as f:
    f.write(INDEX)
with open(os.path.join(WURZEL, "README.md"), "w", encoding="utf-8", newline="\n") as f:
    f.write(README)
print("index.html und README.md erzeugt")
