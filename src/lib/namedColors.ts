import { srgbToLab, type LCh } from "./color";

interface NamedColor {
  name: string;
  hex: string;
  lab: [number, number, number];
  lch: LCh;
}

const RAW: Array<[string, string]> = [
  ["aliceblue", "#F0F8FF"],
  ["antiquewhite", "#FAEBD7"],
  ["aqua", "#00FFFF"],
  ["aquamarine", "#7FFFD4"],
  ["azure", "#F0FFFF"],
  ["beige", "#F5F5DC"],
  ["bisque", "#FFE4C4"],
  ["black", "#000000"],
  ["blanchedalmond", "#FFEBCD"],
  ["blue", "#0000FF"],
  ["blueviolet", "#8A2BE2"],
  ["brown", "#A52A2A"],
  ["burlywood", "#DEB887"],
  ["cadetblue", "#5F9EA0"],
  ["chartreuse", "#7FFF00"],
  ["chocolate", "#D2691E"],
  ["coral", "#FF7F50"],
  ["cornflowerblue", "#6495ED"],
  ["cornsilk", "#FFF8DC"],
  ["crimson", "#DC143C"],
  ["cyan", "#00FFFF"],
  ["darkblue", "#00008B"],
  ["darkcyan", "#008B8B"],
  ["darkgoldenrod", "#B8860B"],
  ["darkgray", "#A9A9A9"],
  ["darkgreen", "#006400"],
  ["darkkhaki", "#BDB76B"],
  ["darkmagenta", "#8B008B"],
  ["darkolivegreen", "#556B2F"],
  ["darkorange", "#FF8C00"],
  ["darkorchid", "#9932CC"],
  ["darkred", "#8B0000"],
  ["darksalmon", "#E9967A"],
  ["darkseagreen", "#8FBC8F"],
  ["darkslateblue", "#483D8B"],
  ["darkslategray", "#2F4F4F"],
  ["darkturquoise", "#00CED1"],
  ["darkviolet", "#9400D3"],
  ["deeppink", "#FF1493"],
  ["deepskyblue", "#00BFFF"],
  ["dimgray", "#696969"],
  ["dodgerblue", "#1E90FF"],
  ["firebrick", "#B22222"],
  ["floralwhite", "#FFFAF0"],
  ["forestgreen", "#228B22"],
  ["fuchsia", "#FF00FF"],
  ["gainsboro", "#DCDCDC"],
  ["ghostwhite", "#F8F8FF"],
  ["gold", "#FFD700"],
  ["goldenrod", "#DAA520"],
  ["gray", "#808080"],
  ["green", "#008000"],
  ["greenyellow", "#ADFF2F"],
  ["honeydew", "#F0FFF0"],
  ["hotpink", "#FF69B4"],
  ["indianred", "#CD5C5C"],
  ["indigo", "#4B0082"],
  ["ivory", "#FFFFF0"],
  ["khaki", "#F0E68C"],
  ["lavender", "#E6E6FA"],
  ["lavenderblush", "#FFF0F5"],
  ["lawngreen", "#7CFC00"],
  ["lemonchiffon", "#FFFACD"],
  ["lightblue", "#ADD8E6"],
  ["lightcoral", "#F08080"],
  ["lightcyan", "#E0FFFF"],
  ["lightgoldenrodyellow", "#FAFAD2"],
  ["lightgray", "#D3D3D3"],
  ["lightgreen", "#90EE90"],
  ["lightpink", "#FFB6C1"],
  ["lightsalmon", "#FFA07A"],
  ["lightseagreen", "#20B2AA"],
  ["lightskyblue", "#87CEFA"],
  ["lightslategray", "#778899"],
  ["lightsteelblue", "#B0C4DE"],
  ["lightyellow", "#FFFFE0"],
  ["lime", "#00FF00"],
  ["limegreen", "#32CD32"],
  ["linen", "#FAF0E6"],
  ["magenta", "#FF00FF"],
  ["maroon", "#800000"],
  ["mediumaquamarine", "#66CDAA"],
  ["mediumblue", "#0000CD"],
  ["mediumorchid", "#BA55D3"],
  ["mediumpurple", "#9370DB"],
  ["mediumseagreen", "#3CB371"],
  ["mediumslateblue", "#7B68EE"],
  ["mediumspringgreen", "#00FA9A"],
  ["mediumturquoise", "#48D1CC"],
  ["mediumvioletred", "#C71585"],
  ["midnightblue", "#191970"],
  ["mintcream", "#F5FFFA"],
  ["mistyrose", "#FFE4E1"],
  ["moccasin", "#FFE4B5"],
  ["navajowhite", "#FFDEAD"],
  ["navy", "#000080"],
  ["oldlace", "#FDF5E6"],
  ["olive", "#808000"],
  ["olivedrab", "#6B8E23"],
  ["orange", "#FFA500"],
  ["orangered", "#FF4500"],
  ["orchid", "#DA70D6"],
  ["palegoldenrod", "#EEE8AA"],
  ["palegreen", "#98FB98"],
  ["paleturquoise", "#AFEEEE"],
  ["palevioletred", "#DB7093"],
  ["papayawhip", "#FFEFD5"],
  ["peachpuff", "#FFDAB9"],
  ["peru", "#CD853F"],
  ["pink", "#FFC0CB"],
  ["plum", "#DDA0DD"],
  ["powderblue", "#B0E0E6"],
  ["purple", "#800080"],
  ["rebeccapurple", "#663399"],
  ["red", "#FF0000"],
  ["rosybrown", "#BC8F8F"],
  ["royalblue", "#4169E1"],
  ["saddlebrown", "#8B4513"],
  ["salmon", "#FA8072"],
  ["sandybrown", "#F4A460"],
  ["seagreen", "#2E8B57"],
  ["seashell", "#FFF5EE"],
  ["sienna", "#A0522D"],
  ["silver", "#C0C0C0"],
  ["skyblue", "#87CEEB"],
  ["slateblue", "#6A5ACD"],
  ["slategray", "#708090"],
  ["snow", "#FFFAFA"],
  ["springgreen", "#00FF7F"],
  ["steelblue", "#4682B4"],
  ["tan", "#D2B48C"],
  ["teal", "#008080"],
  ["thistle", "#D8BFD8"],
  ["tomato", "#FF6347"],
  ["turquoise", "#40E0D0"],
  ["violet", "#EE82EE"],
  ["wheat", "#F5DEB3"],
  ["white", "#FFFFFF"],
  ["whitesmoke", "#F5F5F5"],
  ["yellow", "#FFFF00"],
  ["yellowgreen", "#9ACD32"],
];

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  ];
}

