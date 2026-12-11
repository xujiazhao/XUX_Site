"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { RiBriefcaseLine } from "react-icons/ri";
import type { PostSummary } from "@/lib/api";
import {
  DEFAULT_PERSONA_ID,
  PERSONA_LIST,
  PERSONA_QUERY_PARAM,
  PERSONA_STORAGE_KEY,
  PERSONAS,
  getPersonaIntro,
  partitionItemsForPersona,
  resolvePersonaParam,
  type HomeSectionId,
  type PersonaId,
} from "@/lib/personas";
import { PersonaTablist, SelfIntro } from "./self-intro";
import { ExperienceGrid } from "./experience-grid";
import { ProjectCard } from "./content-cards";
import { WritingSection } from "./writing-section";
import { CreationSection } from "./creation-section";
import { ExpandableToggleButton } from "./expandable-toggle-button";
import { useExpandableGrid } from "./use-expandable-grid";
import { ChatWidget } from "./chat-widget";
import { LifeGallerySection } from "./life-gallery-section";
import { usePersonaTransition } from "./use-persona-transition";

type Props = {
  lang: string;
  experiences: PostSummary[];
  projects: PostSummary[];
  writings: PostSummary[];
  creations: PostSummary[];
  initialForceWelcome?: boolean;
};

type HomeStage = "welcome" | "rising" | "ready";

const WELCOME_COUNTDOWN_MS = 7000;
const COUNTDOWN_TICK_MS = 250;
const RISE_TRANSITION_MS = 460;

const WELCOME_BUTTON_CLASS =
  "liquid-glass-control inline-flex min-h-[3.75rem] w-full appearance-none select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-7 py-4 text-base font-medium text-neutral-900 transition-[color,background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE9933] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-neutral-100 dark:focus-visible:ring-offset-neutral-950 md:w-auto";

