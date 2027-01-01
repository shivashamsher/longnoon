import { fix, hourAngle, sunAt } from "@/lib/sun";

const R = 380, TIP = 150, JUNE = 20;
const RAD = Math.PI / 180;
const at = (angle: number, r: number) => [fix(Math.sin(angle * RAD) * r), fix(-Math.cos(angle * RAD) * r)];

/** Shadow of the dial's blade at an hour, as a path. The plate is seen from above, with north at the top. */
export function shadowPath(hour: number, lat: number) {
  const { alt, bearing } = sunAt(hour, lat, JUNE);
  if (alt < 1.5) return "";
  const base = -TIP / Math.tan(lat * RAD), length = TIP / Math.tan(alt * RAD);
  const [dx, dy] = at(bearing + 180, length);
  return `M0 0 0 ${fix(base)} ${fix(dx)} ${fix(base + dy)}z`;
}

/** A flat dial drawn from its latitude: the hour lines, the blade, and the shadow the sun would give it. */
export function FlatDial({ lat, hour }: { lat: number; hour: number }) {
  const hours = Array.from({ length: 29 }, (_, i) => 5 + i / 2);
  return (
    <svg className="flat-dial" viewBox="-440 -440 880 880" aria-hidden="true">
      <defs><clipPath id="plate"><circle r={R} /></clipPath></defs>
      <circle r={R} className="plate" />
      <g clipPath="url(#plate)"><path className="dial-shadow" d={shadowPath(hour, lat)} /></g>
      {hours.map((h) => {
        const whole = h % 1 === 0, a = hourAngle(h, lat), [x1, y1] = at(a, whole ? 70 : R - 28), [x2, y2] = at(a, R), [tx, ty] = at(a, R + 30);
        return <g key={h}><line x1={x1} y1={y1} x2={x2} y2={y2} className={whole ? "hour" : "half"} />{whole && <text x={tx} y={fix(ty + 8)}>{h}</text>}</g>;
      })}
      <line x1={0} y1={0} x2={0} y2={fix(-Math.min(R, TIP / Math.tan(lat * RAD)))} className="blade" />
      <circle r={5} className="foot" />
    </svg>
  );
}
