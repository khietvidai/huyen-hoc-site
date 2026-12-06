import React, { useEffect, useId, useRef, useState } from "react";

export interface StructuredQuestionParts {
  initialQuestion: string;
  currentPosition: string;
  optionsConsidered: string;
  hardConstraints: string;
}

export type StructuredFieldKey = keyof StructuredQuestionParts;

export const STRUCTURED_HEADER_VI = "[BỐI CẢNH THỰC ĐỊA ĐỂ KHÓA DỤNG THẦN]";
export const STRUCTURED_HEADER_EN = "[REAL-WORLD CONTEXT FOR FOCUS LOCK]";

const LINE1_PREFIX_VI = "1. Tâm niệm câu hỏi ban đầu:";
const LINE2_PREFIX_VI = "2. Vị thế hiện tại của tôi:";
const LINE3_PREFIX_VI = "3. Các phương án cụ thể đang cân nhắc:";
const LINE4_PREFIX_VI = "4. Ràng buộc cứng & Khung thời gian:";

const LINE1_PREFIX_EN = "1. Initial question in mind:";
const LINE2_PREFIX_EN = "2. My current position:";
const LINE3_PREFIX_EN = "3. Specific options being weighed:";
const LINE4_PREFIX_EN = "4. Hard constraints & timeframe:";

export interface PositionQuickExample {
  id: string;
  labelVi: string;
  labelEn: string;
  snippetVi: string;
  snippetEn: string;
}

/**
 * Các thẻ ví dụ gợi ý điền nhanh ngay tại Bước 2 (Vị thế hiện tại của tôi):
 * nêu rõ Nghề nghiệp hiện tại và/hoặc Mối quan hệ (cha con, họ hàng, người yêu...).
 */
export const POSITION_QUICK_EXAMPLES: PositionQuickExample[] = [
  {
    id: "occ_office",
    labelVi: "Nghề nghiệp: Đi làm văn phòng",
    labelEn: "Occupation: Office / Salaried",
    snippetVi: "Nghề nghiệp: Nhân viên văn phòng (đi làm hưởng lương, phụ thuộc quyết định của cấp trên)",
    snippetEn: "Occupation: Salaried office employee (awaiting manager's approval)",
  },
  {
    id: "occ_self",
    labelVi: "Nghề nghiệp: Kinh doanh tự do",
    labelEn: "Occupation: Self-employed",
    snippetVi: "Nghề nghiệp: Kinh doanh tự do / Chủ tiệm nhỏ (mình tự quyết 100%)",
    snippetEn: "Occupation: Self-employed / Small shop owner (100% my own call)",
  },
  {
    id: "rel_parent_child",
    labelVi: "Quan hệ: Cha con",
    labelEn: "Relation: Parent & Child",
    snippetVi: "Mối quan hệ cha con trong gia đình (đang khác góc nhìn, cần tháo gỡ êm thấm)",
    snippetEn: "Parent–child relationship in the family (differing views, seeking harmony)",
  },
  {
    id: "rel_relatives",
    labelVi: "Quan hệ: Họ hàng",
    labelEn: "Relation: Relatives",
    snippetVi: "Mối quan hệ họ hàng nội ngoại (đang bàn việc chung của gia tộc / đất đai)",
    snippetEn: "Extended family / relatives relationship (discussing shared family or property matters)",
  },
  {
    id: "rel_lover",
    labelVi: "Quan hệ: Người yêu",
    labelEn: "Relation: Partner / Lover",
    snippetVi: "Mối quan hệ người yêu / đôi lứa (đang trăn trở tình cảm và hướng đi lâu dài)",
    snippetEn: "Romantic partner relationship (weighing feelings and long-term commitment)",
  },
];

export interface EverydayQuestionSample {
  id: string;
  shortLabelVi: string;
  shortLabelEn: string;
  partsVi: StructuredQuestionParts;
  partsEn: StructuredQuestionParts;
}

/**
 * Bộ ví dụ mẫu bình dân, đời thường, gần gũi cho nhiều hoàn cảnh thực tế
 * (đầy đủ 4 bước: Tâm niệm câu hỏi ban đầu · Vị thế hiện tại kèm Nghề nghiệp & Mối quan hệ · Phương án cân nhắc · Ràng buộc & Khung thời gian).
 */
