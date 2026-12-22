#!/bin/bash
# renders story4 in 8 parts of 50 s, $1 parts at a time. usage: bash build4/run.sh 2  (from projects/mia3d)
cd "$(dirname "$0")/.."
P=${1:-2}
seq 0 7 | xargs -P $P -I{} bash -c 'i={}; a=$((i*50)); b=$((a+50)); [ $i = 7 ] && b=401; f=build4/part_$i.mp4; [ -f $f.done ] && exit 0; PAGE=story4.html node render_story.js 1920 $a $b $f > build4/log_$i.txt 2>&1 && touch $f.done'
echo ALLDONE
