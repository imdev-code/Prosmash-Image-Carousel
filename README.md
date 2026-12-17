# Prosmash Image Carousel

A fullscreen, auto-playing image carousel for Prosmash digital signage. It is
built with Astro, React, and SplideJS. Carousel content and settings are
configured in [`src/config/settings.json`](src/config/settings.json); images are
served from `public/images/`, and videos can be local or hosted on YouTube or
Vimeo using Plyr.

## Requirements and local development

- Node.js 22.23.4 or newer
- npm 9.6.5 or newer

```bash
npm install
npm run dev
```

The development server is available at `http://localhost:4321`.

Run the production checks and build with:

```bash
npm run build
npm run preview
```

`npm run build` runs `astro check` and generates the static site in `dist/`.
`npm run preview` serves that build locally.

## Current sites

The root URL shows the default carousel. Each entry under `sites` generates
another URL:

| URL | Site |
| --- | --- |
| `/` | Default carousel |
| `/makati/` | Prosmash Makati |
| `/alabang/` | Prosmash Alabang |

The default carousel currently includes the free intro to padel, pro shop,
bring-your-laptop, coaching rates, and both location package images. Makati and
Alabang each use their own location-specific full-package image, along with
shared promotional images. Alabang also overrides the carousel interval and
speed; its captions are disabled. The current global display settings fill the
screen (`imageFit: "fill"`) and hide navigation and captions.

## Updating images

1. Add the image file to `public/images/`. Location-specific assets can go in
   `public/images/makati/` or `public/images/alabang/`; folders are just for
   organization.
2. Add or update an entry in the appropriate `images` array in
   `src/config/settings.json`:

   ```json
   {
     "src": "/images/makati/new-promo.png",
     "alt": "Short description of the image",
     "caption": "Optional caption"
   }
   ```

   Use a root-relative URL beginning with `/images/`—do not include `public` in
   the URL. The order of entries is the order in which the slides appear.
   `alt` text is used as the image's accessible description. A `caption` is
   shown only when `display.showCaptions` is enabled. The current display is
   16:9 and uses `imageFit: "fill"`, so use 16:9 source images to avoid
   stretching.
3. Run `npm run dev` to check the relevant page, then run `npm run build` before
   submitting the change.

Use the top-level `images` array to change `/`. To change a location carousel,
edit `sites.makati.images` or `sites.alabang.images`. Adding an image to one
array does not automatically add it to the other arrays.

## Adding video slides

Add a video entry to the same `images` array used for slides. For a local video,
put a browser-compatible file (MP4/H.264 recommended) in `public/video/` and
use its public URL:

```json
{
  "type": "video",
  "src": "/video/club-intro.mp4",
  "alt": "Introduction to the club"
}
```

For hosted videos, set `src` to a YouTube or Vimeo URL instead, for example
`"https://youtu.be/VIDEO_ID"` or `"https://vimeo.com/VIDEO_ID"`. Keep `type` set
to `"video"` for all three sources. Add the entry to the default or site-specific
array where it should appear; its position in that array determines its position
in the carousel. You can also add a `caption` as with image slides.

Plyr attempts to autoplay each active video with sound. The carousel timer
pauses for the duration of a video and advances to the next slide when playback
ends. A playback error is logged and advances to the next slide. If a carousel
has videos and uses Splide's `loop` type, it uses rewind at the end instead, so
video slides are not shown as uninitialized loop clones.

Sound-on autoplay depends on the browser's autoplay policy. For unattended
Chromium signage that must autoplay with sound, launch Chrome with
`--autoplay-policy=no-user-gesture-required`; browsers that block it require a
user interaction before audio playback. Plyr's controls remain available to
start playback manually or mute the video.

## Adding a site

Add a folder under `public/images/` if the new site's images should be kept
separate, then add a site entry under `sites` in
`src/config/settings.json`:

```json
{
  "sites": {
    "cebu": {
      "title": "Prosmash Cebu",
      "images": [
        {
          "src": "/images/cebu/welcome.png",
          "alt": "Welcome to Prosmash Cebu"
        }
      ]
    }
  }
}
```

This is an example of the `sites` section only; merge the `cebu` entry into the
existing `sites` object rather than replacing the rest of the settings file.
Use a unique site id made of letters, numbers, underscores, or hyphens; it
becomes the URL path (`/cebu/`). IDs cannot be `images`, `_astro`, or `favicon`.
Every site needs its own `images` array. Its optional `carousel` and `display`
settings override the corresponding top-level settings; omitted options use
the shared settings and defaults.

Site pages are generated at build time, so adding or removing a site requires
another build and deployment. In local development, the new route is available
after Astro reloads the settings.

## Settings

The top-level `carousel` section is passed to SplideJS. It currently loops
through slides, autoplays every 5 seconds, and has arrows, pagination, and drag
disabled. See the [Splide options reference](https://splidejs.com/guides/options/)
for other carousel options.

The top-level `display` section controls presentation:

| Option | Current value | Purpose |
| --- | --- | --- |
| `fullscreen` | `true` | Enables the fullscreen button and keyboard/touch controls. |
| `aspectRatio` | `"16:9"` | Sets image dimensions to reserve space and prevent layout shifts. |
| `imageFit` | `"fill"` | CSS `object-fit` behavior: `cover`, `contain`, `fill`, `none`, or `scale-down`. |
| `imagePosition` | `"center"` | CSS image position, for example `"50% 20%"`. |
| `showCaptions` | `false` | Displays slide captions when enabled. |
| `showNavigation` | `false` | Master switch for arrows and pagination. |

Omitted settings use defaults from `src/lib/config.ts`. That file also validates
settings and reports invalid values in the browser console.

## Deployment (GitHub and Vercel)

The production site is deployed by Vercel from this GitHub repository. Normal
content updates do not need a separate hosting upload:

1. Make and test the change locally. Confirm `npm run build` succeeds.
2. Commit the changes and push a branch to GitHub; open a pull request if that
   is the team's review process.
3. Vercel can create a Preview Deployment for a pushed branch or pull request,
   depending on project settings. Check the preview, including `/`, `/makati/`,
   and `/alabang/` (and any newly added site route).
4. Merge or push to the repository's configured **Production Branch**. Vercel
   builds and deploys that revision to the production domain.

For a Vercel project not yet connected, import this GitHub repository in Vercel
and use the Astro framework preset. The build command is `npm run build` and
the output directory is `dist` (Astro's default). Use a Node.js version
compatible with the project dependencies. No environment variables are
currently required. If Vercel's Git integration or deployment settings change,
check the project's Settings before deploying.

## Fullscreen behavior

Browsers require a user gesture before entering fullscreen. When fullscreen is
enabled, the first click or tap enters fullscreen; the bottom-right control and
the **F** key can also toggle it. The control fades when idle and reappears on
mouse movement or keyboard focus. For unattended screens, browser kiosk mode
can avoid the initial gesture requirement.

## Project layout

```text
public/images/                    Carousel images
src/config/settings.json          Site content and settings
src/lib/config.ts                 Settings types, defaults, and validation
src/components/ImageCarousel.tsx  React carousel island
src/components/PlyrVideo.tsx      Plyr video player for carousel slides
src/components/FullscreenControl.tsx
src/lib/fullscreen.ts             Fullscreen API helper
src/layouts/Layout.astro           Shared HTML shell and first-image preload
src/pages/index.astro             Default page (/)
src/pages/[site].astro            Generated site pages (/<site>/)
src/styles/global.css             Global and Splide styles
```
