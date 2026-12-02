"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

interface FilmPlayerProps {
  id: string;
  src720: string;
  src480: string;
  poster: string;
  ariaLabel: string;
  eager?: boolean;
  trackCompleteName?: string;
}

interface NetworkInfo {
  saveData?: boolean;
  effectiveType?: string;
}

export function FilmPlayer({
  id,
  src720,
  src480,
  poster,
  ariaLabel,
  eager = false,
  trackCompleteName,
}: FilmPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const conn = (navigator as Navigator & { connection?: NetworkInfo })
      .connection;
    const lite = Boolean(
      conn && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType ?? "")),
    );

    if (reduced || lite) {
      v.preload = "none";
      v.pause();
      v.removeAttribute("autoplay");
      v.querySelectorAll("source").forEach((s) => s.removeAttribute("src"));
      try {
        v.load();
      } catch {
        // Ignore
      }
      return;
    }

    v.muted = true;
    v.playsInline = true;

    const onEnded = () => {
      if (trackCompleteName) {
        track(trackCompleteName, { film: trackCompleteName });
      }
    };
    if (trackCompleteName) {
      v.addEventListener("ended", onEnded, { once: true });
    }

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              if (v.preload === "none") {
                v.preload = "auto";
                try {
                  v.load();
                } catch {
                  // Ignore
                }
              }
              v.play().catch(() => {});
            } else {
              try {
                v.pause();
              } catch {
                // Ignore
              }
            }
          }
        },
        { threshold: 0.15 },
      );
      io.observe(v);
    } else {
      v.play().catch(() => {});
    }

    const onTouchStart = () => {
      const rect = v.getBoundingClientRect();
      if (v.paused && rect.bottom > 0 && rect.top < window.innerHeight) {
        v.play().catch(() => {});
      }
    };
    window.addEventListener("touchstart", onTouchStart, {
      passive: true,
      once: true,
    });

    return () => {
      io?.disconnect();
      window.removeEventListener("touchstart", onTouchStart);
      if (trackCompleteName) {
        v.removeEventListener("ended", onEnded);
      }
    };
  }, [trackCompleteName]);

  return (
    <div
      id={id}
      className="absolute inset-0 max-[900px]:relative max-[900px]:inset-auto max-[900px]:h-[62svh] max-[900px]:min-h-[340px] max-[760px]:h-[56svh] max-[760px]:min-h-[300px] overflow-hidden bg-film-bg"
    >
      <video
        ref={videoRef}
        autoPlay={eager}
        muted
        loop
        playsInline
        preload={eager ? "auto" : "none"}
        poster={poster}
        aria-label={ariaLabel}
        tabIndex={-1}
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src={src720} type="video/mp4" media="(min-width: 761px)" />
        <source src={src480} type="video/mp4" />
      </video>
    </div>
  );
}
