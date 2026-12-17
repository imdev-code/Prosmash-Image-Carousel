import type { Options } from '@splidejs/splide';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface CarouselImage {
  type: 'image';
  src: string;
  alt: string;
  caption?: string;
}

export type VideoSource =
  | { provider: 'html5'; src: string }
  | { provider: 'youtube' | 'vimeo'; id: string };

export interface CarouselVideo {
  type: 'video';
  src: string;
  source: VideoSource;
  alt: string;
  caption?: string;
}

export type CarouselSlide = CarouselImage | CarouselVideo;

export type ImageFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';

export interface DisplaySettings {
  /** Offer browser fullscreen (button, first click/tap, and the "F" key). */
  fullscreen: boolean;
  /** Intrinsic ratio used for image width/height attributes, e.g. "16:9". */
  aspectRatio: string;
  imageFit: ImageFit;
  /** Any CSS object-position value, e.g. "center" or "50% 20%". */
  imagePosition: string;
  showCaptions: boolean;
  /** Master switch: when false, arrows and pagination are always hidden. */
  showNavigation: boolean;
}

export interface ResolvedSettings {
  /** Passed straight to SplideJS. */
  carousel: Options;
  display: DisplaySettings;
  /** Width/height attributes derived from display.aspectRatio. */
  imageSize: { width: number; height: number };
  images: CarouselSlide[];
  /** Optional page title for the site. */
  title?: string;
  /** Human-readable notes about anything invalid that was ignored. */
  warnings: string[];
}

/* ------------------------------------------------------------------ */
/* Defaults (used only for options omitted from settings.json)         */
/* ------------------------------------------------------------------ */

const DEFAULT_CAROUSEL: Options = {
  type: 'loop',
  autoplay: true,
  interval: 5000,
  speed: 800,
  pauseOnHover: false,
  pauseOnFocus: false,
  arrows: false,
  pagination: false,
  perPage: 1,
  perMove: 1,
  gap: 0,
  rewind: false,
  drag: false,
  keyboard: false,
  lazyLoad: 'nearby',
};

const DEFAULT_DISPLAY: DisplaySettings = {
  fullscreen: true,
  aspectRatio: '16:9',
  imageFit: 'cover',
  imagePosition: 'center',
  showCaptions: false,
  showNavigation: true,
};

const IMAGE_FITS: readonly ImageFit[] = ['cover', 'contain', 'fill', 'none', 'scale-down'];
const IMAGE_BASE_WIDTH = 1920;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

function parseAspectRatio(value: string): { width: number; height: number } | null {
  const match = /^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/.exec(value.trim());
  if (!match) return null;
  const w = Number(match[1]);
  const h = Number(match[2]);
  if (!(w > 0) || !(h > 0)) return null;
  return { width: w, height: h };
}

/* ------------------------------------------------------------------ */
/* Section resolvers                                                   */
/* ------------------------------------------------------------------ */

function resolveDisplay(input: unknown, warnings: string[]): DisplaySettings {
  const raw = isRecord(input) ? input : {};
  if (input !== undefined && !isRecord(input)) {
    warnings.push('"display" must be an object; using defaults.');
  }

  const bool = (key: 'fullscreen' | 'showCaptions' | 'showNavigation'): boolean => {
    const v = raw[key];
    if (v === undefined) return DEFAULT_DISPLAY[key];
    if (typeof v === 'boolean') return v;
    warnings.push(`display.${key} must be true or false; using ${DEFAULT_DISPLAY[key]}.`);
    return DEFAULT_DISPLAY[key];
  };

  let aspectRatio = DEFAULT_DISPLAY.aspectRatio;
  if (raw.aspectRatio !== undefined) {
    if (isNonEmptyString(raw.aspectRatio) && parseAspectRatio(raw.aspectRatio)) {
      aspectRatio = raw.aspectRatio.trim();
    } else {
      warnings.push(`display.aspectRatio must look like "16:9"; using "${aspectRatio}".`);
    }
  }

  let imageFit = DEFAULT_DISPLAY.imageFit;
  if (raw.imageFit !== undefined) {
    if (IMAGE_FITS.includes(raw.imageFit as ImageFit)) {
      imageFit = raw.imageFit as ImageFit;
    } else {
      warnings.push(`display.imageFit must be one of ${IMAGE_FITS.join(', ')}; using "${imageFit}".`);
    }
  }

  let imagePosition = DEFAULT_DISPLAY.imagePosition;
  if (raw.imagePosition !== undefined) {
    if (isNonEmptyString(raw.imagePosition) && /^[a-z0-9%.\s-]{1,40}$/i.test(raw.imagePosition)) {
      imagePosition = raw.imagePosition.trim();
    } else {
      warnings.push(`display.imagePosition is not a valid position; using "${imagePosition}".`);
    }
  }

  return {
    fullscreen: bool('fullscreen'),
    aspectRatio,
    imageFit,
    imagePosition,
    showCaptions: bool('showCaptions'),
    showNavigation: bool('showNavigation'),
  };
}

