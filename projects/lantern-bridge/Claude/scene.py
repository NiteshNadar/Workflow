from pathlib import Path

PARTS = Path(__file__).resolve().parents[3] / 'blender' / 'parts'
for part in ('a_lib.py', 'b_props.py'):
    exec(compile((PARTS / part).read_text(encoding='utf-8'), str(PARTS / part), 'exec'))

P2 = math.pi / 2
S.eevee.use_raytracing = False
S.eevee.shadow_ray_count = 1
S.eevee.shadow_step_count = 4
if '--proxy' in argv:
    S.eevee.use_shadows = False

canal = grp('Moon Gate waterfront')
table = grp('Lantern workshop')
FXG = grp('Unused shared FX')
SETS = {'canal': canal, 'table': table}
SET_X = {'canal': 0, 'table': 30}
SET_LOOK = {
    'canal': ('#334b72', 0.52, 1.78, (0.76, 0.87, 1.0)),
    'table': ('#5c637b', 0.65, 1.8, (0.95, 0.88, 0.73)),
}

sun = bpy.data.objects.new('Moonlight', bpy.data.lights.new('Moonlight', 'SUN'))
S.collection.objects.link(sun)
sun.rotation_euler = (0.52, -0.39, -0.4)
sun.data.angle = 0.18
fill = bpy.data.objects.new('Cool fill', bpy.data.lights.new('Cool fill', 'AREA'))
S.collection.objects.link(fill)
fill.rotation_euler = (0.95, 0, 0)
fill.data.energy, fill.data.size, fill.data.color = 665, 12, (0.68, 0.79, 1.0)

def box(name, p, size, col, loc, rotation=(0, 0, 0), ink=0.004):
    return obj(name, g_box(*size), mat_toon(col), loc, rotation, p, ink=ink)

def cylinder(name, p, shape, col, loc, rotation=(0, 0, 0), ink=0.004):
    return obj(name, g_cyl(*shape), mat_toon(col), loc, rotation, p, ink=ink)

def ball(name, p, r, material, loc, ink=0, scale=(1, 1, 1)):
    o = obj(name, g_sphere(r, 12, 8), material, loc, parent=p, ink=ink, smooth=True)
    o.scale = scale
    return o

def label(p, wording, size, loc, col='#fff1bf'):
    cu = bpy.data.curves.new(wording, 'FONT')
    cu.body, cu.align_x, cu.align_y, cu.size = wording, 'CENTER', 'CENTER', size
    cu.extrude, cu.bevel_depth = 0.002, 0.001
    o = bpy.data.objects.new(wording, cu)
    S.collection.objects.link(o)
    o.parent, o.location = p, loc
    o.data.materials.append(mat_emit(col, 0.9))
    return o

def sign(p, text, w, loc, color='#324557'):
    sg = grp(text, loc, parent=p)
    box('Sign frame', sg, (w, 0.32, 0.11), '#a87842', (0, 0, 0))
    box('Sign paint', sg, (w - 0.09, 0.236, 0.02), color, (0, 0, 0.063), ink=0)
    label(sg, text, 0.14, (0, -0.012, 0.076))
    return sg

def lantern_model(p, loc, size=1, lit=True):
    g = grp('Paper lantern', loc, parent=p)
    g.scale = (size,) * 3
    cylinder('Bottom cap', g, (0.23, 0.19, 0.07, 12), '#493450', (0, 0.038, 0))
    body = ball('Apricot paper', g, 1, mat_emit('#ffc16b', 1.45), (0, 0.28, 0), ink=0.006, scale=(0.275, 0.24, 0.275))
    cylinder('Top cap', g, (0.16, 0.215, 0.05, 12), '#51374b', (0, 0.51, 0))
    obj('Handle', g_torus(0.098, 0.012, 16, 5), mat_toon('#7c6549'), (0, 0.55, 0), parent=g, ink=0)
    for i in range(8):
        a = math.tau * i / 8
        points = [(math.cos(a) * r, y, math.sin(a) * r) for r, y in ((0.19, 0.08), (0.25, 0.15), (0.283, 0.28), (0.25, 0.41), (0.19, 0.49))]
        obj('Paper rib', g_tube(points, 0.010, 4), mat_toon('#b4753c'), parent=g, ink=0, shadow=False)
    light = lamp(g, 0, 0.32, 0.14, 48 if lit else 10, (1.0, 0.57, 0.23), 0.32)
    return g, body, light

