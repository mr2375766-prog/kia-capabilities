# join the 8 parts and add the mix (loudness -14 LUFS) once the render is done
cd "$(dirname "$0")/.."
until grep -q ALLDONE build4/run.log; do sleep 30; done
ls build4/part_*.mp4 | sort -V | sed "s#build4/#file '#; s#\$#'#" > build4/list.txt
ffmpeg -v error -y -f concat -safe 0 -i build4/list.txt -i mix4.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1:LRA=11 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart build4/mia_never_say_no_final.mp4
echo ASSEMBLED
