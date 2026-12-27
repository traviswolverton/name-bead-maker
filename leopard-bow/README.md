# Leopard bow keychain bead

> **What this covers:** a leopard-print bow bead for a paracord keychain, as a three-colour 3MF.  
> **Read it if:** you want to print the bow or change its size.  
> **Status:** Planned. Its parts are closed solids, but this drawing has not been opened in a slicer or printed yet.  
> **Next:** [the name bead maker](../name-beads/README.md), which adds this bow to letter beads.

![The bow from above, in its three colours](preview.png)

`leopard_bow.3mf` is one object with three parts. A 3MF is like an STL (a 3D printer model file) that can also hold several parts and their colours.

| Part | Filament | Colour |
|---|---|---|
| white body | 1 | white |
| dark outline and spots | 2 | black |
| bright spot centres | 3 | teal |

- **Size:** 36 x 28.6 x 12 mm. A 5 mm cord hole runs top to bottom through the knot, for one strand of paracord.
- **Printing:** 0.4 mm nozzle, 0.2 mm layers, no supports. It lies face up. Only the top three layers change colour.
- **Printer:** the file is a full project with stock Bambu P1S and PLA Basic settings (`p1s_pla_project.json`). If yours is a different printer or filament, choose it in the slicer before you slice.
- **Colours:** click a filament's colour square in the slicer to change it.

The bow is an original drawing, and `bow.py` generates its spots. Change `SEED` there for a different pattern.

`bow.py` also draws the shimmer print that the name bead maker puts on this bow with its Rockstar lettering.

To change the size, thickness, outline or hole, edit the values at the top of `bow.py` and run it. The install command is there too.
