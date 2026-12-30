import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { ArrowDown, ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { mix, smooth } from "../lib/ease";
import { isMoving, watchMotion } from "../lib/motion";
import {
  EMAIL,
  isEmail,
  isPhone,
  kinds,
  linkOf,
  messageOf,
  moodOf,
  moods,
  phraseOf,
  WHATSAPP,
  type Channel,
} from "../lib/message";
import { runScenes, type Scene } from "../lib/scenes";
import { GlassStar } from "./GlassStar";
import { guideStar } from "./guideStar";
import { fallToFooter } from "./projects/fallToFooter";

const prism = ["#8d5cff", "#ff4faf", "#3f9dff"];

/** To help them start writing: what others could want, and first words to tap. */
const examples: Record<string, string> = {
  "": "I can’t explain it yet, but I can already see it…",
  "Brand identity": "A name, a logo and a whole world for my new tea brand…",
  "Art direction": "Pictures for our new collection. Quiet, but you can’t look away…",
  "Social content": "Posts that make people stop, smile and send them to a friend…",
  Website: "A site for my coffee roastery. You should almost smell it…",
  Packaging: "A box so beautiful that nobody throws it away…",
  "Something new": "I can’t explain it yet, but I can already see it…",
};
const starters = ["It’s for", "I imagine", "I love the style of", "I need it by"];

const steps = ["name", "kind", "soul", "write", "reach", "end"] as const;
type Step = (typeof steps)[number];
const stepNames: Record<Step, string> = {
  name: "Your name",
  kind: "What we make",
  soul: "The mood",
  write: "Your idea",
  reach: "Where to reach you",
  end: "Your message",
};

/** The opening: a ray of light meets the star, and its colours open the page. */
function opening(root: HTMLElement): Scene {
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const [stage, first, rest, star, ray, bloom] = [
    ".h-open-stage",
    ".h-first",
    ".h-rest",
    ".h-turn",
    ".h-ray",
    ".h-bloom",
  ].map(one);
  const small = Array.from(stage.querySelectorAll<HTMLElement>(".h-on, .h-quick"));
  let width = 1;
  let drop = 0;
  return {
    section: one(".h-open"),
    parts: [first, rest, star, ray, bloom, ...small],
    progress: (rect, screen) => -rect.top / Math.max(1, rect.height - screen),
    measure() {
      width = stage.offsetWidth;
      // From the star to the middle of the screen.
      const box = star.parentElement!.getBoundingClientRect();
      drop = stage.getBoundingClientRect().top + stage.offsetHeight / 2 - box.top - box.height / 2;
    },
    draw(p) {
      const away = smooth(0.08, 0.8, p);
      const x = width * 1.05 * away;
      first.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
      rest.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      small.forEach((el) => {
        el.style.opacity = (1 - smooth(0, 0.25, p)).toFixed(3);
        el.style.visibility = p < 0.25 ? "visible" : "hidden";
      });
      // The star comes to the middle, opens its light, and is gone.
      const y = (drop * smooth(0.05, 0.6, p)).toFixed(1);
      star.style.transform = `translate3d(0,${y}px,0) scale(${mix(1, 2.1, smooth(0, 0.6, p)).toFixed(4)})`;
      ray.style.opacity = (1 - smooth(0.05, 0.4, p)).toFixed(3);
      bloom.style.transform = `translate3d(-50%,-50%,0) translateY(${y}px) scale(${mix(0.35, 1.5, smooth(0, 0.8, p)).toFixed(4)})`;
      bloom.style.opacity = mix(0.75, 0, smooth(0.5, 1, p)).toFixed(3);
    },
  };
}

function Onward({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className="h-on" onClick={onClick}>
      {children} <ArrowDown size={17} aria-hidden="true" />
    </button>
  );
}

/**
 * Contact as a walk through light. Every question has the whole screen, and every answer
 * changes the light. The glass star leads the way. Without animations it is one short, quiet form with the same questions.
 */
export function LightJourney() {
  const root = useRef<HTMLFormElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const writing = useRef<HTMLTextAreaElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const push = useRef(0);
  const guide = useRef<ReturnType<typeof guideStar> | null>(null);
  const moving = useSyncExternalStore(watchMotion, isMoving, () => true);
  const [step, setStep] = useState<Step | "open">("open");
  const [name, setName] = useState("");
  const [kind, setKind] = useState("");
  const [hover, setHover] = useState("");
  const [mood, setMood] = useState<string[]>([]);
  const [star, setStar] = useState({ x: 50, y: 50 });
  const [held, setHeld] = useState(false);
  const [field, setField] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [missing, setMissing] = useState<Step | null>(null);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState<Channel | null>(null);
  const [copied, setCopied] = useState(false);

  const who = name.trim();
  const answers = { name, kind, mood, note, email, phone };
  const kindColour = kinds.find(({ label }) => label === (hover || kind))?.colour;
  const feel = mood.map((word) => moods[word]);
  const emailOk = isEmail(email);
  const phoneOk = isPhone(phone);
  // One good way to reach them is enough, but nothing half written may slip through.
  const reachable =
    (emailOk || phoneOk) && (emailOk || !email.trim()) && (phoneOk || !phone.trim());
  const done: Record<Step, boolean> = {
    name: !!who,
    kind: !!kind,
    soul: mood.length > 0,
    write: !!note.trim(),
    reach: reachable,
    end: !!sent,
  };
  const own = feel.length ? [feel[0], feel[1] ?? feel[0], kindColour ?? feel[0]] : prism;
  const light =
    step === "kind" && kindColour
      ? [kindColour, kindColour, prism[0]]
      : step === "write" || step === "reach" || step === "end"
        ? own
        : prism;

  // The more they write, the further the star goes and the brighter it gets.
  const told = 1 - Math.exp(-note.trim().length / 110);

  // The glass star flies ahead to every question, and goes wherever the answer is.
  useEffect(() => {
    if (!moving) return;
    guide.current = guideStar(root.current!, glass.current!, push);
    return () => {
      guide.current?.stop();
      guide.current = null;
    };
  }, [moving]);
  useEffect(() => guide.current?.wake());

  // Which screen is being looked at.
  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const name = (entry.target as HTMLElement).dataset.step as Step;
          if (entry.isIntersecting) setStep(name);
        }),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    root.current!.querySelectorAll("[data-step]").forEach((screen) => watcher.observe(screen));
    return () => watcher.disconnect();
  }, []);

  // At the end the star falls into the logo of the footer.
  useEffect(() => {
    const el = root.current!;
    const stop = runScenes(el, [opening(el), fallToFooter(el, [".h-end", ".h-end", ".h-last"])]);
    return () => {
      stop();
      document.querySelector(".f-root")?.removeAttribute("data-wait");
    };
  }, []);

  function go(to: Step) {
    const calm = !isMoving();
    root.current?.querySelector(`[data-step="${to}"]`)?.scrollIntoView({
      behavior: calm ? "instant" : "smooth",
      block: calm ? "center" : "start",
    });
  }

  /** A tap moves on by itself. The arrow keys only change the answer. */
  function onward(event: { detail: number }, to: Step) {
    if (event.detail > 0 && isMoving()) window.setTimeout(() => go(to), 750);
  }

  /** Puts the star down. The feelings closest to it are the answer. */
  function place(clientX: number, clientY: number) {
    const box = sky.current!.getBoundingClientRect();
    const x = Math.min(box.width, Math.max(0, clientX - box.left));
    const y = Math.min(box.height, Math.max(0, clientY - box.top));
    const size = sky.current!.querySelector<HTMLElement>(".h-spot")!.offsetWidth;
    const near = Array.from(sky.current!.querySelectorAll<HTMLElement>("[data-mood]"))
      .map((el) => {
        // offsetLeft and offsetTop are the middle of the word: it is moved back by half.
        const [across, down] = [el.offsetLeft - x, el.offsetTop - y];
        // Under the star a word only gets in the way: the title says it already.
        const covered =
          Math.abs(across) < (size + el.offsetWidth) * 0.42 &&
          Math.abs(down) < (size + el.offsetHeight) * 0.42;
        el.toggleAttribute("data-covered", covered);
        return { word: el.dataset.mood!, far: Math.hypot(across, down) };
      })
      .sort((a, b) => a.far - b.far);
    // Right on a word it is only that one, anywhere else it is a mix of two.
    const [first, second] = near;
    setMood(first.far < second.far * 0.42 ? [first.word] : [first.word, second.word]);
    setStar({ x: (x / box.width) * 100, y: (y / box.height) * 100 });
  }

  function begin(words: string) {
    const start = note.trimEnd();
    setNote(`${start}${start ? (/[.!?…]$/.test(start) ? " " : ". ") : ""}${words} `);
    writing.current?.focus();
  }

  function hold(event: PointerEvent<HTMLElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld(true);
  }

  function send(channel: Channel) {
    const first = (["name", "kind", "reach"] as const).find((one) => !done[one]) ?? null;
    setMissing(first);
    if (first) return go(first);
    const url = linkOf(channel, answers);
    if (channel === "email") {
      window.location.href = url;
    } else {
      const tab = window.open(url, "_blank");
      if (tab) tab.opener = null;
      else window.location.href = url;
    }
    setCopied(false);
    setSent(channel);
  }

  return (
    <form
      ref={root}
      className="h-page"
      data-sent={sent ? "" : undefined}
      style={{ "--next-light": feel[0] ?? kindColour ?? prism[0] } as CSSProperties}
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="h-air" aria-hidden="true">
        <div
          className="h-fog"
          data-at={step}
          style={{ "--glow": Math.min(1.3, 0.75 + who.length * 0.1) } as CSSProperties}
        >
          {light.map((colour, i) => (
            <i key={i} style={{ color: colour }} />
          ))}
        </div>
      </div>

      {moving && (
        <div className="h-guide" aria-hidden="true">
          <div>
            <div ref={glass} className="h-glass">
              <GlassStar
                // Fully lit in the opening. Then it is clear glass, and every answer gives it a colour.
                colors={[!!who, !!kind, mood.length > 0, !!note.trim()].map(
                  (lit) => lit || step === "open",
                )}
                burst={!!sent}
                push={push}
              />
            </div>
          </div>
        </div>
      )}

      {/* The way so far: a star lights up for every answer. */}
      <div className="h-way">
        <nav aria-label="Questions" data-hidden={step === "open" || step === "end" || undefined}>
          {steps.map((one) => (
            <button
              key={one}
              type="button"
              aria-label={stepNames[one] + (done[one] ? ", answered" : "")}
              aria-current={step === one ? "step" : undefined}
              data-done={done[one] || undefined}
              onClick={() => go(one)}
            >
              <span className="star-mask" />
            </button>
          ))}
        </nav>
      </div>

      {/* The opening */}
      <header className="h-open" data-step="open">
        <div className="h-open-stage">
          <h1>
            <span className="h-open-star" aria-hidden="true">
              <span className="h-bloom" />
              <span className="h-ray" />
              <span className="h-turn" data-star="">
                <i className="star-mask" />
              </span>
            </span>
            <span className="h-first">
              <span>Every idea</span>
            </span>{" "}
            <span className="h-rest">
              <span>starts with hello.</span>
            </span>
          </h1>
          <Onward onClick={() => go("name")}>Follow the star</Onward>
          <p className="h-quick">
            <span>In a hurry?</span>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">
              WhatsApp <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={`mailto:${EMAIL}`}>
              Email <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </p>
        </div>
      </header>

      {/* 1. The name */}
      <section className="h-scene h-hello" data-step="name">
        <span className="h-spot" data-star="" aria-hidden="true" />
        <h2>
          <label htmlFor="h-name">Hi Prismo, I’m</label>
        </h2>
        <input
          id="h-name"
          name="name"
          autoComplete="given-name"
          enterKeyHint="next"
          maxLength={40}
          placeholder="your name"
          value={name}
          aria-invalid={(missing === "name" && !who) || undefined}
          style={{ "--letters": Math.max(9, name.length) } as CSSProperties}
          onChange={(event) => {
            setName(event.target.value);
            push.current += 0.6;
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            event.currentTarget.blur();
            go("kind");
          }}
        />
        {missing === "name" && !who && <p className="h-note">First, tell me your name.</p>}
        {who && (
          <p className="h-quick">
            <Onward onClick={() => go("kind")}>Nice to meet you</Onward>
          </p>
        )}
      </section>

      {/* 2. What to make */}
      <section className="h-scene h-make" data-step="kind">
        <span className="h-spot" data-star="" aria-hidden="true" />
        <fieldset data-chosen={kind ? "" : undefined}>
          <legend>{who ? `${who}, what are we making?` : "What are we making?"}</legend>
          {kinds.map(({ label, colour }) => (
            <label
              key={label}
              style={{ "--colour": colour } as CSSProperties}
              onPointerEnter={(event) => event.pointerType === "mouse" && setHover(label)}
              onPointerLeave={() => setHover("")}
            >
              <input
                type="radio"
                name="kind"
                value={label}
                checked={kind === label}
                onChange={() => setKind(label)}
                onClick={(event) => onward(event, "soul")}
              />
              <span
                className="h-slot"
                data-star={kind === label && (!hover || hover === label) ? "on" : undefined}
                aria-hidden="true"
              >
                <i className="star-mask" />
              </span>
              <span>{label}</span>
              <span
                className="h-beside"
                data-star={hover === label && kind !== label ? "on" : undefined}
                aria-hidden="true"
              />
            </label>
          ))}
        </fieldset>
        {missing === "kind" && !kind && <p className="h-note">Choose one to go on.</p>}
      </section>

      {/* 3. The mood: a sky with a light for every feeling */}
      <section className="h-scene h-feel" data-step="soul">
        <h2>{moving && mood.length ? `${moodOf(mood)}.` : "Set the mood."}</h2>
        <div
          ref={sky}
          className="h-sky"
          data-held={held || undefined}
          onClick={(event) => moving && event.detail > 0 && place(event.clientX, event.clientY)}
        >
          {Object.entries(moods).map(([word, colour]) => (
            <button
              key={word}
              type="button"
              data-mood={word}
              aria-pressed={mood.includes(word)}
              style={{ "--mood": colour } as CSSProperties}
              onClick={(event) => {
                event.stopPropagation();
                if (!moving) {
                  // Without the star: up to two words, the newest ones stay.
                  setMood((now) =>
                    now.includes(word)
                      ? now.filter((one) => one !== word)
                      : [...now, word].slice(-2),
                  );
                  return;
                }
                const box = event.currentTarget.getBoundingClientRect();
                place(box.left + box.width / 2, box.top + box.height / 2);
              }}
            >
              {word}
            </button>
          ))}
          {moving && (
            <div
              className="h-spot"
              data-star=""
              aria-hidden="true"
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              onPointerDown={hold}
              onPointerMove={(event) => held && place(event.clientX, event.clientY)}
              onPointerUp={() => setHeld(false)}
              onPointerCancel={() => setHeld(false)}
              onClick={(event) => event.stopPropagation()}
            />
          )}
        </div>
        <p className="h-quick">
          {mood.length > 0 ? (
            <Onward onClick={() => go("write")}>That’s the one</Onward>
          ) : (
            <span className="h-hint">Drag the star, or tap a word</span>
          )}
        </p>
      </section>

      {/* 4. In their own words */}
      <section
        className="h-scene h-write"
        data-step="write"
        style={{ "--told": told.toFixed(3) } as CSSProperties}
      >
        <h2>
          <label htmlFor="h-note">Now tell me everything.</label>
        </h2>
        <div className="h-paper">
          <textarea
            ref={writing}
            id="h-note"
            name="note"
            rows={3}
            maxLength={1200}
            placeholder={examples[kind]}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              push.current += 0.2;
            }}
          />
          <span className="h-line" aria-hidden="true">
            <span className="h-spot" data-star="" />
          </span>
        </div>
        <p className="h-starters">
          <span>Not sure how to start?</span>
          {starters.map((words) => (
            <button key={words} type="button" onClick={() => begin(words)}>
              {words}…
            </button>
          ))}
        </p>
        <p className="h-quick">
          <Onward onClick={() => go("reach")}>
            {note.trim() ? "That’s my idea" : "I’ll explain later"}
          </Onward>
        </p>
      </section>

      {/* 5. How to write back */}
      <section className="h-scene h-reach" data-step="reach">
        <h2>{who ? `Where do I find you, ${who}?` : "Where do I find you?"}</h2>
        <label data-ok={emailOk || undefined}>
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            enterKeyHint="next"
            maxLength={120}
            placeholder="you@email.com"
            value={email}
            aria-invalid={(missing === "reach" && !!email.trim() && !emailOk) || undefined}
            onFocus={() => setField("email")}
            onChange={(event) => {
              setEmail(event.target.value);
              push.current += 0.25;
            }}
          />
          <span className="h-spot" data-star={field === "email" ? "on" : ""} aria-hidden="true">
            <i className="star-mask" />
          </span>
        </label>
        <label data-ok={phoneOk || undefined}>
          <span>or phone</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            enterKeyHint="next"
            maxLength={30}
            placeholder="+212 6…"
            value={phone}
            aria-invalid={(missing === "reach" && !!phone.trim() && !phoneOk) || undefined}
            onFocus={() => setField("phone")}
            onChange={(event) => {
              setPhone(event.target.value);
              push.current += 0.25;
            }}
          />
          <span className="h-spot" data-star={field === "phone" ? "on" : ""} aria-hidden="true">
            <i className="star-mask" />
          </span>
        </label>
        <p className="h-note" role="status">
          {missing === "reach" && !reachable
            ? email.trim() && !emailOk
              ? "This email does not look complete yet."
              : phone.trim() && !phoneOk
                ? "This number does not look complete yet."
                : "Leave an email or a number, so I can answer you."
            : "One is enough. I only use it to answer you."}
        </p>
        {reachable && (
          <p className="h-quick">
            <Onward onClick={() => go("end")}>See my idea</Onward>
          </p>
        )}
      </section>

      {/* 6. The idea as one sentence, in its own light */}
      <section className="h-scene h-end" data-step="end">
        <h2>
          <button type="button" data-empty={!who || undefined} onClick={() => go("name")}>
            {who || "Someone"}
          </button>{" "}
          wants{" "}
          <button type="button" data-empty={!kind || undefined} onClick={() => go("kind")}>
            {phraseOf(kind) || "something"}
          </button>{" "}
          <button type="button" data-empty={!mood.length || undefined} onClick={() => go("soul")}>
            {mood.length > 1
              ? `where ${moodOf(mood).toLowerCase()}`
              : mood.length
                ? `that is ${moodOf(mood).toLowerCase()}`
                : "with a mood of its own"}
          </button>
        </h2>
        <p className="h-facts">
          <button type="button" onClick={() => go("write")}>
            {note.trim() ? <span>“{note.trim()}”</span> : "Tell me more about it"}
          </button>
          <button type="button" onClick={() => go("reach")}>
            {[email.trim(), phone.trim()].filter(Boolean).join(" or ") || "Where do I find you?"}
          </button>
        </p>
        <div className="h-send">
          <button type="button" onClick={() => send("whatsapp")}>
            <MessageCircle size={19} aria-hidden="true" /> Send on WhatsApp
          </button>
          <button type="button" onClick={() => send("email")}>
            <Mail size={19} aria-hidden="true" /> Send by email
          </button>
        </div>
        <p className="h-status" role="status">
          {sent ? (
            <>
              Your message is waiting in {sent === "whatsapp" ? "WhatsApp" : "your email app"}.
              Press send there. Nothing opened?{" "}
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(messageOf(answers)).then(
                    () => setCopied(true),
                    () => setCopied(false),
                  )
                }
              >
                {copied ? "Copied" : "Copy the message"}
              </button>{" "}
              and send it to{" "}
              <span className="whitespace-nowrap">
                {sent === "whatsapp" ? "+212 616-751971" : EMAIL}
              </span>
              .
            </>
          ) : missing && !done[missing] ? (
            "Something is still missing."
          ) : (
            "It opens with your message written. You press send there."
          )}
        </p>
        <span className="h-last" data-star="" aria-hidden="true">
          <i className="star-mask" />
        </span>
      </section>

      <div className="c-fall" aria-hidden="true">
        <span className="star-mask" />
      </div>
    </form>
  );
}