function WelcomeControls({
  lang,
  isRising,
  onChoose,
}: {
  lang: string;
  isRising: boolean;
  onChoose: (personaId: PersonaId) => void;
}) {
  const isEn = lang === "en";
  const [remainingMs, setRemainingMs] = useState(WELCOME_COUNTDOWN_MS);
  const [hoveredId, setHoveredId] = useState<PersonaId | null>(null);
  const chosenRef = useRef(false);

  const commit = useCallback(
    (personaId: PersonaId) => {
      if (chosenRef.current) return;
      chosenRef.current = true;
      onChoose(personaId);
    },
    [onChoose],
  );

  // Countdown pauses while user hovers/focuses any option or during rise transition
  useEffect(() => {
    if (hoveredId !== null || isRising) return;
    const timer = window.setInterval(() => {
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - COUNTDOWN_TICK_MS);
        if (next === 0) {
          window.clearInterval(timer);
          commit(DEFAULT_PERSONA_ID);
        }
        return next;
      });
    }, COUNTDOWN_TICK_MS);
    return () => window.clearInterval(timer);
  }, [hoveredId, isRising, commit]);

  // Keyboard shortcuts: 1-5 to pick, Escape to enter default
  useEffect(() => {
    if (isRising) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        commit(DEFAULT_PERSONA_ID);
        return;
      }
      const index = Number(event.key) - 1;
      if (index >= 0 && index < PERSONA_LIST.length) {
        commit(PERSONA_LIST[index].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRising, commit]);

  const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
  const defaultPersona = PERSONAS[DEFAULT_PERSONA_ID];
  const hoveredPersona = hoveredId ? PERSONAS[hoveredId] : null;

  return (
    <div
      className={`transition-opacity duration-200 ease-out motion-reduce:transition-none ${
        isRising ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <p className="mb-8 text-[clamp(1.125rem,4.8vw,1.75rem)] tracking-tight text-[#EE9933] md:text-3xl">
        {isEn
          ? "I’ve explored many fields—which side would you like to get to know?"
          : "我探索了很多领域，你更想了解我的哪一面？"}
      </p>

      {/* Five larger unified Liquid Glass buttons */}
      <div
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:flex md:flex-wrap"
        onMouseLeave={() => setHoveredId(null)}
      >
        {PERSONA_LIST.map((persona) => {
          const label = isEn ? persona.label.en : persona.label.zh;

          return (
            <button
              key={persona.id}
              type="button"
              onClick={() => commit(persona.id)}
              onMouseEnter={() => setHoveredId(persona.id)}
              onFocus={() => setHoveredId(persona.id)}
              onBlur={() => setHoveredId(null)}
              className={`${WELCOME_BUTTON_CLASS} cursor-pointer`}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Text-only countdown / hover preview matching body text typography */}
      <p className="mt-6 min-h-[2rem] text-lg leading-relaxed">
        {hoveredPersona ? (
          <span
            key={hoveredPersona.id}
            className="inline-block animate-language-content-in"
          >
            {isEn ? hoveredPersona.tagline.en : hoveredPersona.tagline.zh}
          </span>
        ) : (
          <span className="text-neutral-500 dark:text-neutral-400">
            {isEn
              ? `Auto-entering ${defaultPersona.label.en} in ${remainingSeconds}s`
              : `${remainingSeconds}s 后自动进入「${defaultPersona.label.zh}」`}
          </span>
        )}
      </p>
    </div>
  );
}

function ProjectSection({
  featured,
  extra,
  personaId,
  lang,
  isEn,
}: {
  featured: PostSummary[];
  extra: PostSummary[];
  personaId: PersonaId;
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
    sectionKey: `project-${personaId}`,
  });

  return (
    <section className="mb-32">
      <h2 className="mb-8 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
        {isEn ? "Project" : "项目"}
      </h2>
      <div
        ref={gridRef}
        className="homepage-media-breakout homepage-project-grid grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {featured.map((post, index) => (
          <div key={post.slug} data-collapse-base="">
            <ProjectCard
              post={post}
              lang={lang}
              priority={index < 3}
              introOverride={getPersonaIntro(post, personaId)}
            />
          </div>
        ))}
        {extra.map((post) => (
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
              introOverride={getPersonaIntro(post, personaId)}
            />
          </div>
        ))}
      </div>
      {extra.length > 0 && (
        <div className="mt-8 flex justify-center">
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
                  ? `View ${extra.length} more projects`
                  : `查看其余 ${extra.length} 个项目`
            }
          />
        </div>
      )}
    </section>
  );
}

function isClientHydrated(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.hasAttribute("data-site-hydrated")
  );
}

function readHydratedPersona(): PersonaId {
  if (!isClientHydrated()) return DEFAULT_PERSONA_ID;
  const params = new URLSearchParams(window.location.search);
  const fromUrl = resolvePersonaParam(params.get(PERSONA_QUERY_PARAM));
  if (fromUrl) return fromUrl;
  try {
    const fromStorage = resolvePersonaParam(
      localStorage.getItem(PERSONA_STORAGE_KEY),
    );
    if (fromStorage) return fromStorage;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PERSONA_ID;
}

export function PersonalizedHome({
  lang,
  experiences,
  projects,
  writings,
  creations,
  initialForceWelcome = false,
}: Props) {
  const isEn = lang === "en";
  const router = useRouter();
  const contentLayerRef = useRef<HTMLDivElement>(null);
  const [initialPersona] = useState<PersonaId>(readHydratedPersona);
  const {
    selectedPersona,
    displayedPersona,
    setImmediate,
    fadeInFromHidden,
    transitionTo,
  } = usePersonaTransition(initialPersona, contentLayerRef);

  const [stage, setStage] = useState<HomeStage>(() => {
    if (!initialForceWelcome) return "ready";
    if (!isClientHydrated()) return "welcome";
    const isOnWelcomePath =
      window.location.pathname === `/${lang}/welcome` ||
      window.location.pathname === `/${lang}/welcome/`;
    const hasViewParam = Boolean(
      resolvePersonaParam(
        new URLSearchParams(window.location.search).get(PERSONA_QUERY_PARAM),
      ),
    );
    return isOnWelcomePath && !hasViewParam ? "welcome" : "ready";
  });
  const [animateRise, setAnimateRise] = useState(false);
  const [enteredFromWelcome, setEnteredFromWelcome] = useState(false);
  const riseTimerRef = useRef<number | null>(null);
  const routeSyncTimerRef = useRef<number | null>(null);

  const syncUrlParam = useCallback(
    (nextId: PersonaId) => {
      try {
        const url = new URL(window.location.href);
        url.pathname = `/${lang}`;
        url.searchParams.delete("welcome");
        url.searchParams.delete("new");
        url.searchParams.set(PERSONA_QUERY_PARAM, nextId);
        window.history.replaceState(window.history.state, "", url.toString());
      } catch {
        // ignore history errors in restricted contexts
      }
    },
    [lang],
  );

  // Prefetch the canonical home route while on /welcome so replacing the route
  // after the welcome transition commits instantaneously with zero flash.
  useEffect(() => {
    if (initialForceWelcome) {
      router.prefetch(`/${lang}`);
    }
  }, [initialForceWelcome, lang, router]);

  useEffect(() => {
    return () => {
      if (riseTimerRef.current !== null) {
        window.clearTimeout(riseTimerRef.current);
      }
      if (routeSyncTimerRef.current !== null) {
        window.clearTimeout(routeSyncTimerRef.current);
      }
    };
  }, []);

  // Resolve initial persona from URL -> localStorage -> first-visit welcome stage
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlPersona = resolvePersonaParam(params.get(PERSONA_QUERY_PARAM));
    const isOnWelcomePath =
      window.location.pathname === `/${lang}/welcome` ||
      window.location.pathname === `/${lang}/welcome/`;

    if (initialForceWelcome && isOnWelcomePath && !urlPersona) {
      setStage("welcome");
      return;
    }

    if (params.has("welcome") || params.has("new")) {
      setStage("welcome");
      return;
    }

    if (urlPersona) {
      setImmediate(urlPersona);
      setStage("ready");
      try {
        localStorage.setItem(PERSONA_STORAGE_KEY, urlPersona);
      } catch {
        // ignore storage quota/privacy mode errors
      }
      return;
    }

    let stored: PersonaId | null = null;
    try {
      stored = resolvePersonaParam(localStorage.getItem(PERSONA_STORAGE_KEY));
    } catch {
      stored = null;
    }

    if (stored) {
      setImmediate(stored);
      setStage("ready");
      return;
    }

    setStage("welcome");
  }, [initialForceWelcome, lang, setImmediate]);

  // Trigger clean cubic ease-out fade-in right before first paint when entering `ready` from welcome
  useLayoutEffect(() => {
    if (stage === "ready" && enteredFromWelcome) {
      void fadeInFromHidden();
    }
  }, [stage, enteredFromWelcome, fadeInFromHidden]);

  // Sync if user navigates via browser back/forward with ?view=
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const urlPersona = resolvePersonaParam(params.get(PERSONA_QUERY_PARAM));
      if (urlPersona) {
        setStage("ready");
        void transitionTo(urlPersona);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [transitionTo]);

  const enterPersonaWithRise = useCallback(
    (nextId: PersonaId) => {
      setImmediate(nextId);
      try {
        localStorage.setItem(PERSONA_STORAGE_KEY, nextId);
      } catch {
        // ignore
      }

      const targetUrl = `/${lang}?${PERSONA_QUERY_PARAM}=${nextId}`;
      const needsRouteReplace =
        initialForceWelcome ||
        window.location.pathname !== `/${lang}` ||
        new URLSearchParams(window.location.search).has("welcome") ||
        new URLSearchParams(window.location.search).has("new");

      syncUrlParam(nextId);

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion) {
        setAnimateRise(false);
        setEnteredFromWelcome(false);
        setStage("ready");
        if (needsRouteReplace) {
          router.replace(targetUrl, { scroll: false });
        }
        return;
      }

      // Smoothly lift the heading from centered welcome position to the normal top position
      setAnimateRise(true);
      setEnteredFromWelcome(true);
      setStage("rising");
      if (riseTimerRef.current !== null) {
        window.clearTimeout(riseTimerRef.current);
      }
      if (routeSyncTimerRef.current !== null) {
        window.clearTimeout(routeSyncTimerRef.current);
      }
      riseTimerRef.current = window.setTimeout(() => {
        setStage("ready");
        riseTimerRef.current = null;
        if (needsRouteReplace) {
          // Once the fade-in settles, replace the Next.js router entry so
          // browser back/forward from subpages returns to `/[lang]?view=...`
          // instead of re-mounting `/[lang]/welcome`.
          routeSyncTimerRef.current = window.setTimeout(() => {
            router.replace(targetUrl, { scroll: false });
            routeSyncTimerRef.current = null;
          }, 340);
        }
      }, RISE_TRANSITION_MS);
    },
    [initialForceWelcome, lang, router, setImmediate, syncUrlParam],
  );

  const handleSwitchPersona = useCallback(
    (nextId: PersonaId) => {
      setEnteredFromWelcome(false);
      try {
        localStorage.setItem(PERSONA_STORAGE_KEY, nextId);
      } catch {
        // ignore
      }
      syncUrlParam(nextId);
      void transitionTo(nextId);
    },
    [syncUrlParam, transitionTo],
  );

  const persona = PERSONAS[displayedPersona] ?? PERSONAS[DEFAULT_PERSONA_ID];

  const partitioned = useMemo(
    () => ({
      experience: partitionItemsForPersona(
        experiences,
        displayedPersona,
        "experience",
      ),
      project: partitionItemsForPersona(projects, displayedPersona, "project"),
      writing: partitionItemsForPersona(writings, displayedPersona, "writing"),
      creation: partitionItemsForPersona(
        creations,
        displayedPersona,
        "creation",
      ),
    }),
    [experiences, projects, writings, creations, displayedPersona],
  );

  const renderSection = (sectionId: HomeSectionId) => {
    switch (sectionId) {
      case "life-gallery":
        return (
          <LifeGallerySection
            key={`life-gallery-${displayedPersona}`}
            lang={lang}
          />
        );
      case "experience":
        return (
          <section key={`experience-${displayedPersona}`} className="mb-20">
            <h2 className="mb-6 text-4xl md:text-5xl font-bold tracking-tighter leading-tight">
              {isEn ? "Experience" : "经历"}
            </h2>
            <ExperienceGrid
              experiences={partitioned.experience.featured}
              extraExperiences={partitioned.experience.rest}
              sectionKeySuffix={displayedPersona}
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
        );
      case "project":
        return (
          <ProjectSection
            key={`project-${displayedPersona}`}
            featured={partitioned.project.featured}
            extra={partitioned.project.rest}
            personaId={displayedPersona}
            lang={lang}
            isEn={isEn}
          />
        );
      case "writing":
        return (
          <WritingSection
            key={`writing-${displayedPersona}`}
            writings={partitioned.writing.featured}
            extraWritings={partitioned.writing.rest}
            sectionKeySuffix={displayedPersona}
            lang={lang}
            isEn={isEn}
          />
        );
      case "creation":
        return (
          <CreationSection
            key={`creation-${displayedPersona}`}
            creations={partitioned.creation.featured}
            extraCreations={partitioned.creation.rest}
            sectionKeySuffix={displayedPersona}
            lang={lang}
            isEn={isEn}
          />
        );
    }
  };

  const isWelcomeCentered = stage === "welcome";

  return (
    <>
      {/* Shared hero container so the <h1> smoothly rises from viewport center to top without remounting */}
      <div
        className={`${
          animateRise
            ? "transition-[padding-top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            : ""
        } ${stage !== "ready" ? "min-h-[calc(100dvh-7rem-1px)]" : ""}`}
        style={{
          paddingTop: isWelcomeCentered
            ? "max(3rem, calc(50dvh - 15rem))"
            : "4rem",
        }}
      >
        <h1 className="text-5xl md:text-8xl font-bold tracking-tighter leading-tight md:pr-8 mb-2">
          {isEn ? "Jiazhao Xu" : "许嘉昭"}
        </h1>

        {stage !== "ready" ? (
          <WelcomeControls
            lang={lang}
            isRising={stage === "rising"}
            onChoose={enterPersonaWithRise}
          />
        ) : (
          <>
            {/* Stable anchor tablist: fades in smoothly only on welcome->ready entry, stays anchored during persona switches */}
            <PersonaTablist
              lang={lang}
              personaId={selectedPersona}
              onSelectPersona={handleSwitchPersona}
              className={
                enteredFromWelcome ? "animate-language-content-in" : ""
              }
            />

            {/* Single unified fade-out / fade-in content layer matching LanguageTransition */}
            <div ref={contentLayerRef}>
              <SelfIntro
                lang={lang}
                personaId={displayedPersona}
                onSelectPersona={handleSwitchPersona}
                hideHeading
                hideTablist
              />
              {persona.sectionOrder.map((sectionId) => renderSection(sectionId))}
            </div>
          </>
        )}
      </div>

      {/* Only show the floating chat trigger after the visitor has entered the content */}
      {stage === "ready" && <ChatWidget lang={lang} />}
    </>
  );
}
