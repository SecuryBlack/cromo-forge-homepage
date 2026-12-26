"use client";

// Same GA4 property and PostHog project as securyblack.com, so the
// CromoForge → SecuryBlack journey can be followed by hostname.
//
// Without consent PostHog counts visits and clicks in memory only: no cookie, no
// localStorage, no session recording. Accepting adds cookies, recordings and GA4.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const CONSENT_KEY = "cookie-consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;

let started = false;
let gaLoaded = false;
let posthog: typeof import("posthog-js").default | undefined;
// Events fired while the SDK is still downloading.
let pending: [string, Record<string, string>][] = [];

export function storedConsent(): string | null {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

export function saveConsent(granted: boolean) {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
  } catch {}
  if (!granted) return;
  loadGoogleAnalytics();
  if (posthog) {
    posthog.set_config({ persistence: "localStorage+cookie" });
    posthog.startSessionRecording();
  } else {
    startAnalytics();
  }
}

function loadGoogleAnalytics() {
  if (gaLoaded || !GA_ID) return;
  gaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export function startAnalytics() {
  if (started) return;
  started = true;
  if (storedConsent() === "granted") loadGoogleAnalytics();
  if (!POSTHOG_KEY) return;

  import("posthog-js").then(({ default: ph }) => {
    // Read again: the visitor may have answered while the SDK was downloading.
    const consented = storedConsent() === "granted";
    ph.init(POSTHOG_KEY, {
      api_host: "/ingest",
      ui_host: "https://eu.posthog.com",
      person_profiles: "identified_only",
      persistence: consented ? "localStorage+cookie" : "memory",
      disable_session_recording: !consented,
      // Also counts client-side navigation between pages.
      capture_pageview: "history_change",
      capture_pageleave: true,
      disable_surveys: true,
      // Same as securyblack.com: dead clicks and exceptions off.
      capture_dead_clicks: false,
      capture_exceptions: false,
    });
    posthog = ph;
    for (const [event, properties] of pending) ph.capture(event, properties);
    pending = [];
  });
}

const INTERACTIONS = ["click", "touchstart", "keydown", "mousemove"] as const;

/** Same rule as securyblack.com: start on the first interaction, or after 10 s. */
export function startOnFirstInteraction() {
  const start = () => {
    stop();
    startAnalytics();
  };
  const stop = () => {
    clearTimeout(fallback);
    INTERACTIONS.forEach((e) => window.removeEventListener(e, start));
  };
  const fallback = setTimeout(start, 10000);
  INTERACTIONS.forEach((e) => window.addEventListener(e, start, { passive: true }));
  return stop;
}

/** Sends the event to PostHog, and to GA4 when the visitor accepted cookies. */
export function track(event: string, properties: Record<string, string> = {}) {
  window.gtag?.("event", event, properties);
  if (posthog) posthog.capture(event, properties);
  else if (POSTHOG_KEY) pending.push([event, properties]);
}
