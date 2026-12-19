#!/bin/bash
# Watchdog for the Red Ink America render: keeps the parallel render going until every chunk exists
# (restarts it if it was stopped), then joins the chunks with build/mix.wav into deliver/america_redink_full.mp4.
# Run from the repo root:  nohup setsid bash projects/redink_america/finish.sh > LOG 2>&1 &
cd "$(dirname "$0")/../.." || exit 1
B=projects/redink_america/build; N=18121; C=120; DUR=604.028
OUT=projects/redink_america/deliver/america_redink_full.mp4
mkdir -p projects/redink_america/deliver
want=$(( (N + C - 1) / C ))
while true; do
  have=$(ls $B/seg_?????.mp4 2>/dev/null | wc -l)
  echo "$(date -u +%H:%M) chunks $have/$want"
  [ "$have" -ge "$want" ] && break
  if ! pgrep -f "render_par.sh $B" > /dev/null && ! pgrep -f "render.js seg" > /dev/null; then
    echo "$(date -u +%H:%M) render not running - restarting"
    bash engine/scripts/render_par.sh $B 0 $N $C 4 >> /tmp/finish_render_am.log 2>&1 &
  fi
  sleep 120
done
[ -f $B/mix.wav ] || python3 engine/scripts/mix2.py $B projects/redink_america/sfx projects/redink_america/music.json $B/mix.wav
ls $B/seg_?????.mp4 | sort | sed "s|^$B/|file '|; s|\$|'|" > $B/list_full.txt
ffmpeg -y -v error -f concat -safe 0 -i $B/list_full.txt -i $B/mix.wav -map 0:v -map 1:a -t $DUR \
  -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT && echo "$(date -u +%H:%M) DONE $OUT"
