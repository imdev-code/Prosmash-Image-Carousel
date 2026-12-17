import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Options, Splide as SplideInstance } from "@splidejs/splide";
import { Splide, SplideSlide } from "@splidejs/react-splide";
import "@splidejs/splide/css";
import "plyr/dist/plyr.css";
import rawSettings from "../config/settings.json";
import { normalizeSettings } from "../lib/config";
import FullscreenControl from "./FullscreenControl";
import PlyrVideo from "./PlyrVideo";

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
  const splideRef = useRef<Splide | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasVideos = images.some((slide) => slide.type === "video");
  const splideOptions = useMemo<Options>(() => {
    if (hasVideos && carousel.type === "loop") {
      return { ...carousel, type: "slide", rewind: true };
    }
    return carousel;
  }, [carousel, hasVideos]);

  useEffect(() => {
    warnings.forEach((message) => console.warn(`[ImageCarousel] ${message}`));
  }, [warnings]);

  const updateActiveSlide = useCallback(
    (splide: SplideInstance, index: number) => {
      setActiveIndex(index);
      if (!carousel.autoplay) return;

      const autoplay = splide.Components.Autoplay;
      if (images[index]?.type === "video") autoplay.pause();
      else autoplay.play();
    },
    [carousel.autoplay, images],
  );

  const handleMounted = useCallback(
    (splide: SplideInstance) => updateActiveSlide(splide, splide.index),
    [updateActiveSlide],
  );

  const handleMoved = useCallback(
    (splide: SplideInstance, newIndex: number) =>
      updateActiveSlide(splide, newIndex),
    [updateActiveSlide],
  );

  const handleVideoEnded = useCallback(() => {
    splideRef.current?.splide?.go(">");
  }, []);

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
        ref={splideRef}
        options={splideOptions}
        onMounted={handleMounted}
        onMoved={handleMoved}
        aria-label="Image carousel"
        className="carousel h-full w-full"
      >
        {images.map((slide, index) => {
          const isFirst = index === 0;

          return (
            <SplideSlide key={`${index}-${slide.src}`}>
              <div className="relative h-full w-full overflow-hidden bg-neutral-900">
                {slide.type === "image" ? (
                  <img
                    {...(useSplideLazy && !isFirst
                      ? { "data-splide-lazy": slide.src }
                      : {
                          src: slide.src,
                          loading: isFirst ? ("eager" as const) : ("lazy" as const),
                        })}
                    alt={slide.alt}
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
                ) : (
                  <PlyrVideo
                    video={slide}
                    active={activeIndex === index}
                    onEnded={handleVideoEnded}
                  />
                )}
                {display.showCaptions && slide.caption && (
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 right-0 z-10 bg-linear-to-t from-black/75 to-transparent px-[4vw] pt-[10vh] ${
                      hasPagination ? "pb-[9vh]" : "pb-[4vh]"
                    }`}
                  >
                    <p className="text-[clamp(1rem,2.4vw,3.5rem)] font-medium leading-tight text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.6)]">
                      {slide.caption}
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