random.seed(1629)
wood = ['#8d584a', '#9d6b52', '#b08058', '#76504a', '#ab7154']
stone = ['#587188', '#637a8e', '#79899a', '#5c7489', '#6b7e91']
soil = ['#a18171', '#8f796d', '#a99182']
for side in (-1, 1):
    box('Quay', canal, (8, 0.72, 54), '#766568', (side * 7.15, -0.03, -9), ink=0)
    for row in range(2):
        for i in range(24):
            z = -28 + i * 1.63 + row * 0.50
            box('Stone quay block', canal, (0.24, 0.19, 1.59), random.choice(stone), (side * 3.12, 0.12 + 0.18 * row, z))
    for i in range(37):
        x = side * random.uniform(3.3, 6.5)
        z = random.uniform(-12, 9)
        box('Worn paving', canal, (random.uniform(0.18, 0.55), 0.018, random.uniform(0.10, 0.37)), random.choice(soil), (x, 0.335, z), (0, random.uniform(-0.4, 0.4), 0), ink=0)
    for z in (-8.4, -3.0, -1.9, 2.8, 4.8, 7.7):
        cylinder('Mooring bollard', canal, (0.09, 0.125, 0.64, 8), '#3e4556', (side * 3.18, 0.45, z))
        cylinder('Bollard cap', canal, (0.12, 0.12, 0.08, 8), '#ac8559', (side * 3.18, 0.79, z))

water_mat = mat_toon('#24536c', rough=0.27, spec=0.5, emit='#14364f', emit_s=0.25)
nodes = water_mat.node_tree.nodes
links = water_mat.node_tree.links
noise = nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value = 3.7
noise.inputs['Detail'].default_value = 2.0
texcoord = nodes.new('ShaderNodeTexCoord')
mapping = nodes.new('ShaderNodeMapping')
mapping.inputs['Scale'].default_value = (1.1, 1.1, 3.0)
links.new(texcoord.outputs['Object'], mapping.inputs['Vector'])
links.new(mapping.outputs['Vector'], noise.inputs['Vector'])
ramp = nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position = 0.16
ramp.color_ramp.elements[0].color = hexc('#1b4361')
ramp.color_ramp.elements[1].position = 0.89
ramp.color_ramp.elements[1].color = hexc('#74a6ad')
links.new(noise.outputs['Fac'], ramp.inputs[0])
links.new(ramp.outputs[0], nodes.get('Principled BSDF').inputs['Base Color'])
obj('Canal surface', g_plane(6.35, 70), water_mat, (0, -0.25, -12), (-P2, 0, 0), canal, ink=0)

glints = []
for i in range(48):
    width = random.uniform(0.16, 1.1)
    x, z = random.uniform(-2.8, 2.8), random.uniform(-12, 10)
    color = random.choice(('#6badba', '#528999', '#7fada9', '#b99968', '#4d708f'))
    o = obj('River glint', g_box(width, 0.013, 0.020), mat_emit(color, random.uniform(0.27, 0.74)), (x, -0.238, z), parent=canal, ink=0, shadow=False)
    glints.append((o, x, z))
