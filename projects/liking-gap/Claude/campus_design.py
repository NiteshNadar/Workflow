"""Set dressing, surface treatments, and practical light for the three campus locations."""
import math
import random
import bpy
from mathutils import Vector


def surface(material, dark, light, scale, roughness=.68, stretch=(1,1,1), bump=.12):
    tree=material.node_tree
    shader=tree.nodes.get('Principled BSDF')
    coordinates=tree.nodes.new('ShaderNodeTexCoord')
    mapping=tree.nodes.new('ShaderNodeVectorMath')
    mapping.operation='MULTIPLY'
    mapping.inputs[1].default_value=stretch
    tree.links.new(coordinates.outputs['Object'],mapping.inputs[0])
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=2.0
    tree.links.new(mapping.outputs[0],noise.inputs['Vector'])
    palette=tree.nodes.new('ShaderNodeValToRGB')
    for point,color,pos in zip(palette.color_ramp.elements,(dark,light),(.19,.81)):
        point.position=pos
        point.color=(*[(int(color[i:i+2],16)/255)**2.2 for i in (1,3,5)],1)
    tree.links.new(noise.outputs['Fac'],palette.inputs[0])
    tree.links.new(palette.outputs['Color'],shader.inputs['Base Color'])
    relief=tree.nodes.new('ShaderNodeBump')
    relief.inputs['Distance'].default_value=.052
    relief.inputs['Strength'].default_value=bump
    tree.links.new(noise.outputs['Fac'],relief.inputs['Height'])
    tree.links.new(relief.outputs[0],shader.inputs['Normal'])
    shader.inputs['Roughness'].default_value=roughness
    return material


