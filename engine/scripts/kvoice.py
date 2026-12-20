"""Free narrator voice (Kokoro, open source, runs locally, no key) with a natural documentary pace.
usage: python3 kvoice.py SCRIPT.txt OUT.wav [--voice am_fenrir] [--speed .76] [--words OUT_words.json]

Why: Kokoro reads a whole paragraph fast with few breaths (measured ~220 wpm inside phrases, 5 pauses per
20 s). The reference narrators speak ~165 wpm with a breath after almost every comma and full stop, and a
longer beat before a reveal. So the script is voiced one phrase at a time and real silences are put between:
  ,  ;  :  ->  0.22 s        .  ?  !  ->  0.45 s        paragraph (blank line) -> 0.85 s
  Defaults tuned on 20 Dec 2026 against a reference narrator: inside-phrase pace 166 vs 161 wpm, pauses 20-23 per minute.
  [pause 1.2]  in the text   -> exactly that silence (use it before a reveal: "Then [pause .8] everything changed.")
  [voice bm_george] ... [/voice]  -> those words in another voice (skits, characters); [speed .9] changes pace
Word timings (--words) come from Whisper on the finished file, in the engine's words.json format [{w,t,e}].
Model files: /root/tts/kokoro-v1.0.onnx + voices-v1.0.bin from https://github.com/thewh1teagle/kokoro-onnx releases
(model-files-v1.0); pip install kokoro-onnx soundfile.
"""
import re, sys, json, argparse
import numpy as np, soundfile as sf

SR = 24000
TOK = re.compile(r'\[pause [\d.]+\]|\[voice [\w]+\]|\[/voice\]|\[speed [\d.]+\]|\n\s*\n|(?:[^,;:.?!\[\n]|[,.](?=\d))+[,;:.?!]*["\u201d\']?')
_K = None
def model():
    global _K
    if _K is None:
        from kokoro_onnx import Kokoro
        _K = Kokoro('/root/tts/kokoro-v1.0.onnx', '/root/tts/voices-v1.0.bin')
    return _K

def synth(text, voice='am_fenrir', speed=.76, comma=.22, stop=.45, para=.85, tail=True):
    """text -> float32 mono array at SR, voiced phrase by phrase with natural pauses (see module doc)."""
    K, out, v0, sp = model(), [], voice, speed
    lang = lambda v: 'en-gb' if v[0] == 'b' else 'en-us'
    sil = lambda s: out.append(np.zeros(int(s * SR), np.float32))
    for t in TOK.findall(text):
        if t.startswith('[pause'): sil(float(t[7:-1])); continue
        if t.startswith('[voice'): voice = t[7:-1]; continue
        if t == '[/voice]': voice = v0; continue
        if t.startswith('[speed'): sp = float(t[7:-1]); continue
        if not t.strip():
            if '\n' in t: sil(para)
            continue
        ph = ' '.join(t.split())
        if not re.search(r'[A-Za-z0-9]', ph): continue
        s, sr = K.create(ph, voice=voice, speed=sp, lang=lang(voice))
        nz = np.where(np.abs(s) > .01)[0]
        if len(nz): s = s[max(0, nz[0] - 240): nz[-1] + 480]
        out.append(s.astype(np.float32))
        end = ph.rstrip('"\u201d\' ')[-1]
        sil(stop if end in '.?!' else comma if end in ',;:' else .12)
    if out and not tail:   # drop the pause after the last phrase
        while out and not np.any(out[-1]): out.pop()
    return np.concatenate(out) if out else np.zeros(0, np.float32)

def words_of(path, model_name='base.en'):
    import whisper
    m = whisper.load_model(model_name)
    r = m.transcribe(path, fp16=False, language='en', word_timestamps=True)
    return [dict(w=w['word'].strip(), t=round(w['start'], 3), e=round(w['end'], 3)) for s in r['segments'] for w in s['words']]

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('script'); ap.add_argument('out')
    ap.add_argument('--voice', default='am_fenrir'); ap.add_argument('--speed', type=float, default=.76)
    ap.add_argument('--words'); ap.add_argument('--comma', type=float, default=.22); ap.add_argument('--stop', type=float, default=.45)
    ap.add_argument('--para', type=float, default=.85)
    a = ap.parse_args()
    y = synth(open(a.script).read(), a.voice, a.speed, a.comma, a.stop, a.para)
    y = y / max(1e-6, np.abs(y).max()) * .89
    sf.write(a.out, y, SR)
    print(f'{a.out}: {len(y)/SR:.1f} s', flush=True)
    if a.words:
        W = words_of(a.out); json.dump(W, open(a.words, 'w')); print(f'{a.words}: {len(W)} words')
