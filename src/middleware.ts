import { DEFAULT_LANGUAGE, LANGUAGES } from "@/lib/i18n";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const CHROME_DEVTOOLS_CONFIG_PATH =
  "/.well-known/appspecific/com.chrome.devtools.json";

function prefersChineseLocale(acceptLanguage: string): boolean {
  const candidates = acceptLanguage
    .split(",")
    .map((entry) => {
      const [rawTag, ...params] = entry.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return {
        tag: rawTag.toLowerCase(),
        q: Number.isFinite(q) ? q : 0,
      };
    })
    .filter((item) => item.tag.length > 0 && item.q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of candidates) {
    if (tag.startsWith("zh")) return true;
    if (tag.startsWith("en")) return false;
  }
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname === CHROME_DEVTOOLS_CONFIG_PATH ||
    LANGUAGES.some(
      (locale) => pathname === `/${locale}${CHROME_DEVTOOLS_CONFIG_PATH}`
    )
  ) {
    return new NextResponse(null, { status: 404 });
  }

  const pathnameIsMissingLocale = LANGUAGES.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  if (pathnameIsMissingLocale) {
    const acceptLanguage = request.headers.get("accept-language") || "";
    const locale = prefersChineseLocale(acceptLanguage) ? "zh" : DEFAULT_LANGUAGE;

    const destination = request.nextUrl.clone();
    destination.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    // Language negotiation stays temporary; go straight to the canonical path.
    const response = NextResponse.redirect(destination);
    response.headers.set("Vary", "Accept-Language");
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-site-language", pathname.split("/")[1]);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except API routes, Next internals, static assets,
     * and root metadata/discovery files (with exact path boundaries).
     */
    "/((?!api(?:/|$)|_next/static(?:/|$)|_next/image(?:/|$)|assets(?:/|$)|favicon(?:/|$)|favicon\\.ico$|apple-touch-icon\\.png$|og\\.png$|robots\\.txt$|sitemap\\.xml$|llms\\.txt$|feed\\.xml$).*)",
  ],
};
