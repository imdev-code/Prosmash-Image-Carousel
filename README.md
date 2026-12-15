# Astro Image Carousel

A fullscreen, auto-playing image carousel for digital signage and presentation
displays, built with **Astro**, a **React island**, **Tailwind CSS v4** and
**SplideJS**. Everything is controlled from one file: `src/config/settings.json`.

## Requirements

- Node.js 22.23.4 or newer
- npm 9.6.5 or newer

## Quick start

```bash
npm install
npm run dev       # http://localhost:4321
```

Production build:

```bash
npm run build     # type-checks, then writes static files to dist/
npm run preview   # serve dist/ locally
```

`dist/` is plain static output; host it on any web server or open it from a kiosk
machine's local server.

## Changing the content and behaviour

Edit `src/config/settings.json` only. No component or page changes are needed.

| Section    | What it controls                                                                    |
| ---------- | ----------------------------------------------------------------------------------- |
| `carousel` | Passed straight to SplideJS. Any [Splide option](https://splidejs.com/guides/options/) works, including `breakpoints`. |
| `display`  | Page-level presentation (below).                                                    |
| `images`   | The slides: `src`, optional `alt`, optional `caption`.                              |

Options you leave out fall back to the defaults in `src/lib/config.ts`.

### `display` options

| Option           | Default   | Meaning                                                                                       |
| ---------------- | --------- | --------------------------------------------------------------------------------------------- |
| `fullscreen`     | `true`    | Offer browser fullscreen (see below).                                                         |
| `aspectRatio`    | `"16:9"`  | Ratio used for the images' `width`/`height` attributes (reserves space, prevents layout shift). |
| `imageFit`       | `"cover"` | `cover`, `contain`, `fill`, `none` or `scale-down`. Use `cover` to fill the screen without distortion. |
| `imagePosition`  | `"center"`| Any CSS `object-position`, e.g. `"50% 20%"`.                                                  |
| `showCaptions`   | `false`   | Show each image's `caption` over the bottom of the slide.                                     |
| `showNavigation` | `true`    | Master switch for arrows and pagination. When `false` they are hidden even if `carousel.arrows` or `carousel.pagination` is `true`. |

To show arrows or dots, set `display.showNavigation` to `true` **and**
`carousel.arrows` / `carousel.pagination` to `true`.

### Adding images

Put files in `public/images/` and reference them as `/images/your-file.jpg`.
The three included `slide-*.jpg` files are 1920 × 1080 placeholders; replace them
or point `images` at your own. For best quality on 4K screens use 3840 × 2160 source images.

Invalid entries (missing `src`, wrong types, bad option values) are skipped or
replaced with defaults, and a warning is written to the browser console. If no
valid images remain, the page shows a short message instead of an empty screen.
An image that fails to load leaves a dark slide and the carousel keeps playing.

## Multiple sites

Each site has its own images and its own URL, so different screens can show
different content from the same build. Add sites under `sites` in `settings.json`:

```json
{
  "carousel": { "interval": 5000 },
  "display": { "showCaptions": false },
  "images": [ { "src": "/images/slide-1.jpg" } ],

  "sites": {
    "site-a": {
      "title": "Site A",
      "images": [ { "src": "/images/site-a/slide-1.jpg", "caption": "Welcome" } ]
    },
    "site-b": {
      "carousel": { "interval": 8000, "type": "fade" },
      "display": { "showCaptions": true },
      "images": [ { "src": "/images/site-b/slide-1.jpg", "caption": "Today" } ]
    }
  }
}
```

| URL         | Shows                                         |
| ----------- | --------------------------------------------- |
| `/`         | The default site: the top-level `images`      |
| `/site-a/`  | `sites["site-a"].images`                      |
| `/site-b/`  | `sites["site-b"].images`                      |

- Top-level `carousel` and `display` are shared defaults. A site's own `carousel`
  or `display` overrides them option by option (a site's `breakpoints` replaces the shared one).
- A site id becomes the URL, so use letters, numbers, `-` or `_` (not `images`, `_astro` or `favicon`).
- Put each site's files in its own folder, e.g. `public/images/site-a/`.
- Adding or removing a site needs a rebuild (`npm run build`) because each site is
  generated as its own page. In `npm run dev` it updates on save.
- Open the matching URL on each screen, e.g. `chrome --kiosk http://host/site-a/`.
- To use only sites, leave the top-level `images` empty; `/` will then show a
  short "no images" message.

## Fullscreen

Browsers only allow fullscreen after a user gesture, so it can't start by itself
at page load. With `display.fullscreen: true`:

- The **first click or tap anywhere** enters fullscreen.
- A small button in the bottom-right corner also enters fullscreen. It fades out
  after a few seconds of inactivity, reappears on mouse movement or keyboard
  focus, and disappears while fullscreen is active.
- Pressing **F** toggles fullscreen.
- If the user exits (for example with Esc), the button returns so fullscreen can be re-entered.

If fullscreen is unsupported or blocked, the carousel still plays normally.
For unattended signage, launching the browser in kiosk mode (for example
`chrome --kiosk http://localhost:4321`) avoids the gesture requirement entirely.

## Project layout

```text
public/images/            slide images (placeholders included, one folder per site)
src/config/settings.json  the single source of truth
src/lib/config.ts         types, defaults and validation for settings.json
src/lib/fullscreen.ts     Fullscreen API hook (with webkit fallback)
src/components/ImageCarousel.tsx     React island wrapping SplideJS
src/components/FullscreenControl.tsx fullscreen button and shortcuts
src/layouts/Layout.astro  bare HTML shell, preloads the first slide
src/pages/index.astro     default site page; hydrates the island with client:load
src/pages/[site].astro    one page per entry in settings.json "sites"
src/styles/global.css     Tailwind import plus full-viewport and Splide rules
```

## Notes

- Image paths such as `/images/slide-1.jpg` are root-relative. If you host the site
  in a subfolder, set `base` in `astro.config.mjs` and prefix the paths in `settings.json`.
- `src/env.d.ts` contains a small type declaration for `@splidejs/react-splide`,
  whose bundled types can't be resolved through its package `exports` map.
- The first image loads eagerly with high priority and is preloaded in `<head>`;
  the others use Splide's `lazyLoad` (or native lazy loading if `lazyLoad` is `false`).
