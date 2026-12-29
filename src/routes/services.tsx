import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { Picture } from "../components/Picture";
import { LAST, startPrism, stopOf } from "../components/services/prism";
import { getProject } from "../lib/projects";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services | Prismo Lab" },
      {
        name: "description",
        content:
          "Brand identity, art direction, social content, digital experiences, packaging, and visual worlds by Prismo Lab.",
      },
      { property: "og:title", content: "Services | Prismo Lab" },
      { property: "og:description", content: "What Prismo creates." },
    ],
  }),
  component: Services,
});

// Pictures: /images/services/<id>, each from the project named in "from".
const services = [
  {
    id: "identity",
    title: "Brand identity",
    body: "Logo design, wordmarks, symbols, color palettes, typography, and full visual systems.",
    from: "layers-coffe-shop",
    colour: "#ff5a5f",
  },
  {
    id: "direction",
    title: "Art direction",
    body: "Moodboards, creative concepts, campaign ideas, visual storytelling, and brand atmosphere.",
    from: "flexura-yoga-club",
    colour: "#ff9f45",
  },
  {
    id: "social",
    title: "Social media",
    body: "Instagram posts, stories, Pinterest pins, launch visuals, carousels, and content systems.",
    from: "yacin-pet",
    colour: "#ffe066",
  },
  {
    id: "digital",
    title: "Digital experience",
    body: "Website direction, landing page copy, visual layout, and online brand presentation.",
    from: "project-1",
    colour: "#7be495",
  },
  {
    id: "packaging",
    title: "Packaging",
    body: "Bottle concepts, packaging direction, product visuals, mockups, and commercial presentation.",
    from: "orea-coastal-parfum",
    colour: "#5cc8ff",
  },
  {
    id: "world",
    title: "Visual worlds",
    body: "Characters, textures, scenes, brand universes, and creative concepts with a strong identity.",
    from: "project-2",
    colour: "#b388ff",
  },
];

const steps = [
  { title: "Spark", body: "Define the idea, emotion, audience, and visual direction." },
  { title: "Spectrum", body: "Explore references, symbols, color, typography, and mood." },
  { title: "Shape", body: "Build the identity pieces, systems, visuals, and applications." },
  { title: "World", body: "Prepare the brand to live across platforms, products, and campaigns." },
];

function Services() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startPrism(root.current!), []);

  const goTo = (service: number) => {
    const section = root.current!.querySelector<HTMLElement>(".p-prism")!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const run = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (stopOf(service) / LAST) * run, behavior: "smooth" });
  };

  return (
    <div ref={root} className="services">
      <section className="p-prism">
        <div className="p-stage">
          <span className="p-light" aria-hidden="true" />
          <div className="p-words p-first">
            <h1>One idea goes in.</h1>
            <p>Scroll to see what comes out.</p>
          </div>
          <div className="p-words p-six">
            <h2>Six ways to shape the light.</h2>
            <p>Pick a colour, or keep scrolling.</p>
          </div>

          <ul className="p-list">
            {services.map(({ id, title, body, from, colour }, i) => (
              <li key={id} style={{ "--colour": colour } as CSSProperties}>
                <div className="p-beam">
                  <Picture
                    className="p-photo"
                    name={`services/${id}`}
                    widths={[720, 1300]}
                    sizes="(max-width: 899px) 60vw, 60vw"
                    alt=""
                  />
                  <button type="button" className="p-label" onClick={() => goTo(i)}>
                    {title}
                  </button>
                </div>
                <div className="p-words">
                  <h2>{title}</h2>
                  <p>{body}</p>
                  <Link to="/projects/$slug" params={{ slug: from }}>
                    Made for {getProject(from)?.title}
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          <div className="p-words p-all">
            <h2>Choose one, or take the whole spectrum.</h2>
            <Link to="/contact" className="p-button">
              Start your vision <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
          <span className="star-mask p-star" aria-hidden="true" />
        </div>
      </section>

      <div className="end-hold">
        <section className="v-steps">
          <h2>From spark to system.</h2>
          <ol>
            {steps.map(({ title, body }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <Link to="/contact" className="j-button j-button-solid">
            Start a project <ArrowUpRight size={16} aria-hidden />
          </Link>
        </section>
      </div>
    </div>
  );
}
