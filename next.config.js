const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

const now = new Date();
const BUILD_SITE_VERSION = `${now.getUTCFullYear()}.${now.getUTCMonth() + 1}`;

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const sharedConfig = {
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_SITE_VERSION: BUILD_SITE_VERSION,
  },
  // A localized root layout needs a standalone document for unmatched URLs.
  experimental: {
    globalNotFound: true,
    optimizePackageImports: ["react-icons/ri"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    remotePatterns: [],
  },
  serverExternalPackages: ["puppeteer-core", "@sparticuz/chromium"],
  outputFileTracingIncludes: {
    "/api/resume-pdf": [
      "./node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
    ],
  },
  async rewrites() {
    return [
      {
        source: "/favicon.ico",
        destination: "/favicon/favicon.ico",
      },
    ];
  },
  async redirects() {
    return [
      ...["experience", "project", "writing"].map((section) => ({
        source: `/:lang(en|zh)/${section}`,
        destination: `/:lang#${section}`,
        permanent: true,
      })),
      {
        source: "/:lang(en|zh)/creation/:slug(copilot-podcast|ppt-expert|redotpay-reimagine|sig-combione|land-rover-advertisement|tiptoeing-china)",
        destination: "/:lang/project/:slug",
        permanent: true,
      },
      {
        source: "/:lang(en|zh)/creation/:slug(3d-modeling-rendering|a-faucet-design|dynamic-sketch|fulljet-fan|marker-sketch|meyer-s-clean-day-illustration|photobashing|zbrush)",
        destination: "/:lang/visual/:slug",
        permanent: true,
      },
      {
        source: "/:lang(en|zh)/creation",
        destination: "/:lang#project",
        permanent: true,
      },
    ];
  },
};

module.exports = (phase) => {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    ...sharedConfig,
    // NODE_ENV is not guaranteed to be set when this file is evaluated.
    distDir: isDev ? ".next-dev" : ".next",
    async headers() {
      const rules = [
        {
          source: "/(.*)",
          headers: SECURITY_HEADERS,
        },
      ];
      if (!isDev) {
        rules.push(
          {
            source: "/assets/:path*",
            headers: [
              { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
            ],
          },
          {
            source: "/favicon/:path*",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=86400, stale-while-revalidate=31536000",
              },
            ],
          },
        );
      }
      return rules;
    },
  };
};
