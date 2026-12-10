import type { LCh } from "./color";
import { FAMILY_ASSOCIATIONS, familyOf, nearestNamed } from "./namedColors";

export const WORD_CATEGORIES = [
  "nature",
  "environments",
  "feelings",
  "objects",
  "abstract",
  "foods",
  "flavors",
] as const;

export type WordCategory = (typeof WORD_CATEGORIES)[number];

export const CATEGORY_POOLS: Record<WordCategory, string[]> = {
  nature: ["riverbend", "petrichor", "wildflower", "birch", "kelp forest", "moorland", "glacier melt", "fawn", "heron", "mossy stone", "sea foam", "aspen", "lotus", "reef", "prairie", "cicada", "morning dew", "coral polyp", "foxglove", "driftwood"],
  environments: ["greenhouse mist", "library at dusk", "tidal pool", "orchard", "cathedral light", "desert dawn", "harbor fog", "attic window", "hot spring", "lantern street", "mountain observatory", "bamboo grove", "rain on tin roof", "candlelit cellar", "mountain pass", "flower market", "ice cave", "summer meadow", "seaside cliff", "night train"],
  feelings: ["nostalgia", "serenity", "longing", "wonder", "melancholy", "euphoria", "contentment", "curiosity", "reverie", "courage", "tenderness", "solitude", "anticipation", "gratitude", "awe", "whimsy", "devotion", "quiet pride", "hope", "wistfulness"],
  objects: ["porcelain teacup", "brass compass", "velvet curtain", "seaglass", "vinyl record", "oil lantern", "silk ribbon", "pocket watch", "marble fountain", "wax seal", "stained glass", "typewriter keys", "music box", "kaleidoscope", "hourglass sand", "paper crane", "copper kettle", "rose quartz", "film photograph", "grand piano felt"],
  abstract: ["infinity", "echo", "silence", "rhythm", "memory", "dream logic", "balance", "threshold", "momentum", "gravity of thought", "synesthesia", "possibility", "the sublime", "entropy", "harmony", "motion", "stillness", "patina of time", "aura", "liminality"],
  foods: ["fig jam", "saffron rice", "blueberry compote", "salted caramel", "pistachio", "blood orange", "lavender honey", "roasted chestnut", "matcha", "plum wine", "beet tartare", "elderflower syrup", "dark chocolate 85%", "mango lassi", "beetroot", "mulled wine", "persimmon", "rosewater turkish delight", "charred corn", "passionfruit"],
  flavors: ["bright citrus", "smoked paprika", "wild mint", "toasted almond", "tart cherry", "warm vanilla", "sea salt", "ginger heat", "umami depth", "sugar-crusted", "tangy tamarind", "floral bergamot", "bitter marmalade", "cool anise", "peppery arugula", "honeyed", "oaky", "effervescent", "creamy custard", "zesty lime"],
};

export interface WordSet {
  source: "html-color-name";
  colorName: string;
  hex: string;
  lch: LCh;
  family: string;
  closestNames: string[];
  associations: string[];
  categories: Record<WordCategory, string[]>;
}

export function buildWordSet(lch: LCh): WordSet {
  const top = nearestNamed(lch, 6);
  const family = familyOf(lch);
  const categories = {} as Record<WordCategory, string[]>;
  for (const cat of WORD_CATEGORIES) {
    categories[cat] = CATEGORY_POOLS[cat];
  }
  return {
    source: "html-color-name",
    colorName: top[0]?.name ?? "gray",
    hex: "",
    lch: { l: lch.l, c: lch.c, h: lch.h },
    family,
    closestNames: top.map((n) => n.name),
    associations: FAMILY_ASSOCIATIONS[family],
    categories,
  };
}

const rand = (n: number) => Math.floor(Math.random() * n);

function sample<T>(arr: readonly T[], count: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < count; i++) out.push(arr[rand(arr.length)]);
  return out;
}

/** Words to scatter behind the sphere: names + associations + a taste of every category. */
export function scatterWords(lch: LCh, count: number): string[] {
  const top = nearestNamed(lch, 6).map((n) => n.name);
  const assoc = FAMILY_ASSOCIATIONS[familyOf(lch)];
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const roll = Math.random();
    if (roll < 0.34) out.push(top[rand(top.length)]);
    else if (roll < 0.55) out.push(assoc[rand(assoc.length)]);
    else {
      const cat = WORD_CATEGORIES[rand(WORD_CATEGORIES.length)];
      out.push(CATEGORY_POOLS[cat][rand(CATEGORY_POOLS[cat].length)]);
    }
  }
  return out;
}

export function wordSetText(lch: LCh): string {
  const set = buildWordSet(lch);
  const lines: string[] = [];
  lines.push(`WORD SET — ${set.colorName.toUpperCase()}`);
  lines.push(`closest HTML color names: ${set.closestNames.join(", ")}`);
  lines.push(`family: ${set.family}`);
  lines.push("");
  lines.push("ASSOCIATIONS");
  lines.push(set.associations.join(", "));
  for (const cat of WORD_CATEGORIES) {
    lines.push("");
    lines.push(cat.toUpperCase());
    lines.push(sample(CATEGORY_POOLS[cat], 12).join(", "));
  }
  return lines.join("\n");
}
