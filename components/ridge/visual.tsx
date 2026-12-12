import Image from "next/image";
import type { Project } from "@/data/portfolio";

export function Product({
  work,
  sizes,
  priority = false,
}: {
  work: Project;
  sizes: string;
  priority?: boolean;
}) {
  if (!work.image) return null;
  return (
    <Image
      src={work.image.src}
      alt={work.image.alt}
      width={work.image.width}
      height={work.image.height}
      preload={priority}
      sizes={sizes}
    />
  );
}
export function Glyph({
  kind,
}: {
  kind: "next" | "prev" | "open" | "down" | "doc" | "mail" | "home";
}) {
  const paths = {
    next: "M4 12h15m-6-6 6 6-6 6",
    prev: "M20 12H5m6-6-6 6 6 6",
    open: "M5 18 18 5M7 5h11v11",
    down: "M12 4v15m-6-6 6 6 6-6",
    doc: "M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6m-6 4h6",
    mail: "M3 5h18v14H3z M3 6l9 7 9-7",
    home: "m3 12 9-8 9 8m-15-2v10h12V10",
  };
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind]} />
    </svg>
  );
}
export function Monogram() {
  return (
    <svg
      className="sp-mark"
      viewBox="0 0 48 32"
      width="45"
      height="30"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M7 1h7L8 25h13l-2 6H0zm14 0h7l-3 12h12l3-12h7l-8 30h-7l3.5-12h-12L21 31h-7z"
      />
    </svg>
  );
}
