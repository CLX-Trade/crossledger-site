// Click and enquiry events, sent to the Google Analytics 4 property that
// pages/_document.js already loads. The presale funnel events stopped on
// 20 December 2026, when the closed checkout was removed. Never send a wallet address, transaction
// hash or any other identifier: the privacy notice promises usage data only.
//
// If the Google tag is blocked (ad blockers, Brave Shields), these calls do
// nothing, so funnel counts are a floor, not a census. Off the production host
// (next dev, Vercel previews) the tag is not loaded at all: events only queue
// in window.dataLayer, where a test can read them.

export function trackEvent(name, params) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

// For states an effect notices (wallet connected, region blocked, ...): sent
// once per page load, however often the state flips or the page re-renders.
const sentOnce = new Set();
export function trackOnce(name, params) {
  const key = params ? `${name}:${Object.values(params).join(":")}` : name;
  if (sentOnce.has(key)) return;
  sentOnce.add(key);
  trackEvent(name, params);
}
