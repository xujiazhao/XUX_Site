"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RiBriefcaseLine } from "react-icons/ri";
import type { PostSummary } from "@/lib/api";
import type { LifePhoto } from "@/lib/life-gallery";
import {
  DEFAULT_VIEW_ID,
  VIEW_QUERY_PARAM,
  VIEW_STORAGE_KEY,
  getItemTier,
  getViewIntro,
  partitionByTier,
  resolveViewParam,
  type ViewId,
} from "@/lib/personas";
import { SelfIntro, SubtitleLensSwitcher } from "./self-intro";
import { ExperienceGrid } from "./experience-grid";
import { ProjectCard } from "./content-cards";
import { WritingSection } from "./writing-section";
import { LifeView } from "./life-view";
import { ExpandableToggleButton } from "./expandable-toggle-button";
import { useExpandableGrid } from "./use-expandable-grid";
import { usePersonaTransition } from "./use-persona-transition";

type Props = {
  lang: string;
  experiences: PostSummary[];
  projects: PostSummary[];
  writings: PostSummary[];
  lifePhotos: LifePhoto[];
  initialView?: ViewId;
};

function isClientHydrated(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.hasAttribute("data-site-hydrated")
  );
}

function readHydratedView(fallback: ViewId): ViewId {
  if (fallback === "life" || !isClientHydrated()) return fallback;
  const params = new URLSearchParams(window.location.search);
  const fromUrl = resolveViewParam(params.get(VIEW_QUERY_PARAM));
  if (fromUrl) return fromUrl;
  return fallback;
}

function ProjectSection({
  featured,
  display,
  hidden,
  viewId,
  lang,
  isEn,
}: {
  featured: PostSummary[];
  display: PostSummary[];
  hidden: PostSummary[];
  viewId: ViewId;
  lang: string;
  isEn: boolean;
}) {
  const {
    containerRef: gridRef,
    contentVisible,
    expanded,
    isAnimating,
    toggle,
  } = useExpandableGrid<HTMLDivElement>({
    homePathname: `/${lang}`,
    sectionKey: `project-${viewId}`,
  });

  const featuredSlugs = useMemo(
    () => new Set(featured.map((item) => item.slug)),
    [featured],
  );
  const visible = useMemo(() => [...featured, ...display], [featured, display]);

  return (
    <section className="mb-12 md:mb-20">
      <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
        {isEn ? "Project" : "项目"}
      </h2>
      <div
        ref={gridRef}
        className="homepage-media-breakout homepage-project-grid grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {visible.map((post, index) => (
          <div key={post.slug} data-collapse-base="">
            <ProjectCard
              post={post}
              lang={lang}
              priority={index < 3}
              introOverride={getViewIntro(post, viewId)}
              featured={featuredSlugs.has(post.slug)}
            />
          </div>
        ))}
        {hidden.map((post) => (
          <div
            key={post.slug}
            style={!expanded ? { display: "none" } : undefined}
            inert={!contentVisible}
            className={`transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
              contentVisible
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0"
            }`}
          >
            <ProjectCard
              post={post}
              lang={lang}
              introOverride={getViewIntro(post, viewId)}
            />
          </div>
        ))}
      </div>
      {hidden.length > 0 && (
        <div className="mt-6 flex justify-center">
          <ExpandableToggleButton
            onClick={toggle}
            disabled={isAnimating}
            expanded={expanded}
            label={
              expanded
                ? isEn
                  ? "Show less"
                  : "收起其余项目"
                : isEn
                  ? `View ${hidden.length} more projects`
                  : `查看其余 ${hidden.length} 个项目`
            }
          />
        </div>
      )}
    </section>
  );
}

