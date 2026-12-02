import { HEXAGRAMS } from "../data/hexagrams";
import { getHexagramEn, localizeElement, localizeOmen } from "../data/hexagramsEn";
import { getKhongMinhForHexagram } from "../data/khongMinhBridgeData";
import { isKhongMinhOracleHung, KHONG_MINH_ORACLE_DETAILS } from "../data/khongMinhOracleDetails";
import { SPREAD_MODE_EN, translatePositionLabel } from "./translations";

export interface PromptCardInput {
  hexNumber: number;
  yaoNumber?: number;
  type: "hexagram" | "yao";
  name: string;
  symbol?: string;
  positionLabel?: string;
  khongMinhLine?: number;
  khongMinhOracleNum?: number;
  khongMinhFromMain64?: boolean;
  isMenhCung?: boolean;
  branchName?: string;
}

export function formatSpreadForAIEn(params: {
  cards: PromptCardInput[];
  mode: string;
  question?: string;
  prediction?: string;
  answer?: string;
  isCard2Reversed?: boolean;
  isCard2AReversed?: boolean;
  isCard2BReversed?: boolean;
}): string {
  const { cards, mode, question, prediction, answer, isCard2Reversed, isCard2AReversed, isCard2BReversed } = params;
  const spreadName = SPREAD_MODE_EN[mode]?.name || "I Ching Tarot Spread";
  const cleanedQ = (question || "").trim();
  const cleanedP = (prediction || "").trim();
  const cleanedA = (answer || "").trim();

  const headerLines: string[] = [
    `=== CUU NHI · I CHING TAROT READING (${spreadName.toUpperCase()}) ===`,
  ];
  if (cleanedQ) {
    headerLines.push(`\n[SEEKER'S QUESTION / INTENTION]:\n"${cleanedQ}"`);
  }
  if (cleanedP) {
    headerLines.push(`\n[INITIAL I CHING READING NOTE]:\n${cleanedP}`);
  }
  if (cleanedA) {
    headerLines.push(`\n[SEEKER'S CONTEXT / REFLECTION]:\n${cleanedA}`);
  }

  // Special Zhuge Liang (Khong Minh) 3-Card Oracle Mode (focuses on Card 3)
  if (mode === "khong_minh" && cards[2]) {
    const c = cards[2];
    const hexEn = getHexagramEn(c.hexNumber);
    const hexVi = HEXAGRAMS.find((h) => h.number === c.hexNumber) || HEXAGRAMS[0];
    const activeLine = c.khongMinhLine || c.yaoNumber || 1;
    const enLine = hexEn?.lines.find((l) => l.line === activeLine);
    const kmBridge = getKhongMinhForHexagram(c.hexNumber);
    const kmLine = kmBridge?.lines.find((l) => l.line === activeLine);
    const oracleNum = c.khongMinhOracleNum || kmLine?.oracleNum || 1;
    const oracleDetail = KHONG_MINH_ORACLE_DETAILS[oracleNum];
    const isHung = isKhongMinhOracleHung(oracleDetail?.oracleType || "");
    const omenClass = isHung ? "CHALLENGING / CAUTIOUS (Hung · 凶)" : "AUSPICIOUS / FAVORABLE (Cat · 吉)";
    const actionPrinciple = isHung
      ? "Action Principle (Challenging Oracle): Exercise restraint and invert the ordinary forward impulse of the I Ching moving line—pause, fortify defenses, and avoid reckless advancement."
      : "Action Principle (Auspicious Oracle): Align with and follow the direct guidance of the I Ching moving line with integrity and timely execution.";

    headerLines.push(
      `\n[PRIMARY ORACLE CARD — CARD 3 (ZHUGE LIANG DIVINE ORACLE #${String(oracleNum).padStart(3, "0")})]`,
      `• Hexagram: #${c.hexNumber} ${hexEn?.name || hexVi.name} (${hexVi.hanzi} ${hexVi.symbol}) — ${hexEn?.fullName || ""}`,
      `• Element & Omen: ${hexEn?.element || localizeElement(hexVi.element, "en")} · ${hexEn?.omen || localizeOmen(hexVi.omen, "en")}`,
      `• Active Moving Line: Line ${activeLine} — ${enLine?.name || `Line ${activeLine}`}${enLine?.title ? ` ("${enLine.title}")` : ""}`,
      `• Judgment: ${hexEn?.judgment || hexVi.judgment}`,
      `• Great Image: ${hexEn?.image || hexVi.image}`,
      `• Moving Line Text: ${enLine?.text || ""}`,
      `• Moving Line Meaning: ${enLine?.meaning || ""}`,
      enLine?.career ? `• Career Guidance: ${enLine.career}` : "",
      enLine?.love ? `• Relationship Guidance: ${enLine.love}` : "",
      enLine?.wealth ? `• Wealth Guidance: ${enLine.wealth}` : "",
      enLine?.health ? `• Health Guidance: ${enLine.health}` : "",
      `\n[ZHUGE LIANG ORACLE #${String(oracleNum).padStart(3, "0")} · 孔明神數]`,
      `• Oracle Polarity: ${omenClass}`,
      kmLine?.oracleText ? `• Classical Oracle Verse (Original Hanzi): 「${kmLine.oracleText}」` : "",
      `• ${actionPrinciple}`,
      `\n========================================`,
      `[INTERPRETATION REQUEST]:`,
      cleanedQ
        ? `Please deliver a deep, compassionate, and practical English I Ching reading directly answering: "${cleanedQ}".`
        : `Please deliver a deep, compassionate, and practical English I Ching reading for this Zhuge Liang Oracle.`,
      `1. Interpret Hexagram #${c.hexNumber} ${hexEn?.name || ""} (${hexVi.hanzi}) and Moving Line ${activeLine} (${enLine?.name || ""}).`,
      `2. Translate and illuminate the Classical Chinese Zhuge Liang Oracle #${String(oracleNum).padStart(3, "0")} verse above in clear English.`,
      `3. Apply the Zhuge Liang Action Principle (${isHung ? "Challenging → Defensive / Inverse approach" : "Auspicious → Direct aligned action"}) to give concrete, actionable advice.`,
      `4. Conclude with a concise summary verdict and recommended next steps.`
    );
    return headerLines.filter(Boolean).join("\n");
  }

  // Standard 1–12 Card Spreads
  headerLines.push(`\n[DRAWN CARDS (${cards.length} ${cards.length === 1 ? "CARD" : "CARDS"})]:`);
  cards.forEach((c, idx) => {
    const hexEn = getHexagramEn(c.hexNumber);
    const hexVi = HEXAGRAMS.find((h) => h.number === c.hexNumber) || HEXAGRAMS[0];
    const pos = translatePositionLabel(c.positionLabel || `Card ${idx + 1}`, "en");
    let orientTag = "";
    if (mode === "thap_tinh" && idx === 1) {
      orientTag = isCard2Reversed ? " [REVERSED · Obstacle]" : " [UPRIGHT · Support]";
    } else if (mode === "thap_nhat" && idx === 1) {
      orientTag = isCard2AReversed ? " [REVERSED · Weakened Support]" : " [UPRIGHT · Active Support]";
    } else if (mode === "thap_nhat" && idx === 2) {
      orientTag = isCard2BReversed ? " [REVERSED · Easing Pressure]" : " [UPRIGHT · Direct Challenge]";
    }
    const yao = c.type === "yao" && c.yaoNumber ? hexEn?.lines.find((l) => l.line === c.yaoNumber) : undefined;

    headerLines.push(
      `\n${idx + 1}. [${pos}]${orientTag}${c.isMenhCung ? " ★ LIFE PALACE" : ""}`,
      `   • Card: #${c.hexNumber} ${hexEn?.name || hexVi.name} (${hexVi.hanzi} ${hexVi.symbol})${yao ? ` — ${yao.name}: ${yao.title}` : ""}`,
      `   • Trigrams & Element: ${hexEn?.upperTrigram || ""} over ${hexEn?.lowerTrigram || ""} · ${hexEn?.element || ""} · ${hexEn?.omen || ""}`,
      `   • Judgment: ${hexEn?.judgment || ""}`,
      `   • Image: ${hexEn?.image || ""}`,
      yao
        ? `   • Moving Line Text: ${yao.text}\n   • Line Insight: ${yao.meaning}`
        : `   • Overview: ${hexEn?.overview || ""}\n   • Advice: ${hexEn?.advice || ""}`
    );
  });

  headerLines.push(
    `\n========================================`,
    `[INTERPRETATION REQUEST]:`,
    cleanedQ
      ? `Please interpret this ${spreadName} in clear, insightful English to directly address the question: "${cleanedQ}".`
      : `Please interpret this ${spreadName} in clear, insightful English.`,
    `1. Analyze the core symbolism and progression across each card position.`,
    `2. Highlight key opportunities, hidden cautions, and turning points.`,
    `3. Provide practical, grounded guidance aligned with the I Ching principle of timely action.`
  );

  return headerLines.filter(Boolean).join("\n");
}