def dress(add, mat, vec, scene, book):
    rng=random.Random(9467)
    cache={}

    def shape(name, kind, pos, dims, color, rotation=(0,0,0), parent=None):
        key=(kind,color)
        if key not in cache:
            if kind=='box':
                bpy.ops.mesh.primitive_cube_add(size=1)
            elif kind=='round':
                bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=7,radius=.5)
            elif kind=='cone':
                bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.5,radius2=.22,depth=1)
            else:
                bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=.5,depth=1)
            temp=bpy.context.object
            me=temp.data
            if kind=='round':
                for polygon in me.polygons:
                    polygon.use_smooth=True
            me.materials.append(mat(color))
            cache[key]=me
            bpy.data.objects.remove(temp,do_unlink=True)
        o=add(name,cache[key])
        if parent:
            o.parent=parent
        o.location=vec(pos)
        o.scale=(dims[0],dims[2],dims[1])
        o.rotation_euler=rotation
        return o

    def title(text,pos,size,col,parent=None):
        font=bpy.data.curves.new(text,'FONT')
        font.body=text
        font.align_x='CENTER'
        font.align_y='CENTER'
        font.size=size
        font.extrude=.002
        font.materials.append(mat(col))
        o=add(text,font)
        if parent:
            o.parent=parent
        o.location=vec(pos)
        o.rotation_euler.x=math.pi/2
        return o

    def light(name,loc,target,power,color,size,kind='AREA'):
        data=bpy.data.lights.new(name,kind)
        data.energy=power
        data.color=color
        data.use_shadow=False
        o=add(name,data)
        o.location=vec(loc)
        if kind=='AREA':
            o.rotation_euler=(Vector(vec(target))-o.location).to_track_quat('-Z','Y').to_euler()
            data.shape='DISK'
            data.size=size
        else:
            data.shadow_soft_size=size
        return o

    def plant(x,z,h):
        shape('Ribbed terracotta planter','cone',(x,.22,z),(.56,.46,.56),'#a25840',(math.pi,0,0))
        shape('Planter lip','cyl',(x,.46,z),(.62,.10,.62),'#c87651')
        shape('Potting soil','cyl',(x,.52,z),(.54,.02,.54),'#443b36')
        for j in range(10):
            a=j*2.4
            shape('Waxy leaf','round',(x+math.cos(a)*.19,.60+h*(j%4)*.13,z+math.sin(a)*.21),
                  (.18,.45+h*.26,.15),('#448562','#62976d','#9caa55')[j%3],(.44*math.sin(a),.64*math.cos(a),a))

    for x,z in [(-2.85,.10),(2.70,1.42),(-3.00,-1.96),(5.85,-.90),(10.67,1.50),(13.14,-1.40),(18.64,-.30)]:
        plant(x,z,rng.uniform(.6,1.55))

    for x in (5.28,6.64,9.56,10.84):
        z=-4.13+rng.uniform(-.24,.24)
        shape('Shade tree trunk','cone',(x,1.34,z),(.38,2.75,.35),'#735347',(.09,0,0))
        for j in range(5):
            a=j*2.36
            shape('Tree canopy','round',(x+.68*math.cos(a),2.78+j*.245,z+.55*math.sin(a)),
                  (1.73,1.34,1.49),('#487e68','#65946b','#879c5b')[j%3])
    for x in (-5.7,-4.6,3.58,4.3,11.4,12.2,20.7):
        for j in range(4):
            shape('Courtyard hedge','round',(x+.27*j,.45,-3.8+rng.uniform(-.3,.3)),(.98,.87,1.07),
                  ('#578671','#6d9664','#7c995e')[j%3])
    for x in (-6.0,-2.8,.4,3.6,6.8,10,13.2,16.4,19.6,22.8):
        shape('Faculty facade pilaster','box',(x,2.55,-9.72),(.16,5.12,.20),'#d0a784')
        for y in (1.35,3.08,4.66):
            shape('Stone facade belt course','box',(x+1.19,y,-9.52),(2.42,.105,.19),'#f1d2a4')
    for x in (-1.93,1.90):
        shape('Shop window glass','box',(x,1.97,-2.86),(1.52,.97,.063),'#24535d')
        for dx in (-.76,-.25,.25,.76):
            shape('Window muntin','box',(x+dx,1.97,-2.79),(.060,1.08,.079),'#cf9d66')
        for y in (1.41,1.97,2.53):
            shape('Window sill','box',(x,y,-2.79),(1.64,.071,.13),'#d5a16c')
    for x in (-1.71,0,1.71):
        shape('Awning bracket','box',(x,3.01,-1.93),(.095,.18,1.57),'#603a37')
    for x in (-1.03,1.28,2.37):
        shape('Pendant wire','cyl',(x,3.05,-1.47),(.028,.51,.028),'#513639')
        shape('Pendant shade','cone',(x,2.77,-1.47),(.36,.19,.36),'#c08243')
        bulb=shape('Warm pendant bulb','round',(x,2.67,-1.47),(.18,.10,.18),'#ffe4a7')
        shader=bulb.data.materials[0].node_tree.nodes['Principled BSDF']
        shader.inputs['Emission Color'].default_value=(1,.59,.18,1)
        shader.inputs['Emission Strength'].default_value=1.55
        light('Pendant pool',(x,2.65,-1.35),(0,0,0),27,(1,.50,.18),.28,'POINT')

    for x,z in [(-1.83,-1.82),(1.59,-1.85),(2.25,-2.06)]:
        shape('Ceramic chai cup','cone',(x,1.51,z),(.24,.23,.24),'#dba475',(math.pi,0,0))
        shape('Ceramic rim','cyl',(x,1.628,z),(.264,.035,.264),'#f4cc9a')
        shape('Tea surface','cyl',(x,1.649,z),(.209,.012,.209),'#754131')
        shape('Cup saucer','cyl',(x,1.40,z),(.37,.03,.37),'#e8be89')
    for j in range(8):
        shape('Counter panel stile','box',(-.94+j*.44,.65,-1.77),(.046,1.20,.045),'#32544d')
    for x in (-3.06,3.07):
        shape('Stall column collar','box',(x,.29,-1.57),(.23,.157,.25),'#945a41')
        shape('Stall column capital','box',(x,2.98,-1.57),(.25,.164,.25),'#d9a565')
    title('CHAI  /  12',(-1.46,1.08,-1.736),.125,'#ffdaa0')
    title('OPEN TIL DUSK',(1.54,.86,-1.736),.114,'#ffe4b4')

    for x in (13.1,16,18.9):
        shape('Research fluted pillar','cyl',(x,1.76,-3.05),(.23,3.52,.23),'#71628c')
        shape('Research capital','box',(x,3.51,-3.02),(.48,.19,.46),'#be9a70')
        shape('Research foot','box',(x,.18,-3.02),(.41,.26,.49),'#856c7d')
    for x in (14.58,17.42):
        for j in range(5):
            shape('Reading desk leg','box',(x+(.18 if j%2 else -.18),.53,-2.02+.16*(j%2)),
                  (.05,1.06,.05),'#635a77')
        shape('Reading table','box',(x,1.08,-2.02),(1.07,.13,.58),'#93654a')
        for j in range(3):
            shape('Survey folio','box',(x+.13*j,1.18+.042*j,-1.99),(.36,.046,.32),
                  ('#ca795a','#5f8b80','#d7b575')[j],(0,0,.17*j))
    title('ASSUMED',(15.53,1.62,-1.56),.116,'#70525f')
    title('REPORTED',(16.45,1.62,-1.56),.117,'#426762')

    for side in (-1,1):
        for y in (-1,1):
            shape('Brass book corner','box',(side*.276,y*.337,.108),(.066,.065,.026),'#d9a459',parent=book)
    shape('Book label rule','box',(0,.23,.111),(.29,.013,.011),'#dbac70',parent=book)
    shape('Book label rule','box',(0,-.23,.111),(.29,.013,.011),'#dbac70',parent=book)
    shape('Cloth book back','box',(0,0,-.074),(.613,.76,.041),'#8e433f',parent=book)

    surface(mat('#a77b50'),'#76523d','#aa7851',3,.78,(3,.42,2),.06)
    shape('Wooden tea stall platform','box',(0,-.030,-.95),(6.25,.11,4.15),'#a77b50')
    for j in range(18):
        shape('Platform plank seam','box',(-2.9+j*.34,.029,-.94),(.016,.011,4.12),'#8f623f')
    for j in range(60):
        x=rng.uniform(5.0,10.85); z=rng.uniform(-2.12,2.73)
        if 6.35<x<9.71 and -.5<z<.64: continue
        shape('Windblown ground litter','round',(x,.015,z),(.08,.021,.097),rng.choice(('#b38447','#c29760','#9a6855')),(0,0,j))
    lights=[
        light('Tea stall warm softbox',(-3.8,4.8,3.2),(0,1,-.5),360,(1,.70,.42),4.4),
        light('Tea stall cool rim',(3.15,3.3,-1.65),(.1,1,0),170,(.38,.60,1),3.3),
        light('Garden late sun',(10.4,5.2,1.76),(8,1,-.5),455,(1,.73,.44),4.1),
        light('Garden soft cyan fill',(5.5,3.1,1.8),(8,1,-1),220,(.46,.70,1),4),
        light('Study warm pool',(15.3,4.0,.35),(16,1,-1.4),380,(1,.69,.40),3.05),
        light('Study violet rim',(19.6,3.7,-.85),(16,2,-1.2),285,(.56,.58,1),3.25),
    ]
    assert len(book.children)>=7 and len(lights)==6