wave_rng = random.Random(669)
for i in range(66):
    w = wave_rng.uniform(0.22, 1.42)
    x = wave_rng.uniform(-2.9, 2.9)
    z = wave_rng.uniform(-13, 10)
    o = obj('Wind-driven ripple', g_rbox(w, 0.013, wave_rng.uniform(0.027, 0.078), 0.006, 1), mat_emit('#8db7bd', wave_rng.uniform(0.30, 0.56)),
            (x, -0.237, z), parent=canal, ink=0, shadow=False)
    glints.append((o, x, z))

house_colors = ['#ac776c', '#627e8a', '#87718d', '#797f57', '#96806d', '#6a7c98']
for side in (-1, 1):
    for i in range(5):
        z = -16.5 + i * 4.15
        x = side * (5.95 + 0.65 * (i % 2) + (2.3 if i == 4 and side < 0 else 0))
        h = 2.35 + (i * 13 % 7) * 0.16
        g = grp('Canal house', (x, 0.34, z), (0, -side * 0.69, 0), canal)
        box('Plaster', g, (2.80, h, 3.04), house_colors[(i + (side == 1)) % len(house_colors)], (0, h / 2, 0), ink=0.01)
        box('Stone plinth', g, (2.90, 0.22, 3.12), '#5a5a6c', (0, 0.11, 0))
        for s in (-1, 1):
            box('Tin roof', g, (1.72, 0.12, 3.35), '#514c68', (s * 0.72, h + 0.33, 0), (0, 0, -s * 0.44), ink=0.01)
            box('Vertical trim', g, (0.09, h, 0.08), '#4e424f', (s * 1.33, h / 2, 1.53))
        box('Chimney', g, (0.36, 1.1, 0.39), '#826577', (-0.67, h + 0.46, -0.63))
        box('Door', g, (0.55, 1.25, 0.07), '#534650', (-0.63, 0.63, 1.54))
        for xx in (-0.73, 0.55):
            y = h * 0.68
            box('Sill', g, (0.78, 0.61, 0.12), '#4e4550', (xx, y, 1.58))
            obj('Window', g_box(0.61, 0.45, 0.037), mat_emit('#e7b672', 1.05), (xx, y, 1.66), parent=g, ink=0)
            box('Mullion', g, (0.051, 0.49, 0.04), '#7a5d53', (xx, y, 1.687), ink=0)
            box('Transom', g, (0.66, 0.048, 0.04), '#7a5d53', (xx, y, 1.69), ink=0)

for i, (x, z) in enumerate(((-3.46, 3.92), (3.53, 2.5), (-3.50, -5.1), (3.62, -8.4))):
    cylinder('Lamp post', canal, (0.046, 0.083, 2.76, 8), '#414459', (x, 1.62, z))
    box('Crossbar', canal, (0.50, 0.056, 0.066), '#574652', (x + (0.15 if x < 0 else -0.15), 2.95, z))
    lantern_model(canal, (x + (0.35 if x < 0 else -0.35), 2.63, z), 0.53, i < 2)

for i in range(7):
    z = -32 - i * 3
    ball('Distant wooded ridge', canal, 1, mat_emit(('#344864', '#3c4f6a', '#46566e')[i % 3], 0.84), (-18 + 6.2 * i, 0.82 + i % 3 * 0.65, z), scale=(8, 2.2 + i % 2 * 1.35, 4))
ball('Full moon', canal, 1.06, mat_emit('#fff1cb', 2.3), (5.1, 8.2, -30))
for i in range(25):
    ball('Star', canal, random.uniform(0.018, 0.045), mat_emit('#b7c9db', 1.35), (random.uniform(-26, 24), random.uniform(5.8, 20), -43))
clouds = []
for i in range(7):
    origin = (-25 + i * 7.9, 6.4 + (i % 3) * 2.0, -33 - i % 2 * 3)
    c = grp('Low cloud', origin, parent=canal)
    for j in range(3):
        ball('Cloud lobe', c, 1, mat_emit(('#586681', '#4a5976', '#5e718c')[i % 3], 0.82), (j * 1.6 - 1.7, 0.12 * (j % 2), 0), scale=(2.3 - 0.25 * j, 0.22 + j * 0.06, 0.36))
    clouds.append((c, origin[0]))

