import json,subprocess,numpy as np,re
SR=44100;TEMPO=0.93
d=json.load(open('/root/.claude/projects/-home-user/200b994b-72d0-59a2-b78b-b59c23406710/tool-results/toolu_01JiUYvNM8AfA1RMQsEEXFaW.txt'))
order=['yfC1GUP9MJkF5IebZV5O','OUWwCYp6MQ3C75jovf5Z','hgInjnZYGYJgIoZMpBjE']
trs={t['generation_id']:t for t in d['transcripts']}
out=[];words=[];cur=0.8;out.append(np.zeros(int(cur*SR)))
sec=0
for k,g in enumerate(order):
    a=subprocess.run(['ffmpeg','-v','error','-i',f'assets/v{k}.mp3','-af',f'atempo={TEMPO}','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    a=np.frombuffer(a,np.float32)
    W=[w for w in trs[g]['words'] if w['type']=='word']
    # cut points: sentence ends -> +0.28s ; section tags -> +1.1s
    cuts=[]
    for i,w in enumerate(W):
        if w['text'].startswith('['):
            if i>0: cuts.append(((W[i-1]['end']+w['start'])/2,1.1,'sec'))
            continue
        if re.search(r'[.?!…]["”]?$',w['text']) and i+1<len(W) and not W[i+1]['text'].startswith('['):
            cuts.append(((w['end']+W[i+1]['start'])/2,0.28,None))
    cuts.sort()
    pos=0;shift=0;cl=[]
    for t,ln,kind in cuts:
        i=int(t/TEMPO*SR);out.append(a[pos:i]);out.append(np.zeros(int(ln*SR)));cl.append((t,shift));shift+=ln;pos=i
    out.append(a[pos:])
    def m(t):
        s=sum(ln for tt,ln,_ in cuts if tt<=t);return cur+t/TEMPO+s
    for w in W:
        if w['text'].startswith('['): words.append({'w':'#SEC','t':m(w['start'])+0.0});continue
        words.append({'w':w['text'],'t':round(m(w['start']),3),'e':round(m(w['end']),3)})
    cur+=len(a)/SR+sum(c[1] for c in cuts)
    if k<2: out.append(np.zeros(int(1.0*SR)));cur+=1.0
x=np.concatenate(out).astype(np.float32)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-c:a','pcm_s16le','assets/vo.wav'],input=x.tobytes(),check=True)
json.dump(words,open('words.json','w'))
print('dur',len(x)/SR,'words',len([w for w in words if w['w']!='#SEC']))
