import { NextResponse } from "next/server";
import { buildRssFeed } from "@/lib/site-knowledge";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(buildRssFeed(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
