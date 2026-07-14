/**
 * Persistent client device identifier stored in localStorage.
 * Used to correlate anonymous visits with prior enquiries so we can
 * auto-create leads once a returning visitor shows strong buying intent.
 */
const STORAGE_KEY = "bt_device_id";

function generateDeviceId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {}
  return `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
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
