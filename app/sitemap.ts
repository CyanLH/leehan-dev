import type { MetadataRoute } from "next";
import { projects } from "@/data/portfolio";
import { projectPath, siteUrl } from "@/data/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...projects.map((project) => projectPath(project.slug))].map(
    (path) => ({ url: new URL(path, siteUrl).href }),
  );
}
