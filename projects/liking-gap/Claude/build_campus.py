"""Build the full editable 3D film from the Three.js camera and blocking plan."""
from pathlib import Path
import json
import math
import os
import sys
import bpy
from mathutils import Quaternion, Vector

raw = Path(__file__).resolve().parents[1] / 'Raw'
cinema = os.environ.get('PLOTWICK_CINEMA') == '1'
if cinema:
    raw = raw / 'cinema'
    sys.path.insert(0,str(Path(__file__).resolve().parent))
    from campus_design import dress, surface
frames = json.loads((raw / 'frame-plan.json').read_text())
boxes = json.loads((raw / 'geometry.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
mats = {}
def mat(color):
    if color not in mats:
        m = bpy.data.materials.new(color)
        rgb = [int(color[i:i+2],16)/255 for i in (1,3,5)]
        m.diffuse_color = (*[v**2.2 for v in rgb],1)
        m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=m.diffuse_color
        bs.inputs['Roughness'].default_value=.85
        mats[color] = m
    return mats[color]
def add(name,data):
    o=bpy.data.objects.new(name,data)
    scene.collection.objects.link(o)
    return o
def vec(p):
    return (p[0],-p[2],p[1])
corners=[(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
faces=[(0,3,2,1),(4,5,6,7),(3,7,6,2),(0,1,5,4),(0,4,7,3),(1,2,6,5)]
book=add('Verse / animated book',None)
steams=[]
tokens=[]
leaves=[]
bars=[]
for b in boxes:
    if cinema and b['name'] in ('tree trunk','tiered tree crown','clay planter','garden leaves','canopy','terracotta pot'):
        continue
    me=bpy.data.meshes.new(b['name'])
    me.from_pydata([vec((x*b['w']/2,y*b['h']/2,z*b['d']/2)) for x,y,z in corners],[],faces)
    o=add(b['name'],me)
    o.location=vec((b['x'],b['y'],b['z']))
    me.materials.append(mat(b['c']))
    if cinema and b['name'] in ('chair seat','chair back','clothbound cover','book pages','service counter','counter lip','shop fascia','garden bench','bookcase'):
        bevel=o.modifiers.new('Soft manufactured edge','BEVEL')
        bevel.width=min(.026,.18*min(b['w'],b['h'],b['d']))
        bevel.segments=2
    if cinema and b['name'] in ('estimate','reported'):
        for v in me.vertices:
            v.co.z+=b['h']/2
        o.location.z-=b['h']/2
        bars.append((o,b['name']))
    if b['label']:
        font=bpy.data.curves.new(b['label'],'FONT')
        font.body=b['label']
        font.align_x='CENTER'
        font.align_y='CENTER'
        font.size=min(b['h']*.72,b['w']/len(b['label'])*1.45)
        font.extrude=.003
        label=add(b['label'],font)
        label.parent=o
        label.location=(0,-b['d']/2-.012,0)
        label.rotation_euler.x=math.pi/2
        font.materials.append(mat('#fff4cf'))
    if b['group'].startswith('token'):
        tokens.append(o)
    if b['group'].startswith('leaf'):
        leaves.append(o)
    if b['group']=='book':
        o.parent=book
    if b['group'].startswith('steam'):
        steams.append(o)
def card(name,pose):
    path=raw/(f'{name}-atlas.png' if cinema else f'{name}{pose}.png')
    image=bpy.data.images.load(str(path))
    image.pack()
    m=bpy.data.materials.new(f'{name} expression {pose}')
    m.use_nodes=True
    if cinema:
        m.surface_render_method='BLENDED'
    tree=m.node_tree
    tree.nodes.clear()
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=image
    tr=tree.nodes.new('ShaderNodeBsdfTransparent')
    em=tree.nodes.new('ShaderNodeEmission')
    mix=tree.nodes.new('ShaderNodeMixShader')
    out=tree.nodes.new('ShaderNodeOutputMaterial')
    mapping=None
    if cinema:
        tex.extension='CLIP'
        em.inputs['Strength'].default_value=1.22
        uv_nodes=tree.nodes.new('ShaderNodeTexCoord')
        mapping=tree.nodes.new('ShaderNodeMapping')
        mapping.inputs['Scale'].default_value=(1/8,1/14,1)
        tree.links.new(uv_nodes.outputs['UV'],mapping.inputs['Vector'])
        tree.links.new(mapping.outputs['Vector'],tex.inputs['Vector'])
    for a,b in [(tex.outputs['Color'],em.inputs['Color']),(tex.outputs['Alpha'],mix.inputs[0]),(tr.outputs[0],mix.inputs[1]),(em.outputs[0],mix.inputs[2]),(mix.outputs[0],out.inputs['Surface'])]:
        tree.links.new(a,b)
    h=2.27
    w=h*410/750
    me=bpy.data.meshes.new(name)
    me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[],[(0,1,2,3)])
    uv=me.uv_layers.new()
    for loop,v in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):
        loop.uv=v
    ob=add(f'{name}.{pose}',me)
    me.materials.append(m)
    return (ob,mapping) if cinema else ob
cards={n:[card(n,i) for i in range(1 if cinema else 10)] for n in ('Maya','Dev','Ira')}
roots={n:add(n,None) for n in cards}
for n,deck in cards.items():
    for c in deck:
        (c[0] if cinema else c).parent=roots[n]
cam=add('Continuous camera',bpy.data.cameras.new('Portrait camera'))
cam.data.sensor_fit='VERTICAL'
cam.data.sensor_height=32
cam.data.lens=32/(2*math.tan(math.radians(45)/2))
scene.camera=cam
if cinema:
    cam.rotation_mode='QUATERNION'
    cam.data.dof.use_dof=True
    dress(add,mat,vec,scene,book)
    for col,a,b in [
        ('#508180','#254e51','#547e73'),('#447e80','#2d545d','#518782'),
        ('#e78679','#a6504c','#df8972'),('#ae534f','#863e43','#be6660'),
        ('#caa982','#aa8a67','#d2ad84'),('#aca7c9','#79769c','#9c8fb1'),
        ('#cc9573','#8b5c48','#bc8460'),('#d79e65','#9c6442','#d59b65')]:
        if col in mats:
            surface(mats[col],a,b,6,bump=.08)
    for col in ('#e9c69c','#eed3aa','#e7c399','#f1d7b2'):
        if col in mats:
            surface(mats[col],col,'#eacaa2',6.2,bump=.10)

for num,f in enumerate(frames,1):
    cam.location=vec(f['ca'])
    rotation=(Vector(vec(f['target']))-cam.location).to_track_quat('-Z','Y')
    cam.keyframe_insert(data_path='location',frame=num)
    if cinema:
        cam.rotation_quaternion=rotation @ Quaternion((0,0,1),f['roll'])
        cam.data.lens=32/(2*math.tan(math.radians(f['fov'])/2))
        cam.data.dof.focus_distance=f['focus']
        cam.data.dof.aperture_fstop=f['aperture']
        cam.keyframe_insert(data_path='rotation_quaternion',frame=num)
        for prop in ('lens','dof.focus_distance','dof.aperture_fstop'):
            cam.data.keyframe_insert(data_path=prop,frame=num)
        for o,kind in bars:
            o.scale.z=(.91 if kind=='estimate' else .17+.90*f['compare']) if f['i'] in (16,17,18) else .12
            o.keyframe_insert(data_path='scale',frame=num)
    else:
        cam.rotation_euler=rotation.to_euler()
        cam.keyframe_insert(data_path='rotation_euler',frame=num)
    x,y,z,angle=f['book']
    book.location=vec((x+(.84 if not cinema and f['i']>=27 else 0),y+(.14 if not cinema and f['i']>=27 else 0),z))
    book.rotation_euler.y=-angle
    book.scale=(0,0,0) if 9<=f['i']<19 else (1,1,1)
    for prop in ('location','rotation_euler','scale'):
        book.keyframe_insert(data_path=prop,frame=num)
    for n,p,x,y,z,*motion in f['actors']:
        roots[n].location=vec((x,y,z))
        roots[n].keyframe_insert(data_path='location',frame=num)
        if cinema:
            tilt,yaw=motion
            roots[n].rotation_euler=(0,tilt,yaw)
            roots[n].keyframe_insert(data_path='rotation_euler',frame=num)
            mapping=cards[n][0][1]
            loc=mapping.inputs['Location']
            loc.default_value=(p%8/8,(13-p//8)/14,0)
            loc.keyframe_insert(data_path='default_value',frame=num)
        elif num==1 or p!=frames[num-2]['actors'][list(cards).index(n)][1]:
            for k,ob in enumerate(cards[n]):
                ob.hide_render=k!=p
                ob.hide_viewport=k!=p
                for prop in ('hide_render','hide_viewport'):
                    ob.keyframe_insert(data_path=prop,frame=num)
    for j,ob in enumerate(tokens):
        ob.location=vec(f['tokenPos'])
        ob.scale=(1,1,1) if j==f['token'] else (0,0,0)
        ob.keyframe_insert(data_path='location',frame=num)
        ob.keyframe_insert(data_path='scale',frame=num)
    for j,ob in enumerate(leaves):
        ob.location=vec(f['leaves'][j])
        ob.rotation_euler.y=-(f['t']*2+f['leaves'][j][0])
        ob.keyframe_insert(data_path='location',frame=num)
        ob.keyframe_insert(data_path='rotation_euler',frame=num)
    for j,ob in enumerate(steams):
        v=(f['t']*.62+j/6)%1
        ob.location=vec((1.6+math.sin(v*6+j)*.11,1.67+v*.68,-1.85))
        ob.keyframe_insert(data_path='location',frame=num)
        if cinema:
            ob.scale=(.22+.75*v,.22+.75*v,.30+.75*v)
            ob.keyframe_insert(data_path='scale',frame=num)
world=bpy.data.worlds.new('Warm daylight')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.67,.85,.85,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.8
scene.world=world
sun=add('Daylight',bpy.data.lights.new('Daylight','SUN'))
sun.data.energy=2
sun.rotation_euler=(.48,-.52,-.28)
if cinema:
    scene.render.engine='BLENDER_EEVEE'
    scene.eevee.taa_render_samples=8
    scene.eevee.use_raytracing=False
    scene.eevee.shadow_ray_count=1
    scene.eevee.shadow_step_count=5
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=.27
    world.node_tree.nodes['Background'].inputs[0].default_value=(.33,.50,.66,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.65
    sun.data.energy=1.65
    sun.data.angle=.19
    sun.data.color=(1,.81,.62)
else:
    scene.render.engine='CYCLES'
    scene.cycles.samples=4
    scene.cycles.use_denoising=True
    scene.view_settings.view_transform='Standard'
scene.render.resolution_x=1080
scene.render.resolution_y=1920
scene.render.resolution_percentage=100
scene.render.fps=30
scene.frame_end=len(frames)
scene.render.image_settings.file_format='JPEG' if cinema else 'PNG'
if cinema:
    scene.render.image_settings.quality=96
scene.render.filepath='//blender-frames/frame_'
scene.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(raw/('campus-cinema.blend' if cinema else 'campus-v3.blend')),compress=True)
