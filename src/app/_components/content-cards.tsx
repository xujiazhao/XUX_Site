import Link from "next/link";
import type { PostSummary } from "@/lib/api";
import { CoverImage } from "./cover-image";

type ProjectCardProps = {
  post: PostSummary;
  lang: string;
  priority?: boolean;
  headingAs?: "h2" | "h3";
  introOverride?: string;
};

export function ProjectCard({
  post,
  lang,
  priority = false,
  headingAs: Heading = "h3",
  introOverride,
}: ProjectCardProps) {
  const displayIntro = introOverride || post.intro || post.excerpt;
  return (
    <Link href={`/${lang}/project/${post.slug}`} className="group block">
      {post.coverImage ? (
        <CoverImage
          src={post.coverImage}
          alt={post.title}
          priority={priority}
          sizes="(min-width: 1280px) 416px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
      ) : (
        <div className="overflow-hidden rounded-[24px] sm:rounded-[48px]">
          <div className="aspect-video w-full bg-neutral-100 dark:bg-neutral-900" />
        </div>
      )}
      <div className="homepage-media-caption mt-2">
        <div className="flex items-center gap-1.5">
          {post.favicon && (
            <img
              src={post.favicon}
              alt=""
              loading="lazy"
              decoding="async"
              width={16}
              height={16}
              className={`h-4 w-4 flex-shrink-0 ${
                post.favicon.includes("/appleicon.") ? "dark:invert" : ""
              }`}
            />
          )}
          <Heading className="text-base font-semibold leading-snug group-hover:underline">
            {post.title}
          </Heading>
        </div>
        {displayIntro && (
          <p className="mt-1 line-clamp-2 text-sm text-neutral-500 dark:text-neutral-400">
            {displayIntro}
          </p>
        )}
      </div>
    </Link>
  );
}
