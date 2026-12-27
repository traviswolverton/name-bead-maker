# Name bead maker

Type a name and get a 3D-printable keychain: round beads in torn brush lettering, with an optional leopard bow,
safari truck and year circle. It makes a three-color 3MF (a 3D printer model file) that is ready to slice.

![The page, showing a finished keychain](name-beads/preview.png)

## Use it

**Online:** <https://traviswolverton.github.io/name-bead-maker/>

**On your computer:**

1. Press **Code**, then **Download ZIP**, and unzip it on a computer.
2. Open `name-beads/index.html` in a browser. Nothing needs installing.
3. Type a name, choose colors and size, and press **Download 3MF**. For a team, press **Team list** and paste or upload the names;
   you get a ZIP with one 3MF per name.
4. Open the file in OrcaSlicer or Bambu Studio. Choose your own printer if it is not a Bambu P1S.

The files open and slice in OrcaSlicer 2.5.3. Nothing has been printed yet.

## What is here

| Folder | What it is |
|---|---|
| [`name-beads/`](name-beads/README.md) | the generator page, and a finished SAFARI example set |
| [`leopard-bow/`](leopard-bow/README.md) | the bow on its own, and the script that draws it |

## Change it

`node name-beads/test.js` checks every letter and part. After changing the bow or the truck, run
`python3 name-beads/make_data.py`; the Python packages it needs are listed at the top of `leopard-bow/bow.py`.
