#!/bin/sh
# Builds the resumes and CV with XeLaTeX and copies them into public/.
#   resume-industry.tex -> public/resume.pdf           (default, for recruiters)
#   resume-academic.tex -> public/resume-academic.pdf
#   cv.tex              -> public/cv.pdf               (full academic CV)
#   visual/resume-visual.html -> public/resume-visual.pdf (graphic one-pager)
# Needs: TeX Live with fontspec + fontawesome5 (tlmgr --usermode install fontawesome5)
# and the macOS system fonts Avenir Next (resumes) and Charter (CV).
set -e
cd "$(dirname "$0")"
OUT=build
mkdir -p "$OUT"
build() { # $1 = source name, $2 = published file name
  xelatex -interaction=nonstopmode -halt-on-error -output-directory="$OUT" "$1.tex" > "$OUT/$1.stdout" \
    || { tail -30 "$OUT/$1.log"; exit 1; }
  xelatex -interaction=nonstopmode -halt-on-error -output-directory="$OUT" "$1.tex" > /dev/null
  cp "$OUT/$1.pdf" "../public/$2.pdf"
  echo "built public/$2.pdf ($(pdfinfo "$OUT/$1.pdf" | awk '/^Pages/{print $2}') page(s))"
}
build resume-industry resume
build resume-academic resume-academic
build cv cv

# Visual one-pager: HTML/CSS rendered by headless Chrome (needs network for Font Awesome).
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
VIS="file://$PWD/visual/resume-visual.html"
if "$CHROME" --headless=new --disable-gpu --virtual-time-budget=15000 --allow-file-access-from-files --dump-dom "$VIS" 2>/dev/null | grep -q "<title>OVERFLOW"; then
  echo "resume-visual.html overflows the A4 page; trim it" >&2; exit 1
fi
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 --allow-file-access-from-files \
  --print-to-pdf="$PWD/$OUT/resume-visual.pdf" "$VIS" 2>/dev/null
cp "$OUT/resume-visual.pdf" ../public/resume-visual.pdf
echo "built public/resume-visual.pdf ($(pdfinfo "$OUT/resume-visual.pdf" | awk '/^Pages/{print $2}') page(s))"
