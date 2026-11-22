"use client";
import {
  ALL,
  CATEGORIES,
  CONSENT_CONFIG,
  NONE,
  type Choices,
} from "@/config/consent";
import { useEffect, useRef, useState } from "react";
import { useConsent } from "./ConsentProvider";

const btn =
  "inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 py-2 text-sm font-semibold sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const solid = `${btn} bg-ink text-white hover:bg-ink/90`;
const outline = `${btn} border border-ink text-ink hover:bg-ink/5`;

// Reject and Accept share the same style on purpose: rejecting must be as easy as accepting.
export function ConsentBanner() {
  const { save, openSettings } = useConsent();
  return (
    <section
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-3xl rounded-lg border border-line bg-white p-5 shadow-xl"
    >
      <h2 className="text-base font-semibold">Your cookie choices</h2>
      <p className="mt-1 text-sm text-ink/75">
        We use necessary cookies to run the site. With your permission we also
        use cookies for preferences, analytics and marketing. You can change
        this at any time.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button className={solid} onClick={() => save(NONE)}>
          Reject all
        </button>
        <button className={solid} onClick={() => save(ALL)}>
          Accept all
        </button>
        <button
          className={`${outline} col-span-2 sm:col-span-1 sm:ml-auto`}
          onClick={openSettings}
        >
          Customize
        </button>
      </div>
    </section>
  );
}

export function PreferencesModal() {
  const { consent, modalOpen, save, closeSettings } = useConsent();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Choices>(NONE);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (modalOpen && !d.open) {
      setDraft(consent?.c ?? NONE);
      d.showModal();
    }
    if (!modalOpen && d.open) d.close();
  }, [modalOpen, consent]);

  const sw =
    "relative mt-1 h-6 w-11 shrink-0 appearance-none rounded-full bg-line transition-colors checked:bg-accent disabled:opacity-60 before:absolute before:left-0.5 before:top-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <dialog
      ref={ref}
      onClose={closeSettings}
      aria-labelledby="cc-title"
      className="m-auto w-[min(92vw,34rem)] rounded-lg bg-white p-0 text-ink backdrop:bg-ink/50"
    >
      <div className="p-6">
        <h2 id="cc-title" className="text-lg font-semibold">
          Cookie settings
        </h2>
        <p className="mt-1 text-sm text-ink/75">
          Choose which cookies we may use. Necessary cookies keep the site
          working and are always on.
        </p>
        <div className="mt-2">
          <label className="flex items-start justify-between gap-4 border-b border-line py-4">
            <span>
              <span className="block font-semibold">Necessary</span>
              <span className="block text-sm text-ink/70">
                Sign-in, security and remembering this choice.
              </span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked
              disabled
              readOnly
              className={sw}
            />
          </label>
          {CATEGORIES.map((k) => (
            <label
              key={k}
              className="flex items-start justify-between gap-4 border-b border-line py-4"
            >
              <span>
                <span className="block font-semibold">
                  {CONSENT_CONFIG.categories[k].label}
                </span>
                <span className="block text-sm text-ink/70">
                  {CONSENT_CONFIG.categories[k].description}
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={draft[k]}
                onChange={(e) => setDraft({ ...draft, [k]: e.target.checked })}
                className={sw}
              />
            </label>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button
            className={`${outline} order-last col-span-2 sm:order-none sm:mr-auto`}
            onClick={closeSettings}
          >
            Cancel
          </button>
          <button
            className={`${solid} col-span-2 sm:col-span-1`}
            onClick={() => save(draft)}
          >
            Save choices
          </button>
          <button className={solid} onClick={() => save(NONE)}>
            Reject all
          </button>
          <button className={solid} onClick={() => save(ALL)}>
            Accept all
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function CookieSettingsButton() {
  const { openSettings } = useConsent();
  return (
    <button
      onClick={openSettings}
      className="font-semibold underline underline-offset-4 hover:text-accent"
    >
      Cookie settings
    </button>
  );
}

export function ConsentStatus() {
  const { consent } = useConsent();
  return (
    <pre className="overflow-x-auto rounded-md bg-ink p-4 font-mono text-sm text-white">
      {consent
        ? JSON.stringify(
            {
              id: consent.id,
              version: consent.v,
              saved: new Date(consent.t).toISOString(),
              choices: { necessary: true, ...consent.c },
            },
            null,
            2,
          )
        : "No choice saved yet: the banner is showing."}
    </pre>
  );
}
