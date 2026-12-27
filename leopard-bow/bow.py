#!/usr/bin/env python3
"""Leopard-print bow bead for a paracord keychain -> leopard_bow.3mf (one object, three coloured parts).

    pip install numpy shapely manifold3d trimesh mapbox_earcut networkx lxml
    python3 leopard-bow/bow.py

The bow is drawn here in millimetres and its spots are generated from SEED, so another number gives another pattern.
The model is exported face up, so the colours are in the last layers and the pattern shows as soon as it is opened.
"""
import json, pathlib, zipfile
import numpy as np
import manifold3d as m3
from shapely import affinity
from shapely.geometry import LineString, MultiPolygon, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import triangulate, unary_union

# ---- sizes (mm) --------------------------------------------------------
WIDTH     = 36.0   # overall width
THICK     = 12.0   # front to back
OUTLINE   = 0.8    # dark line width (two passes of a 0.4 mm nozzle)
RIM       = 0.45   # white edge left outside the dark line
INLAY     = 0.6    # colour depth: three 0.2 mm layers
HOLE_D    = 5.0    # cord hole, top to bottom through the knot. 0 = no hole
MIN_WIDTH = 0.42   # colour slivers thinner than this are dropped
COLOURS   = [("white body", "#FFFFFF"), ("dark outline and spots", "#000000"), ("bright spot centres", "#00B3B0")]

# OrcaSlicer invents its own filament colours unless a 3MF is a complete project in this format, so the file
# names the format and carries stock settings (exported from OrcaSlicer 2.5.3: Bambu P1S, 0.4 mm nozzle, PLA Basic).
# Four settings that Bambu Studio words differently are left out, so each program uses its own default without a warning:
# enable_arc_fitting, ensure_vertical_shell_thickness, ironing_pattern and support_ironing_pattern.
APP = "BambuStudio-01.09.00.00"
HERE = pathlib.Path(__file__).parent
SEED = 6                          # which leopard pattern

# ---- artwork: right half of the bow, x and y from the middle of the knot, y up, for a 36 mm wide bow ----
LOOP = [(1.2, 2.2), (4.6, 5.2), (8.8, 8.9), (13, 10.1), (16.4, 8.2), (17.6, 4), (16.7, -0.9), (13.6, -4.4), (9.6, -4.9), (5.2, -3.5), (1.2, -2.2)]
TAIL_OUT = [(1.2, -1), (5.2, -5), (8, -8.6), (10.8, -11), (14, -12.2)]        # a ribbon that curls outwards
TAIL_IN  = [(10.4, -17.4), (6.2, -15.2), (3.2, -11.4), (1.4, -7.2), (0, -3.4)]   # and ends in one slanted cut
KNOT = [(3.1, 3.9), (4, 0), (3.1, -3.9), (0, -4.3), (-3.1, -3.9), (-4, 0), (-3.1, 3.9), (0, 4.3)]
FOLDS = [[(4, 1.3, 0.55), (6.6, 2.7, 0.42), (9.2, 3.5, 0.22)], [(4, -0.9, 0.55), (6.6, -1.2, 0.42), (8.8, -1, 0.22)]]   # x, y, half width


def spline(pts, closed=False, n=14):
    """Smooth curve through the points (Catmull-Rom)."""
    p = np.array(pts, float)
    p = np.vstack([p[-1], p, p[:2]]) if closed else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    out = [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
           for a, b, c, d in zip(p, p[1:], p[2:], p[3:])]
    return np.vstack(out + ([] if closed else [p[-2:-1]]))


def stroke(pts):
    """A curved line through (x, y, half width) points."""
    c = [Point(x, y).buffer(r) for x, y, r in spline(pts, n=8)]
    return unary_union([a.union(b).convex_hull for a, b in zip(c, c[1:])])


