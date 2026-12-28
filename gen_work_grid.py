#!/usr/bin/env python3
"""Rigenera la griglia statica #workGrid in index.html a partire dai nomi dei file.

Uso:  python3 gen_work_grid.py /percorso/a/index.html
"""
import html
import re
import sys
from pathlib import Path

FILES = """
20240907-COSANGXSAVIANO.webp
20240916-PROVECOSANG.webp
20240922-TENERIFE-1.webp
20240922-TENERIFE-2.webp
20240922-TENERIFE-3.webp
20240922-TENERIFE-4.webp
20241024-MILANO1.webp
20241024-MILANO2.webp
20241024-MILANO3.webp
20241024-MILANO4.webp
20241024-MILANO5.webp
20241109-STUDIOSESSION1.webp
20241112-GHALI1.webp
20241112-GHALI2.webp
20241112-GHALI3.webp
20250604-MARADONABTS1.webp
20250605-MARADONA-1.webp
20250605-MARADONA-11.webp
20250605-MARADONA-12.webp
20250605-MARADONA-2.webp
20250605-MARADONA-3.webp
20250605-MARADONA-4.webp
20250605-MARADONA-5.webp
20250605-MARADONA-6.webp
20250605-MARADONA-7.webp
20250605-MARADONA-8.webp
20250605-MARADONA-9.webp
20250605-MARADONA10.webp
20250605-MARADONA13.webp
20250605-MARADONA14.webp
20250605-MARADONA15.webp
20250723-TERMOLI1.webp
20250723-TERMOLI2.webp
20250723-TERMOLI3.webp
20250723-TERMOLI4.webp
20250816-GALLIPOL1.webp
20250816-GALLIPOLI2.webp
20250816-GALLIPOLI3.webp
20250816-GALLIPOLI4.webp
20250816-GALLIPOLI5.webp
20250816-GALLIPOLI6.webp
20250816-GALLIPOLI7.webp
20250828-BENEVENTO1.webp
20250828-BENEVENTO2.webp
20250828-BENEVENTO3.webp
20250828-BENEVENTO4.webp
20250828-BENEVENTO5.webp
20250828-BENEVENTO6.webp
20260222-SANREMO1.webp
20260222-SANREMO2.webp
20260222-SANREMO3.webp
20260222-SANREMO4.webp
20260222-SANREMO5.webp
20260222-SANREMO6.webp
20260314-PROVETOUR.webp
20260315-ROMA-1.webp
20260315-ROMA-10.webp
20260315-ROMA-2.webp
20260315-ROMA-3.webp
20260315-ROMA-4.webp
20260315-ROMA-5.webp
20260315-ROMA-6.webp
20260315-ROMA-7.webp
20260315-ROMA-8.webp
20260315-ROMA-9.webp
20260317-FIRENZE-1.webp
20260317-FIRENZE-2.webp
20260317-FIRENZE-3.webp
20260317-FIRENZE-4.webp
20260317-FIRENZE-5.webp
20260317-FIRENZE-6.webp
20260317-FIRENZE-7.webp
20260317-FIRENZE-8.webp
20260323-EBOLI-1.webp
20260323-EBOLI-10.webp
20260323-EBOLI-2.webp
20260323-EBOLI-3.webp
20260323-EBOLI-4.webp
20260323-EBOLI-5.webp
20260323-EBOLI-6.webp
20260323-EBOLI-7.webp
20260323-EBOLI-8.webp
20260323-EBOLI-9.webp
20260328-BARILIVE1.webp
20260328-BARILIVE10.webp
20260328-BARILIVE11.webp
20260328-BARILIVE12.webp
20260328-BARILIVE13.webp
20260328-BARILIVE14.webp
20260328-BARILIVE16.webp
20260328-BARILIVE17.webp
20260328-BARILIVE18.webp
20260328-BARILIVE19.webp
20260328-BARILIVE2.webp
20260328-BARILIVE20.webp
20260328-BARILIVE21.webp
20260328-BARILIVE3.webp
20260328-BARILIVE4.webp
20260328-BARILIVE5.webp
20260328-BARILIVE6.webp
20260328-BARILIVE7.webp
20260328-BARILIVE8.webp
20260328-BARILIVE9.webp
20260608-STUDIOSESSION1.webp
20260608-STUDIOSESSION3.webp
20260609-STUDIOSESSION1.webp
20260609-STUDIOSESSION2.webp
20260609-STUDIOSESSION3.webp
20260717-ROMA-10.webp
20260717-ROMA1.webp
20260717-ROMA2.webp
20260717-ROMA3.webp
20260717-ROMA4.webp
20260717-ROMA5.webp
20260717-ROMA6.webp
20260717-ROMA7.webp
20260717-ROMA8.webp
20260717-ROMA9.webp
20260910-AGNANO-1.webp
20260910-AGNANO-10.webp
20260910-AGNANO-11.webp
20260910-AGNANO-12.webp
20260910-AGNANO-2.webp
20260910-AGNANO-3.webp
20260910-AGNANO-4.webp
20260910-AGNANO-5.webp
20260910-AGNANO-6.webp
20260910-AGNANO-7.webp
20260910-AGNANO-8.webp
20260910-AGNANO-9.webp
""".split()

