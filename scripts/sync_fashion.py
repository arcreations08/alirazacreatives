import os
import json
import re

BASE = r"e:\New protfolio"
FOLDER = os.path.join(BASE, "Fashion Campains")
OUT_JS = os.path.join(BASE, "scripts", "fashion-data.js")
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".jfif"}

items = []
if os.path.isdir(FOLDER):
    for root, _, files in os.walk(FOLDER):
        # Put Header.* first, then numeric/alphabetical order
        ordered = sorted(files, key=lambda fn: (0 if fn.lower().startswith("header") else 1, fn.lower()))
        for fname in ordered:
            ext = os.path.splitext(fname)[1].lower()
            if ext not in EXTS:
                continue
            full = os.path.join(root, fname)
            rel = os.path.relpath(full, BASE).replace("\\", "/")
            # Clean title from filename
            stem = os.path.splitext(fname)[0]
            title = re.sub(r"[_-]+", " ", stem).strip().title()
            sub = os.path.relpath(root, FOLDER)
            category = "Fashion Campaign" if sub == "." else sub.replace("\\", " / ")
            items.append({
                "title": title,
                "category": category,
                "src": rel
            })

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("// Auto-generated from e:\\New protfolio\\Fashion Campains\\\n")
    f.write("window.FASHION_CAMPAIGNS = ")
    json.dump(items, f, indent=2, ensure_ascii=False)
    f.write(";\n")

print(f"Synced {len(items)} fashion campaign images -> {OUT_JS}")
