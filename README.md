# Color Sphere Explorer

A perceptually accurate color selection interface for live demos. Colors are
specified and manipulated in the CIELCH (CIELAB L*, C*, h°) space and converted
to sRGB entirely in JS — no color libraries.

## What you're seeing

- **The sphere is the sRGB gamut in a perceptual space.** Vertical axis =
  lightness (white pole → black pole), distance from the axis = chroma,
  angle = hue. Every pixel is converted CIELCH → sRGB per frame via raw
  `ImageData` manipulation on an HTML5 Canvas.
- **Out-of-gamut colors are gamut-mapped, not clipped:** chroma is reduced
  along the constant-lightness / constant-hue ray (binary search against the
  sRGB boundary), so hue and lightness stay perceptually constant.
- A precomputed max-chroma table (L* × h° → C*max, bilinearly interpolated)
  keeps the full 480×480 sphere render at interactive framerates.

## Interactions (for your Zoom demo)

- **Drag** the sphere to rotate it — horizontal drag spins hue longitude,
  vertical drag tilts the lightness axis.
- **Click** anywhere on the sphere to select that color; **hover** for a live
  hex + L*C*h° readout chip.
- The white **ring marker** tracks the current color; the meridian guide shows
  its hue plane.
- **Picker tab:** L*/C*/h° sliders with live perceptual gradient rails, editable
  HEX field, copy-to-clipboard, and WCAG contrast readouts vs white/black.
- **Harmonies tab:** complementary / analogous / triadic / split / tetradic
  schemes derived in LCh — click any swatch to load it, or add the whole set.
- **Gradients Lab tab:** perceptual gradients between the picked color (End A)
  and the sphere's front-center crosshair color (End B). A resolution slider
  steps the discrete strip through 3 → 4 → 8 → … → 1024 in-between colors
  (low blocky resolution to high), alongside a resolution-free smooth sweep
  bar. Interpolation runs in CIELAB with per-step gamut mapping; both ends
  have their own L*/C*/h° sliders, End B re-targets live as you rotate the
  sphere, and gradients can be saved into the palette.
  A crosshair marks the front-center sample point on the sphere.
- **Palette bar:** collect swatches, click to reselect, copy the whole palette
  as CSS custom properties.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build & preview:

```bash
npm run build
npm run preview
```

Typecheck: `npm run typecheck`

## Published demo

Every push to `main` is compiled by GitHub Actions and published to GitHub
Pages automatically (see `.github/workflows/deploy-pages.yml`). The live site
is served at:

    https://jaborgan.github.io/color-sphere-explorer/

The demo is fully client-side — visitors only need the link, no installs.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS v4 · Zustand · Radix UI
(slider/tabs/toast/tooltip) · Framer Motion · lucide-react
