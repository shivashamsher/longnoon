/** All words on the site. Longnoon is a made-up brand; the address uses .example, which can never be a real domain. */
export const SITE = process.env.NEXT_PUBLIC_SITE ?? "https://longnoon.example";
// The folder the site is served from: "/longnoon" on GitHub Pages, nothing at the top of a domain.
export const BASE = process.env.NEXT_PUBLIC_BASE ?? "";
export const EMAIL = "hello@longnoon.example";
export const LINKS = [["place", "Place"], ["dials", "Dials"], ["making", "Making"], ["materials", "Materials"], ["watch", "Sun time"], ["questions", "Questions"], ["contact", "Contact"]] as const;

export const CITIES: [string, number][] = [["Chennai", 13.1], ["Cairo", 30], ["Kyoto", 35], ["Lisbon", 38.7], ["Edinburgh", 55.9], ["Tromsø", 69.6]];

export const DIALS = [
  { id: "table", name: "Low Table", type: "Horizontal dial", text: "The garden classic, made at sitting height so you can put a cup of tea on 4 o'clock.", place: "Gardens and terraces" },
  { id: "wall", name: "South Wall", type: "Vertical dial", text: "Lines cut into a wall, one bronze rod, and nothing that needs winding.", place: "Façades and courtyards" },
  { id: "ring", name: "Open Ring", type: "Equatorial dial", text: "A half ring tilted to match the sky. Its hours are evenly spaced, so it reads like a ruler.", place: "Lawns and rooftops" },
  { id: "bands", name: "Four Bands", type: "Armillary dial", text: "Horizon, equator and noon, drawn as rings around a single rod.", place: "Entrances and lobbies" },
  { id: "hand", name: "You Are the Hand", type: "Analemmatic dial", text: "Stand on today's date and your own shadow tells the time. Children get it first.", place: "Schools and squares" },
  { id: "slot", name: "Noon Slot", type: "Noon mark", text: "It works for a few minutes a day. A blade of light crosses the line, and it is noon.", place: "Halls and passages" },
];

export const STEPS = [
  ["Visit", "We find true north and note what stands in the way of the sun, in June and in December."],
  ["Calculate", "Latitude sets every angle. We draw the hour lines for your spot and no other."],
  ["Cut", "The plate is cut and the lines are carved by hand, deep enough to read in rain."],
  ["Set", "We come back on a clear day and turn the dial until its noon is your noon."],
];

export const MATERIALS = [
  ["Slate", "slate", "Holds the finest line. Turns black in rain and dries back to grey."],
  ["Limestone", "limestone", "Pale, so the shadow is crisp. Softens at the edges over decades."],
  ["Bronze", "bronze", "For rods and rings. Browns in a year, then slowly greens."],
  ["Concrete", "concrete", "Cast in one piece for large dials that people walk on."],
  ["Oak", "oak", "For dials under a roof. Silvers wherever the sun reaches it."],
];

export const QUESTIONS = [
  ["Does a sundial work in winter?", "Yes. The hour lines stay right all year. The shadow is longer and the day is shorter, so you get fewer hours to read."],
  ["How accurate is it?", "A well-set garden dial reads to about five minutes. A large one, with a longer shadow, can show single minutes."],
  ["What about summer time?", "The sun ignores it. We can cut a second row of numerals one hour on, or leave the dial on sun time and let your phone do the rest."],
  ["Can I move my dial later?", "Within the same town, yes; it only needs to be turned to north again. Further north or south, it needs a wedge under the plate or new lines."],
  ["Is there a spot that won't work?", "A place with no direct sun between ten and two is a poor choice. Send a photo taken at midday and we'll say so before anything is cut."],
];
