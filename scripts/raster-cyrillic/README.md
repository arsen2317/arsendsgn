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
