import { ConsentStatus, CookieSettingsButton } from "@/components/ConsentUI";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-3xl font-bold">Cookie consent demo</h1>
      <p className="mt-3 max-w-prose text-ink/75">Accept, reject or customize cookies. Your choice is saved in a cookie for 180 days, sent to a Next.js API route for the consent log, and used to decide which scripts load.</p>
      <h2 className="mt-10 mb-3 text-lg font-semibold">Saved choice</h2>
      <ConsentStatus />
      <p className="mt-10 text-sm text-ink/70">Change your mind any time: <CookieSettingsButton /></p>
    </main>
  );
}
