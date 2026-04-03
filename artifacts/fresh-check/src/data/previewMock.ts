// ─── Sample URLs shown in input screen ───────────────────────────────────────
export const SAMPLE_URLS = [
  { url: "https://linear.app",               label: "linear.app — Project management tool" },
  { url: "https://vercel.com/blog",           label: "vercel.com/blog — Engineering blog" },
  { url: "https://stripe.com/payments",       label: "stripe.com/payments — Payments page" },
];

// ─── SUCCESS mock ─────────────────────────────────────────────────────────────
export const MOCK_PREVIEW_SUCCESS = {
  url: "https://linear.app",
  domain: "linear.app",
  title: "Linear — The new standard for modern software development",
  description:
    "Linear is a purpose-built tool for planning and building products. Streamline issues, sprints, and product roadmaps with a tool your team will actually enjoy.",
  image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=1200&h=630&fit=crop",
  score: 96,
};

export const MOCK_PLATFORMS_SUCCESS = [
  { name: "WhatsApp",   color: "#25D366", status: "pass" as const, note: "Image + title render perfectly" },
  { name: "LinkedIn",   color: "#0A66C2", status: "pass" as const, note: "Full card with rich preview" },
  { name: "X / Twitter",color: "#1DA1F2", status: "pass" as const, note: "Large image card format" },
  { name: "Facebook",   color: "#1877F2", status: "pass" as const, note: "Matches og:image spec exactly" },
];

export const MOCK_QUALITY_SUCCESS = [
  { label: "Title length",          value: "55 chars",  ok: true,  hint: "Optimal range: 50–60 chars" },
  { label: "Description",           value: "Strong",    ok: true,  hint: "148 chars — within all limits" },
  { label: "Image present",         value: "Yes",       ok: true,  hint: "og:image detected (1200×630)" },
  { label: "Image ratio",           value: "1200×630",  ok: true,  hint: "2:1 — perfect for every platform" },
  { label: "Metadata completeness", value: "100%",      ok: true,  hint: "All 5 required tags present" },
];

export const MOCK_SUGGESTIONS_SUCCESS = [
  "Consider adding og:locale (e.g. \"en_US\") to improve regional targeting.",
  "Add twitter:creator to give author attribution when shared on X/Twitter.",
  "Add article:published_time for blog posts to improve LinkedIn article previews.",
];

// ─── PARTIAL mock ─────────────────────────────────────────────────────────────
export const MOCK_PREVIEW_PARTIAL = {
  url: "https://myblog.example.com/post/my-first-article",
  domain: "myblog.example.com",
  title: "My First Article — A Blog Post",
  description: "",
  image: null as string | null,
  score: 42,
};

export const MOCK_PLATFORMS_PARTIAL = [
  { name: "WhatsApp",   color: "#25D366", status: "warn" as const, note: "No image — renders as plain link" },
  { name: "LinkedIn",   color: "#0A66C2", status: "warn" as const, note: "Missing description hurts CTR" },
  { name: "X / Twitter",color: "#1DA1F2", status: "fail" as const, note: "Falls back to summary_small format" },
  { name: "Facebook",   color: "#1877F2", status: "warn" as const, note: "Text-only — no visual thumbnail" },
];

export const MOCK_QUALITY_PARTIAL = [
  { label: "Title length",          value: "31 chars",  ok: true,  hint: "Within range, but generic" },
  { label: "Description",           value: "Missing",   ok: false, hint: "og:description not found" },
  { label: "Image present",         value: "No",        ok: false, hint: "og:image tag absent" },
  { label: "Image ratio",           value: "N/A",       ok: false, hint: "Cannot check — no image" },
  { label: "Metadata completeness", value: "40%",       ok: false, hint: "3 of 5 required tags absent" },
];

export const MOCK_ISSUES_PARTIAL = [
  {
    priority: 1,
    label: "og:image is missing",
    severity: "error" as const,
    fix: "Add <meta property=\"og:image\" content=\"https://…/og.png\" />",
  },
  {
    priority: 2,
    label: "og:description is absent",
    severity: "error" as const,
    fix: "Write 120–160 chars describing the page. Shown on every platform.",
  },
  {
    priority: 3,
    label: "Title is too short to stand out (31 chars)",
    severity: "warning" as const,
    fix: "Add your brand name and key value prop — aim for 50–60 chars.",
  },
  {
    priority: 4,
    label: "X/Twitter falls back to small card format",
    severity: "warning" as const,
    fix: "Add twitter:card=\"summary_large_image\" and twitter:image.",
  },
];

export const MOCK_FIXES_PARTIAL = [
  { priority: 1, text: "Add og:image (1200×630 px) — this single fix will restore WhatsApp, LinkedIn and Facebook previews." },
  { priority: 2, text: "Write an og:description of 120–160 characters summarising the page's value to the reader." },
  { priority: 3, text: "Add twitter:card and twitter:image to unlock large-image cards on X/Twitter." },
];
