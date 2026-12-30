/** What both contact pages share: the answers, and the message made from them. */
export const EMAIL = "hello@prismolab.studio";
export const WHATSAPP = "212616751971";

export const kinds = [
  { label: "Brand identity", phrase: "a brand identity", colour: "#ff6fb5" },
  { label: "Art direction", phrase: "art direction", colour: "#ff9d45" },
  { label: "Social content", phrase: "social content", colour: "#ffd84d" },
  { label: "Website", phrase: "a website", colour: "#5fc8ff" },
  { label: "Packaging", phrase: "packaging", colour: "#7fe08a" },
  { label: "Something new", phrase: "something new", colour: "#a98bff" },
];

// Every feeling has its own light.
export const moods: Record<string, string> = {
  Bold: "#ff4a3d",
  Calm: "#6fb7ff",
  Playful: "#ffd84d",
  Elegant: "#e3c79a",
  Raw: "#c9764a",
  Dreamy: "#b79bff",
  Futuristic: "#3fe8cf",
  Warm: "#ff9d45",
};

/** Two feelings meet, one stands alone. */
export const moodOf = (mood: string[]) =>
  mood.length > 1
    ? `${mood[0]} meets ${mood[1].toLowerCase()}`
    : mood.length
      ? `Purely ${mood[0].toLowerCase()}`
      : "";

export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim());
export const isPhone = (text: string) =>
  /^[+\d][\d\s().-]*$/.test(text.trim()) && text.replace(/\D/g, "").length >= 7;

export type Channel = "whatsapp" | "email";
export type Answers = {
  name: string;
  kind: string;
  mood: string[];
  note: string;
  email?: string;
  phone?: string;
};

export const phraseOf = (kind: string) => kinds.find(({ label }) => label === kind)?.phrase ?? "";

export function list(words: string[]) {
  const lower = words.map((word) => word.toLowerCase());
  return lower.length < 2
    ? lower.join("")
    : `${lower.slice(0, -1).join(", ")} and ${lower[lower.length - 1]}`;
}

export function messageOf({ name, kind, mood, note, email, phone }: Answers) {
  const sentence = [
    name.trim() && `Hi Prismo, I'm ${name.trim()}.`,
    kind && `I want to create ${phraseOf(kind)}.`,
    mood.length > 0 && `It should feel ${list(mood)}.`,
  ];
  const reach = [email?.trim(), phone?.trim()].filter(Boolean).join(" or ");
  return [sentence.filter(Boolean).join(" "), note.trim(), reach && `You can reach me at ${reach}`]
    .filter(Boolean)
    .join("\n\n");
}

export function linkOf(channel: Channel, answers: Answers) {
  const text = messageOf(answers);
  return channel === "whatsapp"
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`
    : `mailto:${EMAIL}?subject=${encodeURIComponent(`New project from ${answers.name.trim()}: ${answers.kind}`)}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`;
}
