"""Baut tools/lastzonen/index.html aus page_head.html + zonen.json + app.js.

Aufruf: python assemble.py [quellordner] [zieldatei]
ohne Angabe: Quellen aus dem Ordner dieses Skripts, Ziel ../../tools/lastzonen/index.html
"""
import os
import sys

d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))


def read(name):
    with open(os.path.join(d, name), encoding="utf-8") as f:
        return f.read()


head = read("page_head.html")
data = read("zonen.json").replace("</", "<\\/")
app = read("app.js")
html = (head + '<script id="zonen" type="application/json">' + data + '</script>\n'
        '<script src="vendor/leaflet/leaflet.js"></script>\n<script>\n' + app + '</script>\n</body>\n</html>\n')
ziel = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "lastzonen", "index.html")
with open(ziel, "w", encoding="utf-8", newline="\n") as f:
    f.write(html)
print(len(html))
