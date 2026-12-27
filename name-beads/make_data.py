#!/usr/bin/env python3
"""Write data.js: the two shaped charms (bow, with a leopard or a shimmer print, a safari truck, a guitar and a heart) and the stock printer settings, for index.html to use.

The bow comes from ../leopard-bow/bow.py. The truck is drawn here, in millimetres, y up, facing right.
"""
import json, pathlib, sys
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "leopard-bow"))
import bow
import manifold3d as m3
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

LINE = 0.9     # dark line width on the truck


def rounded(g, r):
    return g.buffer(-r).buffer(2 * r).buffer(-r)


def truck():
    """Flat areas (body, dark, bright) of an open-sided safari truck with a loaded roof rack."""
    line = lambda *p, w=LINE: LineString(p).buffer(w / 2, cap_style="round")
    ring = lambda g, w=LINE: g.buffer(w / 2).difference(g.buffer(-w / 2))
    wheels = [(-13.5, 5.6), (14.5, 5.6)]
    tub = rounded(Polygon([(-22, 7.5), (-22, 17.5), (8.5, 17.5), (10, 16.8), (21, 15.6), (22.8, 13.8), (22.8, 7.5)]), 0.8)
    arches = unary_union([Point(p).buffer(7) for p in wheels])
    paint = tub.difference(arches)
    cabin = Polygon([(-22, 17), (-22, 29), (5.6, 29), (10, 17)])
    bags = [rounded(box(-19, 31.4, -11.5, 35.2), 1), rounded(box(-10.4, 31.4, -1.6, 36.4), 1.2), rounded(box(-0.5, 31.4, 4.6, 34.6), 1)]
    people = []
    for x, s in ((-17.6, 1), (-11.6, 1.08), (1.2, 1.05)):       # head, brimmed hat, shoulders
        p = unary_union([Point(0, 5.6).buffer(1.45), box(-2.5, 6.1, 2.5, 6.9), rounded(box(-1.4, 6.3, 1.4, 8.2), 0.4),
                         Polygon([(-2.6, 0), (-2.3, 3), (-1, 4.2), (1, 4.2), (2.3, 3), (2.6, 0)])])
        people.append(affinity.translate(affinity.scale(p, s, s, origin=(0, 0)), x, 17))
    dark = unary_union([
        ring(tub).difference(arches), arches.intersection(tub.buffer(LINE / 2)), *[Point(p).buffer(5.6) for p in wheels],
        line((-21.7, 17.5), (-21.7, 29), w=1.2), line((-6.2, 17.5), (-6.2, 29), w=1.1), line((9.6, 17.5), (5.4, 29), w=1.3),
        line((-22.4, 29.2), (6.4, 29.2), w=1.8), line((-20.6, 31.2), (5.6, 31.2)), *[line((x, 29), (x, 31.2)) for x in (-20.6, -12, -3.4, 5.6)],
        *people, *[ring(b) for b in bags], line((-6.2, 8), (-6.2, 17.5)), line((5.2, 9), (5.2, 17.5)), line((2, 14.4), (3.6, 14.4)), line((-8.6, 14.4), (-7.6, 14.4)),
        rounded(box(21.6, 7.4, 25, 9.8), 0.6), rounded(box(-24.6, 7.4, -21.8, 9.4), 0.6), rounded(box(-25.6, 10.6, -22.2, 17.6), 1.2)])
    hubs = unary_union([Point(p).buffer(2.9) for p in wheels])
    lamp = Point(20.4, 12.6).buffer(1.25)
    dark = dark.difference(hubs).union(ring(lamp.buffer(0.3), 0.8)).difference(lamp)
    bright = unary_union([paint, *bags, *[Point(p).buffer(1.3) for p in wheels]]).difference(dark).difference(lamp)
    everything = unary_union([dark, bright, hubs, lamp, cabin, box(-20.6, 29, 5.6, 31.2)])
    body = everything.buffer(1.6).buffer(-1).buffer(0)           # 0.6 mm rim, small notches filled
    body = Polygon(max(bow.polys(body), key=lambda p: p.area).exterior)
    mid = lambda g: affinity.translate(g, 0, -18.5)
    dark = bow.clean(mid(dark))
    return mid(body), dark, bow.clean(mid(bright).difference(dark))