export const NAMED_COLORS: NamedColor[] = RAW.map(([name, hex]) => {
  const [r, g, b] = hexToRgb(hex);
  const lab = srgbToLab(r, g, b);
  const c = Math.hypot(lab[1], lab[2]);
  const h = ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
  return { name, hex, lab, lch: { l: lab[0], c, h } };
});

export function lchToLab(lch: LCh): [number, number, number] {
  const rad = (lch.h * Math.PI) / 180;
  return [lch.l, lch.c * Math.cos(rad), lch.c * Math.sin(rad)];
}

export function nearestNamed(lch: LCh, count = 1): Array<{ name: string; hex: string; distance: number }> {
  const [L, a, b] = lchToLab(lch);
  return NAMED_COLORS.map((nc) => ({
    name: nc.name,
    hex: nc.hex,
    distance: Math.hypot(nc.lab[0] - L, nc.lab[1] - a, nc.lab[2] - b),
  }))
    .sort((x, y) => x.distance - y.distance)
    .slice(0, count);
}

export type Family =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "cyan"
  | "blue"
  | "purple"
  | "pink"
  | "brown"
  | "white"
  | "gray"
  | "black";

export function familyOf(lch: LCh): Family {
  if (lch.c < 12) {
    if (lch.l >= 82) return "white";
    if (lch.l <= 18) return "black";
    return "gray";
  }
  const h = ((lch.h % 360) + 360) % 360;
  if (h < 14) return "red";
  if (h < 42) return lch.l < 45 ? "brown" : "orange";
  if (h < 68) return "yellow";
  if (h < 160) return "green";
  if (h < 200) return "cyan";
  if (h < 258) return "blue";
  if (h < 292) return "purple";
  if (h < 332) return "pink";
  return "red";
}