# Titoli leggibili ricavati dal nome del file (modificabili poi dall'editor visuale).
TITLES = {
    "COSANGXSAVIANO": "Cosang × Saviano",
    "PROVECOSANG": "Prove Cosang",
    "TENERIFE": "Tenerife",
    "MILANO": "Milano",
    "STUDIOSESSION": "Studio Session",
    "GHALI": "Ghali",
    "MARADONABTS": "Maradona — BTS",
    "MARADONA": "Maradona",
    "TERMOLI": "Termoli",
    "GALLIPOL": "Gallipoli",      # refuso nel nome file 20250816-GALLIPOL1.webp
    "GALLIPOLI": "Gallipoli",
    "BENEVENTO": "Benevento",
    "SANREMO": "Sanremo",
    "PROVETOUR": "Prove Tour",
    "ROMA": "Roma",
    "FIRENZE": "Firenze",
    "EBOLI": "Eboli",
    "BARILIVE": "Bari Live",
    "AGNANO": "Agnano",
}

PATTERN = re.compile(r"^(\d{8})-([A-Z]+)-?(\d*)\.webp$")


def parse(filename):
    m = PATTERN.match(filename)
    if not m:
        raise SystemExit(f"Nome file non riconosciuto: {filename}")
    date, name, num = m.groups()
    if name not in TITLES:
        raise SystemExit(f"Nessun titolo definito per: {name} ({filename})")
    return {"file": filename, "date": date, "name": name, "num": int(num) if num else 0}


def ordered_items():
    items = [parse(f) for f in FILES]
    if len({i["file"] for i in items}) != len(items):
        raise SystemExit("Ci sono nomi file duplicati nella lista")
    # Dal più recente al meno recente; dentro uno stesso shooting, numeri crescenti.
    items.sort(key=lambda i: (-int(i["date"]), i["name"], i["num"]))
    return items


def render(idx, it):
    yyyy, mm, dd = it["date"][:4], it["date"][4:6], it["date"][6:]
    title = TITLES[it["name"]]
    alt = f"{title}, {dd}.{mm}.{yyyy}" + (f" ({it['num']})" if it["num"] else "")
    # Griglia a 3 colonne uguali (vedi CSS .work__grid): nessuna classe speciale per elemento.
    return f"""      <article class="work__item" data-index="{idx}">
        <a href="#" class="work__item-link">
          <div class="work__item-media">
            <div class="work__item-img-wrap">
              <img src="images/{it['file']}" alt="{html.escape(alt)}" class="work__item-img" loading="lazy" decoding="async" />
            </div>
            <div class="work__item-overlay">
              <span class="work__item-view">View Project →</span>
            </div>
          </div>
          <div class="work__item-info">
            <h3 class="work__item-title">{html.escape(title)}</h3>
          </div>
        </a>
      </article>"""


def main(index_path):
    path = Path(index_path)
    src = path.read_text(encoding="utf-8")

    start_marker = '<div class="work__grid" id="workGrid">'
    end_marker = "\n    </div>\n  </section>"
    s = src.index(start_marker) + len(start_marker)
    e = src.index(end_marker, s)
    before = src[s:e].count("<article")

    items = ordered_items()
    body = "\n\n".join(render(i, it) for i, it in enumerate(items))
    new_inner = (
        "\n      <!-- Griglia statica: un elemento per immagine in images/ "
        "(sostituita via JS solo se l'API restituisce progetti/immagini 'work') -->\n"
        + body
    )
    path.write_text(src[:s] + new_inner + src[e:], encoding="utf-8")
    print(f"articoli prima: {before} -> dopo: {len(items)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Uso: gen_work_grid.py /percorso/a/index.html")
    main(sys.argv[1])
