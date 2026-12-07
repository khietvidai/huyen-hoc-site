import { HEXAGRAMS, findHexagramByLines, getTransformedHexagram } from "../data/hexagrams";
import { getHexagramEn, localizeElement, localizeOmen } from "../data/hexagramsEn";
import { getKhongMinhForHexagram } from "../data/khongMinhBridgeData";
import { isKhongMinhOracleHung, KHONG_MINH_ORACLE_DETAILS } from "../data/khongMinhOracleDetails";
import { SPREAD_MODE_EN, NGU_CHE_DICE_EN, translatePositionLabel } from "./translations";
import { getPublicHexagramUrl } from "../utils/hexagramUrl";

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
  nguCheDice?: number;
  isMenhCung?: boolean;
  branchName?: string;
}

function getMutualHexagramEnInfo(hexVi: (typeof HEXAGRAMS)[0], activeLine?: number): string[] {
  const out: string[] = [];
  if (hexVi?.lines && hexVi.lines.length >= 6) {
    const mutualVi = findHexagramByLines([
      hexVi.lines[1],
      hexVi.lines[2],
      hexVi.lines[3],
      hexVi.lines[2],
      hexVi.lines[3],
      hexVi.lines[4],
    ]);
    const mutualEn = getHexagramEn(mutualVi.number);
    out.push(
      `   • Nuclear Hexagram (Hidden Internal Mechanism · Lines 2-5): #${mutualVi.number} ${mutualEn?.name || mutualVi.name} (${mutualVi.hanzi} ${mutualVi.symbol}) -> Internal structural risk to watch: ${mutualEn?.overview || mutualVi.overview || ""}`
    );
    if (activeLine && activeLine >= 1 && activeLine <= 6) {
      const transVi = getTransformedHexagram(hexVi, [activeLine]);
      if (transVi) {
        const transEn = getHexagramEn(transVi.number);
        out.push(
          `   • Transformed Hexagram (if Line ${activeLine} shifts): #${transVi.number} ${transEn?.name || transVi.name} (${transVi.hanzi} ${transVi.symbol}) -> Trajectory shift / derailment risk if mishandled: ${transEn?.overview || transVi.overview || ""}`
        );
      }
    }
  }
  return out;
}

