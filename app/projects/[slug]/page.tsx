import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/ridge/case-study";
import { projects } from "@/data/portfolio";
import { projectPath } from "@/data/site";
import { pageMetadata } from "@/data/metadata";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
type Props = PageProps<"/projects/[slug]">;
async function resolveProject(params: Props["params"]) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const work = await resolveProject(params);
  return pageMetadata(
    work.name + " 구현 기록 | 이한",
    work.description + " · " + work.intro,
    projectPath(work.slug),
    "/share/" + work.slug + ".jpg",
    work.image?.alt ?? work.name + " 구현 기록",
  );
}
export default async function ProjectPage({ params }: Props) {
  return <CaseStudy work={await resolveProject(params)} />;
}
