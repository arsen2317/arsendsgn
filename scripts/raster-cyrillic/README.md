# Cyrillic for FK Raster Grotesk Sharp

`public/fonts/FKRasterGrotesk.{ttf,woff2}` = the original font (`FKRasterGrotesk-original.ttf`, licensed)
plus Cyrillic (А–я, Ёё) and a no-break space, built by `build.py` from the pixel maps in `cyr_bitmaps.py`.

The glyphs are built the way the font itself is built (see the docstring in `build.py`): one 160×160
contour per pixel, degenerate curve hooks on convex corners and hidden "star" contours at diagonal /
three-way joints — so the Cyrillic stays compatible with the family's structure. `build.py` first
re-derives the original Latin glyphs with the same rules and reports how many differ.

To change a letter: edit its rows in `cyr_bitmaps.py` (`#` = pixel, `.` = empty inside the advance), then

    python3 -I build.py FKRasterGrotesk-original.ttf ../../public/fonts/FKRasterGrotesk.ttf ../../public/fonts/FKRasterGrotesk.woff2

(needs `fonttools` and `brotli`).

## Variable font (axes pxls, jnts)

The site loads `public/fonts/FKRasterGroteskVariable.woff2`, made from the Sharp build above by
`make_variable.py`. It uses the hooks Sharp already carries: `pxls` rounds convex pixel corners
(100 = half a pixel, a lone pixel becomes a dot), `jnts` rounds the inside corners at joints and
diagonal steps. 0/0 is exactly Sharp. In CSS: `font-variation-settings: "pxls" 30, "jnts" 100;`.
The maximum radii are `PIXEL_MAX` / `JOINT_MAX` at the top of the script. After `build.py`, run

    python3 -I make_variable.py ../../public/fonts/FKRasterGrotesk.ttf /tmp/FKRasterGroteskVariable.ttf ../../public/fonts/FKRasterGroteskVariable.woff2
