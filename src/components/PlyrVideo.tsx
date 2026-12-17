import { useEffect, useRef } from "react";
import type { CarouselVideo } from "../lib/config";

interface PlyrVideoProps {
  video: CarouselVideo;
  active: boolean;
  onEnded: () => void;
}

export default function PlyrVideo({ video, active, onEnded }: PlyrVideoProps) {
  const targetRef = useRef<HTMLElement | null>(null);
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    if (!active || !targetRef.current) return;

    const target = targetRef.current;
    let cancelled = false;
    let disposePlayer: (() => void) | undefined;
    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      onEndedRef.current();
    };

    const initializePlayer = async () => {
      const { default: PlyrPlayer } = await import("plyr");
      if (cancelled) return;

      const player = new PlyrPlayer(target, {
        autoplay: true,
        muted: false,
        youtube: { noCookie: true },
      });
      const container = player.elements.container;
      if (!container) {
        player.destroy();
        throw new Error("Plyr did not create a player container.");
      }

      const handleEnded = () => complete();
      const handleError = () => {
        console.error(`[CarouselVideo] Playback failed: ${video.src}`);
        complete();
      };
      let playbackStarted = false;
      const startPlayback = () => {
        if (cancelled || playbackStarted) return;
        const playback = player.play();
        if (playback === null) return;
        playbackStarted = true;
        if (playback) {
          void playback.catch((error: unknown) => {
            console.warn(
              `[CarouselVideo] Autoplay with sound was blocked: ${video.src}`,
              error,
            );
          });
        }
      };

      container.addEventListener("ended", handleEnded, true);
      container.addEventListener("error", handleError, true);
      player.on("ready", startPlayback);
      player.on("timeupdate", startPlayback);
      disposePlayer = () => {
        container.removeEventListener("ended", handleEnded, true);
        container.removeEventListener("error", handleError, true);
        player.off("ready", startPlayback);
        player.off("timeupdate", startPlayback);
        player.destroy();
      };
    };

    void initializePlayer().catch((error: unknown) => {
      if (cancelled) return;
      console.error(
        `[CarouselVideo] Could not initialize playback: ${video.src}`,
        error,
      );
      complete();
    });

    return () => {
      cancelled = true;
      disposePlayer?.();
    };
  }, [active, video.src]);

  return (
    <div className="carousel-video relative h-full w-full bg-neutral-950">
      {video.source.provider === "html5" ? (
        <video
          ref={(element) => {
            targetRef.current = element;
          }}
          className="h-full w-full"
          src={active ? video.source.src : undefined}
          autoPlay={active}
          preload={active ? "auto" : "none"}
          playsInline
          aria-label={video.alt}
        />
      ) : (
        <div
          ref={(element) => {
            targetRef.current = element;
          }}
          data-plyr-provider={video.source.provider}
          data-plyr-embed-id={
            video.source.provider === "vimeo" ? video.src : video.source.id
          }
          aria-label={video.alt}
          title={video.alt}
        />
      )}
    </div>
  );
}