function buildContextSurveyEn(cleanedQ: string, cleanedP: string, cleanedA: string): string[] {
  const out: string[] = [`\n[REAL-WORLD CONTEXT SURVEY · OBSERVE BEFORE ADVISING]:`];
  if (cleanedQ) {
    const normalizedQ = cleanedQ.replace(/\r\n/g, "\n");
    const en4Match = normalizedQ.match(
      /(?:\[REAL-WORLD CONTEXT[^\]]*\]\s*\n?)?1\.\s*Initial question in mind:\s*([\s\S]*?)\n2\.\s*My current position(?:\s*\([^)]*\))?:\s*([\s\S]*?)\n3\.\s*Specific options being weighed:\s*([\s\S]*?)\n4\.\s*Hard constraints\s*&\s*timeframe:\s*([\s\S]*)$/i
    );
    const vi4Match = normalizedQ.match(
      /(?:\[BỐI CẢNH THỰC ĐỊA[^\]]*\]\s*\n?)?1\.\s*Tâm niệm câu hỏi ban đầu:\s*([\s\S]*?)\n2\.\s*Vị thế hiện tại của tôi(?:\s*\([^)]*\))?:\s*([\s\S]*?)\n3\.\s*Các phương án cụ thể đang cân nhắc:\s*([\s\S]*?)\n4\.\s*Ràng buộc cứng\s*&\s*Khung thời gian:\s*([\s\S]*)$/i
    );
    const match4 = en4Match || vi4Match;
    if (match4) {
      out.push(`• Context Status: Grounded 4-step Incense Altar context provided`);
      out.push(`  1. Initial Question in Mind: ${(match4[1] || "").trim() || "(Not specified)"}`);
      out.push(`  2. Current Occupation / Position & Relationship: ${(match4[2] || "").trim() || "(Not specified)"}`);
      out.push(`  3. Decision / Options Being Weighed: ${(match4[3] || "").trim() || "(Not specified)"}`);
      out.push(`  4. Hard Resource Constraints & Timeframe: ${(match4[4] || "").trim() || "(Not specified)"}`);
    } else {
      const en3Match = normalizedQ.match(
        /(?:\[REAL-WORLD CONTEXT[^\]]*\]\s*\n?)?1\.\s*My current position:\s*([\s\S]*?)\n2\.\s*Specific options being weighed:\s*([\s\S]*?)\n3\.\s*Hard constraints\s*&\s*timeframe:\s*([\s\S]*)$/i
      );
      const vi3Match = normalizedQ.match(
        /(?:\[BỐI CẢNH THỰC ĐỊA[^\]]*\]\s*\n?)?1\.\s*Vị thế hiện tại của tôi:\s*([\s\S]*?)\n2\.\s*Các phương án cụ thể đang cân nhắc:\s*([\s\S]*?)\n3\.\s*Ràng buộc cứng\s*&\s*Khung thời gian:\s*([\s\S]*)$/i
      );
      const match3 = en3Match || vi3Match;
      if (match3) {
        out.push(`• Context Status: Grounded field context provided`);
        out.push(`  1. Current Occupation / Position & Relationship: ${(match3[1] || "").trim() || "(Not specified)"}`);
        out.push(`  2. Decision / Options Being Weighed: ${(match3[2] || "").trim() || "(Not specified)"}`);
        out.push(`  3. Hard Resource Constraints & Timeframe: ${(match3[3] || "").trim() || "(Not specified)"}`);
      } else {
        out.push(`• Initial Question in Mind: "${cleanedQ}"`);
        out.push(
          `• Grounding Note: Only a brief question was entered. Address it directly, state the practical boundary assumptions you are using, and append concise context-lock questions (occupation/relationship role, specific options, resource/time limits) if deeper calibration is needed.`
        );
      }
    }
  } else {
    out.push(`• Context Status: No specific question or real-world context provided yet.`);
    out.push(
      `• Mandatory Rule: Do not output generic horoscope fluff detached from real life. Diagnose the core structural pattern concisely, then ask 4 brief field-survey questions (1. Initial question in mind; 2. Current occupation/role or relationship such as parent-child, relatives, partner; 3. Exact options being weighed; 4. Hard resource & time limits) before locking in a personalized plan.`
    );
  }
  if (cleanedP) {
    out.push(`\n[INITIAL SPREAD OUTLOOK]:\n${cleanedP}`);
  }
  if (cleanedA) {
    out.push(`\n[SEEKER'S FIELD NOTES / REFLECTION]:\n${cleanedA}`);
  }
  return out;
}