export function PersonalizedHome({
  lang,
  experiences,
  projects,
  writings,
  lifePhotos,
  initialView = DEFAULT_VIEW_ID,
}: Props) {
  const isEn = lang === "en";
  const router = useRouter();
  const contentLayerRef = useRef<HTMLDivElement>(null);
  const [hydratedInitial] = useState<ViewId>(() =>
    readHydratedView(initialView),
  );
  const { selectedView, displayedView, setImmediate, transitionTo } =
    usePersonaTransition(hydratedInitial, contentLayerRef);

  const isDedicatedLifeRoute = initialView === "life";

  useEffect(() => {
    router.prefetch(isDedicatedLifeRoute ? `/${lang}` : `/${lang}/life`);
  }, [isDedicatedLifeRoute, lang, router]);

  // Sync URL query on initial load (only when not on dedicated /life route)
  useEffect(() => {
    if (isDedicatedLifeRoute) {
      setImmediate("life");
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const urlView = resolveViewParam(params.get(VIEW_QUERY_PARAM));
    if (urlView === "life") {
      const url = new URL(window.location.href);
      url.searchParams.delete(VIEW_QUERY_PARAM);
      router.replace(`/${lang}/life${url.search}${url.hash}`, { scroll: false });
    } else if (urlView) {
      setImmediate(urlView);
      try {
        localStorage.setItem(VIEW_STORAGE_KEY, urlView);
      } catch {
        // ignore
      }
    }
  }, [isDedicatedLifeRoute, lang, router, setImmediate]);

  // Keep synced with browser back/forward
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      if (path === `/${lang}/life` || path === `/${lang}/life/`) {
        void transitionTo("life");
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const urlView =
        resolveViewParam(params.get(VIEW_QUERY_PARAM)) ?? DEFAULT_VIEW_ID;
      void transitionTo(urlView);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [lang, transitionTo]);

  const handleSelectView = useCallback(
    (nextView: ViewId) => {
      try {
        localStorage.setItem(VIEW_STORAGE_KEY, nextView);
      } catch {
        // ignore
      }

      const url = new URL(window.location.href);
      const path = nextView === "life" ? `/${lang}/life` : `/${lang}`;
      if (nextView === DEFAULT_VIEW_ID || nextView === "life") {
        url.searchParams.delete(VIEW_QUERY_PARAM);
      } else {
        url.searchParams.set(VIEW_QUERY_PARAM, nextView);
      }

      const target = path + url.search + url.hash;
      // A pathname change must commit the matching Next route, metadata and
      // history tree. Only query-only switches share the current page.
      if (path !== url.pathname) {
        router.replace(target, { scroll: false });
        return;
      }

      window.history.replaceState(window.history.state, "", target);
      void transitionTo(nextView);
    },
    [lang, router, transitionTo],
  );

  const tieredExperiences = useMemo(
    () => partitionByTier(experiences, displayedView),
    [experiences, displayedView],
  );
  const tieredProjects = useMemo(
    () => partitionByTier(projects, displayedView, 6, 6),
    [projects, displayedView],
  );
  const tieredWritings = useMemo(
    () => partitionByTier(writings, displayedView, 6),
    [writings, displayedView],
  );
  const lifeNotes = useMemo(() => {
    // Keep the archive's newest-first order across both visible tiers.
    const notes = writings.filter((post) => getItemTier(post, "life") !== "hide");
    return notes.length ? notes : writings;
  }, [writings]);

  return (
    <div className="mt-9 md:mt-16">
      {/* Stable anchor: Name + Interactive Subtitle Lens */}
      <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-tight md:pr-8 mb-2">
        {isEn ? "Jiazhao Xu" : "许嘉昭"}
      </h1>
      <SubtitleLensSwitcher
        lang={lang}
        viewId={selectedView}
        onSelectView={handleSelectView}
      />

      {/* Unified fade-out -> swap -> fade-in content layer */}
      <div ref={contentLayerRef}>
        <SelfIntro
          lang={lang}
          viewId={displayedView}
          onSelectView={handleSelectView}
          hideHeading
          hideSubtitle
        />

        {displayedView === "life" ? (
          <LifeView
            lang={lang}
            notes={lifeNotes}
            photos={lifePhotos}
          />
        ) : (
          <>
            {/* 1. Experience (always show all rows, reordered by tier without folding) */}
            <section key={`experience-${displayedView}`} className="mb-12 md:mb-20">
              <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
                {isEn ? "Experience" : "经历"}
              </h2>
              <ExperienceGrid
                experiences={[
                  ...tieredExperiences.featured,
                  ...tieredExperiences.display,
                  ...tieredExperiences.hidden,
                ]}
                sectionKeySuffix={displayedView}
                lang={lang}
                isEn={isEn}
                icon={
                  <RiBriefcaseLine
                    className="w-4 h-4"
                    style={{ position: "relative", top: "1px" }}
                  />
                }
              />
            </section>

            {/* 2. Project (with Featured badges when a specific lens is active) */}
            <ProjectSection
              key={`project-${displayedView}`}
              featured={tieredProjects.featured}
              display={tieredProjects.display}
              hidden={tieredProjects.hidden}
              viewId={displayedView}
              lang={lang}
              isEn={isEn}
            />

            {/* 3. Writing */}
            <WritingSection
              key={`writing-${displayedView}`}
              writings={[
                ...tieredWritings.featured,
                ...tieredWritings.display,
              ]}
              extraWritings={tieredWritings.hidden}
              sectionKeySuffix={displayedView}
              lang={lang}
              isEn={isEn}
            />
          </>
        )}
      </div>
    </div>
  );
}
