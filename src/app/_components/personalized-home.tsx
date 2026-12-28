"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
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
import { replaceHomeViewUrl } from "./home-return-history";
import { HOME_TRANSITION_CLASS, navigateWithPageLoader } from "./navigation-transition";

type Props = {
  lang: string;
  experiences: PostSummary[];
  projects: PostSummary[];
  writings: PostSummary[];
  lifePhotos: LifePhoto[];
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

const INITIAL_PROJECT_COUNT = 6;
const MAX_PROJECT_COUNT = 9;
const FOOTER_LINK_CLASS =
  "inline-flex min-h-11 items-center px-2 text-sm text-neutral-600 underline underline-offset-4 hover:decoration-2 dark:text-neutral-300 md:min-h-8";

function ProjectSection({
  projects,
  viewId,
  lang,
  isEn,
}: {
  projects: PostSummary[];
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

  const priority = (post: PostSummary) =>
    post.personaSorting?.[viewId] ?? post.sorting ?? 0;
  const ranked = [...projects].sort((a, b) => priority(b) - priority(a));
  const { featured, display } = partitionByTier(ranked, viewId);
  const ordered = [...featured, ...display].slice(0, MAX_PROJECT_COUNT);
  const extraCount = ordered.length - INITIAL_PROJECT_COUNT;
  if (!ordered.length) return null;

  return (
    <section id="project" className="mb-12 scroll-mt-20 md:mb-20">
      <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
        {isEn ? "Project" : "项目"}
      </h2>
      <div
        ref={gridRef}
        className="homepage-media-breakout homepage-project-grid grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {ordered.map((post, index) => {
          const isExtra = index >= INITIAL_PROJECT_COUNT;
          const concealed = isExtra && !contentVisible;
          return (
            <div
              key={post.slug}
              data-collapse-base={isExtra ? undefined : ""}
              style={isExtra && !expanded ? { display: "none" } : undefined}
              inert={concealed}
              className={`transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
                concealed ? "pointer-events-none -translate-y-2 opacity-0" : ""
              }`}
            >
              <ProjectCard
                post={post}
                lang={lang}
                priority={index < 3}
                introOverride={getViewIntro(post, viewId)}
                featured={index < featured.length}
              />
            </div>
          );
        })}
      </div>
      {extraCount > 0 && (
        <div className="mt-6 flex justify-center">
          <ExpandableToggleButton
            onClick={toggle}
            disabled={isAnimating}
            expanded={expanded}
            label={
              expanded
                ? isEn
                  ? "Show less"
                  : "收起项目"
                : isEn
                  ? `View ${extraCount} more ${extraCount === 1 ? "project" : "projects"}`
                  : `再看 ${extraCount} 个项目`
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
}: Props) {
  const isEn = lang === "en";
  const router = useRouter();
  const isDedicatedLifeRoute = useSelectedLayoutSegment() === "life";
  const [professionalView, setProfessionalView] = useState<ViewId>(() =>
    readHydratedView(DEFAULT_VIEW_ID),
  );
  const displayedView = isDedicatedLifeRoute ? "life" : professionalView;
  const workHref = professionalView === DEFAULT_VIEW_ID || professionalView === "life"
    ? `/${lang}`
    : `/${lang}?${VIEW_QUERY_PARAM}=${professionalView}`;

  useEffect(() => {
    router.prefetch(isDedicatedLifeRoute ? `/${lang}` : `/${lang}/life`);
  }, [isDedicatedLifeRoute, lang, router]);

  // Resolve deep links before the incoming page becomes visible. Next owns
  // navigation between the home and Life routes, including browser history.
  useLayoutEffect(() => {
    if (isDedicatedLifeRoute) return;
    const syncView = () => {
      const url = new URL(window.location.href);
      if (url.pathname !== `/${lang}`) return;
      const view = resolveViewParam(url.searchParams.get(VIEW_QUERY_PARAM));
      if (view === "life") {
        url.searchParams.delete(VIEW_QUERY_PARAM);
        router.replace(`/${lang}/life${url.search}${url.hash}`, { scroll: false });
        return;
      }
      setProfessionalView(view ?? DEFAULT_VIEW_ID);
      if (view) {
        try {
          localStorage.setItem(VIEW_STORAGE_KEY, view);
        } catch {
          // Storage is optional.
        }
      }
    };
    syncView();
    window.addEventListener("popstate", syncView);
    return () => window.removeEventListener("popstate", syncView);
  }, [isDedicatedLifeRoute, lang, router]);

  const handleSelectView = useCallback(
    (nextView: ViewId) => {
      // Reselecting the current title can supersede an in-flight selection.
      if (
        nextView === displayedView &&
        !document.documentElement.classList.contains(HOME_TRANSITION_CLASS)
      ) return;
      const url = new URL(window.location.href);
      const path = nextView === "life" ? `/${lang}/life` : `/${lang}`;
      if (nextView === DEFAULT_VIEW_ID || nextView === "life") {
        url.searchParams.delete(VIEW_QUERY_PARAM);
      } else {
        url.searchParams.set(VIEW_QUERY_PARAM, nextView);
      }

      const target = path + url.search + url.hash;
      navigateWithPageLoader({
        scope: "home-content",
        targetPathname: path,
        navigate: () => {
          try {
            localStorage.setItem(VIEW_STORAGE_KEY, nextView);
          } catch {
            // The URL remains the source of truth.
          }
          if (path !== window.location.pathname) {
            router.replace(target, { scroll: false });
          } else {
            replaceHomeViewUrl(target);
            if (nextView !== "life") setProfessionalView(nextView);
          }
        },
      });
    },
    [displayedView, lang, router],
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
      <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-tight md:pr-8 mb-2">
        {isEn ? "Jiazhao Xu" : "许嘉昭"}
      </h1>
      <SubtitleLensSwitcher
        lang={lang}
        viewId={displayedView}
        onSelectView={handleSelectView}
      />

      <div data-home-content>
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
            <section id="experience" className="mb-12 scroll-mt-20 md:mb-20">
              <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
                {isEn ? "Experience" : "经历"}
              </h2>
              <ExperienceGrid
                experiences={experiences}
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

            <ProjectSection
              key={`project-${displayedView}`}
              projects={projects}
              viewId={displayedView}
              lang={lang}
              isEn={isEn}
            />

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

        <nav
          aria-label={isEn ? "Explore more" : "更多内容"}
          className="flex items-center justify-center gap-2 pb-6 md:pb-10"
        >
          <Link href={`/${lang}/visual`} className={FOOTER_LINK_CLASS}>
            {isEn ? "Design Archive" : "设计档案"}
          </Link>
          <span aria-hidden="true" className="h-3 w-px bg-neutral-300 dark:bg-neutral-600" />
          <Link
            href={isDedicatedLifeRoute ? workHref : `/${lang}/life`}
            data-home-view-link
            className={FOOTER_LINK_CLASS}
          >
            {isDedicatedLifeRoute
              ? isEn ? "Work & Projects" : "工作与项目"
              : isEn ? "Life & Photography" : "生活与摄影"}
          </Link>
        </nav>
      </div>
    </div>
  );
}
