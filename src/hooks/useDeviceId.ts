/**
 * Persistent client device identifier stored only after tracking consent.
 * Used to correlate anonymous visits with prior enquiries so we can
 * auto-create leads once a returning visitor shows strong buying intent.
 */
const STORAGE_KEY = "bt_device_id";
const CONSENT_KEY = "bt_device_tracking_consent";
export const DEVICE_CONSENT_EVENT = "bt-device-consent-change";

function generateDeviceId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {}
  return `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  if (!hasDeviceConsent()) return "";
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;
    const id = generateDeviceId();
    localStorage.setItem(STORAGE_KEY, id);
    return id;
  } catch {
    return generateDeviceId();
  }
}

export function useDeviceId(): string {
  return getDeviceId();
}

export function hasDeviceConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

export function hasAnsweredDeviceConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(CONSENT_KEY) !== null;
  } catch {
    return false;
  }
}

export function setDeviceConsent(accepted: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONSENT_KEY, accepted ? "accepted" : "declined");
    if (!accepted) localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(DEVICE_CONSENT_EVENT, { detail: { accepted } }));
  } catch {}
}
