/** Sun geometry. Every dial, shadow and minute on the site comes from here. Angles are in degrees unless noted. */
const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD);
/** Fixed digits, so the server and the browser print the same numbers. */
export const fix = (n: number, d = 2) => Number(n.toFixed(d));

/** Angle of an hour line from the noon line on a flat dial. Positive is afternoon. */
export function hourAngle(hour: number, lat: number) {
  const h = (hour - 12) * 15;
  return Math.atan2(sin(lat) * sin(h), cos(h)) / RAD;
}

/** Where the sun stands: height above the horizon and compass bearing, at a solar hour. */
export function sunAt(hour: number, lat: number, decl: number) {
  const h = (hour - 12) * 15;
  const alt = Math.asin(sin(lat) * sin(decl) + cos(lat) * cos(decl) * cos(h)) / RAD;
  const bearing = Math.atan2(-cos(decl) * sin(h), sin(decl) * cos(lat) - cos(decl) * sin(lat) * cos(h)) / RAD;
  return { alt, bearing };
}

const yearAngle = (day: number) => (360 / 365) * (day - 81);
export const declination = (day: number) => 23.45 * sin(yearAngle(day));
/** Minutes a sundial runs ahead of a clock (negative: behind), before longitude and summer time. */
export function ahead(day: number) {
  const b = yearAngle(day);
  return 9.87 * sin(2 * b) - 7.53 * cos(b) - 1.5 * sin(b);
}

export const clock = (hour: number) => {
  const m = Math.round(hour * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const dayName = (day: number) => {
  const d = new Date(Date.UTC(2025, 0, day));
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
export const minutes = (value: number) => {
  const s = Math.round(Math.abs(value) * 60);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
