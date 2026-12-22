# re-render the first office shot (40.02-43.32) and splice it into part 0
cd "$(dirname "$0")/../.."
PAGE=story4.html node render_story.js 1920 40.0 43.4 build4/fix/office.mp4 > build4/fix/office.log 2>&1 || exit 1
ffmpeg -v error -y -i build4/part_0.mp4 -itsoffset 40.0 -i build4/fix/office.mp4 -filter_complex "[0:v][1:v]overlay=enable='between(t,40.02,43.32)'[v]" -map "[v]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 build4/fix/part_0_new.mp4 && mv build4/fix/part_0_new.mp4 build4/part_0.mp4 && echo PATCHED
