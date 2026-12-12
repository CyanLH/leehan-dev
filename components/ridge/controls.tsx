"use client";

import { useRef, useEffect, useEffectEvent, type ReactNode } from "react";
import Link from "next/link";
import { readChoice, useProjectChoice } from "./use-project-choice";
import {
  GlassLayer,
  type GlassOptics,
} from "@/components/liquid-glass/glass-layer";
import { Glyph } from "./visual";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { nearestService } from "./rail";
import { projectPath } from "@/data/site";

const lens: GlassOptics = {
  bendMode: "bezel",
  bendDepth: 0.34,
  refraction: 1.72,
  zoom: 1.018,
  rimShine: 0.46,
  shadow: 0.55,
  clearBlur: 0,
  clearBlurEdge: 0.55,
  saturation: 1,
  dispersion: 0.08,
  light: 0.55,
  cursorLight: true,
  borderAlpha: 0,
  reflection: 0.38,
  caustic: 0.1,
};

export function ProjectIndexLink({ count }: { count: number }) {
  return (
    <a
      href="#project-index"
      lang="en"
      aria-label={`All Projects (${count})`}
      className="ridge-lens"
      data-glass-host=""
    >
      <GlassLayer
        material="clear"
        backdrop=".ridge-hero"
        optics={lens}
        tint={0.15}
        blur={0}
      />
      <span>All Projects</span>
      <span className="index-total" aria-hidden="true">
        {String(count).padStart(2, "0")}
      </span>
      <Glyph kind="down" />
    </a>
  );
}

type Selection = { value: string; label: string };

function ProjectSelector({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly Selection[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <GlassTabs
      options={options}
      value={value}
      onValueChange={onChange}
      aria-label={label}
      size="lg"
      className="ridge-selector"
      highlightClassName="ridge-highlight"
    />
  );
}

const caseOptions = [
  { value: "lakus", label: "LAKUS" },
  { value: "enbrix", label: "enbrix" },
];
export function CaseSwitch({ children }: { children: ReactNode[] }) {
  const [selected, setSelected] = useProjectChoice("case", caseOptions);
  return (
    <div className="exhibit-inner">
      <header className="exhibit-head" id="impact-title">
        <h2 id="work-heading" lang="en">
          Case Studies
        </h2>
        <ProjectSelector
          options={caseOptions}
          value={selected}
          onChange={setSelected}
          label="대표 엔지니어링 사례 선택"
        />
        <noscript>
          <a href={projectPath("enbrix")}>enbrix 성능 개선 사례 읽기</a>
        </noscript>
      </header>
      <div
        role="region"
        aria-label={
          selected === "lakus" ? "LAKUS 성능 개선" : "enbrix 성능 개선"
        }
      >
        {children[selected === "lakus" ? 0 : 1]}
      </div>
    </div>
  );
}

export function RecordLink({ slug, name }: { slug: string; name: string }) {
  return (
    <GlassButton
      asChild
      size="lg"
      material="tinted"
      className="bg-[#294955] text-white"
      tempo="quick"
      icon={<Glyph kind="open" />}
    >
      <Link href={projectPath(slug)} aria-label={name + " 구현 기록 읽기"}>
        구현 기록 읽기
      </Link>
    </GlassButton>
  );
}

function scrollToService(
  rail: HTMLDivElement,
  index: number,
  behavior: ScrollBehavior,
) {
  const card = rail.children[index] as HTMLElement;
  const first = rail.firstElementChild as HTMLElement;
  rail.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior });
}

export function ServiceRail({
  options,
  children,
}: {
  options: Selection[];
  children: ReactNode[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useProjectChoice("service", options);
  const destination = useRef<number | null>(null);
  const keyboard = useRef(false);

  const realign = useEffectEvent((rail: HTMLDivElement) => {
    const index = options.findIndex((option) => option.value === active);
    destination.current = index;
    scrollToService(rail, index, "instant");
  });

  useEffect(() => {
    const rail = track.current;
    if (!rail) return;
    const restore = () => {
      const value = readChoice("service", options);
      const index = options.findIndex((option) => option.value === value);
      destination.current = index;
      scrollToService(rail, index, "instant");
    };
    restore();
    window.addEventListener("popstate", restore);
    let scheduled = 0;
    let width = rail.clientWidth;
    const sync = () => {
      scheduled = 0;
      if (width !== rail.clientWidth) {
        width = rail.clientWidth;
        realign(rail);
      }
      const { nearest, distance } = nearestService(
        Array.from(rail.children, (card) => (card as HTMLElement).offsetLeft),
        rail.scrollWidth - rail.clientWidth,
        rail.scrollLeft,
      );
      if (
        destination.current !== null &&
        distance < 2 &&
        nearest === destination.current
      )
        destination.current = null;
      if (destination.current === null) setActive(options[nearest].value);
    };
    const schedule = () => {
      if (!scheduled) scheduled = requestAnimationFrame(sync);
    };
    const release = () => {
      destination.current = null;
      schedule();
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(rail);
    rail.addEventListener("scroll", schedule, { passive: true });
    rail.addEventListener("scrollend", schedule);
    rail.addEventListener("pointerdown", release);
    rail.addEventListener("wheel", release, { passive: true });
    rail.addEventListener("keydown", release);
    return () => {
      window.removeEventListener("popstate", restore);
      resize.disconnect();
      rail.removeEventListener("scroll", schedule);
      rail.removeEventListener("scrollend", schedule);
      rail.removeEventListener("pointerdown", release);
      rail.removeEventListener("wheel", release);
      rail.removeEventListener("keydown", release);
      cancelAnimationFrame(scheduled);
    };
  }, [options, setActive]);

  function select(value: string) {
    const rail = track.current;
    if (!rail) return;
    const next = options.findIndex((option) => option.value === value);
    destination.current = next;
    setActive(value);
    const behavior =
      keyboard.current || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth";
    scrollToService(rail, next, behavior);
  }
  return (
    <>
      <header className="service-head">
        <h2 lang="en">Selected Works</h2>
        <div
          onKeyDownCapture={(event) => {
            keyboard.current = true;
            if (event.key !== "Tab" || event.shiftKey) return;
            const index = options.findIndex(
              (option) => option.value === active,
            );
            const link = track.current?.children[index]?.querySelector("a");
            if (link) {
              event.preventDefault();
              link.focus();
            }
          }}
          onPointerDownCapture={() => {
            keyboard.current = false;
          }}
        >
          <ProjectSelector
            options={options}
            value={active}
            onChange={select}
            label="서비스 화면 선택"
          />
        </div>
      </header>
      <div
        ref={track}
        onFocusCapture={(event) => {
          if (!event.target.matches(":focus-visible")) return;
          const rail = event.currentTarget;
          const index = Array.from(rail.children).findIndex((card) =>
            card.contains(event.target),
          );
          if (index < 0) return;
          destination.current = index;
          setActive(options[index].value);
          scrollToService(rail, index, "instant");
        }}
        onClickCapture={(event) => {
          const link =
            event.target instanceof Element ? event.target.closest("a") : null;
          const index = Array.from(event.currentTarget.children).findIndex(
            (card) => link && card.contains(link),
          );
          if (index >= 0) {
            destination.current = index;
            setActive(options[index].value);
          }
        }}
        className="service-track"
        aria-label="네 서비스의 실제 화면"
        role="region"
      >
        {children}
      </div>
    </>
  );
}
