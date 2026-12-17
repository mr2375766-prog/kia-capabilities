# Builds approximate historical US territories from public-domain Natural Earth data + treaty lines.
# Output: PROJECT/build/data.json "zones"
import json, sys, numpy as np, cv2
proj, src = sys.argv[1:3]; G = src+'/ne/geojson/'
D = json.load(open(proj+'/build/data.json'))
L0,L1,B0,B1,S = -180,-60,15,72,20
W,H = (L1-L0)*S,(B1-B0)*S
px = lambda pts: np.array([[(x-L0)*S,(B1-y)*S] for x,y,*_ in pts],np.int32)
rings = lambda g: [p[0] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
A1 = [f for f in json.load(open(G+'ne_10m_admin_1_states_provinces.geojson'))['features'] if f['properties']['adm0_a3']=='USA']
st = {f['properties']['postal']: f for f in A1}
def mask_states(codes):
    m=np.zeros((H,W),np.uint8)
    for c in codes:
        for r in rings(st[c]['geometry']): cv2.fillPoly(m,[px(r)],255)
    return m
def poly_mask(pts):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[px(pts)],255); return m
RV = json.load(open(G+'ne_10m_rivers_lake_centerlines.geojson'))['features']
def river(name, test):
    segs=[]
    for f in RV:
        if f['properties'].get('name')!=name: continue
        g=f['geometry']; ls=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
        for l in ls:
            if test(l): segs.append([p[:2] for p in l])
    return segs
def chain(segs, start):   # join segments into one ordered path from the end nearest `start`
    segs=[s[:] for s in segs]; out=[]; cur=start
    while segs:
        best=min(range(len(segs)),key=lambda i:min(np.hypot(*np.subtract(segs[i][0],cur)),np.hypot(*np.subtract(segs[i][-1],cur))))
        s=segs.pop(best)
        if np.hypot(*np.subtract(s[-1],cur))<np.hypot(*np.subtract(s[0],cur)): s=s[::-1]
        out+=s; cur=out[-1]
    return out
us48 = mask_states([c for c in st if c not in ('AK','HI')])
# Mississippi, north to south
miss = chain(river('Mississippi', lambda l: min(p[0] for p in l)>-96 and min(p[1] for p in l)>28), (-95.2,47.6))
# --- 1783 United States: east of the Mississippi, north of 31N, no Florida
east = np.zeros((H,W),np.uint8)
east_poly = [(-95.15,49.4),(-60,49.4),(-60,31.0),(-89.6,31.0)] + [p for p in miss[::-1] if p[1]>=31.0] + [(-95.2,47.6)]
cv2.fillPoly(east,[px(east_poly)],255)
us1783 = cv2.bitwise_and(us48, cv2.bitwise_and(east, 255-mask_states(['FL'])))
# --- Louisiana Purchase (boundary as fixed by the 1818 and 1819 treaties)
sab = chain(river('Sabine', lambda l: max(p[1] for p in l)<33.2), (-93.8,29.7)); sab=[p for p in sab if p[1]<=32.0]
red = chain(river('Red', lambda l: min(p[1] for p in l)<35 and min(p[0] for p in l)<-95), (-94.04,33.55)); red=[p for p in red if -100.0<=p[0]<=-94.04]
ark = chain(river('Arkansas', lambda l: True), (-100.0,37.8)); ark=[p for p in ark if p[0]<=-100.0]
divide = [(-106.3,39.25),(-106.3,42.0),(-107.4,42.4),(-109.3,42.5),(-109.9,43.2),(-110.6,44.3),(-111.2,44.6),(-112.4,44.4),(-113.4,44.9),(-113.0,45.6),(-112.5,46.0),(-112.3,46.6),(-112.4,47.1),(-113.0,47.8),(-113.3,48.3),(-114.0,49.0)]
lp = sab + [(-94.04,32.0),(-94.04,33.55)] + red + [(-100.0,34.56),(-100.0,37.75)] + ark + divide + [(-95.15,49.0),(-95.2,47.6)] + miss + [(-89.0,28.6),(-94.0,28.6)]
louis = cv2.bitwise_and(us48, poly_mask(lp)); louis = cv2.bitwise_and(louis, 255-us1783)
# --- Texas (modern outline, approximate for the 1845 annexation)
texas = mask_states(['TX'])
# --- Mexican Cession (1848)
rio = chain(river('Rio Grande', lambda l: len(l)>200), (-106.6,32.0)); rio=[p for p in rio if p[1]>=32.3 and p[1]<=37.0]
gila = chain(river('Gila', lambda l: True), (-114.6,32.72))
mc = [(-117.12,32.53),(-114.62,32.72)] + gila + [(-108.2,32.3),(-106.6,32.3)] + rio + [(-107.6,37.6),(-107.7,42.0),(-125.5,42.0),(-125.5,32.4)]
cession = cv2.bitwise_and(us48, poly_mask(mc)); cession = cv2.bitwise_and(cession, 255-texas)
def polys(m, eps=.6, minA=30):
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    return [[[round(x/S+L0,3),round(B1-y/S,3)] for x,y in cv2.approxPolyDP(c,eps,True)[:,0,:]] for c in cs if cv2.contourArea(c)>minA]
def vec(codes, tol=.03):
    out=[]
    for c in codes:
        for r in rings(st[c]['geometry']):
            if len(r)>20 or c in ('RI','DE','HI'):
                a=cv2.approxPolyDP(np.array([p[:2] for p in r],np.float32),tol,True)[:,0,:]
                if len(a)>3: out.append(a.round(3).tolist())
    return out
Z = D.setdefault('zones',{})
for c in ['NH','MA','RI','CT','NY','NJ','PA','DE','MD','VA','NC','SC','GA']:
    Z['s13_'+c] = vec([c] + (['ME'] if c=='MA' else []))
Z['us1783']=polys(us1783); Z['louisiana']=polys(louis); Z['texas']=polys(texas); Z['cession']=polys(cession)
Z['us48']=polys(us48); Z['alaska']=vec(['AK'],.05); Z['hawaii']=vec(['HI'],.01)
json.dump(D,open(proj+'/build/data.json','w'))
km2 = lambda m: (m>0).sum()
print({k:len(v) for k,v in Z.items()})
