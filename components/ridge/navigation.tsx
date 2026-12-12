"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { Glyph } from "./visual";
import { resume } from "@/data/site";

const sections = [
  ["work", "Work"],
  ["career", "Experience"],
  ["contact", "Contact"],
] as const;
export function FloatingNav() {
  const nav = useRef<HTMLElement>(null);
  const [paper, setPaper] = useState(false);
  const [docked, setDocked] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [section, setSection] = useState("home");
  useEffect(() => {
    const bar = nav.current;
    if (!bar) return;
    let observer: IntersectionObserver;
    const surfaces = document.querySelectorAll<HTMLElement>(
      "[data-ridge-surface]",
    );
    const observeBar = () => {
      observer?.disconnect();
      const line = Math.min(
        innerHeight - 1,
        Math.round(
          parseFloat(getComputedStyle(bar).top) + bar.offsetHeight / 2,
        ),
      );
      observer = new IntersectionObserver(
        (entries) => {
          const current = entries.find((entry) => entry.isIntersecting)
            ?.target as HTMLElement | undefined;
          if (!current) return;
          setSection(current.closest("section[id],footer[id]")?.id ?? "home");
          setPaper(current.dataset.ridgeSurface === "paper");
        },
        { rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px` },
      );
      surfaces.forEach((surface) => observer.observe(surface));
    };
    const edge = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target.classList.contains("page-end"))
          setAtEnd(entry.isIntersecting);
        else setDocked(entry.boundingClientRect.bottom < 0);
      }
    });
    document
      .querySelectorAll(".ridge .dock-point,.ridge .page-end")
      .forEach((el) => edge.observe(el));
    observeBar();
    window.addEventListener("resize", observeBar);
    return () => {
      observer.disconnect();
      edge.disconnect();
      window.removeEventListener("resize", observeBar);
    };
  }, []);
  const active = atEnd ? "contact" : section;
  return (
    <nav
      ref={nav}
      aria-label="페이지 탐색"
      className="sp-nav"
      data-docked={docked}
      data-paper={paper}
    >
      <GlassButtonGroup
        size="lg"
        material="clear"
        tint={docked ? (paper ? 0.55 : 0.46) : 0.23}
        aria-label="섹션 이동"
      >
        <GlassButtonGroupItem asChild>
          <a
            href="#home"
            aria-label="첫 화면"
            aria-current={active === "home" ? "location" : undefined}
          >
            <Glyph kind="home" />
          </a>
        </GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        {sections.map(([id, label]) => (
          <GlassButtonGroupItem asChild key={id}>
            <a
              href={"#" + id}
              lang="en"
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          </GlassButtonGroupItem>
        ))}
      </GlassButtonGroup>
    </nav>
  );
}
export function GlassAnchor({
  href,
  children,
  icon = "open",
}: {
  href: string;
  children: ReactNode;
  icon?: "open" | "down" | "doc" | "mail";
}) {
  return (
    <GlassButton size="lg" tint={0.23} asChild icon={<Glyph kind={icon} />}>
      <a href={href}>{children}</a>
    </GlassButton>
  );
}
export function Resume() {
  return (
    <GlassAnchor href={resume} icon="doc">
      이력서 PDF
    </GlassAnchor>
  );
}
