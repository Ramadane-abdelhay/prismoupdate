import { createFileRoute } from "@tanstack/react-router";
import { LightJourney } from "../components/LightJourney";

/** A second idea for the contact page, to compare. Not in the menu. */
export const Route = createFileRoute("/contact2")({
  head: () => ({
    meta: [{ title: "Contact | Prismo Lab" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: LightJourney,
});
