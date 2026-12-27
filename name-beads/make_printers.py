#!/usr/bin/env python3
"""Write printers.js: what changes in the P1S project settings for each other Bambu printer, for index.html to use.

    git clone --depth 1 https://github.com/bambulab/BambuStudio
    python3 make_printers.py BambuStudio

Each printer's machine, 0.20 mm Standard process and Bambu PLA Basic profiles are compared with the P1S ones. Only the
settings that differ are kept, and they are laid over ../leopard-bow/p1s_pla_project.json. Printers with two nozzles are
left out: their projects need a filament-to-nozzle map that has not been tried here.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
PRINTERS = {"p1s": "P1S", "p1p": "P1P", "p2s": "P2S", "x1c": "X1 Carbon", "x1": "X1", "x1e": "X1E", "a1": "A1", "a1mini": "A1 mini", "a2l": "A2L", "h2s": "H2S"}
META = {"name", "type", "from", "instantiation", "setting_id", "inherits", "include", "version", "description", "renamed_from", "filament_id",
        "compatible_printers", "upward_compatible_machine", "default_filament_profile", "default_print_profile"}
FILAMENTS = 3
# Bambu Studio and OrcaSlicer word these differently, so they stay out (see bow.py).
LEAVE_OUT = {"enable_arc_fitting", "ensure_vertical_shell_thickness", "ironing_pattern", "support_ironing_pattern"}


def main(source):
    root, profiles = source / "resources" / "profiles" / "BBL", {}
    for kind in ("machine", "process", "filament"):
        for f in (root / kind).rglob("*.json"):
            j = json.loads(f.read_text())
            profiles[kind, j["name"]] = j
    code = (source / "src" / "libslic3r" / "PrintConfig.cpp").read_text()
    names = lambda which: set(re.findall(r'"(\w+)"', re.sub(r"//.*", "", re.search(which + r"\s*=\s*\{(.*?)\};", code, re.S)[1])))
    per = {
        "process": names("print_options_with_variant"), "filament": names("filament_options_with_variant"),
        "machine": names("printer_options_with_variant_1"), "machine2": names("printer_options_with_variant_2")}

    def full(kind, name):
        j, out = profiles[kind, name], {}
        if j.get("inherits"):
            out = full(kind, j["inherits"])
        for i in j.get("include") or []:
            out.update({k: v for k, v in full(kind, i).items() if k not in META})
        return {**out, **j}

    def project(printer, filament=None):
        """The three profiles as one project: lists get one entry per nozzle variant, and filament lists one set per filament."""
        full_name = f"Bambu Lab {printer} 0.4 nozzle"
        machine = full("machine", full_name)
        process = machine["default_print_profile"]
        fits = [n for (k, n), j in profiles.items() if k == "filament" and re.match(r"Bambu PLA Basic @BBL", n) and full_name in j.get("compatible_printers", [])]
        fits = [filament] if filament else fits
        assert len(fits) == 1 and len(machine["nozzle_diameter"]) == 1, (printer, fits)
        settings = {"machine": machine, "process": full("process", process), "filament": full("filament", fits[0])}
        variants = {"machine": len(machine["printer_extruder_variant"]), "process": len(settings["process"]["print_extruder_variant"]), "filament": len(settings["filament"]["filament_extruder_variant"])}
        out = {}
        for kind, s in settings.items():
            for k, v in s.items():
                if k in META:
                    continue
                n = variants[kind] * (2 if k in per["machine2"] else 1) if k in per.get(kind, ()) or kind == "machine" and k in per["machine2"] else None
                if n and isinstance(v, list):
                    v = v[:n] if len(v) >= n else (v * n)[:n]
                if kind == "filament" and isinstance(v, list):
                    v = v * FILAMENTS
                out[k] = v
        out.update(printer_settings_id=full_name, print_settings_id=process, filament_settings_id=fits * FILAMENTS,
                   print_compatible_printers=full("process", process).get("compatible_printers", [full_name]),
                   filament_self_index=[str(i + 1) for i in range(FILAMENTS) for _ in range(variants["filament"])])
        return out

    base, ours = project("P1S", "Bambu PLA Basic @BBL X1C"), json.loads((HERE.parent / "leopard-bow" / "p1s_pla_project.json").read_text())
    result = {}
    for key, printer in PRINTERS.items():
        p, extra = project(printer), {}
        change = {} if key == "p1s" else {k: v for k, v in p.items() if v != base.get(k) and k not in LEAVE_OUT}
        if key != "p1s":                                    # a setting this printer does not have goes back to the slicer's default
            change.update({k: None for k in base if k not in p and k in ours})
            # Lists that only our file has must still match this printer's number of nozzle variants.
            for kind, id_key in (("process", "print_extruder_variant"), ("filament", "filament_extruder_variant"), ("machine", "printer_extruder_variant")):
                old, new = len(ours[id_key]), len(p[id_key])
                for k in per[kind]:
                    v = ours.get(k)
                    if k not in p and isinstance(v, list) and len(v) == old != new:
                        change[k] = [v[0]] * new
        area = [tuple(float(n) for n in c.strip().split("x")) for c in p["printable_area"]]
        no_go = [tuple(float(n) for n in c.strip().split("x")) for c in p.get("bed_exclude_area") or []]
        result[key] = {"name": printer, "bed": [max(x for x, _ in area), max(y for _, y in area)], "corner": [max((c[i] for c in no_go), default=0) for i in (0, 1)], "settings": change}
        print(f"{printer:10} bed {result[key]['bed']}  corner {result[key]['corner']}  {len(change)} settings differ, {sum(k not in ours for k in change)} new, dropped: {[k for k, v in change.items() if v is None]}")
    (HERE / "printers.js").write_text("// Generated by make_printers.py from Bambu Studio's printer profiles. Do not edit.\nconst PRINTERS = " + json.dumps(result, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
