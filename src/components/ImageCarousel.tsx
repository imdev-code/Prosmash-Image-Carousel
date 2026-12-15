import { useEffect, useMemo, useRef } from "react";
import { Splide, SplideSlide } from "@splidejs/react-splide";
import "@splidejs/splide/css";
import rawSettings from "../config/settings.json";
import { normalizeSettings } from "../lib/config";
import FullscreenControl from "./FullscreenControl";

interface ImageCarouselProps {
  /** Defaults to src/config/settings.json. Any object with the same shape works. */
  settings?: unknown;
  /** Key under "sites" in settings.json. Omit to show the default (top-level) images. */
  siteId?: string;
}

export default function ImageCarousel({
  settings = rawSettings,
  siteId,
}: ImageCarouselProps) {
  const { carousel, display, imageSize, images, warnings } = useMemo(
    () => normalizeSettings(settings, siteId),
    [settings, siteId],
  );
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    warnings.forEach((message) => console.warn(`[ImageCarousel] ${message}`));
  }, [warnings]);

  // Image "error" events don't bubble, so listen in the capture phase. This
  // also covers the clone slides Splide creates in loop mode, which are plain
  // DOM copies that React knows nothing about.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onError = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement) || target.dataset.failed)
        return;
      target.dataset.failed = "true";
      console.warn(
        `[ImageCarousel] Image failed to load: ${target.getAttribute("src") ?? ""}`,
      );
    };
    root.addEventListener("error", onError, true);
    return () => root.removeEventListener("error", onError, true);
  }, []);

  if (images.length === 0) {
    return (
      <div className="grid h-full w-full place-items-center bg-neutral-950 p-8 text-center text-neutral-400">
        <p className="text-[clamp(1rem,1.6vw,2rem)]">
          No images to show. Add entries to{" "}
          <code className="text-neutral-200">images</code> in
          src/config/settings.json{siteId ? ` (site "${siteId}")` : ""}.
        </p>
      </div>
    );
  }

  const useSplideLazy = Boolean(carousel.lazyLoad);
  const hasPagination = Boolean(carousel.pagination);

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden bg-neutral-950"
    >
      <Splide
        options={carousel}
        aria-label="Image carousel"
        className="carousel h-full w-full"
      >
        {images.map((image, index) => {
          const isFirst = index === 0;
          // The first image always loads immediately; the rest are deferred
          // either by Splide's lazyLoad option or by the browser.
          const deferWithSplide = useSplideLazy && !isFirst;
          const sourceProps = deferWithSplide
            ? { "data-splide-lazy": image.src }
            : {
                src: image.src,
                loading: isFirst ? ("eager" as const) : ("lazy" as const),
              };

          return (
            <SplideSlide key={`${index}-${image.src}`}>
              <div className="relative h-full w-full overflow-hidden bg-neutral-900">
                <img
                  {...sourceProps}
                  alt={image.alt}
                  width={imageSize.width}
                  height={imageSize.height}
                  decoding="async"
                  draggable={false}
                  fetchPriority={isFirst ? "high" : undefined}
                  className="block h-full w-full select-none"
                  style={{
                    objectFit: display.imageFit,
                    objectPosition: display.imagePosition,
                  }}
                />
                {display.showCaptions && image.caption && (
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 right-0 z-10 bg-linear-to-t from-black/75 to-transparent px-[4vw] pt-[10vh] ${
                      hasPagination ? "pb-[9vh]" : "pb-[4vh]"
                    }`}
                  >
                    <p className="text-[clamp(1rem,2.4vw,3.5rem)] font-medium leading-tight text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.6)]">
                      {image.caption}
                    </p>
                  </div>
                )}
              </div>
            </SplideSlide>
          );
        })}
      </Splide>

      {display.fullscreen && <FullscreenControl />}
    </div>
  );
}
