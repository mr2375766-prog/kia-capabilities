import bpy, math, json, os, sys, random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
OUT=os.path.abspath('bg3d'); os.makedirs(OUT,exist_ok=True)
random.seed(3)
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='BLENDER_EEVEE'; sc.render.resolution_x=1920; sc.render.resolution_y=1080
    sc.view_settings.view_transform='Standard'
    try: sc.eevee.taa_render_samples=48
    except Exception as e: print('samples',e)
    return sc
def mat(name,col,rough=.55,emit=0,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit
    return m
def checker(name,c1,c2,scale):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord'); ck=nt.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value=scale
    ck.inputs['Color1'].default_value=(*c1,1); ck.inputs['Color2'].default_value=(*c2,1)
    nt.links.new(tc.outputs['Object'],ck.inputs['Vector']); nt.links.new(ck.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.35
    return m
def box(n,loc,sz,m,bev=.02):
    bpy.ops.mesh.primitive_cube_add(location=loc); o=bpy.context.object; o.name=n; o.scale=sz; o.data.materials.append(m)
    if bev:
        bpy.ops.object.transform_apply(scale=True); md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=2
    return o
def cyl(n,loc,r,d,m,rot=(0,0,0),v=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=v); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def sph(n,loc,r,m,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=24,ring_count=16); o=bpy.context.object; o.scale=scale; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def text(s,loc,size,m,rot=(math.pi/2,0,0)):
    bpy.ops.object.text_add(location=loc,rotation=rot); o=bpy.context.object; o.data.body=s; o.data.size=size; o.data.align_x='CENTER'; o.data.extrude=.004; o.data.materials.append(m); return o
def light(kind,loc,energy,col,size=1,rot=None):
    l=bpy.data.lights.new('l',kind); l.energy=energy; l.color=col
    if kind=='AREA': l.size=size; l.shape='RECTANGLE'; l.size_y=size
    if kind in('POINT','SPOT'): l.shadow_soft_size=size
    o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc
    if rot: o.rotation_euler=rot
    return o
def world(col,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=s
def camera(loc,target,lens=30,fstop=None,focus=None):
    sc=bpy.context.scene; cam=bpy.data.cameras.new('cam'); cam.lens=lens; co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co; co.location=loc
    d=Vector(target)-Vector(loc); co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    if fstop: cam.dof.use_dof=True; cam.dof.aperture_fstop=fstop; cam.dof.focus_distance=focus
    return co
def proj(co,p):
    v=world_to_camera_view(bpy.context.scene,co,Vector(p)); return [v.x*1920,(1-v.y)*1080]
def cafe(cu=False):
    sc=fresh(); world((.35,.28,.24),.5)
    WALL=mat('wall',(.97,.88,.72),.8); TEAL=mat('teal',(.36,.62,.55),.7); WOOD=mat('wood',(.62,.36,.2),.5); WOOD2=mat('wood2',(.78,.52,.3),.45); CREAM=mat('cream',(.98,.94,.86),.6)
    box('floor',(0,0,-.05),(7,6,.05),checker('fl',(.93,.84,.7),(.74,.6,.44),1.6),0)
    box('back',(0,4.2,1.7),(7,.1,1.7),WALL,0); box('backlow',(0,4.08,.6),(7,.06,.6),TEAL,0); box('trim',(0,4.04,1.22),(7,.05,.05),CREAM,0)
    box('left',(-5.2,0,1.7),(.1,6,1.7),WALL,0); box('leftlow',(-5.08,0,.6),(.06,6,.6),TEAL,0); box('right',(5.2,0,1.7),(.1,6,1.7),WALL,0); box('rightlow',(5.08,0,.6),(.06,6,.6),TEAL,0)
    box('ceil',(0,0,3.45),(7,6,.05),CREAM,0)
    # counter
    box('counter',(0,3.0,.55),(3.6,.55,.55),WOOD,.03); box('top',(0,3.0,1.12),(3.7,.62,.06),WOOD2,.03)
    # display case with muffins
    box('case',(1.5,3.0,1.55),(1.3,.4,.4),mat('glass',(.8,.95,1),.1),.02)
    mf=mat('muf',(.5,.3,.16),.6); cup=mat('cup',(.9,.65,.38),.7); bb=mat('bb',(.28,.3,.8),.4)
    for i in range(9):
        x=.55+i*.22; cyl('cup',(x,3.0,1.27),.075,.1,cup,v=12); sph('top',(x,3.0,1.37),.095,mf,(1,1,.75))
        for j in range(3): sph('b',(x+(j-1)*.04,3.0+(j%2)*.03,1.44),.016,bb)
    # espresso
    box('esp',(-1.9,3.05,1.55),(.55,.35,.35),mat('steel',(.75,.78,.82),.25,metal=1),.03); box('espb',(-1.9,2.7,1.5),(.5,.02,.1),mat('red',(.9,.25,.25),.5),0)
    # menu board
    box('board',(-.2,4.0,2.55),(1.7,.04,.62),mat('chalk',(.12,.25,.2),.8),.02)
    cw=mat('white',(.95,.95,.95),.6); text('COFFEE',(-.2,3.93,2.85),.32,cw); text('LATTE   MUFFIN   TEA',(-.2,3.93,2.45),.17,cw); text('4.5   3.0   3.5',(-.2,3.93,2.2),.17,cw)
    # window (left wall) with bright outside
    box('win',(-5.08,0.6,1.9),(.04,1.4,.9),mat('sky',(.75,.9,1),.3,emit=5),0)
    for k,off in enumerate((-.7,0,.7)): box('mull',(-5.0,0.6+off,1.9),(.04,.03,.9),CREAM,0)
    box('mullh',(-5.0,0.6,1.9),(.04,1.4,.03),CREAM,0)
    light('AREA',(-4.6,0.6,1.9),900,(1,.92,.8),2.4,(0,math.radians(90),0))
    # pendant lamps
    lm=mat('lamp',(1,.82,.5),.3,emit=8)
    for x in (-1.6,0.4,2.2):
        cyl('wire',(x,2.2,3.0),.012,.9,mat('blk',(.1,.1,.1)),v=8); cyl('shade',(x,2.2,2.5),.28,.3,mat('shade',(.95,.55,.25),.5),v=24); sph('bulb',(x,2.2,2.42),.12,lm)
        light('POINT',(x,2.2,2.3),260,(1,.78,.5),.25)
    # tables + chairs + plant
    for (x,y) in ((-3.4,1.0),(3.6,.8),(-3.0,-.6)):
        cyl('tt',(x,y,.78),.5,.05,WOOD2); cyl('tl',(x,y,.38),.05,.76,mat('mt',(.2,.2,.22)),v=12); cyl('tb',(x,y,.02),.28,.04,mat('mt',(.2,.2,.22)))
        for dx in (-.75,.75): box('ch',(x+dx,y,.45),(.22,.22,.04),mat('chair',(.9,.45,.35)),.02); box('chb',(x+dx*1.12,y,.75),(.03,.22,.28),mat('chair',(.9,.45,.35)),.02)
    cyl('pot',(4.4,3.4,.3),.3,.6,mat('pot',(.78,.4,.28)),v=20)
    for i in range(10):
        a=i*.63; sph('leaf',(4.4+math.cos(a)*.25,3.4+math.sin(a)*.25,.9+i*.06),.2,mat('leaf',(.25,.62,.3),.6),(1,1,1.5))
    # shelf
    box('sh',(3.6,4.0,2.0),(.8,.1,.04),WOOD2,.01)
    for i in range(5): sph('mug',(3.1+i*.28,4.0,2.12),.07,mat('mug%d'%i,[(.9,.4,.4),(.4,.7,.8),(.95,.85,.5),(.6,.5,.8),(.5,.8,.6)][i]))
    pts={}
    if not cu:
        co=camera((0.2,-3.9,1.25),(0.2,3.0,1.1),30)
        for k,(x,y) in {'a':(-1.5,.6),'b':(0.9,.4),'c':(-0.6,.2),'d':(-3.0,.8),'e':(1.8,.2)}.items():
            pts[k]={'feet':proj(co,(x,y,0)),'head':proj(co,(x,y,1.45))}
        path='cafe_wide'
    else:
        co=camera((-.2,-1.2,1.3),(.6,3.0,1.35),50,fstop=1.0,focus=3.2); path='cafe_cu'
    sc=bpy.context.scene; sc.render.filepath=f'{OUT}/{path}.png'; bpy.ops.render.render(write_still=True); return pts
def bedroom():
    sc=fresh(); world((.45,.38,.5),.55)
    WALL=mat('wall',(.84,.76,.97),.8); WOOD=mat('wood',(.7,.45,.28),.5); WH=mat('white',(.98,.97,1),.7); PUR=mat('pur',(.62,.5,.92),.8)
    box('floor',(0,0,-.05),(6,5,.05),mat('fl',(.78,.55,.36),.4),0); box('back',(0,4,1.6),(6,.1,1.6),WALL,0); box('left',(-4,0,1.6),(.1,5,1.6),WALL,0); box('right',(4,0,1.6),(.1,5,1.6),WALL,0)
    box('bedf',(-.4,2.6,.28),(1.35,1.3,.28),WOOD,.03); box('mat',(-.4,2.7,.68),(1.3,1.2,.14),WH,.05); box('blank',(-.4,2.2,.86),(1.34,.85,.1),PUR,.06); box('pillow',(-.4,3.5,.95),(.55,.3,.12),WH,.08); box('head',(-.4,3.95,1.2),(1.4,.05,.7),WOOD,.03)
    box('ns',(1.6,3.5,.35),(.4,.35,.35),WOOD,.03); cyl('clk',(1.6,3.2,.95),.14,.06,mat('clk',(1,.55,.65)),rot=(math.pi/2,0,0)); 
    box('rug',(0,1.2,.01),(1.8,1.2,.01),mat('rug',(.95,.45,.5),.9),0)
    box('win',(2.0,3.93,1.9),(.8,.03,.7),mat('sky',(1,.9,.7),.3,emit=6),0); light('AREA',(2.0,3.6,1.9),700,(1,.88,.7),1.8,(math.radians(90),0,0))
    lm=mat('fl',(1,.85,.55),.3,emit=9)
    for i in range(18):
        t=i/17; x=-3.6+t*7.2; z=2.9-math.sin(t*math.pi)*.45; sph('bulb',(x,3.9,z),.05,lm)
        if i%3==0: light('POINT',(x,3.7,z),40,(1,.8,.5),.1)
    box('shelf',(-3.3,2.0,1.8),(.04,.7,.04),WOOD,0)
    co=camera((.9,-1.6,1.55),(-.4,3.2,1.0),32)
    pts={'pillow':proj(co,(-.4,3.5,1.1)),'headtop':proj(co,(-.4,3.5,1.3)),'headbot':proj(co,(-.4,3.5,.95))}
    sc.render.filepath=f'{OUT}/bedroom.png'; bpy.ops.render.render(write_still=True); return pts
import time; t0=time.time()
info={}
info['cafe']=cafe(False); print('wide',time.time()-t0,flush=True)
info['cafe_cu_done']=cafe(True) or {}; print('cu',time.time()-t0,flush=True)
info['bed']=bedroom(); print('bed',time.time()-t0,flush=True)
json.dump(info,open(f'{OUT}/proj.json','w'),indent=1)
