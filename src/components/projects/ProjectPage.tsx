import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projectColours } from "../../lib/projectColours";
import { getProject, projects, type Project, type ProjectMedia } from "../../lib/projects";
import { openProject } from "./openProject";
import { ProjectMedia as Media } from "./ProjectMedia";
import { keyOf, lengthOf, ratioOf, slidesOf } from "./slides";

const shape = (media: ProjectMedia) => ({ "--ratio": ratioOf(media).toFixed(4) }) as CSSProperties;

/** Soft clouds of light in the colours of a project. */
function Fog({ colours, className = "" }: { colours: string[]; className?: string }) {
  return (
    <div className={`c-fog ${className}`} aria-hidden="true">
      <div>
        {colours.map((colour) => (
          <i key={colour} style={{ "--light": colour } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

/** The title with its photo between the words. */
function Name({ project, as: Tag }: { project: Project; as: "h1" | "h2" }) {
  const [first, ...others] = project.title.split(" ");
  const rest = others.join(" ");
  const hero = getHeroMedia(project);
  return (
    <Tag
      className="c-name"
      style={
        {
          "--ratio": ratioOf(hero).toFixed(4),
          "--letters": project.title.length,
          "--longest": Math.max(first.length, rest.length),
        } as CSSProperties
      }
    >
      <span className="c-first">{first}</span>{" "}
      <span className="c-slot" aria-hidden="true">
        {Tag === "h2" && <Media media={hero} alt="" sizes="(max-aspect-ratio: 1) 52vw, 16vw" />}
      </span>
      <span className="c-rest">{rest}</span>
    </Tag>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const project = getProject(slug) as Project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const hero = getHeroMedia(project);
  const root = useRef<HTMLElement>(null);
  const colours = projectColours[slug];
  const slides = slidesOf(getGalleryMedia(project, hero));
  const kind = project.category.split(" / ").join(", ");

  useEffect(() => openProject(root.current!), [slug]);

  return (
    <article
      ref={root}
      key={slug}
      className="c-page"
      style={
        {
          "--colour": project.dominantColor,
          "--ratio": ratioOf(hero).toFixed(4),
          "--length": lengthOf(slides).toFixed(2),
          "--next-light": projectColours[next.slug][1],
          ...Object.fromEntries(colours.map((colour, i) => [`--c${i + 1}`, colour])),
        } as CSSProperties
      }
    >
      <header className="c-open">
        <div className="c-stage">
          <div className="c-flood" aria-hidden="true" />
          <Link to="/projects" className="c-back">
            <ArrowLeft size={18} aria-hidden="true" /> All projects
          </Link>
          <Name project={project} as="h1" />
          <div className="c-photo">
            <figure style={shape(hero)}>
              <Media media={hero} alt={project.title} sizes="92vw" eager />
            </figure>
          </div>
        </div>
      </header>

      <div className="c-about">
        <p>{project.intro}</p>
        <dl>
          {kind !== project.role && (
            <div>
              <dt>What it is</dt>
              <dd>{kind}</dd>
            </div>
          )}
          <div>
            <dt>What I did</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
        </dl>
      </div>

      {/* White light goes into the star, the colours of the project come out. */}
      <div className="c-prism" aria-hidden="true">
        <span className="c-ray" />
        <span className="c-beam" />
        <span className="star-mask c-star" />
      </div>

      {/* One photo at a time. At the end the light gathers, and the next project comes out. */}
      <section className="c-show">
        <div className="c-show-stage">
          <Fog colours={colours} />
          <Fog colours={projectColours[next.slug]} className="c-fog-next" />
          {slides.map((slide) => {
            const ratio = slide.reduce((sum, media) => sum + ratioOf(media), 0);
            return (
              <div
                key={slide[0].src}
                className="c-card"
                data-joined={slide.length > 1 || undefined}
                data-video={slide[0].type === "video" || undefined}
              >
                <figure style={{ "--ratio": ratio.toFixed(4) } as CSSProperties}>
                  {slide.map((media) => (
                    <Media
                      key={media.src}
                      media={media}
                      alt={`${project.title}, part of the project`}
                      sizes={`min(92vw, ${Math.round(76 * ratioOf(media))}vh)`}
                    />
                  ))}
                </figure>
              </div>
            );
          })}
          <span className="star-mask c-star c-last-star" aria-hidden="true" />
          <Link to="/projects/$slug" params={{ slug: next.slug }} className="c-next">
            <span className="c-next-label">Next project</span>
            <Name project={next} as="h2" />
            <span className="c-next-go">
              See it <ArrowUpRight size={20} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      {/* The star that falls from the next project into the logo of the footer. */}
      <div className="c-fall" aria-hidden="true">
        <span className="star-mask" />
      </div>
    </article>
  );
}

function getHeroMedia(project: Project) {
  return (
    project.media.find((media) => /\/1\.(jpe?g|png|webp)$/i.test(media.src)) ??
    project.media.find((media) => media.src === project.main) ??
    project.media[0]
  );
}

function getGalleryMedia(project: Project, heroMedia: ProjectMedia) {
  const mainMedia = project.media.find((media) => media.src === project.main);
  const rest = project.media.filter(
    (media) => media.src !== heroMedia.src && media.src !== project.main,
  );

  if (!mainMedia || mainMedia.src === heroMedia.src) {
    return rest;
  }

  return [mainMedia, ...rest];
}
