# what-if-3d core: scene, materials, outline, render settings (Blender bpy, Cycles CPU)
import bpy, math, mathutils
V=mathutils.Vector
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles
    c.samples=24;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=4;c.diffuse_bounces=2;c.glossy_bounces=1;c.transparent_max_bounces=6
    c.use_adaptive_sampling=True;c.adaptive_threshold=0.03
    sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.film_transparent=False
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.fps=25;return sc
_M={}
def mat(name,col,rough=0.55,sss=0.0,spec=0.3,emit=None):
    if name in _M:return _M[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    if isinstance(col,str):col=hexc(col)
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough
    try:b.inputs['Specular IOR Level'].default_value=spec
    except:pass
    if sss:
        b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(0.3,0.15,0.1)
    if emit:b.inputs['Emission Color'].default_value=(*hexc(emit),1);b.inputs['Emission Strength'].default_value=1
    _M[name]=m;return m
def hexc(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4) for x in c)
def ink(col='#2b1d4e'):
    if 'INK' in _M:return _M['INK']
    m=bpy.data.materials.new('INK');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
    o=nt.nodes.new('ShaderNodeOutputMaterial');g=nt.nodes.new('ShaderNodeNewGeometry');mx=nt.nodes.new('ShaderNodeMixShader')
    tr=nt.nodes.new('ShaderNodeBsdfTransparent');em=nt.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(*hexc(col),1);em.inputs[1].default_value=1
    lp=nt.nodes.new('ShaderNodeLightPath');inv=nt.nodes.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1
    nt.links.new(lp.outputs['Is Camera Ray'],inv.inputs[1])
    mxx=nt.nodes.new('ShaderNodeMath');mxx.operation='MAXIMUM';nt.links.new(g.outputs['Backfacing'],mxx.inputs[0]);nt.links.new(inv.outputs[0],mxx.inputs[1])
    nt.links.new(mxx.outputs[0],mx.inputs[0]);nt.links.new(em.outputs[0],mx.inputs[1]);nt.links.new(tr.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
    _M['INK']=m;return m
def outline(o,th=0.012):
    if o.type!='MESH':return
    o.data.materials.append(ink());s=o.modifiers.new('ol','SOLIDIFY');s.thickness=th;s.offset=1;s.use_flip_normals=True;s.material_offset=len(o.data.materials)-1;s.use_rim=False
def smooth(o,lv=2):
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    if lv:m=o.modifiers.new('sub','SUBSURF');m.levels=lv;m.render_levels=lv
def empty(name,parent=None,loc=(0,0,0)):
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.location=loc
    if parent:e.parent=parent
    return e
def link(o,parent,loc=None):
    o.parent=parent
    if loc is not None:o.location=loc
    return o
def sphere(r,loc=(0,0,0),scale=(1,1,1),seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=seg,ring_count=seg//2);o=bpy.context.object;o.scale=scale;return o
def capsule(r,h,loc=(0,0,0)):
    # capsule along z, centre at loc, total height h
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=max(0.001,h-2*r),location=loc,vertices=24);o=bpy.context.object
    import bmesh;bm=bmesh.new();bm.from_mesh(o.data)
    for f in list(bm.faces):
        if len(f.verts)>4:bmesh.ops.delete(bm,geom=[f],context='FACES_ONLY')
    bm.to_mesh(o.data);bm.free()
    for z,s in ((h/2-r,1),(-(h/2-r),-1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(loc[0],loc[1],loc[2]+z),segments=24,ring_count=12);c=bpy.context.object
        c.select_set(True);o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=0.002);bpy.ops.object.mode_set(mode='OBJECT')
    return o
def rbox(size,loc=(0,0,0),bev=0.05,seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=size;bpy.ops.object.transform_apply(scale=True)
    m=o.modifiers.new('bev','BEVEL');m.width=bev;m.segments=seg;m.limit_method='ANGLE';smooth(o,0);return o
def camera(loc,look,lens=35,dof=None,fstop=2.8):
    if 'CAM' not in bpy.data.objects:
        c=bpy.data.cameras.new('CAM');o=bpy.data.objects.new('CAM',c);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o
    o=bpy.data.objects['CAM'];o.location=loc;d=V(look)-V(loc);o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();o.data.lens=lens
    o.data.sensor_width=36
    if dof is not None:o.data.dof.use_dof=True;o.data.dof.focus_distance=dof;o.data.dof.aperture_fstop=fstop
    else:o.data.dof.use_dof=False
    return o
def sky(top='#8fc7f2',bot='#e8f3ff',strength=1.0):
    w=bpy.data.worlds.new('W');w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background']
    tc=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');ramp=nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color=(*hexc(bot),1);ramp.color_ramp.elements[1].color=(*hexc(top),1);ramp.color_ramp.elements[0].position=0.45;ramp.color_ramp.elements[1].position=0.75
    nt.links.new(tc.outputs['Generated'],sep.inputs[0]);nt.links.new(sep.outputs['Z'],ramp.inputs[0]);nt.links.new(ramp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=strength
    bpy.context.scene.world=w;return w
def sun(rot=(50,0,35),energy=3.5,col='#fff2dc',angle=3):
    l=bpy.data.lights.new('SUN','SUN');l.energy=energy;l.color=hexc(col);l.angle=math.radians(angle)
    o=bpy.data.objects.new('SUN',l);bpy.context.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot];return o
def area(loc,look,size=3,energy=200,col='#ffffff'):
    l=bpy.data.lights.new('AREA','AREA');l.energy=energy;l.size=size;l.color=hexc(col);o=bpy.data.objects.new('AREA',l);bpy.context.collection.objects.link(o)
    o.location=loc;o.rotation_euler=(V(look)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def render(path):
    bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