export const EVERYDAY_QUESTION_SAMPLES: EverydayQuestionSample[] = [
  {
    id: "job_switch",
    shortLabelVi: "Đi làm / Chuyển việc",
    shortLabelEn: "Job / Career Switch",
    partsVi: {
      initialQuestion:
        "Trong 1 tháng tới tôi có nên nghỉ chỗ làm hiện tại để chuyển sang công việc mới không?",
      currentPosition:
        "Nghề nghiệp: Nhân viên kế toán văn phòng — đang đi làm lương ổn định nhưng công việc dậm chân tại chỗ, phụ thuộc quyết định của cấp trên",
      optionsConsidered:
        "Cách A: Ở lại chỗ cũ chờ thưởng cuối năm cho an toàn — Cách B: Nộp đơn sang chỗ mới lương khá hơn nhưng vất vả hơn",
      hardConstraints:
        "Mỗi tháng vẫn phải lo tiền nhà và sinh hoạt phí không được đứt thu nhập, cần chốt trong 1 tháng tới / Sinh năm: 1995",
    },
    partsEn: {
      initialQuestion:
        "Should I leave my current job for a new opportunity within the next month?",
      currentPosition:
        "Occupation: Office accountant — steady salary right now, but career growth is stagnant and depends on my manager's approval",
      optionsConsidered:
        "Option A: Stay until year-end bonus for safety — Option B: Move to a higher-paying new job with heavier pressure",
      hardConstraints:
        "Cannot afford a gap in monthly living expenses, need to decide within 30 days / Birth year: 1995",
    },
  },
  {
    id: "small_shop",
    shortLabelVi: "Buôn bán / Mở quán",
    shortLabelEn: "Small Business / Shop",
    partsVi: {
      initialQuestion:
        "Quán buôn bán dạo này vắng khách, tôi nên giữ nguyên quy mô hay nhập thêm hàng mới để xoay chuyển?",
      currentPosition:
        "Nghề nghiệp: Kinh doanh tự do (chủ quán ăn nhỏ) — mình tự quyết 100%, nhưng dạo gần đây vắng khách, doanh thu chững lại",
      optionsConsidered:
        "Cách A: Giữ nguyên quy mô cũ, tập trung chăm khách quen — Cách B: Nhập thêm mặt hàng mới hoặc rủ bạn góp vốn làm lớn hơn",
      hardConstraints:
        "Vốn dự phòng chỉ còn gói gọn 50 triệu không vay thêm được, cần thấy khởi sắc trong 2 tháng tới / Sinh năm: 1990",
    },
    partsEn: {
      initialQuestion:
        "With shop traffic slowing down, should I keep my current scale or add new lines to turn things around?",
      currentPosition:
        "Occupation: Self-employed small eatery owner — 100% my own decision, but foot traffic and sales have recently slowed down",
      optionsConsidered:
        "Option A: Keep current scale and nurture regulars — Option B: Add new product lines or bring in a co-investing friend",
      hardConstraints:
        "Reserve budget is strictly capped with no extra loans, need clear results within 2 months / Birth year: 1990",
    },
  },
  {
    id: "love_partner",
    shortLabelVi: "Tình cảm / Người yêu",
    shortLabelEn: "Love / Partner",
    partsVi: {
      initialQuestion:
        "Chuyện tình cảm giữa tôi và người yêu sau đợt giận dỗi này có hàn gắn bền lâu được không?",
      currentPosition:
        "Nghề nghiệp: Nhân viên thiết kế — mối quan hệ với người yêu gắn bó gần 2 năm, hiện hai bên đang giận dỗi im lặng nhiều ngày; mình còn thương nhưng chưa rõ lòng người ấy",
      optionsConsidered:
        "Cách A: Chủ động nhắn tin xuống nước làm lành trước — Cách B: Giữ im lặng chờ thêm hoặc dứt khoát khép lại",
      hardConstraints:
        "Gia đình hai bên đang hỏi thăm chuyện cưới xin ổn định, muốn rõ hướng đi trong 1 tháng tới / Sinh năm: 1997",
    },
    partsEn: {
      initialQuestion:
        "Can my partner and I truly reconcile and build a lasting future after this falling-out?",
      currentPosition:
        "Occupation: Graphic designer — in a 2-year relationship with my partner; both sides have been silent after an argument, and I still care deeply",
      optionsConsidered:
        "Option A: Reach out first to reconcile — Option B: Give space and wait, or move on decisively",
      hardConstraints:
        "Both families are asking about long-term plans, hoping for clarity within 1 month / Birth year: 1997",
    },
  },
  {
    id: "parent_relatives",
    shortLabelVi: "Cha con / Họ hàng",
    shortLabelEn: "Parent–Child / Relatives",
    partsVi: {
      initialQuestion:
        "Tôi nên ứng xử thế nào để hóa giải bất đồng giữa cha con và giữ êm ấm hòa khí với họ hàng nội ngoại?",
      currentPosition:
        "Nghề nghiệp: Giáo viên / Viên chức — trong nhà đang đứng giữa mối quan hệ cha con và họ hàng, đôi bên khác ý nhau chuyện định hướng công việc và đất đai gia tộc",
      optionsConsidered:
        "Cách A: Lựa lời tâm sự riêng từng người để tháo gỡ dần — Cách B: Họp mặt gia đình nói thẳng và phân định rõ ràng ngay",
      hardConstraints:
        "Không để sứt mẻ tình cảm ruột thịt cha con, họ hàng; cần thu xếp ổn thỏa trong 1–2 tháng tới / Sinh năm: 1985",
    },
    partsEn: {
      initialQuestion:
        "How should I handle the disagreement between parent and child while keeping peace among our relatives?",
      currentPosition:
        "Occupation: School teacher / Civil servant — navigating tension in parent–child and extended relatives relationships over career path and family property",
      optionsConsidered:
        "Option A: Speak privately and gently with each person first — Option B: Call a family meeting to settle boundaries openly now",
      hardConstraints:
        "Must preserve family bonds without emotional rupture, aiming to resolve smoothly within 1–2 months / Birth year: 1985",
    },
  },
  {
    id: "negotiation_deal",
    shortLabelVi: "Thương lượng / Nhà đất",
    shortLabelEn: "Negotiation / Property",
    partsVi: {
      initialQuestion:
        "Việc thuê mặt bằng / giao dịch nhà đất này tôi nên chốt ngay hay kiên trì đàm phán thêm?",
      currentPosition:
        "Nghề nghiệp: Kỹ sư / Làm dịch vụ tự do — đang thương lượng ở thế yếu hơn với chủ nhà / đối tác vì mình cần chốt chỗ sớm, họ giữ giá khá cứng",
      optionsConsidered:
        "Cách A: Chấp nhận mức giá họ đưa ra để giữ được chỗ ngay — Cách B: Kiên trì trả giá thêm hoặc đi tìm mặt bằng khác",
      hardConstraints:
        "Tiền mặt không thể bù thêm quá ngân sách hiện có, bắt buộc phải chốt xong trong 14 ngày tới / Sinh năm: 1988",
    },
    partsEn: {
      initialQuestion:
        "Should I close this lease/property deal now or hold firm and negotiate further?",
      currentPosition:
        "Occupation: Engineer / Independent contractor — negotiating from a weaker spot with a landlord/partner holding firm on price while I need a place soon",
      optionsConsidered:
        "Option A: Accept their asking terms now to secure it — Option B: Hold out for a better price or look elsewhere",
      hardConstraints:
        "Strict budget ceiling with zero extra funds, must finalize within the next 14 days / Birth year: 1988",
    },
  },
];