export const FAMILY_LABELS: Record<Family, string> = {
  red: "Reds",
  orange: "Oranges",
  yellow: "Yellows",
  green: "Greens",
  cyan: "Cyans",
  blue: "Blues",
  purple: "Purples",
  pink: "Pinks",
  brown: "Browns",
  white: "Whites",
  gray: "Grays",
  black: "Blacks",
};

export const FAMILY_ORDER: Family[] = [
  "red",
  "orange",
  "yellow",
  "green",
  "cyan",
  "blue",
  "purple",
  "pink",
  "brown",
  "white",
  "gray",
  "black",
];

export function familyColors(family: Family): NamedColor[] {
  return NAMED_COLORS.filter((nc) => familyOf(nc.lch) === family);
}

export const FAMILY_ASSOCIATIONS: Record<Family, string[]> = {
  red: ["rose", "fire", "ruby", "ember", "poppy", "garnet", "cardinal", "maple", "lava", "siren", "cherry", "cinnabar", "ladybug", "blood", "passion"],
  orange: ["marigold", "monarch", "tiger lily", "pumpkin", "fox", "copper", "sunset", "flame", "carrot", "amber", "pecan", "jubilee", "canteloupe", "tiger", "spice"],
  yellow: ["daffodil", "sunflower", "canary", "buttercup", "honey", "lemon", "goldfinch", "solstice", "corn", "saffron", "wattle", "butterfly", "beeswax", "citrus", "joy"],
  green: ["moss", "fern", "clover", "willow", "fir", "meadow", "jade", "lime grove", "heron", "bamboo", "seaweed", "absinthe", "frog", "renewal", "pine"],
  cyan: ["lagoon", "glacier", "tidepool", "kingfisher", "frost", "aquamarine", "surf", "reef", "peacock", "dew", "cirrus", "turquoise", "manatee", "clarity", "mist"],
  blue: ["cobalt", "sapphire", "lapis", "ocean", "whale", "hyacinth", "twilight", "storm", "bluebird", "indigo dye", "comet", "forget-me-not", "wisteria", "depth", "calm"],
  purple: ["amethyst", "orchid", "violet", "heather", "plum", "iris", "lavender field", "nightshade", "moth", "velvet", "sugarplum", "dusk", "mystery", "royalty", "wine"],
  pink: ["blossom", "flamingo", "peony", "blush", "candy", "cherry blossom", "rosewater", "flamingo", "dahlia", "sugar", "ballet", "nougat", "conch shell", "tenderness", "cosmos"],
  brown: ["cedar", "chestnut", "oak", "walnut", "earth", "cocoa", "fawn", "burl wood", "acorn", "loam", "tobacco leaf", "bison", "cinnamon", "hearth", "warmth"],
  white: ["snow", "pearl", "swan", "dove", "milk", "cloud", "lily", "salt", "moonlight", "porcelain", "vanilla", "ice", "silk", "purity", "hush"],
  gray: ["stone", "fog", "dove", "ash", "granite", "dawn haze", "pewter", "storm cloud", "wolf", "concrete", "slate", "shadow", "smoke", "stillness", "quiet"],
  black: ["onyx", "raven", "obsidian", "charcoal", "midnight", "ink", "panther", "ebony", "cat", "void", "tar", "tuxedo", "meteorite", "depth", "mystery"],
};
