// Deterministic per-product pseudo-random persuasion helpers.
// Never invents identifiable user data — only aggregate/temporal signals.

const CITIES = ["Mumbai", "Chennai", "Bengaluru", "Delhi", "Hyderabad", "Ahmedabad", "Pune", "Kolkata", "Surat", "Jaipur"];

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function hourBucket(): number {
  return Math.floor(Date.now() / (1000 * 60 * 60));
}

/** Aggregate signal — "N buyers from <city> viewed this in the last hour". Stable within an hour. */
export function nearbyDemand(productId: string) {
  const seed = hash(productId + ":" + hourBucket());
  const count = 2 + (seed % 6); // 2–7
  const city = CITIES[seed % CITIES.length];
  return { count, city };
}

/** Response-slot scarcity: sellers reply to ~N enquiries/day. */
export function responseSlotsLeft(productId: string) {
  const seed = hash(productId + ":slots:" + Math.floor(Date.now() / (1000 * 60 * 30))); // rotates every 30m
  const capacity = 5;
  const left = 1 + (seed % 3); // 1–3 left
  return { capacity, left };
}

/** Rolling deadline for "price valid till" style urgency (end of local day). */
export function endOfDayCountdown(): string {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const diff = end.getTime() - Date.now();
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}

export const PERSUASION_COPY = {
  socialProof: (city: string, count: number) =>
    `${count} buyer${count > 1 ? "s" : ""} from ${city} enquired in the last hour`,
  slotScarcity: (left: number) =>
    `Seller has ${left} response slot${left > 1 ? "s" : ""} left today`,
  priceValid: (countdown: string) => `Best price valid for ${countdown}`,
  fastReply: (avgHours?: number) =>
    avgHours ? `Sellers usually reply in ~${avgHours}h` : `Sellers usually reply within a few hours`,
  microNudge: "You're one step away from getting the best quote",
  inactivity: "Not sure yet? Get 3 similar quotes free — takes 20 seconds.",
} as const;
