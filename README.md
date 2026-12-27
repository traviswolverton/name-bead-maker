# Name bead maker

Type a name and get a 3D-printable keychain: round beads in torn brush lettering, a light-bulb marquee style or seven other fonts, with an optional bow,
safari truck or guitar, and year circle. It makes a three-color 3MF (a 3D printer model file) that is ready to slice.

![The page, showing a finished keychain](name-beads/preview.png)

## Use it

**Online:** <https://traviswolverton.github.io/name-bead-maker/>

**On your computer:**

1. Press **Code**, then **Download ZIP**, and unzip it on a computer.
2. Open `name-beads/index.html` in a browser. Nothing needs installing.
3. Type a name, pick a theme, change anything you like, and press **Download 3MF**. For a team, press **Team list** and paste or upload the names;
   you get one 3MF for the whole team, or one per name.
4. Open the file in Bambu Studio or OrcaSlicer. Pick your Bambu printer on the page first; it starts on the P1S.

The letter beads open and slice in OrcaSlicer 2.5.3. The bow has been redrawn since and has not been sliced yet.
Nothing has been printed yet.

## What is here

| Folder | What it is |
|---|---|
| [`name-beads/`](name-beads/README.md) | the generator page, and a finished SAFARI example set |
| [`leopard-bow/`](leopard-bow/README.md) | the bow on its own, and the script that draws it |

## Change it

`node name-beads/test.js` checks every letter and part. After changing the bow or the truck, run
`python3 name-beads/make_data.py`; the Python packages it needs are listed at the top of `leopard-bow/bow.py`.

## License

The code, the Safari and Rockstar lettering, the bow and the truck are under the [MIT license](LICENSE), so you can use, change and share them. It does not
cover the printer settings, the [open source fonts](name-beads/fonts/README.md) or the bundled libraries; the license file says why.
