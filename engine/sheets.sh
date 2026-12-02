#!/bin/bash
# usage: sheets.sh prefix files...
p=$1; shift; i=0; rm -f ${p}_*.jpg
while [ $# -gt 0 ]; do n=$(( $# < 10 ? $# : 10 )); python3 sheet.py 5 "${@:1:$n}" >/dev/null; mv sheet.jpg ${p}_$i.jpg; shift $n; i=$((i+1)); done; ls ${p}_*.jpg
