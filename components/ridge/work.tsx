import Image from "next/image";
import Link from "next/link";
import { careers, expertise, projects, type Project } from "@/data/portfolio";
import { projectPath, email, github } from "@/data/site";
import { Product, Glyph } from "./visual";
import { CaseSwitch, ServiceRail, RecordLink } from "./controls";
import { GlassAnchor } from "./navigation";

const workBySlug = Object.fromEntries(
  projects.map((work) => [work.slug, work]),
);
const services = [
  [
    "superclub",
    "Server Actions와 TanStack Query로 서버와 클라이언트가 쿼리를 재사용하도록 설계했습니다.",
  ],
  [
    "diverse",
    "WebGL을 화면 안에서만 렌더링하고 GSAP과 스크롤 처리를 조정해 멈춤 현상을 개선했습니다.",
  ],
  [
    "creta",
    "ISR과 캐시 전략을 적용하고 콘텐츠 목록부터 문의까지 API로 연결했습니다.",
  ],
  [
    "cgp",
    "다국어 라우팅을 정비하고 마켓플레이스와 이벤트 화면을 기기별로 개선했습니다.",
  ],
] as const;

function ProductPlate({
  work,
  caption,
  sizes,
}: {
  work: Project;
  caption: string;
  sizes: string;
}) {
  return (
    <figure className={"product-plate plate-" + work.slug}>
      <Link
        href={projectPath(work.slug)}
        aria-label={work.name + " 상세 기록 열기"}
      >
        <Product work={work} sizes={sizes} />
      </Link>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function LakusStudy() {
  const work = workBySlug.lakus;
  return (
    <article className="case-spread lakus-spread">
      <header className="spread-title">
        <h3>LAKUS</h3>
        <p>글로벌 실시간 공연·VOD 플랫폼</p>
      </header>
      <ProductPlate
        work={work}
        sizes="(max-width:740px) 193vw, (max-width:1600px) 55vw, 880px"
        caption="LAKUS 공연 목록 화면 일부"
      />
      <div className="spread-evidence">
        <h4>공연 페이지의 로딩 시간</h4>
        <p className="lcp-result">
          <span aria-hidden="true">4.0</span>
          <Glyph kind="next" />
          <strong aria-hidden="true">
            1.1<small>초</small>
          </strong>
          <span className="sr-only">
            LCP가 4.0초에서 1.1초로 단축되었습니다.
          </span>
        </p>
        <p>
          서버 렌더링으로 주요 콘텐츠의 표시 시간(LCP)을 줄였습니다. SWC와
          Docker 이미지 최적화로 빌드와 배포도 단축했습니다.
        </p>
        <dl className="timings">
          <div>
            <dt>빌드</dt>
            <dd>
              180초 <span>→</span> 45초
            </dd>
          </div>
          <div>
            <dt>배포</dt>
            <dd>
              10분 <span>→</span> 3분
            </dd>
          </div>
        </dl>
        <RecordLink slug="lakus" name="LAKUS" />
      </div>
    </article>
  );
}
function EnbrixStudy() {
  return (
    <article className="case-spread enbrix-spread">
      <header className="spread-title">
        <h3>enbrix</h3>
        <p>에너지 관리·분석 서비스</p>
      </header>
      <div className="spread-evidence">
        <h4>지역 트리 생성 성능</h4>
        <p className="tree-result">
          95<small>% 향상</small>
        </p>
        <p>
          지역 데이터를 트리로 묶는 알고리즘을 바꿨습니다. 기준 데이터의 처리
          성능을 개선하고 대시보드에서 최대 네 개의 그래프를 비교할 수 있게
          했습니다.
        </p>
        <dl className="timings">
          <div>
            <dt>기존 복잡도</dt>
            <dd>O(N²M)</dd>
          </div>
          <div>
            <dt>개선 후</dt>
            <dd>O(N log N)</dd>
          </div>
        </dl>
        <RecordLink slug="enbrix" name="enbrix" />
      </div>
      <ProductPlate
        work={workBySlug.enbrix}
        sizes="(max-width: 540px) 88vw, 452px"
        caption="enbrix의 클라우드·디바이스 구성도"
      />
    </article>
  );
}
export function RidgeWork() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <div className="ridge-exhibit" data-ridge-surface="photo">
        <div className="exhibit-wall" aria-hidden="true">
          <Image src="/photos/_DSC3766.webp" alt="" fill sizes="100vw" />
          <div />
        </div>
        <CaseSwitch>
          <LakusStudy />
          <EnbrixStudy />
        </CaseSwitch>
      </div>
      <div className="service-shelf" data-ridge-surface="photo">
        <ServiceRail
          options={services.map(([slug]) => ({
            value: slug,
            label: workBySlug[slug].name,
          }))}
        >
          {services.map(([slug, note]) => {
            const work = workBySlug[slug];
            return (
              <article key={slug} className={"service-print print-" + slug}>
                <Link
                  className="service-image"
                  href={projectPath(slug)}
                  aria-label={work.name + " 서비스 화면과 구현 기록"}
                >
                  <Product
                    work={work}
                    sizes="(max-width:740px) 82vw, (max-width:1500px) 53vw, 795px"
                  />
                </Link>
                <div className="service-caption">
                  <h3>
                    <Link href={projectPath(slug)}>
                      {work.name} <Glyph kind="open" />
                    </Link>
                  </h3>
                  <p>{note}</p>
                </div>
              </article>
            );
          })}
        </ServiceRail>
      </div>
      <nav
        className="work-directory"
        aria-labelledby="directory-heading"
        id="project-index"
        tabIndex={-1}
        data-ridge-surface="paper"
      >
        <div className="directory-inner">
          <h2 id="directory-heading" lang="en">
            All Projects
          </h2>
          <ul id="project-grid">
            {projects.map((work) => (
              <li key={work.slug}>
                <Link href={projectPath(work.slug)} id={"project-" + work.slug}>
                  <span>
                    <strong>{work.name}</strong>
                    <span className="directory-note">{work.description}</span>
                  </span>
                  <Glyph kind="open" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </section>
  );
}
const employerAliases: Record<string, string> = { 다이버스: "DIVERSE" };
function projectsAt(company: string) {
  const name = company.replace("주식회사 ", "");
  return projects.filter(
    (work) => work.company.split(" · ")[0] === (employerAliases[name] ?? name),
  );
}
export function RidgeCareer() {
  return (
    <section
      className="ridge-history"
      id="career"
      aria-labelledby="history-heading"
      data-ridge-surface="paper"
    >
      <div className="history-photo">
        <Image
          src="/photos/_DSC5774.webp"
          alt="노을빛이 닿은 승강장과 열차"
          fill
          sizes="(max-width:740px) 100vw, 35vw"
        />
      </div>
      <div className="history-content">
        <header>
          <h2 id="history-heading" lang="en">
            Experience
          </h2>
          <p>2020 — 2026</p>
        </header>
        <ol aria-label="회사별 경력과 프로젝트">
          {careers.map((c) => (
            <li key={c.name}>
              <div className="tenure">
                <span>{c.date.replace(" - ", " — ")}</span>
                <span>{c.duration}</span>
              </div>
              <div className="tenure-record">
                <h3>{c.name.replace("주식회사 ", "")}</h3>
                <p>{c.role}</p>
                <div className="tenure-projects">
                  {projectsAt(c.name).map((w) => (
                    <Link key={w.slug} href={projectPath(w.slug)}>
                      {w.name}
                      <Glyph kind="open" />
                    </Link>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="career-skills" id="about">
          <p>React·Next.js 서비스 개발, 렌더링 성능 개선, 배포 자동화</p>
          <details className="sp-skills">
            <summary lang="en">
              Expertise <span aria-hidden="true">＋</span>
            </summary>
            <dl>
              {expertise.map((e) => (
                <div key={e.title}>
                  <dt>{e.title}</dt>
                  <dd>{e.text}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </section>
  );
}
export function RidgeContact() {
  return (
    <footer id="contact" className="author-contact" data-ridge-surface="photo">
      <div className="author-image">
        <Image
          src="/photos/20251012-_DSC3014.webp"
          alt="카메라를 들어 사진을 찍는 이한"
          fill
          sizes="(max-width:740px) 100vw, 52vw"
        />
        <div className="author-edge" />
      </div>
      <div className="author-copy">
        <h2 lang="en">Contact</h2>
        <p className="author-name">프론트엔드 엔지니어 이한입니다.</p>
        <p className="author-note">
          웹 서비스를 만들고, 틈틈이 사진을 찍습니다.
          <br />이 페이지의 설산과 기차역도 직접 촬영했습니다.
        </p>
        <a className="author-email" href={"mailto:" + email}>
          {email}
          <Glyph kind="open" />
        </a>
        <div className="author-links">
          <GlassAnchor href={github}>GitHub</GlassAnchor>
          <a href="#home">
            첫 화면으로 <Glyph kind="down" />
          </a>
        </div>
      </div>
      <span className="page-end" aria-hidden="true" />
    </footer>
  );
}
