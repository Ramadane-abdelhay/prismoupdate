import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { LensPhoto } from "../components/about/LensPhoto";
import { startAboutScroll } from "../components/about/aboutScroll";
import { Reveal } from "../components/Reveal";
import { getProject } from "../lib/projects";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Prismo Lab" },
      {
        name: "description",
        content: "Who is Prismo? Meet Hamza Elmanssouri, the creative mind behind Prismo Lab.",
      },
      { property: "og:title", content: "About | Prismo Lab" },
      {
        property: "og:description",
        content: "Meet Hamza Elmanssouri, the creative mind behind Prismo Lab.",
      },
    ],
    links: [{ rel: "preload", as: "image", href: "/images/hamza.jpeg" }],
  }),
  component: About,
});

const label = "text-xs uppercase tracking-[0.4em] text-muted-foreground";

const views = [
  {
    name: "Yallahsurf Vibe",
    image: "yallah",
    alt: "Framed Yallahsurf Vibe posters and a wooden surfboard on a green wall",
  },
  {
    name: "Orea",
    image: "orea",
    alt: "A hand holding an Orea perfume bottle in front of the setting sun",
  },
  {
    name: "Layers",
    image: "layers",
    alt: "The Layers Coffee Shop logo woven into a red patterned rug",
  },
];

const speech = [
  "Prismo is the name I gave to the way I see.",
  "I'm Hamza Elmanssouri, the creative mind behind Prismo Lab.",
  "For me, Prismo is a philosophy: a way of looking beyond the surface of an idea to find its feeling, its story, and the world it could become.",
];

const steps = [
  {
    title: "Find the spark",
    body: "Every project begins with the small, quiet part of the idea that already carries emotion.",
  },
  {
    title: "Build the atmosphere",
    body: "Color, rhythm, image, texture, and type are shaped until the idea starts to feel like a world.",
  },
  {
    title: "Make it live",
    body: "The identity is prepared to move across social content, campaigns, websites, packaging, and real moments.",
  },
];

const spectrum = [
  { word: "Identity", slug: "project-1", image: "erene-1", color: "#6fd7ff" },
  { word: "Story", slug: "maghrebwaves", image: "maghreb-1", color: "#91f27c" },
  { word: "Emotion", slug: "orea-coastal-parfum", image: "orea-1", color: "#ffe66b" },
  { word: "Atmosphere", slug: "layers-coffe-shop", image: "layers-1", color: "#ff8fc6" },
  { word: "Presence", slug: "project-2", image: "yallah-1", color: "#b39bff" },
].flatMap((band) => {
  const project = getProject(band.slug);
  return project ? [{ ...band, project }] : [];
});

function Spectrum() {
  const [open, setOpen] = useState(0);
  return (
    <div className="a-bands">
      {spectrum.map(({ word, slug, image, color, project }, i) => (
        <div
          key={word}
          className="a-band"
          data-open={i === open || undefined}
          style={{ backgroundColor: color }}
        >
          <h3>
            <button
              type="button"
              aria-expanded={i === open}
              aria-controls={`band-${i}`}
              onClick={() => setOpen(i)}
            >
              {word}
            </button>
          </h3>
          <div id={`band-${i}`} className="a-band-more" inert={i !== open}>
            <div>
              <img
                src={`/images/story/${image}.webp`}
                alt=""
                width={640}
                height={800}
                loading="lazy"
              />
              <div className="a-band-text">
                <p>{project.title}</p>
                <p>{project.intro}</p>
                <Link to="/projects/$slug" params={{ slug }}>
                  See the project <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function About() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startAboutScroll(root.current!), []);

  return (
    <div ref={root} className="about">
      {/* 1. The eye opens */}
      <section className="a-eye">
        <div className="a-eye-stage">
          <h1 className="a-title">
            <span className="a-who">Who is </span>
            <span className="a-slot" aria-hidden="true" />
            <span className="a-prismo">
              <span className="text-prism">Prismo?</span>
            </span>
          </h1>
          <div className="a-iris">
            <img
              className="a-portrait"
              src="/images/hamza.jpeg"
              alt="Hamza Elmanssouri, a face in shadow against soft light"
              width={640}
              height={640}
            />
            <p className="a-caption">
              <span>
                Hamza Elmanssouri, the eye behind Prismo Lab, shaping ideas into identity, story,
                and atmosphere.
              </span>
            </p>
          </div>
          <p className="a-cue" aria-hidden="true">
            Open the eye
            <i />
          </p>
        </div>
      </section>

      {/* 2. The lens */}
      <section className="a-wrap a-look">
        <Reveal>
          <h2 className="a-heading">
            <span className="a-plain">This is what you see.</span>{" "}
            <span className="text-prism">This is what Prismo sees.</span>
          </h2>
          <p className="a-hint">Move the star across the photo.</p>
        </Reveal>
        <LensPhoto views={views} />
      </section>

      {/* 3. The way I see */}
      <section className="a-wrap a-say">
        <p className={label}>The way I see</p>
        <div className="a-speech">
          {speech.map((line) => (
            <p key={line}>
              {line.split(" ").map((word, i) => (
                <Fragment key={i}>
                  <span>{word}</span>{" "}
                </Fragment>
              ))}
            </p>
          ))}
        </div>
        <Reveal className="a-vow">
          <p>Prismo is the vision.</p>
          <p>The Lab is where that vision takes form.</p>
        </Reveal>
      </section>

      {/* 4. The method: spark, atmosphere, finished piece */}
      <section className="a-method">
        <div className="a-method-stage">
          <h2 className="a-heading">The work is quiet first, then it expands.</h2>
          <div className="a-visual" aria-hidden="true">
            <div className="a-glow" />
            <div className="a-form">
              <div className="a-air" />
              <img
                className="a-piece"
                src="/images/story/yallah-1.webp"
                alt=""
                width={640}
                height={800}
                loading="lazy"
              />
            </div>
          </div>
          <ol className="a-steps">
            {steps.map((step) => (
              <li key={step.title} className="a-step">
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. The spectrum */}
      <section className="a-wrap a-spectrum">
        <Reveal>
          <h2 className="a-heading">One idea, many layers.</h2>
          <p className="a-hint">Open a colour to see it in a real project.</p>
        </Reveal>
        <Spectrum />
      </section>

      <section className="a-wrap a-end">
        <Reveal>
          <h2>
            Some ideas appear as light. <span className="text-prism">Prismo expands them.</span>
          </h2>
          <Link to="/contact" className="j-button j-button-solid">
            Start your vision <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
