#!/bin/sh
# Builds resume.pdf and cv.pdf with XeLaTeX and copies them into public/.
# Needs: TeX Live with fontspec + fontawesome5 (tlmgr --usermode install fontawesome5)
# and the macOS system fonts Avenir Next (resume) and Charter (CV).
set -e
cd "$(dirname "$0")"
OUT=build
mkdir -p "$OUT"
for doc in resume cv; do
  xelatex -interaction=nonstopmode -halt-on-error -output-directory="$OUT" "$doc.tex" > "$OUT/$doc.stdout" \
    || { tail -30 "$OUT/$doc.log"; exit 1; }
  xelatex -interaction=nonstopmode -halt-on-error -output-directory="$OUT" "$doc.tex" > /dev/null
  cp "$OUT/$doc.pdf" "../public/$doc.pdf"
  echo "built public/$doc.pdf ($(pdfinfo "$OUT/$doc.pdf" | awk '/^Pages/{print $2}') page(s))"
done
