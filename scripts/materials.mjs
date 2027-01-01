// Draws the five material textures from noise, so the site needs no stock photos. Usage: node scripts/materials.mjs
import sharp from "sharp";
const W = 1600, H = 420;
const light = (scale, angle, tone) => `<feDiffuseLighting in="n" surfaceScale="${scale}" lighting-color="${tone}"><feDistantLight azimuth="${angle}" elevation="58"/></feDiffuseLighting>`;
const noise = (fx, fy, oct, seed, type = "fractalNoise") => `<feTurbulence type="${type}" baseFrequency="${fx} ${fy}" numOctaves="${oct}" seed="${seed}" result="n"/>`;
/** Dark ones carry white words, pale ones carry black words. */
const DARKER = { slate: [0.62, -22], bronze: [0.7, -26], oak: [0.72, -34], limestone: [1, 0], concrete: [1, 0] };
const LOOK = {
  slate: noise(0.004, 0.05, 6, 4) + light(9, 80, "#474747"),
  limestone: noise(0.02, 0.022, 7, 9) + light(3.2, 40, "#dcdcdc"),
  bronze: noise(0.0015, 0.55, 3, 2) + light(1.6, 90, "#6e6e6e"),
  concrete: noise(0.035, 0.035, 5, 21) + light(2.2, 45, "#a6a6a6"),
  oak: noise(0.0022, 0.085, 5, 13) + light(5.5, 85, "#8c8c8c"),
};
await Promise.all(Object.entries(LOOK).map(([id, f]) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="f" x="0" y="0" width="100%" height="100%">${f}</filter><rect width="100%" height="100%" filter="url(#f)"/></svg>`)).grayscale().linear(...DARKER[id]).webp({ quality: 74 }).toFile(`public/materials/${id}.webp`)));
