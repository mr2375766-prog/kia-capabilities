# Extra approximate zones for the 10-minute video (public-domain Natural Earth + simple treaty lines).
import json, sys, numpy as np, cv2
proj, src = sys.argv[1:3]; G = src+'/ne/geojson/'
D = json.load(open(proj+'/build/data.json')); Z = D['zones']
L0,L1,B0,B1,S = -180,-50,10,75,20
W,H = (L1-L0)*S,(B1-B0)*S
px = lambda pts: np.array([[(x-L0)*S,(B1-y)*S] for x,y,*_ in pts],np.int32)
rings = lambda g: [p[0] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
A1 = [f for f in json.load(open(G+'ne_10m_admin_1_states_provinces.geojson'))['features'] if f['properties']['adm0_a3']=='USA']
st = {f['properties']['postal']: f for f in A1}
A0 = {f['properties']['ADM0_A3']: f for f in json.load(open(G+'ne_10m_admin_0_countries.geojson'))['features']}
def mfeat(f):
    m=np.zeros((H,W),np.uint8)
    for r in rings(f['geometry']): cv2.fillPoly(m,[px(r)],255)
    return m
def states(codes):
    m=np.zeros((H,W),np.uint8)
    for c in codes: m|=mfeat(st[c])
    return m
def poly(pts):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[px(pts)],255); return m
def polys(m, eps=.6, minA=30):
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    return [[[round(x/S+L0,3),round(B1-y/S,3)] for x,y in cv2.approxPolyDP(c,eps,True)[:,0,:]] for c in cs if cv2.contourArea(c)>minA]
def zm(name):   # existing zone -> mask
    m=np.zeros((H,W),np.uint8)
    for r in Z[name]: cv2.fillPoly(m,[px(r)],255)
    return m
us48=zm('us48'); texas=zm('texas'); cession=zm('cession')
mex=mfeat(A0['MEX']); can=mfeat(A0['CAN'])
Z['florida']=polys(states(['FL']))
Z['oregon']=polys(states(['WA','OR','ID']) | (states(['MT','WY']) & poly([(-117,49.1),(-114,49.1),(-113.3,48.3),(-112.4,47.1),(-112.5,46),(-113.4,44.9),(-111.2,44.6),(-110.6,44.3),(-111,42),(-117,42)])))
azn=states(['AZ','NM'])
gad = azn & ~cession & ~texas & poly([(-115,31),(-106.4,31),(-106.4,32.9),(-115,32.9)])
Z['gadsden']=polys(gad)
Z['mexico']=polys(mex,.8)
Z['mexico1821']=polys(mex | texas | cession | gad | azn | states(['NM','CO']) & poly([(-109.1,31),(-102,31),(-102,42),(-109.1,42)]) & ~zm('louisiana'),.8)
Z['canada']=polys(can,1.0)
Z['bc_oregon']=polys(can & poly([(-140,49),(-114,49),(-120,54.67),(-140,54.67)]))
Z['nueces']=polys(texas & poly([(-97.4,27.8),(-98.2,28.5),(-99.2,28.9),(-100.3,29.4),(-101.4,29.8),(-100.4,28.3),(-99.5,27.4),(-97.1,25.8),(-96.9,27.5)]))
Z['west_native']=polys(us48 & ~zm('us1783') & ~states(['FL']))
json.dump(D,open(proj+'/build/data.json','w'))
print({k:(len(v),sum(len(r) for r in v)) for k,v in Z.items() if k in ('florida','oregon','gadsden','mexico','mexico1821','canada','bc_oregon','nueces','west_native')})
D = json.load(open(proj+'/build/data.json'))
for c,f in st.items():
    out=[]
    for r in rings(f['geometry']):
        if len(r)>15:
            a=cv2.approxPolyDP(np.array([p[:2] for p in r],np.float32),.03,True)[:,0,:]
            if len(a)>3: out.append(a.round(3).tolist())
    D['zones']['st_'+c]=out
json.dump(D,open(proj+'/build/data.json','w'));print('states',len(st))
