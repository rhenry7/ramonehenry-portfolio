import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/site";
import { Desktop } from "@/components/desktop/desktop";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary },
  };
}

/** A shareable link to one project: the desktop with that project's window open. */
export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  if (!getProject(slug)) notFound();
  return <Desktop initialProject={slug} />;
}
