import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def cutout(path,tol=26):
    im=Image.open(path).convert('RGB'); a=np.array(im).astype(int)
    bg=np.median(np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3),a[:,:8].reshape(-1,3),a[:,-8:].reshape(-1,3)]),axis=0)
    d=np.abs(a-bg).sum(2)
    cand=d<=tol*1.6
    lab,n=ndi.label(cand)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bgm=np.isin(lab,list(border))
    fg=~bgm
    fg=ndi.binary_opening(fg,iterations=1)
    fg=ndi.binary_fill_holes(fg)
    alpha=ndi.gaussian_filter(fg.astype(float),1.0)
    rgba=np.dstack([a.astype(np.uint8),(np.clip(alpha*1.15-.05,0,1)*255).astype(np.uint8)])
    return Image.fromarray(rgba,'RGBA'),fg
def comps(fg,minarea=20000):
    lab,n=ndi.label(fg); out=[]
    for i,sl in enumerate(ndi.find_objects(lab),1):
        area=(lab[sl]==i).sum()
        if area>=minarea: out.append((sl,i,area))
    return lab,out
if __name__=='__main__':
    import os;os.makedirs('assets',exist_ok=True)
    # heads
    im,fg=cutout('assets/raw/27.jpg'); lab,c=comps(fg,40000)
    heads=[x for x in c if x[0][0].start<520]; heads.sort(key=lambda x:(x[0][0].start//300,x[0][1].start))
    print('heads',len(heads),[ (h[0][1].start,h[0][0].start,h[0][1].stop-h[0][1].start,h[0][0].stop-h[0][0].start) for h in heads])
    for k,(sl,i,_) in enumerate(heads):
        m=(lab[sl]==i); crop=im.crop((sl[1].start,sl[0].start,sl[1].stop,sl[0].stop)).copy()
        al=np.array(crop)[...,3]; al=np.where(m,al,0).astype(np.uint8); arr=np.array(crop); arr[...,3]=al; Image.fromarray(arr).save(f'assets/head{k}.png')
    im,fg=cutout('assets/raw/30.jpg'); lab,c=comps(fg,60000); c.sort(key=lambda x:x[0][1].start)
    print('bodies',[(b[0][1].start,b[0][0].start,b[0][1].stop-b[0][1].start,b[0][0].stop-b[0][0].start) for b in c])
    sl,i,_=c[0];m=(lab[sl]==i);crop=im.crop((sl[1].start,sl[0].start,sl[1].stop,sl[0].stop)).copy();arr=np.array(crop);arr[...,3]=np.where(m,arr[...,3],0);Image.fromarray(arr).save('assets/body_front.png')