for x in (-3.24, 3.24):
    for z in (-1.43, 0.40):
        if x < 0 and z > 0:
            box('Gear pedestal', canal, (0.48, 0.69, 0.49), '#687d8c', (x, 0.31, z))
            continue
        box('Bridge tower', canal, (0.54, 2.50, 0.56), '#667585', (x, 1.24, z))
        box('Tower cornice', canal, (0.68, 0.17, 0.68), '#a58c80', (x, 2.42, z))
        box('Tower cap', canal, (0.60, 0.22, 0.60), '#556579', (x, 2.56, z), (0, 0.16, 0))
        for y in (0.55, 1.17, 1.79):
            box('Tower trim', canal, (0.56, 0.057, 0.59), '#8b8c92', (x, y, z), ink=0)
sign(canal, 'MOON GATE', 1.52, (-4.03, 2.19, 0.38))
sign(canal, 'LAST FERRY', 1.53, (4.29, 1.65, 0.77), '#5a4068')
sign(canal, 'BRIDGE OFFICE', 1.67, (-5.34, 1.77, 1.29), '#5e4a55')
lamp(canal, -4.34, 3.35, 3.65, 115, (1, 0.71, 0.47))
lamp(canal, 0.17, 3.05, -4.8, 105, (0.67, 0.86, 1))
for x, z in ((-4.9, 1.09), (-4.8, 2.82), (-5.73, 2.25), (4.09, 1.59), (4.22, 1.97)):
    box('Cargo crate', canal, (0.56, 0.56, 0.53), '#997154', (x, 0.62, z))
    for h in (0.43, 0.79):
        box('Crate slat', canal, (0.59, 0.055, 0.024), '#6f5050', (x, h, z + 0.27), ink=0)

bridge = grp('Moving deck', (-3.11, 0.52, -0.5), parent=canal)
for i in range(16):
    box('Drawbridge slat', bridge, (0.383, 0.15, 1.64), wood[i % len(wood)], (0.19 + i * 0.390, 0, 0))
for z in (-0.79, 0.79):
    box('Deck beam', bridge, (6.30, 0.19, 0.18), '#5e5363', (3.07, -0.10, z))
    box('Handrail', bridge, (6.26, 0.073, 0.092), '#a67757', (3.10, 0.61, z))
    for x in (0.12, 1.32, 2.52, 3.72, 4.92, 6.12):
        box('Rail post', bridge, (0.070, 0.63, 0.075), '#7b5753', (x, 0.30, z))
    for i in range(5):
        box('Diagonal bridge bracing', bridge, (1.28, 0.042, 0.045), '#706070', (0.72 + i * 1.2, 0.27, z), (0, 0, (-1)**i * 0.43))

def gear(p, loc, radius, teeth, col):
    gr = grp('Toothed wheel', loc, parent=p)
    cylinder('Gear face', gr, (radius, radius, 0.095, teeth * 2), col, (0, 0, 0), (P2, 0, 0))
    for i in range(teeth):
        a = i * math.tau / teeth
        box('Gear tooth', gr, (radius * 0.34, radius * 0.29, 0.10), col, ((radius * 1.04) * math.sin(a), (radius * 1.04) * math.cos(a), 0), (0, 0, -a))
    cylinder('Axle cap', gr, (radius * 0.33, radius * 0.33, 0.13, 12), '#4b4755', (0, 0, 0.086), (P2, 0, 0))
    return gr

