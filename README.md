# Cookie consent (Next.js 15, App Router, TypeScript, Tailwind v4)

## Run
```bash
npm install
cp .env.example .env.local   # add NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID to try real scripts
npm run dev                  # http://localhost:3000
```

## How it works
- `src/config/consent.ts`: categories, cookie name, expiry, `version`. Bump `version` to ask everyone again.
- `src/app/layout.tsx`: reads the saved cookie on the server (no banner flash) and sets Google Consent Mode v2 defaults to `denied`.
- `src/components/ConsentProvider.tsx`: saves the choice, sends `gtag('consent','update')`, loads GA/Meta Pixel only after the matching category is accepted, and clears tracking cookies and reloads when consent is withdrawn.
- `src/components/ConsentUI.tsx`: banner (Reject all / Accept all / Customize), settings modal (native `<dialog>`), footer `CookieSettingsButton`.
- `src/app/api/consent/route.ts`: `POST` stores a consent record (hashed IP, user agent, time). `GET` returns the last 100 records with `Authorization: Bearer $ADMIN_TOKEN`.

## Add another tool
In `ConsentProvider.tsx`, render its `<Script>` inside the condition for its category (`c?.analytics`, `c?.marketing`). Never put tracking scripts directly in `layout.tsx`.

## Test
1. Open the site in a private window: the banner appears. After a choice, DevTools > Application > Cookies shows `cc_consent`.
2. Reject all: no `_ga` / `_fbp` cookies and no requests to googletagmanager.com or facebook.net.
3. Accept all (with IDs set): scripts load. Reopen "Cookie settings", turn off analytics, save: the page reloads and `_ga` cookies are gone.

## Notes
- Reading cookies in the layout makes pages dynamic (rendered per request).
- On Vercel the filesystem is read-only, so the API logs to the console. Store records in your database instead.
- The wording and categories are a starting point, not legal advice. Have your cookie policy reviewed for the regions your visitors come from.