export function isLegacyThreeStepQuestion(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  return (
    (trimmed.includes("1. Vị thế hiện tại") && trimmed.includes("2. Các phương án")) ||
    (trimmed.includes("1. My current position") && trimmed.includes("2. Specific options"))
  );
}

export function isStructuredQuestion(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  return (
    trimmed.startsWith(STRUCTURED_HEADER_VI) ||
    trimmed.startsWith(STRUCTURED_HEADER_EN) ||
    (trimmed.includes("1. Tâm niệm câu hỏi ban đầu") && trimmed.includes("2. Vị thế hiện tại")) ||
    (trimmed.includes("1. Initial question in mind") && trimmed.includes("2. My current position")) ||
    isLegacyThreeStepQuestion(trimmed)
  );
}

export function composeStructuredQuestion(parts: StructuredQuestionParts, isEn: boolean = false): string {
  const hasAny =
    parts.initialQuestion.trim().length > 0 ||
    parts.currentPosition.trim().length > 0 ||
    parts.optionsConsidered.trim().length > 0 ||
    parts.hardConstraints.trim().length > 0;

  if (!hasAny) return "";

  if (isEn) {
    return [
      STRUCTURED_HEADER_EN,
      `${LINE1_PREFIX_EN} ${parts.initialQuestion}`,
      `${LINE2_PREFIX_EN} ${parts.currentPosition}`,
      `${LINE3_PREFIX_EN} ${parts.optionsConsidered}`,
      `${LINE4_PREFIX_EN} ${parts.hardConstraints}`,
    ].join("\n");
  }

  return [
    STRUCTURED_HEADER_VI,
    `${LINE1_PREFIX_VI} ${parts.initialQuestion}`,
    `${LINE2_PREFIX_VI} ${parts.currentPosition}`,
    `${LINE3_PREFIX_VI} ${parts.optionsConsidered}`,
    `${LINE4_PREFIX_VI} ${parts.hardConstraints}`,
  ].join("\n");
}