function buildRoyalGuestDirectiveEn(cleanedQ: string, specificBullets: string[]): string[] {
  return [
    `\n========================================`,
    `[STRATEGIC COUNSEL REQUEST · ROYAL GUEST ADVISOR STANDARD (BIN YU WANG)]:`,
    `Advisor Stance: Act as an equal, calm, empirically grounded Strategist ("Royal Guest beside the Decision-Maker" · Hexagram 20 Line 4), combining the Companion Book of 64 Hexagrams with causal reasoning, risk management, and behavioral psychology.`,
    `Core Guardrails:`,
    `- Block the Splitting-Apart Trap (Hexagram 23 Bo · Empty Verbosity): Zero throat-clearing openers, zero generic fortune-telling fluff, and do not regurgitate raw classical text. Keep the entire counsel crisp enough to read in ~3 minutes with immediate clarity.`,
    `- Block the Standstill Trap (Hexagram 12 Pi · Fatalistic Dogma): No mysticism, fear-mongering, or deterministic predictions overriding human agency. Maintain clear professional boundaries regarding medical, legal, or regulated financial advice.`,
    `- Ground in Reality (Guan Min She Jiao): Every recommendation must fit the seeker's actual role, options, and resource constraints.`,
    `- Reference Link Lookup: Core structural data for every drawn card is already provided above alongside its 🔗 Encyclopedia Reference URL. If web browsing is available and deeper classical commentary is needed for the focal card(s), open the attached URL directly; otherwise rely strictly on the structured digest above without guessing.`,
    `\nMANDATORY 4-PART OUTPUT STRUCTURE:`,
    `PART 1 · 30-SECOND NOISE FILTER & CORE BOTTLENECK (WASH HANDS BEFORE OFFERINGS):`,
    `- Open immediately (4-6 lines max) by stripping away emotional noise, naming the exact real-world bottleneck, and answering${cleanedQ ? ` "${cleanedQ}"` : " the situation"} head-on.`,
    `PART 2 · CAUSAL FLOW, DUAL HIDDEN TRAPS & ASYMMETRIC LEVERAGE (LIGHT OF THE REALM):`,
    ...specificBullets,
    `- Translate classical structure into real-world causality and risk management:`,
    `  + Two Hidden Traps to Neutralize: (1) Internal erosion trap (from the Nuclear Hexagram / inner blind spot); (2) Trajectory derailment trap (from the Transformed Hexagram / external friction if mishandled).`,
    `  + Two Asymmetric Opportunities: Pinpoint existing internal leverage and timely openings with minimal marginal cost.`,
    `PART 3 · 3-PART STRATEGIST ACTION MAP & INITIAL MICRO-TEST (ROYAL GUEST COUNSEL):`,
    `1. Root Cause to Plant: The primary upstream action within immediate control.`,
    `2. Next Step to Safeguard Gains: Concrete execution rhythm to protect momentum and resources.`,
    `3. Absolute Red-Line Taboos: 2-3 high-risk mistakes or ill-timed moves to strictly avoid now.`,
    `4. Initial Real-World Micro-Test: Exactly ONE small, low-risk, measurable step paced to the seeker's actual decision timeframe (right before the decision deadline or in the first opening step) to test reality.`,
    `PART 4 · EMPIRICAL VERIFICATION LOG & AUTONOMY BOUNDARY (SCALED TO THE QUESTION'S TIMEFRAME):`,
    `- Build a verification table of observable real-world signals calibrated directly to the timeframe of the seeker's question rather than rigid fixed intervals (e.g., hours/days for urgent decisions, early-mid-late milestones for weeks/months, or quarters/Solar Terms for long-term plans; if no timeframe was stated, infer sensible checkpoints matching the nature of the issue) so the seeker can score accuracy with their own real-world data.`,
    `- Maintain an equal advisor stance with zero mysticism, fear-mongering, or fatalistic dogma (blocking Hexagram 12 Pi), state clear boundaries for medical, legal, or financial matters, and reaffirm that final authority rests with the seeker.`,
  ];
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
  nguCheDice?: number;
}): string {
  const { cards, mode, question, prediction, answer, isCard2Reversed, isCard2AReversed, isCard2BReversed, nguCheDice } = params;
  const spreadName = SPREAD_MODE_EN[mode]?.name || "I Ching Tarot Spread";
  const cleanedQ = (question || "").trim();
  const cleanedP = (prediction || "").trim();
  const cleanedA = (answer || "").trim();

  const headerLines: string[] = [
    `=== CUU NHI · STRATEGIC I CHING CONSULTATION (${spreadName.toUpperCase()}) ===`,
    ...buildContextSurveyEn(cleanedQ, cleanedP, cleanedA),
  ];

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
      ? "Action Principle (Challenging Oracle): Exercise restraint and invert the ordinary forward impulse of the I Ching moving line -> pause, fortify defenses, and avoid reckless advancement."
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
      ...getMutualHexagramEnInfo(hexVi, activeLine),
      enLine?.career ? `• Practical Guidance: ${enLine.career}` : "",
      `• 🔗 Encyclopedia Reference URL: ${getPublicHexagramUrl(c.hexNumber, activeLine, "en")}`,
      `\n[ZHUGE LIANG ORACLE #${String(oracleNum).padStart(3, "0")} · 孔明神數]`,
      `• Oracle Polarity: ${omenClass}`,
      kmLine?.oracleText ? `• Classical Oracle Verse (Original Hanzi): 「${kmLine.oracleText}」` : "",
      `• ${actionPrinciple}`,
      ...buildRoyalGuestDirectiveEn(cleanedQ, [
        `- Focus strictly on Card 3 (Hexagram #${c.hexNumber} ${hexEn?.name || ""} · Moving Line ${activeLine}) and translate the Zhuge Liang Oracle #${String(oracleNum).padStart(3, "0")} verse into plain, practical English without drifting outside the question.`,
        `- Strictly enforce the Zhuge Liang Polarity Rule in Part 3 (${isHung ? "Challenging Oracle -> Invert ordinary forward impulse; prioritize defense and restraint" : "Auspicious Oracle -> Follow the aligned forward counsel of the moving line"}).`,
      ])
    );
    return headerLines.filter(Boolean).join("\n");
  }

  // Imperial Essence of Changes (Đoán Dịch Tinh Túy · 3-Card Heaven-Earth-Human + 12-Sided Die)
  if (mode === "ngu_che" && cards[2]) {
    const c0 = cards[0];
    const c1 = cards[1];
    const c2 = cards[2];
    const hexEn0 = c0 ? getHexagramEn(c0.hexNumber) : undefined;
    const hexEn1 = c1 ? getHexagramEn(c1.hexNumber) : undefined;
    const hexEn2 = getHexagramEn(c2.hexNumber);
    const hexVi2 = HEXAGRAMS.find((h) => h.number === c2.hexNumber) || HEXAGRAMS[0];
    const activeDice = c2.nguCheDice || nguCheDice || 9;
    const diceEn = NGU_CHE_DICE_EN[activeDice] || NGU_CHE_DICE_EN[9];
    const activeLine = activeDice >= 1 && activeDice <= 6 ? activeDice : undefined;
    const enLine = activeLine ? hexEn2?.lines.find((l) => l.line === activeLine) : undefined;

    headerLines.push(
      `\n[THREE POWERS CONTEXT — 3RD CARD LOCKS THE PRIMARY HEXAGRAM]:`,
      c0 ? `• Card 1 (Heaven's Timing · Opening Force): #${c0.hexNumber} ${hexEn0?.name || c0.name} (${c0.symbol || ""}) — ${hexEn0?.overview || ""}` : "",
      c1 ? `• Card 2 (Earth's Ground · Practical Context): #${c1.hexNumber} ${hexEn1?.name || c1.name} (${c1.symbol || ""}) — ${hexEn1?.overview || ""}` : "",
      `\n[★ PRIMARY HEXAGRAM — CARD 3 (HUMAN HARMONY · IMPERIAL ESSENCE OF CHANGES 1482)]`,
      `• Hexagram: #${c2.hexNumber} ${hexEn2?.name || hexVi2.name} (${hexVi2.hanzi} ${hexVi2.symbol}) — ${hexEn2?.fullName || ""}`,
      `• Element & Omen: ${hexEn2?.element || localizeElement(hexVi2.element, "en")} · ${hexEn2?.omen || localizeOmen(hexVi2.omen, "en")}`,
      `• 12-Sided Imperial Die Roll: Face #${activeDice}/12 — ${diceEn.title} (${diceEn.desc})`,
      `• Judgment: ${hexEn2?.judgment || hexVi2.judgment}`,
      `• Great Image: ${hexEn2?.image || hexVi2.image}`,
      enLine ? `• Activated Moving Line (Line ${activeLine} · ${enLine.name}): ${enLine.text} — ${enLine.meaning}` : `• Core Overview: ${hexEn2?.overview || ""}`,
      ...getMutualHexagramEnInfo(hexVi2, activeLine),
      hexEn2?.advice ? `• Strategic Counsel: ${hexEn2.advice}` : "",
      `• 🔗 Primary Hexagram Reference URL: ${getPublicHexagramUrl(c2.hexNumber, activeLine, "en")}`,
      ...buildRoyalGuestDirectiveEn(cleanedQ, [
        `- Anchor your analysis on ★ Card 3 (#${c2.hexNumber} ${hexEn2?.name || hexVi2.name}) as the Primary Hexagram governed by 12-Sided Imperial Die Face #${activeDice}/12 (${diceEn.title}), while using Card 1 (Heaven's Timing) and Card 2 (Earth's Ground) as supporting context.`,
      ])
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
      ...getMutualHexagramEnInfo(hexVi, c.type === "yao" ? c.yaoNumber : undefined),
      yao
        ? `   • Moving Line Text: ${yao.text}\n   • Line Insight: ${yao.meaning}`
        : `   • Overview: ${hexEn?.overview || ""}\n   • Advice: ${hexEn?.advice || ""}`,
      `   • 🔗 Reference URL: ${getPublicHexagramUrl(c.hexNumber, c.type === "yao" ? c.yaoNumber : undefined, "en")}`
    );
  });

  headerLines.push(
    ...buildRoyalGuestDirectiveEn(cleanedQ, [
      `- Synthesize the causal progression across each card position in this ${spreadName} (${cards.length} ${cards.length === 1 ? "card" : "cards"}) rather than listing disconnected definitions.`,
    ])
  );

  return headerLines.filter(Boolean).join("\n");
}

