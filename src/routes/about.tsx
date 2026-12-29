import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import { startAboutScroll } from "../components/about/aboutScroll";
import { Picture } from "../components/Picture";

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

const speech = [
  "Prismo is the name I gave to the way I see.",
  "I'm Hamza Elmanssouri, the creative mind behind Prismo Lab.",
];

// Photos by Hamza, from @fleengs_.
const photos: { image: string; widths: [number, number]; ratio: string; alt: string }[] = [
  {
    image: "rider",
    widths: [900, 1600],
    ratio: "4 / 3",
    alt: "A man in white desert clothes holding an orange surfboard",
  },
  {
    image: "boy",
    widths: [600, 900],
    ratio: "4 / 5",
    alt: "A boy with a skateboard, seen from behind in an archway",
  },
  { image: "wave", widths: [760, 1200], ratio: "3 / 2", alt: "A surfer turning on a wave" },
  {
    image: "desert",
    widths: [600, 900],
    ratio: "4 / 5",
    alt: "A purple sky, a camel at sunset, and camels crossing a dune",
  },
  {
    image: "window",
    widths: [760, 1200],
    ratio: "16 / 9",
    alt: "A Moroccan flag hanging from a blue window",
  },
];

const marks = [
  ["layers-coffe-shop", "Layers Coffee Shop"],
  ["samba-surf-shop", "Samba Surf Shop"],
  ["surfeye", "Surfeye"],
  ["tafoukt-surf-house", "Tafoukt Surf House"],
  ["surfun", "Surfun"],
  ["orea-coastal-parfum", "Orea Coastal Parfum"],
  ["yacin-pet", "Yacin Pet"],
  ["kite-fly-maroc", "Kite Fly Maroc"],
];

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
              <span>One person, with an eye for moments and a hand for brands.</span>
            </p>
          </div>
          <p className="a-cue" aria-hidden="true">
            Open the eye
            <i />
          </p>
        </div>
      </section>

      {/* 2. Who I am */}
      <section className="a-wrap a-say">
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
      </section>

      {/* 3. The eye: his photos */}
      <section className="a-look">
        <div className="a-look-stage">
          <div className="a-gaze">
            <Picture
              name="about/eye"
              widths={[720, 1081]}
              sizes="(max-width: 899px) 100vw, 45vw"
              alt="A woman looking at the light, seen through an opening shaped like an eye"
            />
          </div>
          <ul className="a-track">
            {photos.map(({ image, widths, ratio, alt }) => (
              <li key={image} style={{ aspectRatio: ratio }}>
                <Picture name={`about/${image}`} widths={widths} sizes="80vh" alt={alt} />
              </li>
            ))}
          </ul>
          <h2 className="a-heading">First, I look.</h2>
        </div>
      </section>

      {/* 4. One photo comes to rest, then the hand: his logos */}
      <section className="a-still">
        <div className="a-still-stage">
          <div className="a-photo">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="a-ghost">
                <Picture
                  name="about/pause"
                  widths={[900, 1440]}
                  sizes="(max-aspect-ratio: 1) 100vh, 100vw"
                  alt={n ? "" : "A man in a hat dancing on one leg in front of the setting sun"}
                />
              </div>
            ))}
            <h2 className="a-heading a-pause">The pause between moments.</h2>
          </div>
          <div className="a-hand">
            <ul className="a-marks">
              {marks.map(([slug, name]) => (
                <li key={slug}>
                  <img src={`/images/about/logos/${slug}.webp`} alt={name} loading="lazy" />
                </li>
              ))}
            </ul>
            <div className="a-shape">
              <h2 className="a-heading">Then, I give it a shape.</h2>
              <Link to="/projects">See the projects</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. One person, two sides */}
      <section className="a-sides">
        <a
          className="a-side"
          href="https://www.instagram.com/fleengs_/"
          target="_blank"
          rel="noreferrer"
        >
          <Picture
            name="about/eye"
            widths={[720, 1081]}
            sizes="(max-width: 699px) 100vw, 50vw"
            alt=""
          />
          <span>
            <strong>The eye</strong>
            fleengs_ on Instagram <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </a>
        <a
          className="a-side"
          href="https://www.instagram.com/prismo.lab/"
          target="_blank"
          rel="noreferrer"
        >
          <img src="/images/about/hand.webp" alt="" loading="lazy" />
          <span>
            <strong>The hand</strong>
            prismo.lab on Instagram <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </a>
      </section>

      {/* 6. The end */}
      <div className="end-hold">
        <section className="a-end">
          <Picture
            name="about/dusk"
            widths={[900, 1440]}
            sizes="(max-aspect-ratio: 3/4) 75vh, 100vw"
            alt="A surfer standing on the rocks at dusk with a board on their head"
          />
          <div>
            <h2 className="a-heading">What do you want people to feel?</h2>
            <Link to="/contact">
              Tell me <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