export function parseStructuredQuestion(raw?: string | null): StructuredQuestionParts {
  const text = raw ?? "";
  if (!text.trim()) {
    return {
      initialQuestion: "",
      currentPosition: "",
      optionsConsidered: "",
      hardConstraints: "",
    };
  }

  const normalized = text.replace(/\r\n/g, "\n");

  // 1. Định dạng chuẩn 4 bước Tiếng Việt
  const vi4Match = normalized.match(
    /(?:\[BỐI CẢNH THỰC ĐỊA[^\]]*\]\s*\n?)?1\.\s*Tâm niệm câu hỏi ban đầu:\s*([\s\S]*?)\n2\.\s*Vị thế hiện tại của tôi(?:\s*\([^)]*\))?:\s*([\s\S]*?)\n3\.\s*Các phương án cụ thể đang cân nhắc:\s*([\s\S]*?)\n4\.\s*Ràng buộc cứng\s*&\s*Khung thời gian:\s*([\s\S]*)$/i
  );
  if (vi4Match) {
    return {
      initialQuestion: vi4Match[1] ?? "",
      currentPosition: vi4Match[2] ?? "",
      optionsConsidered: vi4Match[3] ?? "",
      hardConstraints: vi4Match[4] ?? "",
    };
  }

  // 2. Định dạng chuẩn 4 bước Tiếng Anh
  const en4Match = normalized.match(
    /(?:\[REAL-WORLD CONTEXT[^\]]*\]\s*\n?)?1\.\s*Initial question in mind:\s*([\s\S]*?)\n2\.\s*My current position(?:\s*\([^)]*\))?:\s*([\s\S]*?)\n3\.\s*Specific options being weighed:\s*([\s\S]*?)\n4\.\s*Hard constraints\s*&\s*timeframe:\s*([\s\S]*)$/i
  );
  if (en4Match) {
    return {
      initialQuestion: en4Match[1] ?? "",
      currentPosition: en4Match[2] ?? "",
      optionsConsidered: en4Match[3] ?? "",
      hardConstraints: en4Match[4] ?? "",
    };
  }

  // 3. Tương thích ngược định dạng 3 bước cũ (Tiếng Việt)
  const vi3Match = normalized.match(
    /(?:\[BỐI CẢNH THỰC ĐỊA[^\]]*\]\s*\n?)?1\.\s*Vị thế hiện tại của tôi:\s*([\s\S]*?)\n2\.\s*Các phương án cụ thể đang cân nhắc:\s*([\s\S]*?)\n3\.\s*Ràng buộc cứng\s*&\s*Khung thời gian:\s*([\s\S]*)$/i
  );
  if (vi3Match) {
    return {
      initialQuestion: "",
      currentPosition: vi3Match[1] ?? "",
      optionsConsidered: vi3Match[2] ?? "",
      hardConstraints: vi3Match[3] ?? "",
    };
  }

  // 4. Tương thích ngược định dạng 3 bước cũ (Tiếng Anh)
  const en3Match = normalized.match(
    /(?:\[REAL-WORLD CONTEXT[^\]]*\]\s*\n?)?1\.\s*My current position:\s*([\s\S]*?)\n2\.\s*Specific options being weighed:\s*([\s\S]*?)\n3\.\s*Hard constraints\s*&\s*timeframe:\s*([\s\S]*)$/i
  );
  if (en3Match) {
    return {
      initialQuestion: "",
      currentPosition: en3Match[1] ?? "",
      optionsConsidered: en3Match[2] ?? "",
      hardConstraints: en3Match[3] ?? "",
    };
  }

  // Trường hợp câu hỏi ngắn 1 dòng: đặt thẳng vào Bước 1 (Tâm niệm câu hỏi ban đầu) để giữ nguyên ý gốc
  return {
    initialQuestion: normalized.trim(),
    currentPosition: "",
    optionsConsidered: "",
    hardConstraints: "",
  };
}

/**
 * Tóm tắt gọn 1 dòng cho những vị trí thanh trạng thái hẹp (badge / toast / preview ngắn).
 */
export function summarizeQuestionOneLine(raw?: string | null, fallback: string = ""): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return fallback;
  if (!isStructuredQuestion(trimmed)) return trimmed;

  const parts = parseStructuredQuestion(trimmed);
  const segs = [
    parts.initialQuestion.trim(),
    parts.optionsConsidered.trim(),
    parts.currentPosition.trim(),
    parts.hardConstraints.trim(),
  ].filter(Boolean);

  return segs.length > 0 ? segs.join(" · ") : fallback;
}

export type StructuredQuestionVariant =
  | "xuan-silk" // Hương Án Tâm Niệm nền giấy Tuyên Thành sáng ấm (App.tsx & ThapLa)
  | "obsidian-hero" // Khung kính sơn mài đen ở Hero Trang Chủ
  | "dark-compact"; // Khung tối nhỏ gọn (SaveSpreadDialog, InkWash quick panel)

interface StructuredQuestionFieldsProps {
  value: string;
  onChange: (nextCombined: string) => void;
  isEn?: boolean;
  variant?: StructuredQuestionVariant;
  firstInputId?: string;
  showSamples?: boolean;
  showHeaderBadge?: boolean;
  onActiveFieldChange?: (field: StructuredFieldKey) => void;
  onEnterSubmit?: () => void;
  footerSlot?: React.ReactNode;
}

