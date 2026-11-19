// Single place to configure the consent system. Bump `version` to re-ask everyone
// (for example when you add a new tracking tool or change your policy).
export const CATEGORIES = ["preferences", "analytics", "marketing"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Choices = Record<Category, boolean>;
export type Stored = { v: number; id: string; t: number; c: Choices };

export const CONSENT_CONFIG = {
  cookieName: "cc_consent",
  version: 1,
  days: 180,
  categories: {
    preferences: { label: "Preferences", description: "Remembers choices such as language or theme." },
    analytics: { label: "Analytics", description: "Counts visits and shows which pages are used (Google Analytics)." },
    marketing: { label: "Marketing", description: "Measures ads and lets advertisers show relevant ads (Meta Pixel)." },
  } satisfies Record<Category, { label: string; description: string }>,
};

export const NONE: Choices = { preferences: false, analytics: false, marketing: false };
export const ALL: Choices = { preferences: true, analytics: true, marketing: true };

export function parseConsent(raw?: string | null): Stored | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(decodeURIComponent(raw));
    if (s?.v !== CONSENT_CONFIG.version || typeof s.id !== "string" || !s.c) return null;
    const c = Object.fromEntries(CATEGORIES.map((k) => [k, s.c[k] === true])) as Choices;
    return { v: s.v, id: s.id, t: Number(s.t) || 0, c };
  } catch {
    return null;
  }
}

export function writeCookie(s: Stored) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_CONFIG.cookieName}=${encodeURIComponent(JSON.stringify(s))}; Max-Age=${CONSENT_CONFIG.days * 86400}; Path=/; SameSite=Lax${secure}`;
}

// Google Consent Mode v2 signals
export function toGcm(c: Choices) {
  const g = (b: boolean) => (b ? "granted" : "denied");
  return {
    ad_storage: g(c.marketing), ad_user_data: g(c.marketing), ad_personalization: g(c.marketing),
    analytics_storage: g(c.analytics),
    functionality_storage: g(c.preferences), personalization_storage: g(c.preferences),
    security_storage: "granted",
  };
}

// Remove tracking cookies set by third-party tools after consent is withdrawn
export function clearTrackingCookies() {
  const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^(_ga|_gid|_gat|_fbp|_fbc)/.test(n));
  const host = location.hostname;
  const parts = host.split(".");
  const domains = ["", host, "." + host, parts.length > 2 ? "." + parts.slice(-2).join(".") : ""];
  for (const n of names) for (const d of domains)
    document.cookie = `${n}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/${d ? "; Domain=" + d : ""}`;
}
