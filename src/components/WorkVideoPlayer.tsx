import type { WorkVideo } from "@/content/types";

/**
 * Video de un proyecto alojado en public/work/<slug>/. preload="none": hasta el
 * play solo baja la portada, así no pesa en la carga de la página.
 */
export function WorkVideoPlayer({ video, className = "" }: { video: WorkVideo; className?: string }) {
  return (
    <figure className={className}>
      <video
        controls
        playsInline
        preload="none"
        poster={video.poster}
        width={video.width}
        height={video.height}
        className="border-rule bg-surface aspect-video h-auto w-full rounded-xl border"
      >
        <source src={video.src} type="video/mp4" />
      </video>
      {video.caption && <figcaption className="text-graphite mt-3 max-w-3xl text-sm">{video.caption}</figcaption>}
    </figure>
  );
}