gears = (gear(canal, (-3.11, 0.80, 0.70), 0.43, 13, '#b99562'), gear(canal, (-3.75, 1.13, 0.73), 0.27, 10, '#bf9e6f'))
crank = grp('Breakaway crank', (-3.75, 1.13, 0.84), parent=canal)
box('Crank bent arm', crank, (0.055, 0.37, 0.057), '#ac9a79', (0, 0.15, 0.03))
cylinder('Red grip', crank, (0.065, 0.065, 0.24, 10), '#b9524f', (0, 0.32, 0.17), (P2, 0, 0))
box('Crank standard', canal, (0.10, 1.54, 0.10), '#806461', (-3.43, 1.18, 0.70))
box('Lantern peg', canal, (0.18, 0.05, 0.26), '#b28f64', (-3.39, 2.12, 0.83))

boat = grp('Last ferry', parent=canal)
hull = obj('Curved hull', g_rbox(2.5, 0.62, 4.75, 0.22, 3, 1.12, 1.04, 0.14), mat_toon('#69465d'), (0.42, -0.09, 0), parent=boat, ink=0.012)
box('Painted gunwale', boat, (2.77, 0.15, 4.36), '#368881', (0.42, 0.19, 0))
for i in range(12):
    box('Deck boards', boat, (2.53, 0.045, 0.333), wood[i % len(wood)], (0.42, 0.264, -1.83 + i * 0.333), ink=0.002)
for x in (-0.93, 1.77):
    box('Ferry rail', boat, (0.10, 0.077, 4.25), '#c99962', (x, 0.66, 0))
    for z in (-1.97, -0.98, 0.01, 1.0, 1.99):
        box('Ferry stanchion', boat, (0.068, 0.42, 0.069), '#8f6958', (x, 0.463, z))
    for z in (-1.36, 1.36):
        obj('Lifesaver', g_torus(0.16, 0.042, 16, 6), mat_toon('#db865e'), (x, 0.39, z), (0, P2, 0), boat, ink=0.003)
sign(boat, 'MABEL', 0.92, (0.42, 0.37, 2.23), '#397478')
lantern_model(boat, (0.78, 0.67, 1.90), 0.64)
winch = gear(boat, (-0.21, 0.58, 1.15), 0.24, 10, '#aa7858')
hook = grp('Boat hook', (-0.31, 0.80, 1.0), parent=boat)
box('Hook pole', hook, (0.037, 1.40, 0.045), '#bc8e60', (0, 0.55, 0))
obj('Hook head', g_torus(0.12, 0.019, 12, 5, math.pi * 1.35), mat_toon('#aeb9c7'), (0.09, 1.26, 0), parent=hook, ink=0.002)
hero, paper, glow = lantern_model(canal, (-3, -0.2, 2), 1.10)

def link_bar(p, col, width):
    return obj('Line', g_cyl(width, width, 1.0, 8), mat_toon(col), parent=p, ink=0, shadow=False)

def span(o, a, b):
    a, b = Vector(a), Vector(b)
    d = b - a
    o.location = (a + b) / 2
    o.scale.y = max(0.0001, d.length)
    o.rotation_euler = d.to_track_quat('Y', 'Z').to_euler() if d.length > 0.0001 else (0, 0, 0)

lines = [link_bar(canal, '#efd5a1', w) for w in (0.009, 0.016, 0.031, 0.057)]
foam = []
for i in range(16):
    r = 0.13 + i * 0.016
    o = obj('Wake arc', g_torus(r, 0.017, 17, 5, math.tau * 0.36), mat_emit('#aac3ba', 0.9), (0, -0.24, 0), (P2, 0, 0), canal, ink=0, shadow=False)
    foam.append(o)
reeds = []
for x, z in ((-3.13, 4.15), (3.15, 4.66), (-3.04, -4.13), (2.98, -2.88), (3.05, 8.57)):
    g = grp('Reed cluster', (x, -0.19, z), parent=canal)
    for j in range(8):
        dx, dz = random.uniform(-0.17, 0.17), random.uniform(-0.4, 0.4)
        h = random.uniform(0.19, 0.64)
        cylinder('Reed blade', g, (0.004, 0.03, h, 4), random.choice(('#6b735a', '#8a905f', '#786847')), (dx, h / 2 - 0.04, dz), (0.23, 0, -0.22 - dx * 2), ink=0)
    reeds.append(g)