export const StructuredQuestionFields: React.FC<StructuredQuestionFieldsProps> = ({
  value,
  onChange,
  isEn = false,
  variant = "xuan-silk",
  firstInputId,
  showSamples = true,
  showHeaderBadge = true,
  onActiveFieldChange,
  onEnterSubmit,
  footerSlot,
}) => {
  const autoId = useId();
  const id1 = firstInputId || `${autoId}-init`;
  const id2 = `${autoId}-pos`;
  const id3 = `${autoId}-opt`;
  const id4 = `${autoId}-con`;
  const posExampleHelpId = `${autoId}-pos-example-help`;

  const [parts, setParts] = useState<StructuredQuestionParts>(() => parseStructuredQuestion(value));
  const posTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastCompositionEndAtRef = useRef<number | null>(null);

  useEffect(() => {
    const currentComposedVi = composeStructuredQuestion(parts, false);
    const currentComposedEn = composeStructuredQuestion(parts, true);
    if (value !== currentComposedVi && value !== currentComposedEn) {
      setParts(parseStructuredQuestion(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handlePartChange = (key: StructuredFieldKey, nextVal: string) => {
    const nextParts: StructuredQuestionParts = {
      ...parts,
      [key]: nextVal,
    };
    setParts(nextParts);
    onChange(composeStructuredQuestion(nextParts, isEn));
  };

  const handleInsertPositionExample = (item: PositionQuickExample) => {
    const snippet = isEn ? item.snippetEn : item.snippetVi;
    const existing = parts.currentPosition.trim();
    let nextPos = snippet;
    if (existing.length > 0) {
      nextPos = existing.includes(snippet) ? existing : `${existing} · ${snippet}`;
    }
    handlePartChange("currentPosition", nextPos);
    onActiveFieldChange?.("currentPosition");
    posTextareaRef.current?.focus();
  };

  const handleApplySample = (sample: EverydayQuestionSample) => {
    const targetParts = isEn ? sample.partsEn : sample.partsVi;
    setParts(targetParts);
    onChange(composeStructuredQuestion(targetParts, isEn));
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLTextAreaElement>) => {
    lastCompositionEndAtRef.current = e.timeStamp;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!onEnterSubmit) return;
    if (e.key === "Enter" && !e.shiftKey) {
      const nativeEvt = e.nativeEvent as KeyboardEvent;
      if (nativeEvt.isComposing || nativeEvt.keyCode === 229) {
        return;
      }
      if (
        lastCompositionEndAtRef.current !== null &&
        Math.abs(e.timeStamp - lastCompositionEndAtRef.current) < 50
      ) {
        return;
      }
      e.preventDefault();
      onEnterSubmit();
    }
  };

  const isHero = variant === "obsidian-hero";
  const isDarkCompact = variant === "dark-compact";

  const legendBadgeClass = isHero
    ? "inline-flex items-center gap-1.5 rounded-md border border-[#C9A55A]/45 bg-[#1B1610]/90 px-2.5 py-1 font-mono text-[10.5px] sm:text-[11px] font-bold tracking-wide text-[#EFE2C0]"
    : isDarkCompact
    ? "inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-[#1B140E] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-amber-300"
    : "inline-flex items-center gap-1.5 rounded-md border border-[#9E2A2B]/35 bg-[#9E2A2B]/8 px-2.5 py-1 font-mono text-[10.5px] sm:text-[11px] font-bold tracking-wide text-[#7A1C18]";

  const helperTextClass = isHero
    ? "text-[11.5px] text-[#CFC4B0]/90 font-sans leading-relaxed"
    : isDarkCompact
    ? "text-[10.5px] text-stone-400 font-sans leading-relaxed"
    : "text-xs text-[#5C4624] font-sans leading-relaxed";

  const fieldCardClass = isHero
    ? "rounded-xl border border-[#C9A55A]/28 bg-[#120E0A]/75 p-2.5 sm:p-3 transition-colors focus-within:border-[#E6D3A3]/75 focus-within:bg-[#17120D]/90"
    : isDarkCompact
    ? "rounded-xl border border-[#3E2F1F] bg-[#0D0A08] p-2.5 transition-colors focus-within:border-amber-400/80"
    : "rounded-xl border border-[#C4963E]/55 bg-[#FFFDF9]/95 p-3 sm:p-3.5 shadow-[0_2px_8px_rgba(62,42,14,0.05),inset_0_1px_0_rgba(255,255,255,0.95)] transition-colors hover:border-[#8A6220] focus-within:border-[#9E2A2B] focus-within:bg-white";

  const numberPillClass = isHero
    ? "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C9A55A]/20 border border-[#C9A55A]/55 text-[11px] font-bold text-[#F3E5AB]"
    : isDarkCompact
    ? "inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 border border-amber-500/50 text-[10px] font-bold text-amber-300"
    : "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9E2A2B] text-[11px] font-bold text-[#FFF8E7] shadow-2xs";

  const labelTitleClass = isHero
    ? "font-serif text-[13px] sm:text-[13.5px] font-bold text-[#F5ECD8]"
    : isDarkCompact
    ? "font-serif text-[11.5px] font-bold text-amber-200"
    : "font-serif text-[13.5px] sm:text-sm font-bold text-[#24190E]";

  const labelHintClass = isHero
    ? "text-[11px] font-normal text-[#B8AA93]"
    : isDarkCompact
    ? "text-[10px] font-normal text-stone-400"
    : "text-[11.5px] font-normal text-[#6E5634]";

  const posExampleNoteClass = isHero
    ? "mt-1 text-[11px] leading-snug text-[#D8CAAD]/90 font-sans"
    : isDarkCompact
    ? "mt-1 text-[10px] leading-snug text-stone-400 font-sans"
    : "mt-1 text-[11.5px] leading-snug text-[#5C4624] font-sans";

  const textareaClass = isHero
    ? "mt-1.5 w-full h-auto min-h-[2.5rem] max-h-28 [field-sizing:content] resize-y rounded-lg bg-transparent px-1 py-1 font-serif text-base sm:text-[14.5px] leading-relaxed text-[#FFF8EA] placeholder:text-[#9C8F7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
    : isDarkCompact
    ? "mt-1 w-full h-auto min-h-[2.4rem] max-h-28 [field-sizing:content] resize-y rounded-lg bg-[#15100C] border border-[#2F2318] px-2.5 py-1.5 font-serif text-base sm:text-xs leading-relaxed text-stone-100 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-400"
    : "mt-1.5 w-full h-auto min-h-[2.75rem] max-h-36 [field-sizing:content] resize-y rounded-lg border border-[#D7BE88]/75 bg-[#FDFBF7] px-3 py-2 font-serif text-base sm:text-[15px] leading-relaxed text-[#18120B] placeholder:text-[#7B674B]/85 placeholder:font-normal focus-visible:border-[#9E2A2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]";

  return (
    <fieldset className="min-w-0 w-full border-0 p-0 m-0 space-y-2.5">
      <legend className={showHeaderBadge ? "mb-1.5 w-full" : "sr-only"}>
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className={legendBadgeClass}>
            {isEn ? STRUCTURED_HEADER_EN : STRUCTURED_HEADER_VI}
          </span>
          <span className={helperTextClass}>
            {isEn
              ? "Fill in 4 plain-language steps so the reading locks onto your exact question & role:"
              : "Ghi ngắn gọn theo 4 bước tâm niệm dưới đây để quẻ bắt đúng người, đúng việc:"}
          </span>
        </span>
      </legend>

      <div className={isDarkCompact ? "space-y-2" : "space-y-2.5"}>
        {/* Bước 1: Tâm niệm câu hỏi ban đầu */}
        <div className={fieldCardClass}>
          <label htmlFor={id1} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 cursor-pointer">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={numberPillClass}>
                1
              </span>
              <span className={labelTitleClass}>
                {isEn ? "Initial question in mind:" : "Tâm niệm câu hỏi ban đầu:"}
              </span>
            </span>
            <span className={labelHintClass}>
              {isEn
                ? "(The original question on your heart as you approach the altar)"
                : "(Điều đang trăn trở nhất trong lòng muốn thỉnh vấn lúc khởi niệm)"}
            </span>
          </label>
          <textarea
            id={id1}
            name="initialQuestion"
            rows={isHero || isDarkCompact ? 1 : 2}
            value={parts.initialQuestion}
            enterKeyHint={onEnterSubmit ? "send" : undefined}
            onFocus={() => onActiveFieldChange?.("initialQuestion")}
            onChange={(e) => handlePartChange("initialQuestion", e.target.value)}
            onCompositionEnd={handleCompositionEnd}
            onKeyDown={handleKeyDown}
            placeholder={
              isEn
                ? "e.g., Should I switch to this new job next month? / Can my partner and I reconcile? / How can I resolve tension between parent & child or relatives?..."
                : "VD: Sắp tới tôi chuyển sang công việc mới có thuận không? / Chuyện tình cảm với người yêu sẽ đi về đâu? / Nên làm sao để hóa giải bất đồng giữa cha con, họ hàng?..."
            }
            className={textareaClass}
          />
        </div>

        {/* Bước 2: Vị thế hiện tại của tôi (Nghề nghiệp & Mối quan hệ) */}
        <div className={fieldCardClass}>
          <label htmlFor={id2} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 cursor-pointer">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={numberPillClass}>
                2
              </span>
              <span className={labelTitleClass}>
                {isEn ? "My current position:" : "Vị thế hiện tại của tôi:"}
              </span>
            </span>
            <span className={labelHintClass}>
              {isEn
                ? "(Your occupation/profession, decision role, or relationship: parent–child, relatives, partner)"
                : "(Ghi nghề nghiệp hiện tại, quyền tự quyết/phụ thuộc, hoặc mối quan hệ cha con, họ hàng, người yêu)"}
            </span>
          </label>

          <p id={posExampleHelpId} className={posExampleNoteClass}>
            {isEn
              ? 'Example: "Occupation: Accountant / Engineer (salaried, awaiting manager)" • "Self-employed shop owner (100% my call)" • or relationship: parent–child, relatives, partner...'
              : 'Ví dụ nghề nghiệp & quan hệ: "Nghề nghiệp: Kế toán / Kỹ sư đi làm hưởng lương (chờ sếp duyệt)" • "Nghề nghiệp: Chủ tiệm buôn bán tự quyết 100%" • hoặc quan hệ cha con, họ hàng, người yêu...'}
          </p>

          {!isDarkCompact && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              {POSITION_QUICK_EXAMPLES.map((ex) => {
                const snippet = isEn ? ex.snippetEn : ex.snippetVi;
                const isAdded = parts.currentPosition.includes(snippet);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => handleInsertPositionExample(ex)}
                    className={
                      isHero
                        ? `inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-sans text-[10.5px] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E6D3A3] ${
                            isAdded
                              ? "border-[#E6D3A3]/80 bg-[#C9A55A]/25 text-[#FFF4DC]"
                              : "border-[#C9A55A]/30 bg-[#1B150E]/85 text-[#D8CAAD] hover:border-[#E6D3A3]/65 hover:text-[#FFF4DC]"
                          }`
                        : `inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-[11px] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9E2A2B] ${
                            isAdded
                              ? "border-[#9E2A2B] bg-[#9E2A2B]/12 text-[#7A1C18] font-semibold"
                              : "border-[#D7BE88] bg-[#FAF4E6] text-[#4A3519] hover:border-[#9E2A2B]/65 hover:bg-[#F5E8CA] hover:text-[#7A1C18]"
                          }`
                    }
                  >
                    <span aria-hidden="true" className="text-[10px]">
                      {isAdded ? "✓" : "+"}
                    </span>
                    <span>{isEn ? ex.labelEn : ex.labelVi}</span>
                  </button>
                );
              })}
            </div>
          )}

          <textarea
            ref={posTextareaRef}
            id={id2}
            name="currentPosition"
            aria-describedby={posExampleHelpId}
            rows={isHero || isDarkCompact ? 1 : 2}
            value={parts.currentPosition}
            enterKeyHint={onEnterSubmit ? "send" : undefined}
            onFocus={() => onActiveFieldChange?.("currentPosition")}
            onChange={(e) => handlePartChange("currentPosition", e.target.value)}
            onCompositionEnd={handleCompositionEnd}
            onKeyDown={handleKeyDown}
            placeholder={
              isEn
                ? "e.g., Occupation: Office accountant waiting on manager / Self-employed shop owner (100% my call) / Parent–child disagreement / Relatives discussing family property / In a 2-year relationship with my partner..."
                : "VD: Nghề nghiệp: Kế toán văn phòng (chờ sếp duyệt) / Nghề nghiệp: Kinh doanh tự do mở quán (tự quyết 100%) / Quan hệ cha con đang bất đồng / Quan hệ họ hàng bàn việc đất đai / Đang giận dỗi người yêu..."
            }
            className={textareaClass}
          />
        </div>

        {/* Bước 3: Các phương án cụ thể đang cân nhắc */}
        <div className={fieldCardClass}>
          <label htmlFor={id3} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 cursor-pointer">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={numberPillClass}>
                3
              </span>
              <span className={labelTitleClass}>
                {isEn ? "Specific options being weighed:" : "Các phương án cụ thể đang cân nhắc:"}
              </span>
            </span>
            <span className={labelHintClass}>
              {isEn
                ? "(Option A vs. Option B, or the concrete direction you are weighing)"
                : "(Đang phân vân giữa cách A hay cách B, hoặc hướng xử lý đang tính tới)"}
            </span>
          </label>
          <textarea
            id={id3}
            name="optionsConsidered"
            rows={isHero || isDarkCompact ? 1 : 2}
            value={parts.optionsConsidered}
            enterKeyHint={onEnterSubmit ? "send" : undefined}
            onFocus={() => onActiveFieldChange?.("optionsConsidered")}
            onChange={(e) => handlePartChange("optionsConsidered", e.target.value)}
            onCompositionEnd={handleCompositionEnd}
            onKeyDown={handleKeyDown}
            placeholder={
              isEn
                ? "e.g., Option A: Keep my steady job — Option B: Open my own shop / Reach out first to reconcile or wait / Speak privately or hold a family meeting..."
                : "VD: Cách A: Giữ việc cũ cho an toàn — Cách B: Nghỉ ra mở tiệm riêng / Chủ động làm lành trước hay im lặng chờ thêm / Lựa lời nói riêng hay họp gia đình phân định rõ..."
            }
            className={textareaClass}
          />
        </div>

        {/* Bước 4: Ràng buộc cứng & Khung thời gian */}
        <div className={fieldCardClass}>
          <label htmlFor={id4} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 cursor-pointer">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={numberPillClass}>
                4
              </span>
              <span className={labelTitleClass}>
                {isEn ? "Hard constraints & timeframe:" : "Ràng buộc cứng & Khung thời gian:"}
              </span>
            </span>
            <span className={labelHintClass}>
              {isEn
                ? "(Money/family limits, deadline to decide & your birth year)"
                : "(Giới hạn tiền bạc/gia cảnh không thể vượt, thời hạn cần chốt & năm sinh người hỏi)"}
            </span>
          </label>
          <textarea
            id={id4}
            name="hardConstraints"
            rows={isHero || isDarkCompact ? 1 : 2}
            value={parts.hardConstraints}
            enterKeyHint={onEnterSubmit ? "send" : undefined}
            onFocus={() => onActiveFieldChange?.("hardConstraints")}
            onChange={(e) => handlePartChange("hardConstraints", e.target.value)}
            onCompositionEnd={handleCompositionEnd}
            onKeyDown={handleKeyDown}
            placeholder={
              isEn
                ? "e.g., Fixed budget with no extra borrowing, must decide within 14 days / Keep peace in the family, next 1–3 months / Birth year: 1992..."
                : "VD: Vốn chỉ gói gọn 50 triệu không vay thêm được, cần chốt trong 14 ngày tới / Giữ hòa khí gia đình không sứt mẻ, xem trong 1–3 tháng tới / Sinh năm: 1992 (Nhâm Thân)..."
            }
            className={textareaClass}
          />
        </div>
      </div>

      {/* Dải nút điền nhanh ví dụ đời thường + footerSlot */}
      {(showSamples || footerSlot) && (
        <div className="pt-1 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {showSamples && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={
                  isHero
                    ? "text-[11px] font-sans uppercase tracking-[0.12em] text-[#9C907C] mr-0.5"
                    : "text-[11px] font-sans font-bold uppercase tracking-[0.12em] text-[#6E5634] mr-0.5"
                }
              >
                {isEn ? "Everyday examples:" : "Ví dụ mẫu dễ hiểu:"}
              </span>
              {EVERYDAY_QUESTION_SAMPLES.map((sample) => {
                const sampleComposed = composeStructuredQuestion(
                  isEn ? sample.partsEn : sample.partsVi,
                  isEn
                );
                const isSelected = value.trim() === sampleComposed.trim();
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleApplySample(sample)}
                    className={
                      isHero
                        ? `inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-sans text-[11px] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3] ${
                            isSelected
                              ? "border-[#E6D3A3]/85 bg-[#C9A55A]/25 text-[#FFF4DC] font-semibold"
                              : "border-[#C9A55A]/30 bg-[#16120D]/80 text-[#CFC4B0] hover:border-[#C9A55A]/65 hover:text-[#EFE2C0]"
                          }`
                        : `inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 font-serif text-[11.5px] transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B] ${
                            isSelected
                              ? "border-[#9E2A2B] bg-[#9E2A2B]/12 text-[#7A1C18] font-bold"
                              : "border-[#C4963E]/55 bg-[#FFFDF8] text-[#3B2A14] hover:border-[#9E2A2B]/65 hover:bg-[#FAF0D7] hover:text-[#7A1C18]"
                          }`
                    }
                  >
                    <span aria-hidden="true" className={isHero ? "text-[9px] text-[#C9A55A]" : "text-[10px] text-[#9E2A2B]"}>
                      ✦
                    </span>
                    <span>{isEn ? sample.shortLabelEn : sample.shortLabelVi}</span>
                  </button>
                );
              })}
            </div>
          )}

          {footerSlot && <div className="shrink-0">{footerSlot}</div>}
        </div>
      )}
    </fieldset>
  );
};

