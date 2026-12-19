"""America v2: lay the user's three AI-made illustration clips (made in a free app from our prompts) over the rendered video,
each at its narration line, with soft fades, a gentle grade to sit with the dark Red Ink look, and a small
"AI ILLUSTRATION" label so no one takes them for archival footage. The soundtrack is kept as it is.
usage: python3 post_clips.py IN.mp4 OUT.mp4   (run from anywhere)"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.abspath(HERE + '/../redink_test/thumb_assets/fonts/montserrat.ttf')
# (clip, start in video, length, start inside the clip) - warped timeline of words_tight.json
CLIPS = [('wagons.mp4', 406.35, 4.25, 0.0),     # "Hundreds of thousands of settlers crossed the continent on wagon trails"
         ('gold.mp4', 410.85, 2.75, 3.0),       # "The Gold Rush brought ..." (the map's 300,000 crowd follows)
         ('hawaii.mp4', 524.45, 4.25, 0.5)]     # "For America, Hawaii was a perfect stop in the middle of the ocean"
FD = .4
src, out = sys.argv[1], sys.argv[2]
args = ['ffmpeg', '-y', '-v', 'error', '-i', src]
for c, *_ in CLIPS: args += ['-i', os.path.join(HERE, 'clips', c)]
fc, last = [], '0:v'
for i, (c, t0, L, ss) in enumerate(CLIPS):
    k = i + 1
    fc.append(f'[{k}:v]trim=start={ss}:duration={L},setpts=PTS-STARTPTS,fps=30,'
              f'scale=1920:1080:flags=lanczos,eq=saturation=.86:contrast=1.03:brightness=-.02,vignette=PI/5,'
              f"drawtext=fontfile='{FONT}':text='AI ILLUSTRATION':fontsize=28:fontcolor=white@.8:x=60:y=h-70:"
              f'shadowcolor=black@.6:shadowx=2:shadowy=2,format=yuva420p,'
              f'fade=t=in:st=0:d={FD}:alpha=1,fade=t=out:st={L - FD}:d={FD}:alpha=1,setpts=PTS+{t0}/TB[c{k}]')
    fc.append(f'[{last}][c{k}]overlay=eof_action=pass:enable=\'between(t,{t0},{t0 + L})\'[v{k}]')
    last = f'v{k}'
args += ['-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '0:a', '-c:v', 'libx264', '-crf', '20', '-preset', 'fast',
         '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', out]
subprocess.run(args, check=True)
print('clips laid in:', [(c, t0) for c, t0, *_ in CLIPS])
