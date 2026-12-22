# Original cast for the what-if-3d channel: big round head, short body, mitten hands, ink outline.
import bpy, math, mathutils
from wi_core import *
from wi_face import face_image
V=mathutils.Vector
HEAD_R=0.55
def _face_cap(name,parent,skin):
    o=sphere(HEAD_R*1.004,seg=64);o.name=name
    import bmesh;bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y>-HEAD_R*0.25],context='VERTS')
    uv=bm.loops.layers.uv.verify()
    W=HEAD_R*1.1
    for f in bm.faces:
        for l in f.loops:l[uv].uv=(0.5+l.vert.co.x/(2*W),0.5+l.vert.co.z/(2*W))
    bm.to_mesh(o.data);bm.free();o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    m=bpy.data.materials.new(name+'_m');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value=0.5
    tex=nt.nodes.new('ShaderNodeTexImage');tex.extension='CLIP';mix=nt.nodes.new('ShaderNodeMixShader');tr=nt.nodes.new('ShaderNodeBsdfTransparent')
    nt.links.new(tex.outputs['Color'],b.inputs['Base Color']);nt.links.new(tex.outputs['Alpha'],mix.inputs[0])
    nt.links.new(tr.outputs[0],mix.inputs[1]);nt.links.new(b.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],nt.nodes['Material Output'].inputs[0])
    o.data.materials.append(m);o.parent=parent;o.location=(0,0,0);o['tex']=tex.name;o['mat']=m.name;return o
def _hair(style,col,parent):
    mb=bpy.data.metaballs.new('hair');mb.resolution=0.04;mb.render_resolution=0.02;mb.threshold=0.6;o=bpy.data.objects.new('hair',mb);bpy.context.collection.objects.link(o)
    R=HEAD_R
    def ball(x,y,z,r,s=(1,1,1)):
        e=mb.elements.new();e.co=(x,y,z);e.radius=r*1.45;e.stiffness=2.0
        if s!=(1,1,1):e.type='ELLIPSOID';e.size_x,e.size_y,e.size_z=[r*k*0.5 for k in s]
    if style=='long':
        for side in (-1,1):
            for k in range(9):ball(side*R*(0.84+0.02*k),0.08+k*0.03,0.1-k*0.1,R*0.34-k*0.012)
        for k in range(9):ball(0,R*0.62+k*0.02,0.05-k*0.1,R*0.55-k*0.02)
        for k in range(9):
            for side in (-1,1):ball(side*R*0.45,R*0.55+k*0.02,0.05-k*0.1,R*0.42-k*0.015)
    if style=='pony':
        for k in range(5):ball(0,R*0.95+k*0.06,R*0.25-k*0.2,R*0.24-k*0.02)
    if style=='bun':ball(0,R*0.35,R*1.0,R*0.34)
    if style=='short':pass
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');h=bpy.context.object
    h.data.materials.append(mat('hair_'+col,col,0.45,spec=0.5));h.data.polygons.foreach_set('use_smooth',[True]*len(h.data.polygons))
    h.parent=parent;h.location=(0,0,0);outline(h,0.012)
    import bmesh
    cap=sphere(R*1.07,(0,0,0),seg=64);bm=bmesh.new();bm.from_mesh(cap.data)
    kill=[v for v in bm.verts if (v.co.y<-R*0.05 and v.co.z<R*(0.42+0.18*abs(v.co.x)/R)) or (v.co.z<-R*0.35 and v.co.y<R*0.2)]
    bmesh.ops.delete(bm,geom=kill,context='VERTS');bm.to_mesh(cap.data);bm.free()
    cap.data.materials.append(mat('hair_'+col,col,0.45,spec=0.5));cap.data.polygons.foreach_set('use_smooth',[True]*len(cap.data.polygons))
    sol=cap.modifiers.new('th','SOLIDIFY');sol.thickness=0.05;sol.offset=1;sb=cap.modifiers.new('sub','SUBSURF');sb.levels=1;sb.render_levels=2
    cap.parent=parent;cap.location=(0,0.0,0.0);outline(cap,0.012)
    for i,a in enumerate((-0.5,-0.25,0.0,0.25,0.5)):   # bangs
        b=sphere(R*0.26,(0,0,0),(1.0,0.45,0.75));b.data.materials.append(mat('hair_'+col,col,0.45,spec=0.5));b.data.polygons.foreach_set('use_smooth',[True]*len(b.data.polygons))
        b.parent=parent;b.location=(math.sin(a)*R*0.98,-math.cos(a)*R*0.93,R*0.52-abs(a)*0.12);b.rotation_euler=(0.35,0,-a);outline(b,0.008)
    return h