def spots(area, rng, keep_off):
    """Leopard print for one piece of the bow: broken rings with a bright middle, and small dots in the gaps."""
    x0, y0, x1, y1 = area.bounds
    room, placed, dark, light = area.buffer(0.5).difference(keep_off), [], [], []
    for size, tries in ((2.35, 900), (1.9, 900), (0.62, 700)):        # big rings first, dots last
        for _ in range(tries):
            x, y, r = rng.uniform(x0, x1), rng.uniform(y0, y1), size * rng.uniform(0.9, 1.1)
            if not room.contains(Point(x, y).buffer(r * 0.55)) or any((x - a) ** 2 + (y - b) ** 2 < (r + c + 0.62) ** 2 for a, b, c in placed):
                continue
            placed.append((x, y, r))
            turn, squash = rng.uniform(0, 2 * np.pi), rng.uniform(0.78, 0.95)
            put = lambda g: affinity.translate(affinity.rotate(affinity.scale(g, 1, squash, origin=(0, 0)), turn, origin=(0, 0), use_radians=True), x, y)
            if size < 1:
                dark.append(put(Point(0, 0).buffer(r)))
                continue
            n, at = (2 if rng.random() < 0.55 else 3), 0
            for i in range(n):                                       # the ring, in two or three uneven pieces
                span = 2 * np.pi / n
                a = np.linspace(at + 0.30, at + span - 0.30 - rng.uniform(0, 0.35), 6)
                w = r * rng.uniform(0.2, 0.27) * np.array([0.75, 1.05, 1.15, 1.1, 1.0, 0.7])
                dark.append(put(stroke([(0.76 * r * np.cos(t), 0.76 * r * np.sin(t), k) for t, k in zip(a, w)])))
                at += span
            light.append(put(Point(0, 0).buffer(r * 0.45)))
    return [unary_union(g).intersection(area) if g else Polygon() for g in (dark, light)]


def polys(g):
    return [p for p in getattr(g, "geoms", [g]) if isinstance(p, Polygon) and p.area > 0.05]


def clean(g):
    """Drop what a nozzle cannot draw, and points closer than a few microns."""
    r = MIN_WIDTH / 2
    return MultiPolygon(polys(g.buffer(-r).buffer(r).intersection(g).simplify(0.008)))


def shape():
    """The bow without its print: its separate pieces, the whole face, the edge lines, the fold lines and the body."""
    k = (WIDTH / 2 - RIM - OUTLINE / 2) / max(x for x, _ in spline(LOOP, True))
    mm = lambda g: affinity.scale(g, k, k, origin=(0, 0))
    both = lambda g: [g, affinity.scale(g, -1, 1, origin=(0, 0))]
    knot = mm(Polygon(spline(KNOT, True)))
    loop, tail = mm(Polygon(spline(LOOP, True)).buffer(0)), mm(Polygon(np.vstack([spline(TAIL_OUT), spline(TAIL_IN)])).buffer(0))
    loops = [g.difference(knot) for g in both(loop)]                             # knot sits over the loops,
    tails = [g.difference(unary_union(loops + [knot])) for g in both(tail)]      # loops sit over the tails
    regions = [q for g in [knot, *loops, *tails] for q in polys(g)]
    face = unary_union(regions).buffer(OUTLINE / 2, join_style="mitre", mitre_limit=2.5)
    lines = unary_union([LineString(g.exterior.coords).buffer(OUTLINE / 2, join_style="mitre", mitre_limit=2.5) for g in regions]).intersection(face)
    folds = unary_union([g for f in FOLDS for g in both(mm(stroke(f)))]).difference(knot)
    body = face.buffer(RIM)
    body = Polygon(max(polys(body), key=lambda p: p.area).exterior)
    return regions, face, lines, folds, body, knot


def artwork():
    regions, face, lines, folds, body, knot = shape()
    rng = np.random.default_rng(SEED)
    dark, light = zip(*[spots(g, rng, folds.buffer(0.3)) for g in regions])
    dark = unary_union([*dark, lines, folds])
    dark = dark.buffer(MIN_WIDTH / 2).buffer(-MIN_WIDTH / 2)      # close white gaps too thin to print
    light = clean(unary_union(light).difference(dark))
    dark = clean(dark.intersection(face).difference(light))
    return body.simplify(0.008), dark, light, knot


