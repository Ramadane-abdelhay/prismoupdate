import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProjectPage } from "../components/projects/ProjectPage";
import { getProject } from "../lib/projects";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { slug: project.slug };
  },
  head: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) return { meta: [{ title: "Project | Prismo Lab" }] };
    return {
      meta: [
        { title: `${project.title} | Prismo Lab` },
        { name: "description", content: project.intro },
        { property: "og:title", content: `${project.title} | Prismo Lab` },
        { property: "og:description", content: project.intro },
      ],
    };
  },
  component: Page,
});

function Page() {
  const { slug } = Route.useLoaderData() as { slug: string };
  return <ProjectPage slug={slug} />;
}
