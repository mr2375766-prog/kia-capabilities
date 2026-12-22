# re-render the kitchen close-up (102.38-103.72) with softer sun and splice it into part 2
cd "$(dirname "$0")/../.."
PAGE=story4.html node render_story.js 1920 102.3 103.8 build4/fix/kitchen.mp4 > build4/fix/kitchen.log 2>&1 || exit 1
ffmpeg -v error -y -i build4/part_2.mp4 -itsoffset 2.3 -i build4/fix/kitchen.mp4 -filter_complex "[0:v][1:v]overlay=enable='between(t,2.38,3.72)'[v]" -map "[v]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 build4/fix/part_2_new.mp4 && mv build4/fix/part_2_new.mp4 build4/part_2.mp4 && echo PATCHED
