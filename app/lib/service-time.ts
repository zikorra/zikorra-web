/** Preferred times are Lagos time, whatever the visitor's own timezone. */
export function lagosInstant(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const instant = new Date(`${value}:00+01:00`);
  return Number.isFinite(instant.getTime()) && instant.getTime() > Date.now() ? instant : null;
}

export function formatLagos(instant: Date) {
  return `${new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(instant)} (Lagos time)`;
}
