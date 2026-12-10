# Color Sphere Explorer

A perceptually accurate color selection interface for live demos. Colors are
specified and manipulated in the CIELCH (CIELAB L*, C*, h°) space and converted
to sRGB entirely in JS — no color libraries. Typography is served from Google
Fonts: **Syne Mono** for headers and tab names, **Turret Road** for all other
body, paragraph, and explanation text.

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
  bar — both bars are rendered **large and full-width inside the sphere
  window**, and clicking any step selects (and rotates the sphere to) that
  color. Both ends have their own L*/C*/h° sliders, End B re-targets live as
  you rotate the sphere (with a Linked/Manual toggle), and gradients can be
  saved into the palette. A crosshair marks the front-center sample point.
  - **Interpolation model switch (top bar, persistent):** HSL (linear 360°
    hue interpolation), CIELAB, or OKLCH — available from any tab and applied
    to the gradient bars everywhere.
  - **Random gradient button** rolls a random step count (3–1024), two random
    in-gamut colors, moves the resolution slider, and smoothly flies the
    sphere so End A lands at the crosshair.
  - **Interpolation modes:** toggle between Traditional (HSL — linear 360°
    hue interpolation), CIELAB, and OKLCH. CIELAB/OKLCH midpoints stay
    perceptually even; HSL shows the classic washed-out hue-sweep behavior
    for comparison.
  - **End B link toggle:** End B follows the sphere crosshair by default;
    unlink it to keep a manual End B while you rotate the sphere.
  - **Random gradient button:** rolls a random step count (3–1024), picks
    two random colors inside the gamut, sets the resolution slider, and
    smoothly flies the sphere so End A lands at the crosshair.
- **HTML COLOR NAME tab:** shows the closest CSS color name for the current
  color instead of a hex code, plus every named swatch in that color's
  family (limegreen, firebrick, …) and the 16 perceptually nearest named
  colors. Clicking a name rotates the sphere so that color centers at the
  crosshair. While this tab is active, a field of floating word associations
  (flowers, animals, emotions tied to the color family) fades into view
  **behind the sphere only**, drifts slowly in different directions with a
  luminous glow, and re-tunes with a glitch transition every time a new color
  is selected — each selection scatters a fresh random word set drawn from the
  closest names, family associations, and seven extra categories: nature,
  environments, feelings, objects, abstract concepts, foods, and flavors. The
  generated word set can be exported as **.txt** or **.json**.
- **Theme editor tab:** pick a color by clicking the sphere and assign it to
  the usual HTML roles — h1, h2, h3, paragraph, background, window border — to
  live-edit the theme of the entire application. The theme persists across all
  tabs. You can also apply the saved palette group or any saved gradient group
  as a full theme (colors are auto-assigned by lightness/chroma), and reset to
  the standard display at any time.
- **Auto-rotate on selection:** selecting a color anywhere (palette swatches,
  harmony swatches, gradient steps, named colors, or committing a hex value)
  smoothly flies the sphere so that color centers at the crosshair.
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