box('Workshop floor', table, (9.3, 0.18, 10.0), '#76645f', (30, 0, -1))
box('Blue workshop wall', table, (9.6, 5.0, 0.18), '#4b6077', (30, 2.4, -3.2))
for x in (26.4, 28.2, 30, 31.8, 33.6):
    box('Workshop beam', table, (0.13, 5.0, 0.17), '#7d6a70', (x, 2.4, -3.06))
for i in range(12):
    box('Workbench plank', table, (0.37, 0.13, 2.13), wood[i % len(wood)], (28.1 + i * 0.345, 0.91, 0))
for x in (28.24, 31.68):
    for z in (-0.84, 0.84):
        box('Bench leg', table, (0.16, 0.91, 0.16), '#514657', (x, 0.45, z))
shelf(table, 28.0, -2.8, rows=3)
shelf(table, 32.0, -2.8, rows=3)
sign(table, 'THREAD  /  CORD  /  ROPE', 2.8, (30, 2.3, -3.00))
lamp(table, 28.5, 3.1, 1.0, 215, (1.0, 0.75, 0.47))
lamp(table, 31.7, 2.3, -0.3, 105, (0.44, 0.68, 1.0))
mini, _, _ = lantern_model(table, (28.65, 0.98, 0.06), 0.78)
spools = []
for i, (col, r) in enumerate((('#e4b870', 0.09), ('#45a9a6', 0.14), ('#b96b66', 0.20))):
    x, z = 29.28 + i * 0.68, -0.30
    spool = grp('Spool', (x, 1.0 + r, z), parent=table)
    cylinder('Thread on spool', spool, (r, r, 0.29, 20), col, (0, 0, 0), (P2, 0, 0))
    for yy in (-0.159, 0.159):
        cylinder('Spool rim', spool, (r + 0.052, r + 0.052, 0.055, 14), '#c19670', (0, 0, yy), (P2, 0, 0))
    for j in range(11):
        box('Spool thread wrap', spool, (0.013, r * 0.8, 0.022), col, (0.0, r * 0.82, (j - 5) * 0.026), ink=0)
    spools.append(spool)
mini_lines = [link_bar(table, col, w) for col, w in (('#e4b870', 0.015), ('#54b7b2', 0.032), ('#c76d6a', 0.057))]
eye = obj('Needle eye', g_torus(0.088, 0.022, 22, 6), mat_toon('#bac6cf'), (30.55, 1.05, 0.42), (P2, 0, 0), table, ink=0.004)
eye.scale.z = 0.75
needle = link_bar(table, '#bac6cf', 0.018)
span(needle, (30.61, 1.054, 0.42), (31.20, 1.054, 0.42))
lace = link_bar(table, '#b96b66', 0.052)
for light_data in bpy.data.lights:
    if light_data.type != 'SUN':
        light_data.use_shadow = False

BY_STATE = {frame['f']: frame.get('props', {}) for frame in FRAMES}

