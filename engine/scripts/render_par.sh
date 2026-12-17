#!/bin/bash
# Parallel chunked render.  usage: render_par.sh BUILD_DIR FIRST_FRAME END_FRAME [CHUNK=120] [WORKERS=4]
# Each chunk is seg_XXXXX.mp4 in BUILD_DIR; chunks already on disk are skipped, so it can be resumed.
B=$1; A=$2; Z=$3; C=${4:-120}; W=${5:-4}
cd "$B" || exit 1
seq $A $C $((Z-1)) | xargs -P $W -I{} bash -c '
  a={}; z=$((a+'$C')); [ $z -gt '$Z' ] && z='$Z'
  f=$(printf "seg_%05d.mp4" $a)
  [ -f "$f" ] && exit 0
  for try in 1 2 3; do node render.js seg $a $z > /dev/null 2>> render_err.log && exit 0; echo "retry $a" >> render_err.log; done'
echo "render done $A..$Z"
