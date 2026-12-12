import Link from "next/link";
import { projects, type Project } from "@/data/portfolio";
import { projectPath, resume } from "@/data/site";
import { Glyph, Product } from "./visual";
import { RecordPicker } from "./record-picker";

export function CaseStudy({ work }: { work: Project }) {
  const next = projects[(projects.indexOf(work) + 1) % projects.length];
  return (
    <main id="main" className="sp-case case-ridge">
      <div className="case-bar">
        <Link href={"/#project-" + work.slug}>
          <Glyph kind="prev" /> 프로젝트 목록
        </Link>
        <a href={resume}>
          이력서 PDF <Glyph kind="doc" />
        </a>
      </div>
      <header>
        <p>{work.company}</p>
        <h1>{work.name}</h1>
        <h2>{work.description}</h2>
      </header>
      <RecordPicker
        slug={work.slug}
        options={projects.map((p) => ({ label: p.name, value: p.slug }))}
      />
      {work.image && (
        <figure className={"case-screen case-screen-" + work.slug}>
          <Product work={work} sizes="(max-width: 740px) 90vw, 76vw" priority />
          <figcaption>
            {work.image.alt} · <a href={work.image.src}>원본 보기</a>
          </figcaption>
        </figure>
      )}
      <div className="case-text">
        <h2>구현 기록</h2>
        <div className="sp-facts">
          <p>{work.intro}</p>
          <ul>
            {work.details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <small>{work.tags.join(" / ")}</small>
        </div>
      </div>
      <Link className="case-next" href={projectPath(next.slug)}>
        <span>다음 프로젝트</span>
        <strong>{next.name}</strong>
        <Glyph kind="next" />
      </Link>
    </main>
  );
}