def _taper(o):
    for v in o.data.vertices:
        k=1.0+0.18*max(0,(0.1-v.co.z))/0.4-0.08*max(0,v.co.z-0.1)/0.3
        v.co.x*=k;v.co.y*=k
def make(id,skin='#f6d7c3',hair='long',hairC='#4a2c20',top='#a98bd8',bottom='#40528a',shoe='#ffffff',iris='#6b4aa8',scale=1.0):
    C={'id':id,'skin':skin,'iris':iris,'face':'open|smile|neutral'}
    sk=mat('skin_'+skin,skin,0.5,sss=0.05)
    root=empty(id);C['root']=root;root.scale=(scale,)*3
    hips=empty(id+'_hips',root,(0,0,0.62));C['hips']=hips
    torso=capsule(0.29,0.66,(0,0,0.27));torso.scale=(1,0.82,1);_taper(torso);torso.data.materials.append(mat('top_'+top,top,0.8));smooth(torso,1);link(torso,hips,(0,0,0.27));outline(torso)
    # hoodie pocket band
    pk=rbox((0.34,0.05,0.14),(0,0,0),0.04);pk.data.materials.append(mat('top2_'+top,top,0.85));link(pk,hips,(0,-0.235,0.12));outline(pk,0.006)
    chest=empty(id+'_chest',hips,(0,0,0.5));C['chest']=chest
    neck=empty(id+'_neck',chest,(0,0,0.1));head=empty(id+'_head',neck,(0,0,HEAD_R*0.92));C['head']=head
    hd=sphere(HEAD_R,seg=64);hd.data.materials.append(sk);smooth(hd,0);link(hd,head,(0,0,0));outline(hd,0.014)
    hd.data.polygons.foreach_set('use_smooth',[True]*len(hd.data.polygons))
    C['facecap']=_face_cap(id+'_face',head,skin)
    for side in (-1,1):
        ear=sphere(0.09,(side*HEAD_R*0.97,0.02,-0.02),(0.6,1,1.2));ear.data.materials.append(sk);link(ear,head);outline(ear,0.008);ear.location=(side*HEAD_R*0.97,0.02,-0.02)
    C['hair']=_hair(hair,hairC,head)
    for side,nm in ((-1,'L'),(1,'R')):
        sh=empty(id+'_sh'+nm,chest,(side*0.30,0,-0.02));C['sh'+nm]=sh
        up=capsule(0.085,0.36,(0,0,-0.15));up.data.materials.append(mat('top_'+top,top,0.8));smooth(up,1);link(up,sh,(0,0,-0.15));outline(up,0.008)
        el=empty(id+'_el'+nm,sh,(0,0,-0.30));C['el'+nm]=el
        fo=capsule(0.08,0.32,(0,0,-0.13));fo.data.materials.append(mat('top_'+top,top,0.8));smooth(fo,1);link(fo,el,(0,0,-0.13));outline(fo,0.008)
        cuff=capsule(0.086,0.09,(0,0,0));cuff.data.materials.append(mat('top2_'+top,top,0.85));link(cuff,el,(0,0,-0.27));outline(cuff,0.006)
        wr=empty(id+'_wr'+nm,el,(0,0,-0.30));C['wr'+nm]=wr
        palm=sphere(0.095,(0,0,0),(1,0.62,1.05));palm.data.materials.append(sk);link(palm,wr,(0,0,-0.07));outline(palm,0.007)
        th=capsule(0.035,0.12,(0,0,0));th.data.materials.append(sk);link(th,wr,(side*-0.07,-0.03,-0.06));th.rotation_euler=(0,side*0.7,0);outline(th,0.006)
        for k in range(3):
            fg=capsule(0.032,0.13,(0,0,0));fg.data.materials.append(sk);link(fg,wr,(-0.05+k*0.05,0,-0.16));outline(fg,0.005)
        hp=empty(id+'_hip'+nm,hips,(side*0.14,0,0));C['hip'+nm]=hp
        th_=capsule(0.11,0.34,(0,0,0));th_.data.materials.append(mat('bot_'+bottom,bottom,0.85));smooth(th_,1);link(th_,hp,(0,0,-0.14));outline(th_,0.008)
        kn=empty(id+'_kn'+nm,hp,(0,0,-0.28));C['kn'+nm]=kn
        sn=capsule(0.10,0.32,(0,0,0));sn.data.materials.append(mat('bot_'+bottom,bottom,0.85));smooth(sn,1);link(sn,kn,(0,0,-0.12));outline(sn,0.008)
        an=empty(id+'_an'+nm,kn,(0,0,-0.27));C['an'+nm]=an
        ft=capsule(0.085,0.30,(0,0,0));ft.rotation_euler=(math.pi/2,0,0);ft.scale=(1.15,1,0.75);ft.data.materials.append(mat('shoe_'+shoe,shoe,0.4));smooth(ft,1);link(ft,an,(0,-0.06,-0.04));outline(ft,0.008)
        sole=capsule(0.088,0.31,(0,0,0));sole.rotation_euler=(math.pi/2,0,0);sole.scale=(1.16,1,0.35);sole.data.materials.append(mat('sole','#d9d4e8',0.6));link(sole,an,(0,-0.06,-0.085))
    set_face(C,'open','smile','neutral');return C
