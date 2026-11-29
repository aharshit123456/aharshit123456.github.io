#!/bin/sh
# Builds the resumes and CV with XeLaTeX and copies them into public/.
#   resume-industry.tex -> public/resume.pdf           (default, for recruiters)
#   resume-academic.tex -> public/resume-academic.pdf
#   cv.tex              -> public/cv.pdf               (full academic CV)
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
