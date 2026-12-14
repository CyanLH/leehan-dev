import Image from "next/image";
import { FloatingNav, Resume } from "@/components/ridge/navigation";
import { ProjectIndexLink } from "@/components/ridge/controls";
import { RidgeWork, RidgeCareer, RidgeContact } from "@/components/ridge/work";
import { projects } from "@/data/portfolio";
import { Glyph, Monogram } from "@/components/ridge/visual";
import { github, siteUrl } from "@/data/site";
import { pageMetadata } from "@/data/metadata";
import "./ridge.css";

export const metadata = pageMetadata(
  "이한 | 프론트엔드 엔지니어",
  `6년 이상 React·Next.js 웹 서비스를 개발하고 운영한 이한의 포트폴리오. AI-Kive의 영상 플레이어, LAKUS와 enbrix의 성능 개선 등 ${projects.length}개 프로젝트의 구현 기록과 경력을 소개합니다.`,
  "/",
  "/share/ridgeline.jpg",
  "설산의 능선 위로 Lee Han이라는 이름이 보이는 포트폴리오",
);
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "이한",
  alternateName: "Lee Han",
  jobTitle: "프론트엔드 엔지니어",
  url: siteUrl,
  sameAs: [github],
};
export default function Ridgeline() {
  return (
    <div className="ridge">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <FloatingNav />
      <div className="ridge-body">
        <main id="main">
          <section id="home" className="ridge-hero" data-ridge-surface="photo">
            <span className="dock-point" aria-hidden="true" />
            <header className="sp-top">
              <a
                className="ridge-brand"
                href="#home"
                aria-label="이한, 첫 화면"
              >
                <Monogram />
              </a>
              <Resume />
            </header>
            <div className="ridge-space">
              <div className="ridge-plane">
                <Image
                  src="/photos/_DSC5796.webp"
                  alt="푸른 산그늘 앞으로 햇빛이 비치는 눈 능선"
                  fill
                  sizes="(max-aspect-ratio:2/3) 67vh, 100vw"
                  preload
                />
              </div>
              <div className="ridge-type">
                <p>Frontend Engineer</p>
                <h1 id="hero-title" aria-label="이한 Lee Han">
                  Lee Han
                </h1>
              </div>
              <div className="ridge-plane ridge-edge" aria-hidden="true">
                <Image
                  src="/photos/ridge-foreground.webp"
                  alt=""
                  width={1867}
                  height={670}
                  sizes="(max-aspect-ratio:2/3) 67vh, 100vw"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
            </div>
            <div className="ridge-bottom">
              <div className="ridge-bio">
                <p>프론트엔드 엔지니어 · 6년 이상</p>
                <h2>
                  AI 영상 플랫폼과 커뮤니티,
                  <br />
                  공연 스트리밍 서비스를 만듭니다.
                </h2>
                <a href="#work">
                  대표 사례 보기 <Glyph kind="down" />
                </a>
              </div>
              <ProjectIndexLink count={projects.length} />
            </div>
          </section>
          <RidgeWork />
          <RidgeCareer />
        </main>
        <RidgeContact />
      </div>
    </div>
  );
}
