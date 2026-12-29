export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (p: string) => `${BASE}${p.startsWith("/") ? p : `/${p}`}`;

export type Colourway = {
  id: string; name: string; bg: string; ink: string; dark: boolean;
  upper: string; accent: string; sole: string; lace: string;
  pair: string; swatch: [string, string];
};
export type Model = {
  id: string; name: string; cat: "Road" | "Trail" | "Court"; price: number;
  tagline: string; desc: string; rating: number; reviews: number; weight: number;
  side: string; detail: string; extra?: string;
  specs: { heel: string; upper: string; best: string };
  parts: [string, string][];
  colourways: Colourway[]; hidden?: boolean; order?: number;
};
export const SIZES = [39, 40, 41, 42, 43, 44, 45, 46];

const cw = (id: string, name: string, bg: string, ink: string, dark: boolean, upper: string, accent: string, sole: string, lace: string, pair: string, swatch: [string, string]): Colourway =>
  ({ id, name, bg, ink, dark, upper, accent, sole, lace, pair, swatch });

export const MODELS: Model[] = [
  {
    id: "drift", name: "Drift", cat: "Road", price: 180, tagline: "Fluted foam for daily miles.",
    desc: "Flutes cut into the sidewall let the heel compress on landing, then firm up as you roll forward. A thin contrast plate keeps the ride steady.",
    rating: 4.8, reviews: 1284, weight: 248, side: "/img/drift-side.jpg", detail: "/img/drift-detail.jpg", extra: "/img/drift-sole.jpg",
    specs: { heel: "33/25 mm", upper: "Open knit", best: "Road, daily" },
    parts: [
      ["Open knit upper", "A single-piece engineered knit that breathes on warm miles and holds the midfoot without a cage."],
      ["Fluted foam midsole", "Vertical flutes in the sidewall compress at heel strike, then firm up through toe-off for a rolling ride."],
      ["Contrast mid-plate", "A thin plate sandwiched in the foam keeps the ride steady when your form gets tired."],
      ["Chevron rubber outsole", "Full-length chevron rubber grips wet corners and shrugs off daily mileage."],
    ],
    colourways: [
      cw("summit", "Summit White", "#e8e9e7", "#14161a", false, "#f2f1ec", "#d8262c", "#f6f4ee", "#d8262c", "/img/drift-summit-pair.jpg", ["#f2f1ec", "#d8262c"]),
      cw("night-shift", "Night Shift", "#3a4152", "#f4f6fb", true, "#15181f", "#4a5cff", "#1b1f28", "#4a5cff", "/img/drift-night-pair.jpg", ["#15181f", "#4a5cff"]),
      cw("glacier", "Glacier", "#cfe0ee", "#12202e", false, "#dfeaf4", "#2f6fd0", "#f2f7fb", "#2f6fd0", "/img/drift-glacier-pair.jpg", ["#dfeaf4", "#2f6fd0"]),
    ],
  },
  {
    id: "halo", name: "Halo", cat: "Court", price: 165, tagline: "A halo of grip for hard cuts.",
    desc: "A low, locked-in court shoe. The fluted sidewall wraps the heel so lateral cuts land soft and push off hard.",
    rating: 4.7, reviews: 642, weight: 312, side: "/img/halo-side.jpg", detail: "/img/halo-detail.jpg",
    specs: { heel: "28/20 mm", upper: "Reinforced knit", best: "Court, indoor" },
    parts: [
      ["Reinforced knit upper", "Knit with fused overlays at the toe drag zone."],
      ["Fluted foam midsole", "Flutes tuned firmer for lateral stability."],
      ["Contrast mid-plate", "A torsional plate resists twist on cuts."],
      ["Herringbone outsole", "Full herringbone for squeak-and-stop grip."],
    ],
    colourways: [
      cw("volt", "Volt", "#cdea45", "#141a05", false, "#16181c", "#b7e62e", "#1c1f24", "#16181c", "/img/halo-volt-pair.jpg", ["#16181c", "#b7e62e"]),
      cw("eclipse", "Eclipse", "#2b2438", "#f2eefb", true, "#1d1828", "#9a6bff", "#241d33", "#9a6bff", "/img/halo-volt-pair.jpg", ["#1d1828", "#9a6bff"]),
      cw("solar", "Solar", "#f6e3c2", "#2a1c08", false, "#f4efe4", "#f08a1d", "#f8f3e8", "#f08a1d", "/img/halo-volt-pair.jpg", ["#f4efe4", "#f08a1d"]),
    ],
  },
  {
    id: "strata", name: "Strata", cat: "Trail", price: 195, tagline: "Layered grip for loose ground.",
    desc: "Stacked strata of foam and rubber bite into scree and mud, while the knit drains fast after creek crossings.",
    rating: 4.9, reviews: 918, weight: 296, side: "/img/strata-side.jpg", detail: "/img/strata-detail.jpg",
    specs: { heel: "36/28 mm", upper: "Drainage knit", best: "Trail, technical" },
    parts: [
      ["Drainage knit upper", "Open channels shed water in a few strides."],
      ["Fluted foam midsole", "Deeper flutes for uneven landings."],
      ["Rock plate", "A flexible shield under the forefoot."],
      ["Lugged outsole", "5 mm multidirectional lugs."],
    ],
    colourways: [
      cw("ember", "Ember", "#f0a08c", "#2b120c", false, "#c93a2e", "#f6e8dd", "#a52c22", "#f6e8dd", "/img/strata-ember-pair.jpg", ["#c93a2e", "#f0a08c"]),
      cw("canyon", "Canyon", "#e3cdb2", "#2a1c10", false, "#b5763f", "#5d3d22", "#8a5a30", "#5d3d22", "/img/strata-ember-pair.jpg", ["#b5763f", "#e3cdb2"]),
      cw("moss", "Moss", "#b9c4a4", "#1c2412", false, "#5c6b3f", "#e8e4cf", "#46522f", "#e8e4cf", "/img/strata-ember-pair.jpg", ["#5c6b3f", "#b9c4a4"]),
    ],
  },
  {
    id: "terra", name: "Terra", cat: "Trail", price: 175, tagline: "Earth-toned miles, all day.",
    desc: "A calmer trail shoe for long days out: plush fluted foam, a protective toe cap and grip that never feels grabby on road links.",
    rating: 4.6, reviews: 431, weight: 288, side: "/img/terra-side.jpg", detail: "/img/terra-detail.jpg",
    specs: { heel: "34/26 mm", upper: "Recycled knit", best: "Trail, long days" },
    parts: [
      ["Recycled knit upper", "Yarn spun from reclaimed ocean plastic."],
      ["Fluted foam midsole", "Plush flutes for all-day cushioning."],
      ["Contrast mid-plate", "Steadies the ride on cambered trails."],
      ["Trail outsole", "Shallow lugs that still roll on tarmac."],
    ],
    colourways: [
      cw("dune", "Dune", "#ddd2b8", "#26200f", false, "#7a7a4a", "#efe6cf", "#cbb98f", "#efe6cf", "/img/terra-dune-pair.jpg", ["#7a7a4a", "#ddd2b8"]),
      cw("forest", "Forest", "#44543c", "#eef3e6", true, "#33402c", "#cfe0a8", "#2a3524", "#cfe0a8", "/img/terra-dune-pair.jpg", ["#33402c", "#cfe0a8"]),
      cw("clay", "Clay", "#e0b49c", "#2c1710", false, "#b4653f", "#f3e2d2", "#96522f", "#f3e2d2", "/img/terra-dune-pair.jpg", ["#b4653f", "#e0b49c"]),
    ],
  },
  {
    id: "pulse", name: "Pulse", cat: "Road", price: 150, tagline: "Tempo days, lighter feet.",
    desc: "A firmer, lighter sibling of Drift for days when the plan says fast. Snappy plate, breathable knit, no wasted grams.",
    rating: 4.5, reviews: 377, weight: 218, side: "/img/pulse-side.jpg", detail: "/img/pulse-detail.jpg",
    specs: { heel: "30/24 mm", upper: "Race knit", best: "Road, tempo" },
    parts: [
      ["Race knit upper", "Featherlight knit with a locked heel."],
      ["Fluted foam midsole", "Firmer flutes for a quicker rebound."],
      ["Contrast mid-plate", "Propulsive plate for tempo pace."],
      ["Chevron rubber outsole", "Thin rubber only where you land."],
    ],
    colourways: [
      cw("sky", "Sky", "#a9cbe8", "#0f2233", false, "#3d74b8", "#f2f7fc", "#eef4fa", "#f2f7fc", "/img/pulse-pair.jpg", ["#3d74b8", "#a9cbe8"]),
      cw("mint", "Mint", "#c4e8d4", "#10261a", false, "#eef6f0", "#1fae7a", "#f4faf6", "#1fae7a", "/img/pulse-pair.jpg", ["#eef6f0", "#1fae7a"]),
      cw("coral", "Coral", "#f6c6b8", "#2e130c", false, "#e86a4e", "#fdf0ea", "#fbe9e2", "#fdf0ea", "/img/pulse-pair.jpg", ["#e86a4e", "#f6c6b8"]),
    ],
  },
  {
    id: "apex", name: "Apex", cat: "Court", price: 140, tagline: "Classic court, modern foam.",
    desc: "A clean court silhouette hiding the same fluted foam. Gum rubber, soft knit, all-day standing comfort.",
    rating: 4.6, reviews: 529, weight: 330, side: "/img/apex-side.jpg", detail: "/img/apex-detail.jpg",
    specs: { heel: "26/19 mm", upper: "Soft knit", best: "Court, everyday" },
    parts: [
      ["Soft knit upper", "Sock-like knit with a padded collar."],
      ["Fluted foam midsole", "Hidden flutes under a classic profile."],
      ["Contrast mid-plate", "Subtle stability for lateral moves."],
      ["Gum outsole", "Non-marking gum rubber."],
    ],
    colourways: [
      cw("court-white", "Court White", "#cfe8dd", "#12241c", false, "#f4f4f0", "#14957b", "#c89b6a", "#f4f4f0", "/img/apex-pair.jpg", ["#f4f4f0", "#14957b"]),
      cw("navy", "Navy", "#2c3a55", "#eef2fa", true, "#22304a", "#e8ecf4", "#c89b6a", "#e8ecf4", "/img/apex-pair.jpg", ["#22304a", "#e8ecf4"]),
      cw("blush", "Blush", "#f2d7da", "#2c1418", false, "#f6ecec", "#d96a7c", "#e8c4ac", "#d96a7c", "/img/apex-pair.jpg", ["#f6ecec", "#d96a7c"]),
    ],
  },
];

/** Deterministic demo stock per colourway × size. */
export function baseStock(modelId: string, colourId: string, size: number): number {
  const seed = `${modelId}:${colourId}:${size}`.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  const n = Math.abs(seed) % 14;
  if (n === 0) return 0;
  if (n <= 2) return 2;
  return n + 3;
}
export const skuFor = (m: Model, c: Colourway, size: number) =>
  `V-${m.id.toUpperCase()}-${c.id.toUpperCase()}-${size}`;

/** Hero carousel slides: model id + colourway id, in reel order. */
export const SLIDES: [string, string][] = [
  ["drift", "summit"], ["halo", "volt"], ["strata", "ember"],
  ["drift", "night-shift"], ["terra", "dune"], ["pulse", "sky"],
];
