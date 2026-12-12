import type { Metadata } from "next";
import { siteUrl } from "./site";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image: string,
  imageAlt: string,
): Metadata {
  const url = new URL(path, siteUrl);
  const card = {
    url: new URL(image, siteUrl),
    width: 1200,
    height: 630,
    alt: imageAlt,
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "ko_KR",
      siteName: "이한 · Frontend Engineer",
      images: [card],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [card],
    },
  };
}
