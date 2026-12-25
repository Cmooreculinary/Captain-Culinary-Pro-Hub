import { useEffect, useRef } from "react";

import { media } from "../media";

const views = {
  hero: { video: media.capHeroVideo, poster: media.capHero },
  face: { video: media.capFaceVideo, poster: media.capFace },
} as const;

// Short replies would otherwise stop him before he has visibly moved.
const settleMs = 3000;

/**
 * Captain Culinary himself. He has no mouth: he answers by moving his head and
 * eyes, never by lip-sync. While `gesturing` is false he holds still.
 */
export function Cap({
  view,
  gesturing,
  label,
  className = "",
}: {
  view: keyof typeof views;
  gesturing: boolean;
  label?: string;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const apply = () => {
      window.clearTimeout(timer);
      if (reducedMotion.matches) {
        video.pause();
      } else if (gesturing) {
        // A blocked autoplay leaves the still image in place.
        void video.play().catch(() => undefined);
      } else {
        timer = window.setTimeout(() => video.pause(), settleMs);
      }
    };

    apply();
    reducedMotion.addEventListener("change", apply);
    return () => {
      window.clearTimeout(timer);
      reducedMotion.removeEventListener("change", apply);
    };
  }, [gesturing]);

  return (
    <video
      ref={videoRef}
      src={views[view].video}
      poster={views[view].poster}
      className={`object-cover ${className}`}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload={view === "hero" ? "metadata" : "auto"}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