/**
 * Hiển thị khối câu hỏi tâm niệm đã lưu / đang luận giải một cách rõ ràng, dễ đọc
 * (tự động bóc tách 4 bước mới hoặc tương thích ngược với các bản ghi 3 bước cũ).
 */
export const StructuredQuestionDisplay: React.FC<{
  question?: string | null;
  fallbackText?: string;
  isEn?: boolean;
  tone?: "dark-gold" | "dark-stone";
}> = ({ question, fallbackText = "", isEn = false, tone = "dark-gold" }) => {
  const trimmed = (question || "").trim();
  if (!trimmed) {
    return <span>“{fallbackText}”</span>;
  }

  if (!isStructuredQuestion(trimmed)) {
    return <span className="whitespace-pre-line">“{trimmed}”</span>;
  }

  const parts = parseStructuredQuestion(trimmed);
  const legacy3 = isLegacyThreeStepQuestion(trimmed) && !parts.initialQuestion.trim();

  const rows = legacy3
    ? [
        {
          num: "1",
          label: isEn ? "My current position:" : "Vị thế hiện tại của tôi:",
          val: parts.currentPosition.trim(),
        },
        {
          num: "2",
          label: isEn ? "Options being weighed:" : "Các phương án đang cân nhắc:",
          val: parts.optionsConsidered.trim(),
        },
        {
          num: "3",
          label: isEn ? "Hard constraints & timeframe:" : "Ràng buộc cứng & Khung thời gian:",
          val: parts.hardConstraints.trim(),
        },
      ]
    : [
        {
          num: "1",
          label: isEn ? "Initial question in mind:" : "Tâm niệm câu hỏi ban đầu:",
          val: parts.initialQuestion.trim(),
        },
        {
          num: "2",
          label: isEn ? "My current position:" : "Vị thế hiện tại của tôi:",
          val: parts.currentPosition.trim(),
        },
        {
          num: "3",
          label: isEn ? "Options being weighed:" : "Các phương án đang cân nhắc:",
          val: parts.optionsConsidered.trim(),
        },
        {
          num: "4",
          label: isEn ? "Hard constraints & timeframe:" : "Ràng buộc cứng & Khung thời gian:",
          val: parts.hardConstraints.trim(),
        },
      ];

  const isGold = tone === "dark-gold";

  return (
    <div className="not-italic space-y-2 text-left font-serif">
      <div
        className={
          isGold
            ? "inline-block rounded border border-[#C9A55A]/45 bg-[#1B150E] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-wide text-[#E6D3A3]"
            : "inline-block rounded border border-amber-500/35 bg-[#1B140C] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-amber-300"
        }
      >
        {isEn ? STRUCTURED_HEADER_EN : STRUCTURED_HEADER_VI}
      </div>
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div
            key={r.num}
            className={
              isGold
                ? "text-sm sm:text-[15px] leading-relaxed text-[#F5EAD4]"
                : "text-xs leading-relaxed text-stone-200"
            }
          >
            <strong className={isGold ? "text-[#E6C77B]" : "text-amber-300"}>
              {r.num}. {r.label}{" "}
            </strong>
            <span className="whitespace-pre-line">
              {r.val || (isEn ? "(Not specified)" : "(Chưa ghi rõ)")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
