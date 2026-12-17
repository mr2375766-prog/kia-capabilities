# adds data.json "zones": band = Canada within 100 km of the contiguous-US border; nunavut = province outline
import json, sys, numpy as np, cv2
proj, src = sys.argv[1:3]; D = json.load(open(proj+'/build/data.json'))
F = json.load(open(src+'/ne/geojson/ne_10m_admin_0_countries.geojson'))['features']
rings = lambda g: [p[0] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
get = lambda n: next(f for f in F if f['properties']['ADMIN']==n)
L0,L1,B0,B1,S = -142,-50,38,62,20          # working grid, 20 px/deg, x scaled to km at 49N
kx = np.cos(np.radians(49)); W,H = int((L1-L0)*S*kx), (B1-B0)*S
px = lambda r: np.array([[(x-L0)*S*kx,(B1-y)*S] for x,y,*_ in r],np.int32)
ca = np.zeros((H,W),np.uint8); us = np.zeros((H,W),np.uint8)
for r in rings(get('Canada')['geometry']): cv2.fillPoly(ca,[px(r)],255)
for r in rings(get('United States of America')['geometry']):
    a=np.array(r); 
    if a[:,0].mean()>-130 and a[:,1].mean()<50: cv2.fillPoly(us,[px(r)],255)   # contiguous US only
km_per_px = 111.32/S
dist = cv2.distanceTransform((us==0).astype(np.uint8),cv2.DIST_L2,5)*km_per_px
band = ((ca>0)&(dist<=100)).astype(np.uint8)*255
band = cv2.morphologyEx(band,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
cs,_ = cv2.findContours(band,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
cs = [cv2.approxPolyDP(c,1.0,True)[:,0,:] for c in cs if cv2.contourArea(c)>40]
D.setdefault('zones',{})['band'] = [[[round(x/(S*kx)+L0,3),round(B1-y/S,3)] for x,y in c] for c in cs]
A1 = json.load(open(src+'/ne/geojson/ne_10m_admin_1_states_provinces.geojson'))['features']
nu = next(f for f in A1 if f['properties'].get('name')=='Nunavut')
rr = sorted(rings(nu['geometry']),key=len,reverse=True)[:40]
simp = lambda r: cv2.approxPolyDP(np.array([c[:2] for c in r],np.float32),.05,True)[:,0,:].round(3).tolist()
D['zones']['nunavut'] = [s for s in map(simp,rr) if len(s)>3]
json.dump(D,open(proj+'/build/data.json','w'))
print('band polys',len(cs),'nunavut rings',len(D['zones']['nunavut']))
