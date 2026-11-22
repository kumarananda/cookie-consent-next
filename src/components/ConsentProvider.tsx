"use client";
import {
  CATEGORIES,
  clearTrackingCookies,
  CONSENT_CONFIG,
  toGcm,
  writeCookie,
  type Choices,
  type Stored,
} from "@/config/consent";
import Script from "next/script";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { ConsentBanner, PreferencesModal } from "./ConsentUI";

declare global {
  interface Window {
    gtag?: (...a: unknown[]) => void;
  }
}

type Ctx = {
  consent: Stored | null;
  modalOpen: boolean;
  save: (c: Choices) => void;
  openSettings: () => void;
  closeSettings: () => void;
};
const ConsentContext = createContext<Ctx | null>(null);
export const useConsent = () => {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used inside <ConsentProvider>");
  return ctx;
};

const GA = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export function ConsentProvider({
  initial,
  children,
}: {
  initial: Stored | null;
  children: ReactNode;
}) {
  const [consent, setConsent] = useState<Stored | null>(initial);
  const [modalOpen, setModalOpen] = useState(false);

  const save = useCallback(
    (choices: Choices) => {
      const next: Stored = {
        v: CONSENT_CONFIG.version,
        id: consent?.id ?? crypto.randomUUID(),
        t: Date.now(),
        c: choices,
      };
      const withdrawn =
        consent && CATEGORIES.some((k) => consent.c[k] && !choices[k]);
      writeCookie(next);
      window.gtag?.("consent", "update", toGcm(choices));
      fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
        keepalive: true,
      }).catch(() => {});
      setConsent(next);
      setModalOpen(false);
      if (withdrawn) {
        clearTrackingCookies();
        setTimeout(() => location.reload(), 150);
      } // unload already-running scripts
    },
    [consent],
  );

  const c = consent?.c;
  return (
    <ConsentContext.Provider
      value={{
        consent,
        modalOpen,
        save,
        openSettings: () => setModalOpen(true),
        closeSettings: () => setModalOpen(false),
      }}
    >
      {children}
      {/* Scripts load ONLY after the matching category is accepted */}
      {c?.analytics && GA && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga-init"
            strategy="afterInteractive"
          >{`gtag('js', new Date()); gtag('config', '${GA}');`}</Script>
        </>
      )}
      {c?.marketing && PIXEL && (
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
        >{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}</Script>
      )}
      {!consent && !modalOpen && <ConsentBanner />}
      <PreferencesModal />
    </ConsentContext.Provider>
  );
}
