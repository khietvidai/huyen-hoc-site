/**
 * Builds src/data/hexagramsEn.ts cleanly from src/data/yiloreScrapedCatalog.ts
 * and src/data/hexagrams.ts metadata, sanitizing brand references to "Cuu Nhi"
 * and producing a lightweight, high-quality English dataset for all 64 hexagrams & 384 lines.
 */
import fs from "fs";
import path from "path";

const root = process.cwd();
const catalogPath = path.join(root, "src/data/yiloreScrapedCatalog.ts");
const hexPath = path.join(root, "src/data/hexagrams.ts");

const catalogRaw = fs.readFileSync(catalogPath, "utf8");
const marker = "export const YILORE_HEXAGRAM_CATALOG_64 = ";
const idx = catalogRaw.indexOf(marker);
if (idx === -1) throw new Error("Could not find YILORE_HEXAGRAM_CATALOG_64");
const sub = catalogRaw.slice(idx + marker.length);
const endIdx = sub.lastIndexOf("];") + 1;
const catalog = JSON.parse(sub.slice(0, endIdx));

// Extract basic VI hexagram metadata (number, hanzi, upperTrigram, lowerTrigram, element, omen)
const hexRaw = fs.readFileSync(hexPath, "utf8");
const hexMarker = "export const HEXAGRAMS: Hexagram[] = ";
const hIdx = hexRaw.indexOf(hexMarker);
const hSub = hexRaw.slice(hIdx + hexMarker.length);
const hEnd = hSub.indexOf("export function ") !== -1
  ? hSub.lastIndexOf("];", hSub.indexOf("export function ")) + 1
  : hSub.lastIndexOf("];") + 1;
const viHexes = JSON.parse(hSub.slice(0, hEnd));
const viMap = new Map(viHexes.map((h) => [h.number, h]));

const TRIGRAM_MAP_EN = {
  "Càn": "Heaven",
  "Khôn": "Earth",
  "Chấn": "Thunder",
  "Tốn": "Wind",
  "Khảm": "Water",
  "Ly": "Fire",
  "Cấn": "Mountain",
  "Đoài": "Lake",
};

const ELEMENT_MAP_EN = {
  "Kim": "Metal",
  "Mộc": "Wood",
  "Thủy": "Water",
  "Hỏa": "Fire",
  "Thổ": "Earth",
};

const OMEN_MAP_EN = {
  "Đại Cát": "Great Auspiciousness",
  "Cát": "Auspicious",
  "Thượng Cát": "Upper Auspiciousness",
  "Thượng Thượng": "Supreme Auspiciousness",
  "Tiểu Cát": "Modest Auspiciousness",
  "Trung Cát": "Moderate Auspiciousness",
  "Bình Hòa": "Balanced",
  "Trung Bình": "Balanced",
  "Bình": "Balanced",
  "Tiểu Hung": "Minor Caution",
  "Hung": "Challenging",
  "Đại Hung": "Major Caution",
  "Cát Trung Tàng Hung": "Auspicious with Caution",
  "Hung Trung Hữu Cát": "Opportunity in Adversity",
};

