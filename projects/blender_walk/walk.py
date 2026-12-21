import bpy, math, sys, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='BLENDER_EEVEE'
sc.render.resolution_x=1280; sc.render.resolution_y=720; sc.render.fps=24
FR=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 120
try: sc.eevee.taa_render_samples=24
except: pass
def mat(name,col,rough=.6,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough
    if emit:
        b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit
    return m
def box(n,loc,sz,m):
    bpy.ops.mesh.primitive_cube_add(location=loc); o=bpy.context.object; o.name=n; o.scale=sz; o.data.materials.append(m); return o
def cyl(n,loc,r,d,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot); o=bpy.context.object; o.name=n; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def sph(n,loc,r,m,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc); o=bpy.context.object; o.name=n; o.scale=scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
# palette (original: teal/coral/butter)
ROAD=mat('road',(.16,.17,.2),.9); SIDE=mat('side',(.62,.6,.57),.8); LINE=mat('line',(.95,.9,.7),.5)
CORAL=mat('coral',(.95,.42,.36)); TEAL=mat('teal',(.12,.55,.58)); SKIN=mat('skin',(.9,.62,.46)); HAIR=mat('hair',(.12,.07,.06)); DENIM=mat('denim',(.15,.22,.4)); SHOE=mat('shoe',(.95,.85,.55))
# street
box('road',(0,0,-.05),(30,3.2,.05),ROAD); box('sw1',(0,-4.2,0),(30,1.1,.12),SIDE); box('sw2',(0,4.2,0),(30,1.1,.12),SIDE)
for i in range(-14,15,2): box('l%d'%i,(i,0,.01),(.5,.06,.01),LINE)
cols=[(.86,.55,.42),(.38,.62,.66),(.92,.78,.5),(.55,.45,.62),(.8,.4,.42),(.45,.7,.55)]
import random; random.seed(4)
for side in (-1,1):
    x=-16
    for k in range(9):
        w=random.uniform(2.6,3.6); h=random.uniform(5,9); y=side*(6.6+random.uniform(0,.5))
        b=box('b',(x,y,h/2),(w/2,2.2,h/2),mat('bm%d%d'%(side,k),cols[(k+side)%6],.8))
        for wz in range(1,int(h)-1,2):
            for wx in (-.8,.8):
                box('w',(x+wx*w/3.2,y-side*2.21,wz+.5),(.32,.02,.5),mat('win',(1,.85,.5) if random.random()<.45 else (.5,.7,.85),.2,emit=1.2 if random.random()<.3 else 0))
        x+=w+.5
for lx in range(-12,14,6):
    for sd in (-1,1):
        cyl('pole',(lx,sd*3.9,2.2),.06,4.4,mat('pole',(.2,.2,.24)))
        sph('bulb',(lx,sd*3.9,4.45),.22,mat('bulb',(1,.9,.6),.2,emit=6))
# character with hip/shoulder pivots
root=bpy.data.objects.new('root',None); sc.collection.objects.link(root)
def pivot(n,parent,loc):
    e=bpy.data.objects.new(n,None); sc.collection.objects.link(e); e.parent=parent; e.location=loc; return e
body=cyl('torso',(0,0,1.05),.3,.62,CORAL); body.parent=root
sph('chest',(0,0,1.36),.3,CORAL).parent=root; sph('hipsph',(0,0,.74),.3,DENIM).parent=root
head=sph('head',(0,0,1.78),.34,SKIN); head.parent=root
h2=sph('hair',(-.04,0,1.86),.36,HAIR,(1,1.02,.9)); h2.parent=root
sph('pony',(-.36,0,1.7),.14,HAIR,(1,.7,1.5)).parent=root
for sx in (-1,1): sph('eye',(.3,sx*.12,1.82),.045,mat('eye',(.05,.04,.1),.2)).parent=root
legs=[];arms=[]
for sx in (-1,1):
    hp=pivot('hip%d'%sx,root,(0,sx*.14,.72)); legs.append(hp)
    cyl('leg',(0,0,-.32),.1,.64,DENIM).parent=hp; sph('shoe',(.08,0,-.66),.13,SHOE,(1.5,.9,.7)).parent=hp
    sp=pivot('sh%d'%sx,root,(0,sx*.38,1.45)); arms.append(sp)
    cyl('arm',(0,0,-.28),.075,.56,CORAL).parent=sp; sph('hand',(0,0,-.58),.095,SKIN).parent=sp
for o in list(root.children_recursive):
    if o.type=='MESH':
        pass
# sky + lights
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.98,.72,.55,1); bg.inputs[1].default_value=1.1
sun=bpy.data.lights.new('sun','SUN'); sun.energy=4.0; sun.color=(1,.82,.62); so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(55),math.radians(10),math.radians(-140))
cam=bpy.data.cameras.new('cam'); cam.lens=40; co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
tc=co.constraints.new('TRACK_TO'); tc.target=root; tc.track_axis='TRACK_NEGATIVE_Z'; tc.up_axis='UP_Y'
out=os.path.abspath('frames'); os.makedirs(out,exist_ok=True)
import time; t0=time.time()
for f in range(FR):
    t=f/24.0; sp=1.55; x=-4+sp*t; ph=t*2*math.pi*1.0
    root.location=(x,0,abs(math.sin(ph))*.06); root.rotation_euler=(0,0,math.radians(0))
    legs[0].rotation_euler=(0,math.sin(ph)*.6,0); legs[1].rotation_euler=(0,-math.sin(ph)*.6,0)
    arms[0].rotation_euler=(0,-math.sin(ph)*.5,0); arms[1].rotation_euler=(0,math.sin(ph)*.5,0)
    head.rotation_euler=(0,0,math.sin(ph*.5)*.05)
    co.location=(x-1.2+ t*.15, -6.0+ t*.25, 1.5+.2*math.sin(t*.8))
    bpy.context.view_layer.update()
    sc.render.filepath=f'{out}/f{f:04d}.png'; bpy.ops.render.render(write_still=True)
    print('frame',f,round(time.time()-t0,1),flush=True)
