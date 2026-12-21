#!/bin/bash
# Watchdog for the Kaliningrad render: keeps the parallel render going until every chunk exists
# (restarts it if it was stopped), then mixes the sound and joins the chunks into deliver/kaliningrad_full.mp4
# plus a ~4 Mbps copy small enough to send. Run from the repo root:  nohup setsid bash projects/kaliningrad/finish.sh > LOG 2>&1 &
cd "$(dirname "$0")/../.." || exit 1
PJ=projects/kaliningrad; B=$PJ/build
DUR=$(python3 -c "import json;print(json.load(open('$PJ/project.json'))['duration'])")
N=$(python3 -c "print(round($DUR*30))"); C=120
OUT=$PJ/deliver/kaliningrad_full.mp4; SMALL=$PJ/deliver/kaliningrad_4mbps.mp4
mkdir -p $PJ/deliver; cp $PJ/project.json $B/
want=$(( (N + C - 1) / C ))
while true; do
  have=$(ls $B/seg_?????.mp4 2>/dev/null | wc -l)
  echo "$(date -u +%H:%M) chunks $have/$want"
  [ "$have" -ge "$want" ] && break
  if ! pgrep -f "render_par.sh $B" > /dev/null && ! pgrep -f "render.js seg" > /dev/null; then
    echo "$(date -u +%H:%M) render not running - restarting"
    bash engine/scripts/render_par.sh $B 0 $N $C 4 >> $B/render_par.log 2>&1 &
  fi
  sleep 120
done
python3 engine/scripts/mix2.py $B $PJ/sfx $PJ/music.json $B/mix.wav
ls $B/seg_?????.mp4 | sort | sed "s|^$B/|file '|; s|\$|'|" > $B/list_full.txt
ffmpeg -y -v error -f concat -safe 0 -i $B/list_full.txt -i $B/mix.wav -map 0:v -map 1:a -t $DUR \
  -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT && echo "$(date -u +%H:%M) DONE $OUT"
ffmpeg -y -v error -i $OUT -c:v libx264 -b:v 2700k -maxrate 3200k -bufsize 6000k -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart $SMALL && echo "$(date -u +%H:%M) DONE $SMALL"
