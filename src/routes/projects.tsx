import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import { Picture } from "../components/Picture";
import { startFlight } from "../components/projects/flight";
import { getProject } from "../lib/projects";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects | Prismo Lab" },
      {
        name: "description",
        content: "Selected brand identity, campaign, and visual direction work by Prismo Lab.",
      },
      { property: "og:title", content: "Projects | Prismo Lab" },
      { property: "og:description", content: "Selected work by Prismo Lab." },
    ],
  }),
  component: Projects,
});

// In the order of the flight. Photos: /images/work/<slug>, logos: /images/work/logos/<slug>.
const work = (
  [
    ["orea-coastal-parfum", "Perfume"],
    ["layers-coffe-shop", "Coffee shop"],
    ["yacin-pet", "Pet shop"],
    ["project-1", "Hotel"],
    ["flexura-yoga-club", "Yoga club"],
    ["alya", "Restaurant"],
    ["plantino", "Plant pots"],
    ["maghrebwaves", "Surf culture"],
    ["luxe-verve", "Fashion"],
    ["tafoukt-surf-house", "Guest house"],
    ["samba-surf-shop", "Surf shop"],
    ["kite-fly-maroc", "Kitesurfing"],
    ["project-2", "Surf camp"],
    ["surfeye", "Board shop"],
    ["surfun", "Surf club"],
  ] as const
).flatMap(([slug, kind]) => {
  const project = getProject(slug);
  return project ? [{ slug, kind, project }] : [];
});

function Projects() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return pathname === "/projects" || pathname === "/projects/" ? <Flight /> : <Outlet />;
}

function Flight() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => startFlight(root.current!), []);

  return (
    <div ref={root} className="work">
      <section className="w-flight">
        <div className="w-stage">
          {/* The same projects are in the list below, so this part is only for the eyes. */}
          <div className="w-space" aria-hidden="true">
            {work.map(({ slug }, i) => {
              const side = i % 2 ? 1 : -1;
              return (
                <Fragment key={slug}>
                  <Link
                    to="/projects/$slug"
                    params={{ slug }}
                    tabIndex={-1}
                    className="w-card"
                    data-at={i + 1}
                    data-x={0.15 * side}
                    data-y={-0.05}
                    style={{ zIndex: 100 - i * 2 }}
                  >
                    <Picture
                      name={`work/${slug}`}
                      widths={[560, 900]}
                      sizes="(max-aspect-ratio: 1) 45vw, 36vw"
                    />
                  </Link>
                  <div
                    className="w-card w-logo"
                    data-at={i + 1.1}
                    data-x={-0.3 * side}
                    data-y={i % 3 ? 0.17 : -0.28}
                    style={{ zIndex: 101 - i * 2 }}
                  >
                    <img src={`/images/work/logos/${slug}.webp`} alt="" loading="lazy" />
                  </div>
                </Fragment>
              );
            })}
          </div>
          <span className="star-mask w-star" aria-hidden="true" />

          <h1 className="w-title">
            Come <span className="text-prism">closer.</span>
          </h1>
          <a href="#all" className="w-cue">
            Scroll to fly, or see all {work.length} projects
          </a>

          <div className="w-notes" aria-hidden="true">
            {work.map(({ slug, kind, project }) => (
              <div key={slug} className="w-note">
                <p>{kind}</p>
                <strong>{project.title}</strong>
                <Link to="/projects/$slug" params={{ slug }} tabIndex={-1}>
                  See the project <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>

          <div className="w-end">
            <h2>Your brand is next.</h2>
            <Link to="/contact" className="j-button j-button-solid">
              Start your vision <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section id="all" className="w-all">
        <h2>All projects</h2>
        <ul>
          {work.map(({ slug, kind, project }) => (
            <li key={slug}>
              <Link to="/projects/$slug" params={{ slug }}>
                <span className="w-thumb">
                  <img
                    src={`/images/work/logos/${slug}.webp`}
                    alt=""
                    width={480}
                    height={600}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span>{project.title}</span>
                <span className="w-kind">{kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
