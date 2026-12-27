# Fonts

> **What this covers:** the seven open source fonts the name bead maker offers, who made them and their licenses.  
> **Read it if:** you want to credit a font, reuse one or add another.  
> **Status:** Tested by `node ../test.js`. Nothing has been printed.  
> **Next:** [name bead maker](../README.md).

| On the page | Font | Made by | License |
|---|---|---|---|
| Script | Pacifico | The Pacifico Project Authors | [SIL OFL 1.1](LICENSE-pacifico.txt) |
| Marker | Permanent Marker | Font Diner | [Apache 2.0](LICENSE-permanent-marker.txt) |
| Western | Sancreek | The Sancreek Project Authors | [SIL OFL 1.1](LICENSE-sancreek.txt) |
| Comic | Bangers | The Bangers Project Authors | [SIL OFL 1.1](LICENSE-bangers.txt) |
| Chunky | Luckiest Guy | Astigmatic | [Apache 2.0](LICENSE-luckiest-guy.txt) |
| Block | Bungee | The Bungee Project Authors | [SIL OFL 1.1](LICENSE-bungee.txt) |
| Rounded | Fredoka | The Fredoka Project Authors | [SIL OFL 1.1](LICENSE-fredoka.txt) |

**Changed from the originals:** `../fonts.js` holds only A to Z, 0 to 9, `!` and `-`. `../make_fonts.py` took their outlines,
turned the curves into short straight lines and scaled them to one height. That file's outlines stay under the licenses above.

Safari and Rockstar are not fonts. They are original lettering drawn in `../engine.js`.
