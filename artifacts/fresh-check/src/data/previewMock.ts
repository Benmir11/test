export const SAMPLE_URLS = [
  "https://tailwindcss.com",
  "https://github.com/vercel/next.js",
  "https://www.producthunt.com",
];

export const MOCK_PREVIEW = {
  url: "https://tailwindcss.com",
  domain: "tailwindcss.com",
  title: "Tailwind CSS — Rapidly build modern websites",
  description:
    "A utility-first CSS framework packed with classes like flex, pt-4, text-center and rotate-90 that can be composed to build any design, directly in your markup.",
  image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=315&fit=crop",
};

export const MOCK_QUALITY = [
  { label: "Title length",          value: "58 chars",  ok: true  },
  { label: "Description quality",   value: "Strong",    ok: true  },
  { label: "Image present",         value: "Yes",       ok: true  },
  { label: "Image ratio",           value: "1200×630",  ok: true  },
  { label: "Metadata completeness", value: "100%",      ok: true  },
];

export const MOCK_QUALITY_PARTIAL = [
  { label: "Title length",          value: "41 chars",  ok: true  },
  { label: "Description quality",   value: "Weak",      ok: false },
  { label: "Image present",         value: "Missing",   ok: false },
  { label: "Image ratio",           value: "N/A",       ok: false },
  { label: "Metadata completeness", value: "60%",       ok: false },
];

export const MOCK_PLATFORMS = [
  { name: "WhatsApp",  color: "#25D366" },
  { name: "LinkedIn",  color: "#0A66C2" },
  { name: "X/Twitter", color: "#1DA1F2" },
  { name: "Facebook",  color: "#1877F2" },
];

export const MOCK_FIXES = [
  "Add a high-resolution og:image (1200×630 px) to improve visual previews.",
  "Write a description between 120–160 chars for optimal preview snippets.",
  "Ensure og:title matches the page <title> for consistency across platforms.",
];

export const MOCK_PROBLEMS = [
  { label: "Missing og:image",              severity: "error"   as const },
  { label: "Weak description (< 80 chars)", severity: "warning" as const },
  { label: "Inconsistent platform preview", severity: "warning" as const },
];