def animate_sets(f, setname):
    p = BY_STATE[f]
    t = f / 30
    if setname == 'table':
        demo = p['demo']
        for i, s in enumerate(spools):
            u = min(1, max(0, demo * 3.8 - i))
            s.rotation_euler.z = -u * (10.0 + 2 * i) - demo * 1.9
            s.location.x = 29.28 + i * 0.68 - 0.38 * math.sin(math.pi * u)
            s.location.z = -0.30 + 0.47 * math.sin(math.pi * u) ** 2
            x = 29.02 + i * 0.68
            span(mini_lines[i], (x - 0.28, 1.02, 0.13), (x + 0.44 * u, 1.02 + u * 0.015, 0.13))
        span(lace, (29.78 + p['needle'] * 0.81, 1.05, 0.42), (30.14 + p['needle'] * 0.98, 1.05, 0.42))
        mini.rotation_euler.z = 0.055 * math.sin(4.4 * t)
        return
    for g, x0 in clouds:
        g.location.x = x0 + 0.59 * t
    for i, (o, x, z) in enumerate(glints):
        o.location.x = x + 0.12 * math.sin(t * 2.0 + i)
        o.location.z = ((z - (2.7 + 0.3 * (i % 5)) * t + 15) % 32) - 15
        o.scale.x = 0.48 + 0.64 * math.sin(t * 2.76 + i) ** 2
        o.rotation_euler.y = 0.22 * math.sin(t * 1.9 + i)
    for i, r in enumerate(reeds):
        r.rotation_euler.z = 0.14 * math.sin(2 * t + i) + 0.09
    mapping.inputs['Location'].default_value = (0.26 * math.sin(t * 0.8), -3.65 * t, 0)
    lo = Vector(p['lantern'])
    hero.location = (lo.x, lo.y + 0.04 * math.sin(4.9 * t), lo.z)
    hero.rotation_euler = (0.095 * math.sin(t * 4.7), t * 0.25, 0.12 * math.sin(t * 3.4))
    glow.data.energy = 68 + 15 * math.sin(9.2 * t) + 8 * math.sin(17.2 * t)
    boat.location = (0, 0.029 * math.sin(t * 2.2), p['ferryZ'])
    boat.rotation_euler.z = 0.014 * math.sin(t * 2.2)
    winch.rotation_euler.z = -p['pull'] * 12.8
    hook.rotation_euler = (0.22 + 1.27 * p['hook'], 0.15, 0.04 + 0.76 * p['hook'])
    hook.location.z = 1.0 + 0.19 * p['hook']
    bridge.rotation_euler.z = 1.28 * p['opening']
    gears[0].rotation_euler.z = -5.3 * p['lift'] + 0.12 * p['wrench']
    gears[1].rotation_euler.z = 8.0 * p['lift'] - 0.17 * p['wrench']
    b = p['broken']
    crank.location = (-3.75 + b * 0.51, 1.13 + 0.53 * math.sin(math.pi * b) - 0.74 * b, 0.84 + b * 0.75)
    crank.rotation_euler.z = -0.54 + 0.34 * p['wrench'] + 5.2 * b
    waterline = (lo.x, min(lo.y + 0.09, 0.36), lo.z + 0.11)
    near = (-3.18, 0.34, 1.82)
    boatline = (-0.31, 0.63, p['ferryZ'] + 1.04)
    sag = (-1.78, -0.20 + 0.40 * p['rope'], (near[2] + boatline[2]) / 2)
    bridge_line = (-2.96, 0.63, -0.36)
    pairs = ((near, waterline, p['thread'] * (1 - p['cord'])),
             (sag, boatline, p['cord'] * (1 - p['rope'])),
             (near, sag, p['rope'] * (1 - p['pull'])),
             (bridge_line, boatline, p['rope'] * (1 - p['end'])))
    for o, (a, b, w) in zip(lines, pairs):
        o.hide_render = w < 0.04
        if w >= 0.04:
            span(o, Vector(a).lerp(Vector(b), 1 - w), b)
    for i, o in enumerate(foam):
        phase = (t * 1.5 + i * 0.31) % 1.0
        source = lo if i < 6 else (0.42 + (-1)**i * (1.13 + phase * 0.42), -0.24, p['ferryZ'] - 1.05)
        o.location = (source[0], -0.236, source[2] - (0.97 if i < 6 else 1.70) * phase)
        o.scale = (1.0 + 1.3 * phase, 0.5 + 1.1 * phase, 1.0)
        o.hide_render = i < 6 and (lo.y > 0.02)

for part in ('e_cards_cam.py', 'f_drive.py'):
    exec(compile((PARTS / part).read_text(encoding='utf-8'), str(PARTS / part), 'exec'))