function resolveCarousel(input: unknown, display: DisplaySettings, warnings: string[]): Options {
  const user: Record<string, unknown> = isRecord(input) ? { ...input } : {};
  if (input !== undefined && !isRecord(input)) {
    warnings.push('"carousel" must be an object; using defaults.');
  }

  // Guard the numeric options that would otherwise stall or break autoplay.
  for (const key of ['interval', 'speed'] as const) {
    if (key in user && !(typeof user[key] === 'number' && (user[key] as number) > 0)) {
      warnings.push(`carousel.${key} must be a positive number; using ${DEFAULT_CAROUSEL[key]}.`);
      delete user[key];
    }
  }

  if ('breakpoints' in user && !isRecord(user.breakpoints)) {
    warnings.push('carousel.breakpoints must be an object; ignoring it.');
    delete user.breakpoints;
  }

  const merged: Options = { ...DEFAULT_CAROUSEL, ...user } as Options;

  // showNavigation is the master switch for arrows and pagination,
  // including any per-breakpoint overrides.
  if (!display.showNavigation) {
    merged.arrows = false;
    merged.pagination = false;
    if (isRecord(merged.breakpoints)) {
      const cleaned: Record<string, Options> = {};
      for (const [width, value] of Object.entries(merged.breakpoints)) {
        if (!isRecord(value)) continue;
        const { arrows: _a, pagination: _p, ...rest } = value as Record<string, unknown>;
        cleaned[width] = rest as Options;
      }
      merged.breakpoints = cleaned;
    }
  }

  return merged;
}

function parseVideoSource(src: string): VideoSource | null {
  if (src.startsWith('/video/')) {
    return { provider: 'html5', src };
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
  if (hostname === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id && /^[\w-]+$/.test(id) ? { provider: 'youtube', id } : null;
  }

  if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(hostname)) {
    const pathMatch = /^\/(?:embed|shorts|live)\/([\w-]+)/.exec(url.pathname);
    const id = url.searchParams.get('v') ?? pathMatch?.[1];
    return id && /^[\w-]+$/.test(id) ? { provider: 'youtube', id } : null;
  }

  if (hostname === 'vimeo.com' || hostname === 'player.vimeo.com') {
    const id = url.pathname.split('/').filter(Boolean).find((part) => /^\d+$/.test(part));
    return id ? { provider: 'vimeo', id } : null;
  }

  return null;
}

function resolveImages(input: unknown, warnings: string[]): CarouselSlide[] {
  if (!Array.isArray(input)) {
    warnings.push('"images" must be an array; no slides to show.');
    return [];
  }

  const images: CarouselSlide[] = [];
  input.forEach((entry, index) => {
    const item = typeof entry === 'string' ? { src: entry } : entry;
    if (!isRecord(item) || !isNonEmptyString(item.src)) {
      warnings.push(`images[${index}] has no valid "src" and was skipped.`);
      return;
    }

    const src = item.src.trim();
    const caption = isNonEmptyString(item.caption) ? item.caption.trim() : undefined;
    const alt = typeof item.alt === 'string' ? item.alt : caption ?? `Slide ${index + 1}`;

    if (item.type === 'video') {
      const source = parseVideoSource(src);
      if (!source) {
        warnings.push(
          `images[${index}] has an unsupported video src; use a /video/ path or a YouTube/Vimeo URL.`,
        );
        return;
      }
      images.push({ type: 'video', src, source, alt, caption });
      return;
    }

    if (item.type !== undefined && item.type !== 'image') {
      warnings.push(`images[${index}].type must be "image" or "video"; the slide was skipped.`);
      return;
    }

    images.push({ type: 'image', src, alt, caption });
  });
  return images;
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/** Site ids become URL segments, so keep them simple and avoid folder names Astro/public already use. */
const SITE_ID_PATTERN = /^[a-z0-9][a-z0-9_-]*$/i;
const RESERVED_SITE_IDS = new Set(['images', '_astro', 'favicon']);

const isValidSiteId = (id: string) => SITE_ID_PATTERN.test(id) && !RESERVED_SITE_IDS.has(id.toLowerCase());

/** Shallow-merges a site's overrides onto the shared section; invalid overrides are passed on so they get reported. */
function mergeSection(shared: unknown, override: unknown): unknown {
  if (override === undefined) return shared;
  if (isRecord(shared) && isRecord(override)) return { ...shared, ...override };
  return override;
}

/** Ids of the sites defined under "sites" in settings.json (each is served at /<id>/). */
export function listSiteIds(raw: unknown): string[] {
  if (!isRecord(raw) || !isRecord(raw.sites)) return [];
  return Object.keys(raw.sites).filter((id) => isValidSiteId(id) && isRecord((raw.sites as Record<string, unknown>)[id]));
}

/**
 * Turns the raw contents of settings.json into safe, fully-populated settings.
 * Without a siteId this is the default site (top-level "images"). With a siteId
 * it is that site's images, with the site's optional "carousel"/"display"
 * overrides applied on top of the shared top-level ones.
 */
export function normalizeSettings(raw: unknown, siteId?: string): ResolvedSettings {
  const warnings: string[] = [];
  const root = isRecord(raw) ? raw : {};
  if (!isRecord(raw)) warnings.push('settings.json must contain a JSON object; using defaults.');

  let source: Record<string, unknown> = root;
  let title: string | undefined = isNonEmptyString(root.title) ? root.title.trim() : undefined;

  if (siteId !== undefined) {
    const sites = isRecord(root.sites) ? root.sites : {};
    const site = sites[siteId];
    if (isRecord(site)) {
      source = {
        carousel: mergeSection(root.carousel, site.carousel),
        display: mergeSection(root.display, site.display),
        images: site.images,
      };
      title = isNonEmptyString(site.title) ? site.title.trim() : undefined;
    } else {
      warnings.push(`Site "${siteId}" is not defined under "sites" in settings.json.`);
      source = { carousel: root.carousel, display: root.display, images: [] };
    }
  }

  const display = resolveDisplay(source.display, warnings);
  const carousel = resolveCarousel(source.carousel, display, warnings);
  const images = resolveImages(source.images, warnings);

  const ratio = parseAspectRatio(display.aspectRatio) ?? { width: 16, height: 9 };
  const imageSize = {
    width: IMAGE_BASE_WIDTH,
    height: Math.round((IMAGE_BASE_WIDTH * ratio.height) / ratio.width),
  };

  return { carousel, display, imageSize, images, title, warnings };
}