def guitar():
    """Flat areas (body, dark, bright) of an electric guitar, neck to the upper right, with the cord through its body at x = 0."""
    ring = lambda g, w=LINE: g.buffer(w / 2).difference(g.buffer(-w / 2))
    wood = Polygon(bow.spline([(-14, 0.5), (-15.4, 6), (-11.5, 10), (-5.5, 9.4), (0, 7.8), (5, 9.2), (11, 12), (15, 10.8), (12.4, 7), (10, 3.4), (10, -3.2),
                               (12.6, -5.6), (14.4, -8.8), (10, -10.6), (4, -9), (0, -8.2), (-6, -10), (-12, -10), (-15.8, -5)], True)).buffer(0)
    neck = box(5, -2.7, 32, 2.7)
    head = rounded(Polygon([(31, -2.7), (34, -4.6), (43.5, -2.4), (41.6, 0.6), (44, 4.4), (34, 4), (31, 2.7)]), 0.4)
    guard = Polygon(bow.spline([(-4, -3.4), (5, -3.6), (10.6, -5), (11.4, -7.8), (8, -8.4), (2, -6.4), (-5, -7.6), (-8.6, -6.4)], True)).buffer(0)
    pegs = unary_union([Point(x, y).buffer(1.15) for x in (35.6, 38.4, 41.2) for y in (-5.2, 5.6)])
    frets = unary_union([box(x - 0.3, -2.1, x + 0.3, 2.1) for x in (8.6, 11.6, 14.5, 17.3, 20, 22.6, 25.1, 27.5, 29.8)])
    parts = unary_union([box(-9.4, -3.1, -7.6, 3.1), box(-4.6, -2.9, -2.4, 2.9), box(1.2, -2.9, 3.4, 2.9), Point(-5.4, -5.5).buffer(0.8), Point(-0.8, -5).buffer(0.8)])
    dark = unary_union([ring(wood), neck.buffer(LINE / 2), ring(head), pegs, parts, ring(guard, 0.6)]).difference(frets)
    bright = unary_union([wood, head]).difference(unary_union([dark, guard, frets]))
    everything = unary_union([wood.buffer(LINE / 2), neck.buffer(LINE / 2), head.buffer(LINE / 2), pegs])
    body = everything.buffer(1.6).buffer(-1).buffer(0)
    body = Polygon(max(bow.polys(body), key=lambda p: p.area).exterior)
    turn = lambda g: affinity.rotate(affinity.scale(g, 0.92, 0.92, origin=(0, 0)), 18, origin=(0, 0))
    dark = bow.clean(turn(dark))
    return turn(body), dark, bow.clean(turn(bright).difference(dark))


def heart():
    """Flat areas (body, dark, bright) of a heart with a lipstick print on it."""
    shape = lambda w: bow.heart(w).buffer(-4).buffer(8).buffer(-4)     # rounder, so the tip is wider than the cord hole
    fill, print_ = shape(37), affinity.translate(affinity.rotate(bow.kiss(22, True), 12, origin=(0, 0)), 0, 2)
    print_ = bow.clean(print_)
    return shape(41), print_, bow.clean(fill.difference(print_))


rings = lambda g: [[round(v * 100) for xy in list(r.coords)[:-1] for v in xy]
                   for p in bow.polys(g.simplify(0.02)) for r in (p.exterior, *p.interiors)]


def charm(body, dark, bright, hole_x=0):
    low = bow.extrude(body.simplify(0.02), bow.THICK - bow.INLAY)     # everything under the coloured layers
    low -= m3.Manifold.cylinder(120, bow.HOLE_D / 2, bow.HOLE_D / 2, 48, True).rotate((90, 0, 0)).translate((hole_x, 0, (bow.THICK - bow.INLAY) / 2))
    mesh, (x0, y0, x1, y1) = low.to_mesh(), body.bounds
    top = body.intersection(box(hole_x - 7.5, -99, hole_x + 7.5, 99)).bounds[3]      # where the piece above rests
    return {"top": round(top, 2), "body": rings(body), "dark": rings(dark), "light": rings(bright), "box": [round(v, 2) for v in (x0, y0, x1, y1)],
            "v": [round(float(x), 4) for x in np.ravel(mesh.vert_properties[:, :3])], "t": np.ravel(mesh.tri_verts).tolist()}


if __name__ == "__main__":
    data = {"bow": charm(*bow.artwork()[:3]), "shimmer": dict(zip(("light", "dark", "low", "high"), map(rings, bow.shimmer()))),
            "kisses": dict(zip(("light", "dark"), map(rings, bow.kisses()))), "kiss": rings(bow.kiss(100, True)), "heart": charm(*heart()),
            "truck": charm(*truck(), hole_x=-1.5), "guitar": charm(*guitar()),
            "settings": json.loads((HERE.parent / "leopard-bow" / "p1s_pla_project.json").read_text())}
    (HERE / "data.js").write_text("// Generated by make_data.py. Do not edit.\nconst DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
