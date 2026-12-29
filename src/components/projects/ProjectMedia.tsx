import { useEffect, useRef } from "react";
import type { ProjectMedia as Media } from "../../lib/projects";
import { liveQuery } from "../../lib/motion";
import { Picture } from "../Picture";
import { keyOf, sizeOf } from "./slides";

type Props = { media: Media; alt: string; sizes: string; eager?: boolean };

/** A photo or a video of a project, always in its own shape: nothing is cut off. */
export function ProjectMedia({ media, alt, sizes, eager }: Props) {
  const key = keyOf(media);
  if (media.type === "video") return <Clip src={media.src} poster={`/images/web/${key}.webp`} />;
  const [width] = sizeOf(media);
  return (
    <Picture
      name={`web/${key}`}
      widths={[Math.min(800, width), Math.min(1600, width)]}
      sizes={sizes}
      alt={alt}
      eager={eager}
    />
  );
}

/** Loads and plays only while it is on the screen. Without animations it waits for a click. */
function Clip({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current!;
    const live = liveQuery();
    let seen = false;
    const update = () => {
      video.controls = !live.matches;
      if (seen && live.matches) video.play().catch(() => (video.controls = true));
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    live.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      live.removeEventListener("change", update);
    };
  }, []);

  return <video ref={ref} src={src} poster={poster} preload="none" muted loop playsInline />;
}
