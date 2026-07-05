import { Icon } from "./Icon.jsx";

export function LatestVideoCard({ video }) {
  return (
    <section className="w-full" aria-labelledby="latest-video-title">
      <p className="mb-3 pl-2 text-sm font-semibold text-text-muted">{video.eyebrow}</p>
      <article className="glass-panel glow-hover overflow-hidden rounded-[24px]">
        <a href={video.url} target="_blank" rel="noopener noreferrer" className="group block">
          <div className="relative aspect-video overflow-hidden">
            <img
              src={video.thumbnail || "/assets/video-thumbnail.svg"}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.src = "/assets/video-thumbnail.svg";
              }}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-glow backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-primary-strong">
              <Icon name="Play" className="h-7 w-7 fill-current" strokeWidth={2.5} />
            </span>
          </div>
        </a>
        <div className="space-y-4 p-5">
          <h2 id="latest-video-title" className="text-base font-bold leading-6 text-text-main">
            {video.title || "Latest YouTube Video"}
          </h2>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-strong to-primary px-5 py-3 text-sm font-bold text-white shadow-soft-glow transition duration-300 hover:-translate-y-0.5 hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-primary/60 sm:w-auto"
          >
            Watch Now
            <Icon name="ArrowUpRight" className="h-4 w-4" />
          </a>
        </div>
      </article>
    </section>
  );
}
