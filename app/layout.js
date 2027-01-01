import localFont from 'next/font/local';
import { LangProvider } from '../context/LangContext';
import Typograph from '../components/Typograph';
import './globals.css';

/* Main pixel font: FK Raster Grotesk with our Cyrillic (scripts/raster-cyrillic), as a variable font
   with the axes pxls (rounded pixel corners) and jnts (rounded joints), 0–100; default 0/0 = Sharp.
   At 100% its cap height equals what FFVIIVector had at size-adjust 148%, so every font-size
   in the CSS keeps the same visual size. The ascent/descent overrides copy FFVIIVector's line box
   (111% / 37% of the font size), so line heights and vertical positions stay as they were.
   Alternatives kept for a quick switch: FFVIIVector (size-adjust 148%), Medeo Pixel (115%). */
const uiFont = localFont({
  src: '../public/fonts/FKRasterGroteskVariable.woff2',
  variable: '--font-ui',
  display: 'swap',
  declarations: [
    { prop: 'ascent-override', value: '111%' },
    { prop: 'descent-override', value: '37%' },
    { prop: 'line-gap-override', value: '0%' },
  ],
});
// const uiFont = localFont({
//   src: '../public/fonts/FFVIIVector_x95.woff2',
//   variable: '--font-ui',
//   display: 'swap',
//   declarations: [{ prop: 'size-adjust', value: '148%' }],
// });
// const uiFont = localFont({
//   src: '../public/fonts/MedeoPixelVariable.woff',
//   variable: '--font-ui',
//   display: 'swap',
//   declarations: [{ prop: 'size-adjust', value: '115%' }],
// });

const fkRaster = localFont({
  src: '../public/fonts/FKRasterGroteskVariable.woff2',
  variable: '--font-raster',
  display: 'swap',
});

/* Self-hosted instead of next/font/google: that loader fetches the font's
   CSS + files live from fonts.googleapis.com/fonts.gstatic.com on every
   `next build` (no persistent cache across builds, only an in-memory Map
   for the duration of a single build process), with no timeout outside dev
   mode. Deploys run `next build` directly on the VPS — if Google is
   unreachable/degraded from there, that fetch can hang or retry for a long
   time. Downloaded the single (non-subsetted-by-script) Forum woff2 once
   and self-host it, same as the other two fonts. */
/* Body font: Noto Serif Condensed (OFL; wdth 75, Regular; Latin + Cyrillic subset from Google Fonts),
   trying it instead of Forum. size-adjust 92.5% gives it Forum's cap height, so text blocks wrap to
   the same number of lines. To go back, swap the two blocks (Forum-Regular.woff2 is still in public/fonts). */
const forum = localFont({
  src: '../public/fonts/NotoSerifCondensed-Regular.woff2',
  variable: '--font-body',
  display: 'swap',
  declarations: [{ prop: 'size-adjust', value: '92.5%' }],
});
// const forum = localFont({
//   src: '../public/fonts/Forum-Regular.woff2',
//   variable: '--font-body',
//   display: 'swap',
// });

/* Small chips and links (badges, case tags, copyright): Noto Sans Mono, OFL, Regular,
   Latin + Cyrillic subset from Google Fonts */
const monoFont = localFont({
  src: '../public/fonts/NotoSansMono-Regular.woff2',
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'Arsen Arakelyan — Product Designer',
  description: 'Product designer portfolio',
  other: { 'theme-color': '#faf6ef' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${uiFont.variable} ${fkRaster.variable} ${forum.variable} ${monoFont.variable}`}>
      <body>
        <LangProvider>{children}</LangProvider>
        <Typograph />
      </body>
    </html>
  );
}
