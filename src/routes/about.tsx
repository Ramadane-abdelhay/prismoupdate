import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { LensPhoto } from "../components/about/LensPhoto";
import { Reveal } from "../components/Reveal";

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
  }),
  component: About,
});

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

function About() {
  return (
    <div className="about">
      <section className="a-intro">
        <h1>
          Who is <span className="text-prism">Prismo?</span>
        </h1>
        <img
          src="/images/hamza.jpeg"
          alt="Hamza Elmanssouri, a face in shadow against soft light"
          width={640}
          height={640}
        />
        <div className="a-story">
          <p>Prismo is the name I gave to the way I see.</p>
          <p>
            I'm Hamza Elmanssouri, the creative mind behind Prismo Lab. For me, Prismo is a
            philosophy: a way of looking beyond the surface of an idea to find its feeling, its
            story, and the world it could become.
          </p>
        </div>
      </section>

      <section>
        <Reveal>
          <h2>
            <span className="a-plain">This is what you see.</span>{" "}
            <span className="text-prism">This is what Prismo sees.</span>
          </h2>
        </Reveal>
        <LensPhoto
          image="yallah"
          alt="Framed Yallahsurf Vibe posters and a wooden surfboard on a green wall"
        />
      </section>

      <section>
        <Reveal>
          <h2>The work is quiet first, then it expands.</h2>
          <ol className="a-steps">
            {steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="a-end">
        <Reveal>
          <h2>
            Prismo is the vision. The Lab is where that vision takes{" "}
            <span className="text-prism">form.</span>
          </h2>
          <Link to="/contact" className="j-button j-button-solid">
            Start your vision <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