def shimmer():
    """The other print for the same bow: crushed crystal. Returns the edge lines, a few dark shards, and two sets of
    facets that stand one and two layers proud, so a real print catches the light."""
    regions, face, lines, folds, body, _ = shape()
    rng, step = np.random.default_rng(SEED), 1.9
    x0, y0, x1, y1 = body.bounds
    points = [Point(x + rng.uniform(-0.75, 0.75), y + rng.uniform(-0.75, 0.75)) for y in np.arange(y0 - 2, y1 + 3, step) for x in np.arange(x0 - 2, x1 + 3, step)]
    edge = clean(unary_union([lines, folds]).intersection(face))
    room, sets = face.difference(edge.buffer(0.12)), ([], [], [])
    for t in triangulate(unary_union(points)):
        pick = rng.random()
        kind = 0 if pick < 0.08 else 1 if pick < 0.46 else 2 if pick < 0.84 else None
        if kind is not None:
            sets[kind].append(t.buffer(-0.07, join_style="mitre").intersection(room))
    # Whole facets only, with their corners left sharp: a piece the nozzle cannot fill is dropped, not rounded off.
    dark, low, high = [MultiPolygon([p for g in s for p in polys(g) if not p.buffer(-MIN_WIDTH / 2).is_empty]) for s in sets]
    return edge, dark, low, high


def heart(width):
    t = np.linspace(0, 2 * np.pi, 120, endpoint=False)
    p = np.stack([16 * np.sin(t)**3, 13.5 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)], 1) * width / 32
    return Polygon(p - [0, (p[:, 1].max() + p[:, 1].min()) / 2])


def kiss(width, creases=False):
    """A lipstick print: two parted lips, with the fine lines of real lips when there is room for them."""
    upper = [(-1, 0.03), (-0.68, 0.31), (-0.27, 0.54), (0, 0.4), (0.27, 0.54), (0.68, 0.31), (1, 0.03), (0.55, 0.08), (0.2, 0.13), (0, 0.08), (-0.2, 0.13), (-0.55, 0.08)]
    lower = [(-0.9, -0.07), (-0.55, -0.48), (0, -0.67), (0.55, -0.48), (0.9, -0.07), (0.45, -0.09), (0, -0.13), (-0.45, -0.09)]
    lips = unary_union([Polygon(spline(p, True)).buffer(0) for p in (upper, lower)])
    if creases:                                            # wedges that start at the mouth and thin out towards the edge
        cuts = [Polygon([(x - 0.026, s * 0.05), (x + 0.026, s * 0.05), (x * 1.16, s * (0.1 + long))])
                for s, long in ((1, 0.27), (-1, 0.36)) for x, long in ((x, long * (1 - 0.45 * abs(x)) * k) for x, k in ((-0.6, 0.9), (-0.37, 1.1), (-0.13, 0.8), (0.12, 1.1), (0.36, 0.85), (0.6, 1)))]
        lips = lips.difference(unary_union(cuts))
    return affinity.scale(lips, width / 2, width / 2, origin=(0, 0))


def kisses():
    """A third print for the bow: lipstick prints and hearts. Returns the edge lines with the bright print, and the other hearts."""
    regions, face, lines, folds, body, _ = shape()
    rng = np.random.default_rng(SEED)
    edge = clean(unary_union([lines, folds]).intersection(face))
    room, placed, bright, other = face.difference(edge.buffer(0.35)), [], [], []
    for make, reach, tries in ((lambda: kiss(7.4), 3.1, 500), (lambda: heart(3.4), 1.7, 700), (lambda: heart(2.4), 1.2, 1500)):
        x0, y0, x1, y1 = face.bounds
        for _ in range(tries):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            g = affinity.translate(affinity.rotate(make(), rng.uniform(-28, 28), origin=(0, 0)), x, y)
            if not room.contains(g.convex_hull) or any((x - a)**2 + (y - b)**2 < (reach + r + 0.25)**2 for a, b, r in placed):
                continue
            placed.append((x, y, reach))
            (other if reach < 3 and len(placed) % 3 == 0 else bright).append(g)
    return unary_union([edge, *bright]), clean(unary_union(other))


