# Longnoon

A showpiece website for a made-up sundial workshop: two tones, large type, and motion drawn from real sun geometry.

- `npm run dev`: work on it at http://localhost:3200
- `npm run build`, then `npm start`: the finished site at http://localhost:3300
- All words are in `src/content.ts`. Colours, type and layout are in `src/app/globals.css`.
- `src/lib/sun.ts` holds the sun geometry, `src/lib/motion.ts` the scrolling scenes, `src/lib/dials.ts` the 3D dials.
- `node scripts/stills.mjs` retakes the dial pictures; `node scripts/materials.mjs` redraws the material textures.
- `npm run publish-site`: builds the site and puts it online at https://shivashamsher.github.io/longnoon/
- Before using this for a real brand, change `EMAIL` in `src/content.ts` (`.example` addresses never work) and the address in `scripts/publish.mjs`.