def set_face(C,e='open',m='smile',brow='neutral',lk=(0,0),blush=0.5,tear=False):
    key=f"{C['id']}_{e}_{m}_{brow}_{lk[0]:.1f}_{lk[1]:.1f}_{blush}_{tear}"
    img=face_image(key,e=e,m=m,brow=brow,iris=C['iris'],skin=C['skin'],lk=lk,blush=blush,tear=tear)
    f=C['facecap'];bpy.data.materials[f['mat']].node_tree.nodes[f['tex']].image=img
# ---------------- posing ----------------
def R(o,x=0,y=0,z=0):o.rotation_euler=(x,y,z)
def rest(C):
    for k in ('hips','chest','head','shL','shR','elL','elR','wrL','wrR','hipL','hipR','knL','knR','anL','anR'):R(C[k])
    C['hips'].location=(0,0,0.62)
    R(C['shL'],0,-0.12,0);R(C['shR'],0,0.12,0)
def idle(C,t,amp=1):
    s=math.sin(t*2.1)*amp
    C['chest'].rotation_euler.x+=0.015*s;C['head'].rotation_euler.x+=0.02*math.sin(t*1.3);C['head'].rotation_euler.z+=0.03*math.sin(t*0.7)
    C['shL'].rotation_euler.y+=-0.02*s;C['shR'].rotation_euler.y+=0.02*s
def walk(C,t,speed=1.0):
    ph=t*speed*2*math.pi*0.95
    for side,nm in ((1,'L'),(-1,'R')):
        a=math.sin(ph)*side
        C['hip'+nm].rotation_euler.x=-0.5*a
        C['kn'+nm].rotation_euler.x=0.75*max(0,math.sin(ph*1+(0 if side>0 else math.pi)+0.9))
        C['an'+nm].rotation_euler.x=0.2*a
        C['sh'+nm].rotation_euler.x=0.45*a;C['el'+nm].rotation_euler.x=-0.3-0.15*a
    C['hips'].location.z=0.62+0.03*abs(math.cos(ph));C['chest'].rotation_euler.z=0.06*math.sin(ph);C['head'].rotation_euler.z=-0.04*math.sin(ph)
    C['chest'].rotation_euler.x=-0.04
