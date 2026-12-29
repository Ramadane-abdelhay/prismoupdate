import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import { Picture } from "../components/Picture";
import { drawLine } from "../components/line/drawLine";
import { mirror, ring, shapes } from "../components/line/shapes";
import { getProject } from "../lib/projects";

// A second idea for the Services page. It is not in the menu, and search engines skip it.
export const Route = createFileRoute("/services2")({
  head: () => ({
    meta: [{ title: "Services | Prismo Lab" }, { name: "robots", content: "noindex" }],
  }),
  component: Services,
});

// Pictures: /images/line/<id>, cut to fit the drawing, from the project named in "from".
const services = [
  {
    id: "identity",
    shape: shapes.star,
    title: "Brand identity",
    lead: "The line becomes a sign.",
    body: "It starts with your name. Then come the logo, the colours and the letters that people learn to recognise, and the rules that keep them the same everywhere.",
    gets: ["Logo and wordmark", "Symbols", "Colour palette", "Typography", "Full visual system"],
    from: "plantino",
  },
  {
    id: "direction",
    shape: shapes.frame,
    title: "Art direction",
    lead: "The sign gets a mood.",
    body: "One look for every image: the light, the colours, the story. So a photo feels like your brand before anyone sees the logo.",
    gets: ["Moodboards", "Creative concept", "Campaign ideas", "Visual storytelling"],
    from: "yacin-pet",
  },
  {
    id: "social",
    shape: shapes.phone,
    title: "Social media",
    lead: "The mood starts talking.",
    body: "Posts and stories that belong together. People stop, look, and know it is you before they read the name.",
    gets: ["Posts and stories", "Carousels", "Pinterest pins", "Launch visuals", "Content system"],
    from: "yacin-pet",
  },
  {
    id: "digital",
    shape: shapes.laptop,
    title: "Digital experience",
    lead: "The talk gets a home.",
    body: "A website that looks, reads and moves like the rest of your brand, and makes the next step easy to find.",
    gets: ["Website direction", "Landing page copy", "Visual layout", "Online presentation"],
    from: "project-2",
  },
  {
    id: "packaging",
    shape: shapes.bottle,
    title: "Packaging",
    lead: "The home fits in a hand.",
    body: "The part of your brand people can touch. It has to look good on a shelf, in a photo, and on the table at home.",
    gets: ["Bottle concepts", "Packaging direction", "Product visuals", "Mockups"],
    from: "orea-coastal-parfum",
  },
  {
    id: "world",
    shape: shapes.door,
    title: "Visual worlds",
    lead: "And the line opens a door.",
    body: "Characters, places and textures that people want to step into. This is where a brand stops being a logo and becomes somewhere to be.",
    gets: ["Characters", "Textures", "Scenes", "Brand universe", "Creative concepts"],
    from: "alya",
  },
];

const steps = [
  { title: "Spark", body: "Define the idea, emotion, audience, and visual direction." },
  { title: "Spectrum", body: "Explore references, symbols, color, typography, and mood." },
  { title: "Shape", body: "Build the identity pieces, systems, visuals, and applications." },
  { title: "World", body: "Prepare the brand to live across platforms, products, and campaigns." },
];

/** A piece of line between two drawings. It takes the colour of both. */
function Join({ from, to }: { from: number; to: number }) {
  const id = useId();
  return (
    <svg className="l-join" aria-hidden="true">
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0">
        <stop stopColor={`var(--l-${from})`} />
        <stop offset="1" stopColor={`var(--l-${to})`} />
      </linearGradient>
      <path stroke={`url(#${id})`} />
    </svg>
  );
}

/** The star that draws. Around a drawing there are two. */
function Pens() {
  return (
    <>
      <span className="star-mask l-pen" aria-hidden="true" />
      <span className="star-mask l-pen" aria-hidden="true" />
    </>
  );
}

function Services() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => drawLine(root.current!), []);

  return (
    <div ref={root} className="l-page">
      {/* The pieces of line: one before each drawing, and one that leads into the footer. */}
      {services.map(({ id }, i) => (
        <Join key={id} from={Math.max(0, i - 1)} to={i} />
      ))}
      <Join from={services.length - 1} to={services.length - 1} />

      <header className="l-top">
        <h1>It all starts with one line.</h1>
        <span className="l-start" />
        <p>Follow the star. It draws everything a brand needs.</p>
      </header>

      <ol className="l-list">
        {services.map(({ id, shape, title, lead, body, gets, from }, i) => {
          const [x, y, w, h] = shape.photo;
          return (
            <li key={id} style={{ "--colour": `var(--l-${i})` } as CSSProperties}>
              <div className="l-drawing">
                <div className="l-window" style={{ clipPath: `url(#l-window-${id})` }}>
                  <div
                    style={{
                      left: `${x / 4}%`,
                      top: `${y / 4}%`,
                      width: `${w / 4}%`,
                      height: `${h / 4}%`,
                    }}
                  >
                    <Picture
                      name={`line/${id}`}
                      widths={[560, 1000]}
                      sizes={`(max-width: 899px) ${Math.round(w * 0.23)}vw, ${Math.round(w * 0.1)}vw`}
                      eager
                      alt={`${title} for ${getProject(from)?.title}`}
                    />
                  </div>
                </div>
                <svg viewBox="0 0 400 400" aria-hidden="true">
                  <clipPath id={`l-window-${id}`} clipPathUnits="objectBoundingBox">
                    <path d={shape.window} transform="scale(0.0025)" />
                  </clipPath>
                  <path className="l-half" d={shape.half} />
                  <path className="l-half" d={mirror(shape.half)} />
                  {shape.detail && <path className="l-detail" d={shape.detail} />}
                </svg>
              </div>
              <div className="l-text">
                <h2>{title}</h2>
                <p className="l-lead">{lead}</p>
                <p>{body}</p>
                <ul>
                  {gets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link to="/projects/$slug" params={{ slug: from }}>
                  See it on {getProject(from)?.title} <ArrowUpRight size={18} aria-hidden />
                </Link>
              </div>
            </li>
          );
        })}
      </ol>

      <section className="l-steps">
        <h2>How a line becomes a brand</h2>
        <ol>
          {steps.map(({ title, body }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Stands still for a moment before the star leaves for the footer. */}
      <section className="l-end">
        <div className="l-still">
          <Join from={services.length - 1} to={services.length - 1} />
          <h2>Your turn. What&rsquo;s the first line?</h2>
          <div className="l-drawing l-ring">
            <svg viewBox="0 0 400 120" aria-hidden="true">
              <path className="l-half" d={ring} />
              <path className="l-half" d={mirror(ring)} />
            </svg>
            <Link to="/contact">
              Tell me your idea <ArrowUpRight size={22} aria-hidden />
            </Link>
          </div>
          <Pens />
        </div>
      </section>

      <Pens />
    </div>
  );
}