export function formatSingleCardForAIEn(card: PromptCardInput, question?: string): string {
  const hexEn = getHexagramEn(card.hexNumber);
  const hexVi = HEXAGRAMS.find((h) => h.number === card.hexNumber) || HEXAGRAMS[0];
  const yao = card.type === "yao" && card.yaoNumber ? hexEn?.lines.find((l) => l.line === card.yaoNumber) : undefined;
  const cleanedQ = (question || "").trim();

  const lines: string[] = [
    `=== CUU NHI · I CHING TAROT CARD READING ===`,
    cleanedQ ? `\n[SEEKER'S QUESTION]: "${cleanedQ}"` : "",
    `\n• Hexagram: #${card.hexNumber} ${hexEn?.name || hexVi.name} (${hexVi.hanzi} ${hexVi.symbol})`,
    `• Structure: ${hexEn?.upperTrigram || ""} over ${hexEn?.lowerTrigram || ""} · Element: ${hexEn?.element || ""} · Omen: ${hexEn?.omen || ""}`,
    hexEn?.cardTitle ? `• Poetic Card Title: ${hexEn.cardTitle}` : "",
    `• Judgment: ${hexEn?.judgment || ""}`,
    `• Great Image: ${hexEn?.image || ""}`,
    yao
      ? `\n[MOVING LINE ${yao.line} · ${yao.name}]\n• Theme: ${yao.title}\n• Line Text: ${yao.text}\n• Insight: ${yao.meaning}\n• Career: ${yao.career}\n• Relationships: ${yao.love}\n• Wealth: ${yao.wealth}\n• Health: ${yao.health}`
      : `\n[HEXAGRAM COUNSEL]\n• Overview: ${hexEn?.overview || ""}\n• Career: ${hexEn?.career || ""}\n• Relationships: ${hexEn?.love || ""}\n• Wealth: ${hexEn?.wealth || ""}\n• Health: ${hexEn?.health || ""}\n• Advice: ${hexEn?.advice || ""}`,
    `\n========================================`,
    `Please provide a clear, nuanced English I Ching interpretation of this card${cleanedQ ? ` addressing "${cleanedQ}"` : ""}, highlighting symbolism, real-world meaning, and wise next steps.`,
  ];

  return lines.filter(Boolean).join("\n");
}