def extrude(g, h):
    rings = [np.array(r.coords)[:-1] for p in map(orient, polys(g)) for r in (p.exterior, *p.interiors)]
    return m3.Manifold.extrude(m3.CrossSection(rings), h)


def build():
    body2, dark2, light2, knot = artwork()
    dark, light = [extrude(g, INLAY).translate((0, 0, THICK - INLAY)) for g in (dark2, light2)]
    body = extrude(body2, THICK)
    if HOLE_D:
        body -= m3.Manifold.cylinder(80, HOLE_D / 2, HOLE_D / 2, 64, True).rotate((90, 0, 0)).translate((0, 0, (THICK - INLAY) / 2))
    return [body - dark - light, dark, light], (body2, dark2, light2)


def write_3mf(parts, path):
    """One object made of three parts. Colours go in the standard 3MF materials; model_settings.config
    is where Bambu Studio and OrcaSlicer look for each part's name and filament number."""
    mats = "".join(f'<base name="{n}" displaycolor="{c}FF"/>' for n, c in COLOURS)
    settings = json.loads((HERE / "p1s_pla_project.json").read_text())
    settings.update(filament_colour=[c for _, c in COLOURS], curr_bed_type="Textured PEI Plate",
                    # mm3 purged from each filament (row) to each (column): most when going from black to white
                    flush_volumes_matrix=["0", "150", "200", "600", "0", "500", "400", "150", "0"])
    objs, comps, cfg = "", "", ""
    for i, (part, (name, _)) in enumerate(zip(parts, COLOURS)):
        mesh = part.to_mesh()
        v = "".join('<vertex x="%.5f" y="%.5f" z="%.5f"/>' % tuple(p) for p in mesh.vert_properties[:, :3])
        t = "".join('<triangle v1="%d" v2="%d" v3="%d"/>' % tuple(f) for f in mesh.tri_verts)
        objs += f'<object id="{i+2}" name="{name}" type="model" pid="1" pindex="{i}"><mesh><vertices>{v}</vertices><triangles>{t}</triangles></mesh></object>'
        comps += f'<component objectid="{i+2}"/>'
        cfg += f'<part id="{i+2}" subtype="normal_part"><metadata key="name" value="{name}"/><metadata key="extruder" value="{i+1}"/></part>'
    b = parts[0].bounding_box()
    at = f"1 0 0 0 1 0 0 0 1 {128-(b[0]+b[3])/2:.3f} {128-(b[1]+b[4])/2:.3f} 0"   # middle of a 256 mm bed
    head = '<?xml version="1.0" encoding="UTF-8"?>\n'
    files = {
        "[Content_Types].xml": head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="text/xml"/></Types>',
        "_rels/.rels": head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
        "3D/3dmodel.model": head + f'<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">{APP}</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Title">Leopard bow</metadata><resources><basematerials id="1">{mats}</basematerials>{objs}<object id="5" name="Leopard bow" type="model"><components>{comps}</components></object></resources><build><item objectid="5" transform="{at}"/></build></model>',
        "Metadata/model_settings.config": head + f'<config><object id="5"><metadata key="name" value="Leopard bow"/><metadata key="extruder" value="1"/>{cfg}</object></config>',
        "Metadata/project_settings.config": json.dumps(settings, indent=1),
    }
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, text in files.items():
            z.writestr(zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0)), text, zipfile.ZIP_DEFLATED)


if __name__ == "__main__":
    parts, _ = build()
    for p, (name, _) in zip(parts, COLOURS):
        assert p.status() == m3.Error.NoError and p.volume() > 0, name
        print(f"{name}: {p.volume():.0f} mm3, {p.num_tri()} triangles")
    b = parts[0].bounding_box()
    print("size %.1f x %.1f x %.1f mm" % tuple(b[i + 3] - b[i] for i in range(3)))
    write_3mf(parts, HERE / "leopard_bow.3mf")