export function formatSingleCardForAIEn(card: PromptCardInput, question?: string): string {
  const hexEn = getHexagramEn(card.hexNumber);
  const hexVi = HEXAGRAMS.find((h) => h.number === card.hexNumber) || HEXAGRAMS[0];
  const yao = card.type === "yao" && card.yaoNumber ? hexEn?.lines.find((l) => l.line === card.yaoNumber) : undefined;
  const cleanedQ = (question || "").trim();

  const lines: string[] = [
    `=== CUU NHI · STRATEGIC I CHING SINGLE-CARD CONSULTATION ===`,
    ...buildContextSurveyEn(cleanedQ, "", ""),
    `\n• Hexagram: #${card.hexNumber} ${hexEn?.name || hexVi.name} (${hexVi.hanzi} ${hexVi.symbol})`,
    `• Structure: ${hexEn?.upperTrigram || ""} over ${hexEn?.lowerTrigram || ""} · Element: ${hexEn?.element || ""} · Omen: ${hexEn?.omen || ""}`,
    hexEn?.cardTitle ? `• Poetic Card Title: ${hexEn.cardTitle}` : "",
    `• Judgment: ${hexEn?.judgment || ""}`,
    `• Great Image: ${hexEn?.image || ""}`,
    ...getMutualHexagramEnInfo(hexVi, card.type === "yao" ? card.yaoNumber : undefined),
    yao
      ? `\n[MOVING LINE ${yao.line} · ${yao.name}]\n• Theme: ${yao.title}\n• Line Text: ${yao.text}\n• Insight: ${yao.meaning}`
      : `\n[HEXAGRAM COUNSEL]\n• Overview: ${hexEn?.overview || ""}\n• Advice: ${hexEn?.advice || ""}`,
    `• 🔗 Encyclopedia Reference URL: ${getPublicHexagramUrl(card.hexNumber, card.type === "yao" ? card.yaoNumber : undefined, "en")}`,
    ...buildRoyalGuestDirectiveEn(cleanedQ, [
      `- Unpack the 4 structural layers of this card (Judgment, Great Image${yao ? ", Moving Line & Line Position" : ""}, Trigram/Element interaction) directly against the seeker's real-world situation.`,
    ]),
  ];

  return lines.filter(Boolean).join("\n");
}