function cleanBrand(str) {
  if (!str) return "";
  return String(str)
    .replace(/Yilore's/gi, "Cuu Nhi's")
    .replace(/Yilore’s/gi, "Cuu Nhi’s")
    .replace(/\bYilore\b/gi, "Cuu Nhi")
    .replace(/www\.yilore\.app/gi, "ichingtarot.com")
    .replace(/yilore\.app/gi, "ichingtarot.com")
    .trim();
}

function firstSentenceOrTrim(text, maxLen = 280) {
  const clean = cleanBrand(text).replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastPeriod = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (lastPeriod > 90) return cut.slice(0, lastPeriod + 1);
  return cut.trim() + "...";
}

function extractAdvice(item) {
  const sections = item.readingSectionsEn || [];
  const counsel = sections.find((s) => /counsel|advice|guidance/i.test(s.heading || ""));
  if (counsel && counsel.body) {
    return firstSentenceOrTrim(counsel.body.replace(/✦/g, "•"), 380);
  }
  return firstSentenceOrTrim(item.subtitleEn || item.overviewEn || "", 260);
}

const entries = catalog.map((item) => {
  const vi = viMap.get(item.hexagramNumber) || {};
  const upperEn = TRIGRAM_MAP_EN[vi.upperTrigram] || vi.upperTrigram || "Heaven";
  const lowerEn = TRIGRAM_MAP_EN[vi.lowerTrigram] || vi.lowerTrigram || "Heaven";
  const elementEn = ELEMENT_MAP_EN[vi.element] || vi.element || "Metal";
  const omenEn = OMEN_MAP_EN[vi.omen] || vi.omen || "Balanced";
  const fullName =
    upperEn === lowerEn
      ? `${item.nameEn} (${upperEn} over ${lowerEn})`
      : `${item.nameEn} (${upperEn} over ${lowerEn})`;

  const lines = (item.lines || []).map((ln) => {
    const div = ln.divinationEn || {};
    return {
      line: ln.position,
      name: cleanBrand(ln.positionLabelEn || `Line ${ln.position}`),
      title: cleanBrand(ln.titleEn || ""),
      text: cleanBrand(ln.yaoTextEn || ln.titleEn || ""),
      meaning: cleanBrand(ln.summaryEn || ""),
      image: cleanBrand(ln.imageEn || ""),
      career: cleanBrand(div.career || ""),
      love: cleanBrand(div.love || ""),
      wealth: cleanBrand(div.wealth || ""),
      health: cleanBrand(div.health || ""),
    };
  });

  // Preserve 7th special line (Dụng Cửu / Dụng Lục) for Hexagrams 1 and 2
  if (item.hexagramNumber === 1) {
    lines.push({
      line: 7,
      name: "All Nines (All 6 Lines Moving)",
      title: "A Flight of Dragons Without a Head — Good Fortune",
      text: "When all the lines are nines, it means: There appears a flight of dragons without heads. Good fortune.",
      meaning: "When all six Yang lines of The Creative transform into The Receptive, supreme strength yields to selfless harmony. Leaders cooperate without ego or grasping for supremacy, bringing supreme good fortune.",
      image: "Strength united with humility achieves lasting harmony.",
      career: "Collaborate as equals without imposing ego; empower your team to shine together.",
      love: "Balance passion with deep mutual respect and tenderness.",
      wealth: "Share gains fairly and build resilient partnerships rather than solo dominance.",
      health: "Shift from intense drive toward restorative balance.",
    });
  } else if (item.hexagramNumber === 2) {
    lines.push({
      line: 7,
      name: "All Sixes (All 6 Lines Moving)",
      title: "Lasting Perseverance Furthers",
      text: "When all the lines are sixes, it means: Lasting perseverance furthers.",
      meaning: "When all six Yin lines of The Receptive transform into The Creative, quiet devotion matures into enduring strength. Stay steadfast, upright, and open-hearted to complete the cycle.",
      image: "Enduring devotion transforms stillness into luminous vitality.",
      career: "Long-term consistency now opens the door to decisive leadership.",
      love: "Loyalty and patience blossom into renewed warmth and clarity.",
      wealth: "Steady accumulation matures into solid prosperity.",
      health: "Gentle, persistent care restores deep vitality.",
    });
  }

  return {
    number: item.hexagramNumber,
    slug: item.slug,
    name: cleanBrand(item.nameEn),
    hanzi: vi.hanzi || item.nameZh || "",
    fullName: cleanBrand(fullName),
    cardTitle: cleanBrand(item.cardTitleEn || item.nameEn),
    upperTrigram: upperEn,
    lowerTrigram: lowerEn,
    element: elementEn,
    omen: omenEn,
    judgment: cleanBrand(item.guaCiEn || ""),
    image: cleanBrand(item.imageCommentaryEn || ""),
    overview: firstSentenceOrTrim(item.subtitleEn || item.overviewEn || "", 380),
    career: firstSentenceOrTrim(item.divinationEn?.career || "", 360),
    wealth: firstSentenceOrTrim(item.divinationEn?.wealth || "", 360),
    love: firstSentenceOrTrim(item.divinationEn?.love || "", 360),
    health: firstSentenceOrTrim(item.divinationEn?.health || "", 360),
    advice: extractAdvice(item),
    lines,
  };
});

const outCode = `// Auto-generated English I Ching 64 Hexagrams & 384 Lines dataset for Cuu Nhi · I Ching Tarot
// Regenerate via: node scripts/build_hexagrams_en.mjs
import type { Hexagram, Trigram } from "../types";
import type { AppLang } from "../i18n/LanguageContext";

export interface HexagramLineEn {
  line: number;
  name: string;
  title: string;
  text: string;
  meaning: string;
  image: string;
  career: string;
  love: string;
  wealth: string;
  health: string;
}

export interface HexagramEnEntry {
  number: number;
  slug: string;
  name: string;
  hanzi: string;
  fullName: string;
  cardTitle: string;
  upperTrigram: string;
  lowerTrigram: string;
  element: string;
  omen: string;
  judgment: string;
  image: string;
  overview: string;
  career: string;
  wealth: string;
  love: string;
  health: string;
  advice: string;
  lines: HexagramLineEn[];
}

export const TRIGRAMS_EN: Record<string, Trigram> = {
  "Càn": {
    id: "can",
    name: "Qian (Heaven)",
    hanzi: "乾",
    nature: "Heaven",
    element: "Metal",
    lines: [1, 1, 1],
    symbol: "☰",
    direction: "Northwest",
    attribute: "Strong (Creative, vigorous, unyielding)",
    meaning: "Represents primal creative energy, the ceaseless vigor of Heaven, resolute will, and noble leadership.",
  },
  "Đoài": {
    id: "doai",
    name: "Dui (Lake)",
    hanzi: "兌",
    nature: "Lake / Marsh",
    element: "Metal",
    lines: [1, 1, 0],
    symbol: "☱",
    direction: "West",
    attribute: "Joyous (Open, harmonious, expressive)",
    meaning: "Represents joy, openness, eloquent communication, mutual delight, and harmonious accord.",
  },
  "Ly": {
    id: "ly",
    name: "Li (Fire)",
    hanzi: "離",
    nature: "Fire / Radiance",
    element: "Fire",
    lines: [1, 0, 1],
    symbol: "☲",
    direction: "South",
    attribute: "Clinging (Clarity, illumination, civilization)",
    meaning: "Represents luminous wisdom, clarity of insight, beauty, and devotion to what is right.",
  },
  "Chấn": {
    id: "chan",
    name: "Zhen (Thunder)",
    hanzi: "震",
    nature: "Thunder",
    element: "Wood",
    lines: [1, 0, 0],
    symbol: "☳",
    direction: "East",
    attribute: "Arousing (Initiative, awakening, movement)",
    meaning: "Represents decisive awakening, dynamic breakthroughs, initiative, and stirring dormant potential.",
  },
  "Tốn": {
    id: "ton",
    name: "Xun (Wind)",
    hanzi: "巽",
    nature: "Wind / Wood",
    element: "Wood",
    lines: [0, 1, 1],
    symbol: "☴",
    direction: "Southeast",
    attribute: "Gentle (Penetrating, adaptable, subtle)",
    meaning: "Represents subtle yet steady penetration, graceful adaptability, and persuasive influence like the wind.",
  },
  "Khảm": {
    id: "kham",
    name: "Kan (Water)",
    hanzi: "坎",
    nature: "Water / Abyss",
    element: "Water",
    lines: [0, 1, 0],
    symbol: "☵",
    direction: "North",
    attribute: "Abysmal (Depth, danger, sincere endurance)",
    meaning: "Represents deep challenges, flowing through peril with sincerity, courage, and quiet resilience.",
  },
  "Cấn": {
    id: "can_mountain",
    name: "Gen (Mountain)",
    hanzi: "艮",
    nature: "Mountain",
    element: "Earth",
    lines: [0, 0, 1],
    symbol: "☶",
    direction: "Northeast",
    attribute: "Keeping Still (Stillness, stability, boundary)",
    meaning: "Represents inner stillness, knowing when to pause, unshakable poise, and mindful restraint.",
  },
  "Khôn": {
    id: "khon",
    name: "Kun (Earth)",
    hanzi: "坤",
    nature: "Earth",
    element: "Earth",
    lines: [0, 0, 0],
    symbol: "☷",
    direction: "Southwest",
    attribute: "Receptive (Nurturing, devoted, yielding)",
    meaning: "Represents the vast generosity of Earth, patient nurturing, humility, and supportive strength.",
  },
};

export const ELEMENT_EN_MAP: Record<string, string> = ${JSON.stringify(ELEMENT_MAP_EN, null, 2)};

export const OMEN_EN_MAP: Record<string, string> = ${JSON.stringify(OMEN_MAP_EN, null, 2)};

export const HEXAGRAMS_EN: HexagramEnEntry[] = ${JSON.stringify(entries, null, 2)};

const HEX_EN_BY_NUM = new Map<number, HexagramEnEntry>(
  HEXAGRAMS_EN.map((entry) => [entry.number, entry])
);

export function getHexagramEn(num: number): HexagramEnEntry | undefined {
  return HEX_EN_BY_NUM.get(num);
}

/**
 * Returns the localized front & back card image URLs for a hexagram or specific moving line.
 * - EN main hexagram: /yilore-cards/en/{num}a-en.webp & /yilore-cards/en/{num}b-en.webp (all 128 native English cards)
 * - EN moving line (yao 1..6): /assets/oss_en/{num}/{num}-{yao}a.webp & /assets/oss_en/{num}/{num}-{yao}b.webp (all 768 native English Yao cards)
 * - VI: /assets/oss/{num}/{num}a.webp (or {num}-{yao}a.webp)
 */
export function getCardImageUrls(
  hexNumber: number,
  yaoNumber: number | null | undefined,
  lang: AppLang
): { front: string; back: string } {
  const num = Number(hexNumber) || 1;
  const yao = yaoNumber && yaoNumber >= 1 && yaoNumber <= 6 ? yaoNumber : null;
  if (lang === "en") {
    if (yao) {
      return {
        front: \`/assets/oss_en/\${num}/\${num}-\${yao}a.webp\`,
        back: \`/assets/oss_en/\${num}/\${num}-\${yao}b.webp\`,
      };
    }
    return {
      front: \`/yilore-cards/en/\${num}a-en.webp\`,
      back: \`/yilore-cards/en/\${num}b-en.webp\`,
    };
  }
  if (yao) {
    return {
      front: \`/assets/oss/\${num}/\${num}-\${yao}a.webp\`,
      back: \`/assets/oss/\${num}/\${num}-\${yao}b.webp\`,
    };
  }
  return {
    front: \`/assets/oss/\${num}/\${num}a.webp\`,
    back: \`/assets/oss/\${num}/\${num}b.webp\`,
  };
}

/**
 * Returns a Hexagram object localized to the active language ("vi" returns unchanged, "en" swaps all display text).
 */
export function localizeHexagram(hex: Hexagram, lang: AppLang): Hexagram {
  if (lang !== "en") return hex;
  const en = HEX_EN_BY_NUM.get(hex.number);
  if (!en) return hex;

  return {
    ...hex,
    name: en.name,
    vietnameseName: en.fullName,
    upperTrigram: en.upperTrigram,
    lowerTrigram: en.lowerTrigram,
    element: en.element,
    omen: en.omen as Hexagram["omen"],
    judgment: en.judgment || hex.judgment,
    image: en.image || hex.image,
    overview: en.overview || hex.overview,
    career: en.career || hex.career,
    wealth: en.wealth || hex.wealth,
    love: en.love || hex.love,
    health: en.health || hex.health,
    advice: en.advice || hex.advice,
    lineMeanings: (hex.lineMeanings || []).map((lm) => {
      const enLine = en.lines.find((l) => l.line === lm.line);
      if (!enLine) return lm;
      const detailParts: string[] = [];
      if (enLine.title) detailParts.push(\`Theme: \${enLine.title}.\`);
      if (enLine.image) detailParts.push(\`Image: \${enLine.image}\`);
      if (enLine.career) detailParts.push(\`Career: \${enLine.career}\`);
      if (enLine.love) detailParts.push(\`Relationships: \${enLine.love}\`);
      if (enLine.wealth) detailParts.push(\`Wealth: \${enLine.wealth}\`);
      if (enLine.health) detailParts.push(\`Health: \${enLine.health}\`);
      return {
        ...lm,
        name: enLine.name,
        text: enLine.text || lm.text,
        meaning: enLine.meaning || lm.meaning,
        detailedExplanation: detailParts.join(" ") || enLine.meaning || lm.detailedExplanation,
      };
    }),
  };
}

export function localizeTrigram(trigramKey: string, lang: AppLang): Trigram | undefined {
  if (lang === "en") {
    return TRIGRAMS_EN[trigramKey];
  }
  return undefined;
}

export function localizeElement(el: string, lang: AppLang): string {
  if (lang !== "en") return el;
  return ELEMENT_EN_MAP[el] || el;
}

export function localizeOmen(omen: string, lang: AppLang): string {
  if (lang !== "en") return omen;
  return OMEN_EN_MAP[omen] || omen;
}
`;

fs.writeFileSync(path.join(root, "src/data/hexagramsEn.ts"), outCode, "utf8");
console.log("Generated src/data/hexagramsEn.ts:", Math.round(outCode.length / 1024), "KB, entries:", entries.length);
