import type { AppLang } from "./LanguageContext";

export interface SpreadModeMetaEn {
  name: string;
  short: string;
  subtitle: string;
}

export const SPREAD_MODE_EN: Record<string, SpreadModeMetaEn> = {
  "1_single": {
    name: "Single Hexagram (1 Card)",
    short: "1 Card · Single",
    subtitle: "Direct focus on the core energy & essence of your question",
  },
  "1_to_2": {
    name: "Yin–Yang Dual Spread (2 Cards)",
    short: "2 Cards · Yin-Yang",
    subtitle: "Root Situation & Transforming Direction",
  },
  "1_to_3": {
    name: "Three Powers Spread (3 Cards)",
    short: "3 Cards · Heaven-Earth-Human",
    subtitle: "Past Foundation · Present Pivot · Future Trajectory",
  },
  khong_minh: {
    name: "Zhuge Liang Divine Oracle (3 Cards)",
    short: "3 Cards · Zhuge Liang Oracle",
    subtitle: "Draw 3 Cards (Heaven · Earth · Human) — 3rd Card unlocks the Moving Line & 384 Zhuge Liang Oracles",
  },
  ngu_che: {
    name: "Imperial Essence of Changes (3 Cards · 12-Sided Die)",
    short: "3 Cards · Essence of Changes",
    subtitle: "Draw 3 Cards (Heaven · Earth · Human) — 3rd Card as Primary + 12-Sided Die & Day-Stem Palace Verse",
  },
  "3_to_5": {
    name: "Five Elements Spread (5 Cards)",
    short: "5 Cards · Five Elements",
    subtitle: "Past · Present · Challenge · Advice · Outcome",
  },
  that_tinh: {
    name: "Seven Stars Formation (7 Cards)",
    short: "7 Cards · Seven Stars",
    subtitle: "Deep 7-position Big Dipper diagnostic spread",
  },
  cuu_cung: {
    name: "Nine Palaces Lo Shu (9 Cards)",
    short: "9 Cards · Nine Palaces",
    subtitle: "Complete 9-Palace spatial & timing overview",
  },
  thap_tinh: {
    name: "Ten Stars Celtic-I Ching (10 Cards)",
    short: "10 Cards · Ten Stars",
    subtitle: "10-position full cross & staff destiny analysis",
  },
  thap_nhat: {
    name: "Extended Ten Stars (11 Cards)",
    short: "11 Cards · Extended",
    subtitle: "11-card formation splitting Supporting & Challenging forces",
  },
  thap_nhi: {
    name: "Twelve Palaces Wheel (12 Cards)",
    short: "12 Cards · 12 Palaces",
    subtitle: "Full 12 Earthly Branches & 12 Life Palaces panorama",
  },
  thap_la: {
    name: "I Ching Tarot Moving-Line Array",
    short: "I Ching Tarot Array",
    subtitle: "Primary Hexagram + 0–6 Moving Lines + Transformed Hexagram",
  },
};

export const TWELVE_BRANCHES_EN: Record<
  number,
  { name: string; pinyin: string; lunarMonth: string; element: string; season: string; direction: string }
> = {
  1: { name: "Rat (Zi)", pinyin: "Zi", lunarMonth: "Lunar Month 11", element: "Water", season: "Mid-Winter", direction: "North" },
  2: { name: "Ox (Chou)", pinyin: "Chou", lunarMonth: "Lunar Month 12", element: "Earth", season: "Late Winter", direction: "North-Northeast" },
  3: { name: "Tiger (Yin)", pinyin: "Yin", lunarMonth: "Lunar Month 1", element: "Wood", season: "Early Spring", direction: "East-Northeast" },
  4: { name: "Rabbit (Mao)", pinyin: "Mao", lunarMonth: "Lunar Month 2", element: "Wood", season: "Mid-Spring", direction: "East" },
  5: { name: "Dragon (Chen)", pinyin: "Chen", lunarMonth: "Lunar Month 3", element: "Earth", season: "Late Spring", direction: "East-Southeast" },
  6: { name: "Snake (Si)", pinyin: "Si", lunarMonth: "Lunar Month 4", element: "Fire", season: "Early Summer", direction: "South-Southeast" },
  7: { name: "Horse (Wu)", pinyin: "Wu", lunarMonth: "Lunar Month 5", element: "Fire", season: "Mid-Summer", direction: "South" },
  8: { name: "Goat (Wei)", pinyin: "Wei", lunarMonth: "Lunar Month 6", element: "Earth", season: "Late Summer", direction: "South-Southwest" },
  9: { name: "Monkey (Shen)", pinyin: "Shen", lunarMonth: "Lunar Month 7", element: "Metal", season: "Early Autumn", direction: "West-Southwest" },
  10: { name: "Rooster (You)", pinyin: "You", lunarMonth: "Lunar Month 8", element: "Metal", season: "Mid-Autumn", direction: "West" },
  11: { name: "Dog (Xu)", pinyin: "Xu", lunarMonth: "Lunar Month 9", element: "Earth", season: "Late Autumn", direction: "West-Northwest" },
  12: { name: "Pig (Hai)", pinyin: "Hai", lunarMonth: "Lunar Month 10", element: "Water", season: "Early Winter", direction: "North-Northwest" },
};

export const TWELVE_HOUSES_EN: Record<string, { name: string; meaning: string }> = {
  "Cung Mệnh": { name: "Life Palace (Ming)", meaning: "Core self, temperament, vitality, and central destiny theme" },
  "Cung Huynh Đệ": { name: "Siblings & Peers Palace", meaning: "Siblings, close allies, colleagues, and horizontal support" },
  "Cung Phu Thê": { name: "Spouse & Partnership Palace", meaning: "Romance, marriage, emotional bonds, and key partnerships" },
  "Cung Tử Tức": { name: "Children & Creation Palace", meaning: "Children, legacy, creative projects, and subordinates" },
  "Cung Tài Bạch": { name: "Wealth & Resources Palace", meaning: "Income, cash flow, financial strategy, and material abundance" },
  "Cung Tật Ách": { name: "Health & Challenges Palace", meaning: "Physical vitality, stress, hidden risks, and recovery" },
  "Cung Thiên Di": { name: "Travel & External World Palace", meaning: "Outward opportunities, travel, public impression, and movement" },
  "Cung Nô Bộc": { name: "Friends & Network Palace", meaning: "Social circle, mentors, clients, and collaborators" },
  "Cung Quan Lộc": { name: "Career & Calling Palace", meaning: "Profession, ambition, authority, and public achievement" },
  "Cung Điền Trạch": { name: "Property & Home Palace", meaning: "Real estate, home environment, savings, and security" },
  "Cung Phúc Đức": { name: "Fortune & Spirit Palace", meaning: "Inner peace, ancestral blessings, mindset, and long-term luck" },
  "Cung Phụ Mẫu": { name: "Parents & Mentors Palace", meaning: "Parents, elders, authorities, institutions, and official support" },
};

export const NINE_PALACES_EN: Record<number, { label: string; direction: string; meaning: string }> = {
  1: { label: "Palace 1 · Kan (North · Water)", direction: "North", meaning: "Career roots, quiet wisdom, and hidden foundations" },
  2: { label: "Palace 2 · Kun (Southwest · Earth)", direction: "Southwest", meaning: "Relationships, nurturing support, and steady partnership" },
  3: { label: "Palace 3 · Zhen (East · Wood)", direction: "East", meaning: "New beginnings, breakthroughs, health, and momentum" },
  4: { label: "Palace 4 · Xun (Southeast · Wood)", direction: "Southeast", meaning: "Gradual prosperity, networking, and flexible growth" },
  5: { label: "Palace 5 · Center (Taiji · Earth)", direction: "Center", meaning: "The heart of the matter — core pivot governing all 8 directions" },
  6: { label: "Palace 6 · Qian (Northwest · Metal)", direction: "Northwest", meaning: "Mentors, leadership, authority, and noble backing" },
  7: { label: "Palace 7 · Dui (West · Metal)", direction: "West", meaning: "Joy, communication, completion, and creative rewards" },
  8: { label: "Palace 8 · Gen (Northeast · Earth)", direction: "Northeast", meaning: "Inner cultivation, reflection, stillness, and boundaries" },
  9: { label: "Palace 9 · Li (South · Fire)", direction: "South", meaning: "Visibility, recognition, clarity, and radiant outcomes" },
};

export const SLOT_POSITION_LABELS_EN: Record<string, string> = {
  // 1-card Single
  "Tâm Điểm (Nhất Tiễn Định Tâm)": "Core Focus · Single Arrow",
  "Quẻ Chủ · Tâm Điểm": "Core Hexagram · Focal Point",
  // 2-card Yin-Yang
  "1. Thể: Bản Thể (Nội Tại)": "1. Essence · Inner State",
  "2. Dụng: Ứng Dụng (Ngoại Cảnh)": "2. Application · Outer World",
  "Hiện Tại · Gốc Rễ": "Present · Root Situation",
  "Chuyển Biến · Kết Quả": "Transformation · Direction",
  // 3-card Three Powers
  "1. Thiên Thời (Thời Vận)": "1. Heaven's Timing",
  "2. Địa Lợi (Môi Trường)": "2. Earth's Ground",
  "3. Nhân Hòa (Con Người)": "3. Human Harmony",
  "Quá Khứ · Nguyên Nhân": "Past · Root Cause",
  "Hiện Tại · Thời Thế": "Present · Turning Point",
  "Tương Lai · Xu Thế": "Future · Trajectory",
  // 3-card Zhuge Liang Oracle & Imperial Essence of Changes
  "Lá 1 · Thiên Thời": "Card 1 · Heaven's Timing",
  "Lá 2 · Địa Lợi": "Card 2 · Earth's Ground",
  "1. Thiên Thời (Khởi Cơ)": "1. Heaven's Timing · Opening Force",
  "2. Địa Lợi (Nền Tảng)": "2. Earth's Ground · Practical Context",
  "Lá 3 · Nhân Hòa (Quẻ Khổng Minh)": "Card 3 · Human Harmony (Zhuge Liang Oracle)",
  "★ 3. Quẻ Khổng Minh": "★ 3. Zhuge Liang Oracle",
  "★ 3. Đoán Dịch Tinh Túy": "★ 3. Essence of Changes",
  // 5-card Five Elements
  "1. Kim (Quyết Đoán)": "1. Metal · Decisiveness",
  "2. Mộc (Sinh Khí)": "2. Wood · Growth",
  "3. Thủy (Trí Tuệ)": "3. Water · Wisdom",
  "4. Hỏa (Nhiệt Huyết)": "4. Fire · Passion",
  "5. Thổ (Vững Vàng)": "5. Earth · Stability",
  "Nền Tảng Quá Khứ": "Past Foundation",
  "Tình Thế Hiện Tại": "Current Situation",
  "Thử Thách & Trở Ngại": "Challenge & Obstacle",
  "Lời Khuyên & Hướng Đi": "Counsel & Strategy",
  "Kết Quả & Xu Thế": "Outcome & Trend",
  // 7-card Seven Stars
  "1. Quá Khứ": "1. Past",
  "2. Bản Thân Hiện Tại": "2. Present Self",
  "3. Diễn Biến Tiếp Theo": "3. Next Development",
  "4. Lá Bài Gợi Ý": "4. Strategic Advice",
  "5. Kết Quả": "5. Outcome",
  "6. Môi Trường Bên Ngoài": "6. External Environment",
  "7. Thiếu Sót Của Bản Thân": "7. Blind Spot",
  // 9-card Nine Palaces Lo Shu (short badges)
  "★ Lá 1: Trung Cung (5)": "★ Card 1: Center Palace (5)",
  "Lá 2: Tây Bắc (Càn 6)": "Card 2: Northwest (Qian 6)",
  "Lá 3: Chính Tây (Đoài 7)": "Card 3: West (Dui 7)",
  "Lá 4: Đông Bắc (Cấn 8)": "Card 4: Northeast (Gen 8)",
  "Lá 5: Chính Nam (Ly 9)": "Card 5: South (Li 9)",
  "Lá 6: Chính Bắc (Khảm 1)": "Card 6: North (Kan 1)",
  "Lá 7: Tây Nam (Khôn 2)": "Card 7: Southwest (Kun 2)",
  "Lá 8: Chính Đông (Chấn 3)": "Card 8: East (Zhen 3)",
  "Lá 9: Đông Nam (Tốn 4)": "Card 9: Southeast (Xun 4)",
  // 9-card Nine Palaces Lo Shu (full labels)
  "Lá 1: Cung 5 • Trung Cung (Ngũ Hoàng Thổ • Bản Thể & Trọng Tâm)": "Card 1: Palace 5 · Center (Core Self & Pivot)",
  "Lá 2: Cung 6 • Càn Tây Bắc (Lục Bạch Kim • Quý Nhân & Quyền Uy)": "Card 2: Palace 6 · Qian NW (Mentors & Authority)",
  "Lá 3: Cung 7 • Đoài Chính Tây (Thất Xích Kim • Giao Đạo & Khẩu Tài)": "Card 3: Palace 7 · Dui W (Dialogue & Rewards)",
  "Lá 4: Cung 8 • Cấn Đông Bắc (Bát Bạch Thổ • Điểm Dừng & Điền Trạch)": "Card 4: Palace 8 · Gen NE (Stillness & Assets)",
  "Lá 5: Cung 9 • Ly Chính Nam (Cửu Tử Hỏa • Danh Tiếng & Trí Tuệ)": "Card 5: Palace 9 · Li S (Visibility & Clarity)",
  "Lá 6: Cung 1 • Khảm Chính Bắc (Nhất Bạch Thủy • Chiều Sâu & Tiềm Năng)": "Card 6: Palace 1 · Kan N (Depth & Potential)",
  "Lá 7: Cung 2 • Khôn Tây Nam (Nhị Hắc Thổ • Hậu Phương & Nhu Thuận)": "Card 7: Palace 2 · Kun SW (Home & Support)",
  "Lá 8: Cung 3 • Chấn Chính Đông (Tam Bích Mộc • Sức Bật & Đột Phá)": "Card 8: Palace 3 · Zhen E (Breakthrough & Momentum)",
  "Lá 9: Cung 4 • Tốn Đông Nam (Tứ Lục Mộc • Văn Xương & Hòa Hợp)": "Card 9: Palace 4 · Xun SE (Harmony & Expansion)",
  // 10-card Ten Stars & 11-card Extended Ten Stars
  "1. Tình Huống Hiện Tại": "1. Present Situation",
  "2. Xuôi: Hỗ Trợ / Ngược: Trở Ngại": "2. Upright: Support / Reversed: Obstacle",
  "2A. Hỗ Trợ / Trở Ngại (Nhánh A)": "2A. Support / Obstacle (Branch A)",
  "2B. Hỗ Trợ / Trở Ngại (Nhánh B)": "2B. Support / Obstacle (Branch B)",
  "3. Yếu Tố Bên Ngoài": "3. External Factors",
  "4. Điều Bạn Không Biết": "4. Hidden Influences",
  "5. Tình Huống Trước Đây": "5. Past Context",
  "6. Tương Lai Tiếp Theo": "6. Near Future",
  "7. Vận Hạn Năm Nay": "7. Year's Cycle",
  "8. Cách Nhìn Của Người Ngoài": "8. Others' View",
  "9. Kết Quả Cuối Cùng": "9. Final Outcome",
  "10. Lá Bài Khuyên Bảo": "10. Guiding Counsel",
};

const TWELVE_HOUSE_ALIASES_EN: Record<string, string> = {
  "Bản Mệnh": "Life",
  "Phụ Mẫu": "Parents",
  "Phúc Đức": "Spirit",
  "Điền Trạch": "Property",
  "Quan Lộc": "Career",
  "Nô Bộc": "Allies",
  "Thiên Di": "Travel",
  "Tật Ách": "Health",
  "Tài Bạch": "Wealth",
  "Tử Tức": "Legacy",
  "Phu Thê": "Spouse",
  "Huynh Đệ": "Peers",
};

const EARTHLY_BRANCH_NAMES_EN: Record<string, string> = {
  "Tý": "Rat (Zi)",
  "Sửu": "Ox (Chou)",
  "Dần": "Tiger (Yin)",
  "Mão": "Rabbit (Mao)",
  "Thìn": "Dragon (Chen)",
  "Tỵ": "Snake (Si)",
  "Ngọ": "Horse (Wu)",
  "Mùi": "Goat (Wei)",
  "Thân": "Monkey (Shen)",
  "Dậu": "Rooster (You)",
  "Tuất": "Dog (Xu)",
  "Hợi": "Pig (Hai)",
};

export const NGU_CHE_DICE_EN: Record<number, { short: string; title: string; desc: string }> = {
  1: { short: "Line 1 (Initial)", title: "Line 1 Moving · Initial Line Reading", desc: "Bottom line (Line 1) activates — early foundation and initial step." },
  2: { short: "Line 2 (Second)", title: "Line 2 Moving · Second Line Reading", desc: "Inner center (Line 2) activates — domestic core and steady internal progress." },
  3: { short: "Line 3 (Third)", title: "Line 3 Moving · Third Line Reading", desc: "Inner crest (Line 3) activates — threshold between inner preparation and outer action." },
  4: { short: "Line 4 (Fourth)", title: "Line 4 Moving · Fourth Line Reading", desc: "Outer entry (Line 4) activates — stepping into broader circumstances and new openings." },
  5: { short: "Line 5 (Fifth)", title: "Line 5 Moving · Fifth Line Reading", desc: "Sovereign seat (Line 5) activates — central authority, noble allies, and decisive leadership." },
  6: { short: "Line 6 (Top)", title: "Line 6 Moving · Top Line Reading", desc: "Culmination (Line 6) activates — peak of the cycle where extremes turn." },
  7: { short: "All Lines Still", title: "No Moving Lines · Full Stillness Reading", desc: "All six lines remain tranquil — hold the primary hexagram steady and govern motion with stillness." },
  8: { short: "Self Line Moving", title: "Self (Shi) Line Moving", desc: "The Self line activates — the seeker's own stance and initiative drive the change." },
  9: { short: "Yang Judgment", title: "Yang Judgment · Core Momentum", desc: "Macro Yang Judgment — overarching active trajectory of the entire hexagram." },
  10: { short: "Yin Image", title: "Yin Image · Symbolic Form", desc: "Macro Yin Image — subtle structural and situational symbolism of the hexagram." },
  11: { short: "Response Moving", title: "Response (Ying) Line Moving", desc: "The Response line activates — counterpart, environment, or target goal shifts." },
  12: { short: "All 6 Moving", title: "All Six Lines Moving · Total Transformation", desc: "All six lines transform simultaneously — sweeping structural renewal." },
};

export const NGU_CHE_DAY_STEMS_EN: Record<number, { stem: string; element: string }> = {
  0: { stem: "Jia (Yang Wood)", element: "Wood" },
  1: { stem: "Yi (Yin Wood)", element: "Wood" },
  2: { stem: "Bing (Yang Fire)", element: "Fire" },
  3: { stem: "Ding (Yin Fire)", element: "Fire" },
  4: { stem: "Wu (Yang Earth)", element: "Earth" },
  5: { stem: "Ji (Yin Earth)", element: "Earth" },
  6: { stem: "Geng (Yang Metal)", element: "Metal" },
  7: { stem: "Xin (Yin Metal)", element: "Metal" },
  8: { stem: "Ren (Yang Water)", element: "Water" },
  9: { stem: "Gui (Yin Water)", element: "Water" },
};

export function translatePositionLabel(viLabel: string, lang: AppLang): string {
  if (lang !== "en") return viLabel;
  if (SLOT_POSITION_LABELS_EN[viLabel]) return SLOT_POSITION_LABELS_EN[viLabel];

  let out = viLabel;
  for (const [viHouse, enHouse] of Object.entries(TWELVE_HOUSES_EN)) {
    if (out.includes(viHouse)) {
      out = out.replace(viHouse, enHouse.name);
    }
  }
  for (const [viAlias, enAlias] of Object.entries(TWELVE_HOUSE_ALIASES_EN)) {
    if (out.includes(viAlias)) {
      out = out.replace(viAlias, enAlias);
    }
  }
  out = out.replace(/Địa Chi\s+/gi, "Branch ");
  for (const [viBr, enBr] of Object.entries(EARTHLY_BRANCH_NAMES_EN)) {
    out = out.replace(new RegExp(`(^|[\\s·•(])${viBr}(?=$|[\\s·•)])`, "g"), `$1${enBr}`);
  }
  return out
    .replace(/Trung Cung/gi, "Center Palace")
    .replace(/Chính Đông/gi, "East")
    .replace(/Chính Tây/gi, "West")
    .replace(/Chính Nam/gi, "South")
    .replace(/Chính Bắc/gi, "North")
    .replace(/Đông Bắc/gi, "Northeast")
    .replace(/Đông Nam/gi, "Southeast")
    .replace(/Tây Bắc/gi, "Northwest")
    .replace(/Tây Nam/gi, "Southwest")
    .replace(/\(Càn\s*6\)/gi, "(Qian 6)")
    .replace(/\(Đoài\s*7\)/gi, "(Dui 7)")
    .replace(/\(Cấn\s*8\)/gi, "(Gen 8)")
    .replace(/\(Ly\s*9\)/gi, "(Li 9)")
    .replace(/\(Khảm\s*1\)/gi, "(Kan 1)")
    .replace(/\(Khôn\s*2\)/gi, "(Kun 2)")
    .replace(/\(Chấn\s*3\)/gi, "(Zhen 3)")
    .replace(/\(Tốn\s*4\)/gi, "(Xun 4)")
    .replace(/Lá\s*(\d+)/gi, "Card $1")
    .replace(/Hào\s*(\d+)/gi, "Line $1")
    .replace(/Cung\s*Mệnh/gi, "Life Palace")
    .replace(/Cung\s*(\d+)/gi, "Palace $1")
    .replace(/Bản Quái/gi, "Primary Hexagram")
    .replace(/Biến Quái/gi, "Transformed Hexagram")
    .replace(/Hào Động/gi, "Moving Line")
    .replace(/Quẻ\s*Chủ/gi, "Primary Hexagram")
    .replace(/Quẻ\s*Biến/gi, "Transformed Hexagram")
    .replace(/Quẻ\s*Khổng Minh/gi, "Zhuge Liang Oracle")
    .replace(/(?:Ngự Chế\s*)?Đoán Dịch Tinh Túy/gi, "Essence of Changes")
    .replace(/Xí Ngầu\s*#?(\d+)/gi, "Die #$1")
    .replace(/Hỗ Trợ/gi, "Support")
    .replace(/Trở Ngại/gi, "Obstacle")
    .replace(/Hiện Tại/gi, "Present")
    .replace(/Quá Khứ/gi, "Past")
    .replace(/Tương Lai/gi, "Future")
    .replace(/Kết Quả/gi, "Outcome")
    .replace(/Lời Khuyên/gi, "Advice")
    .replace(/Thiên Thời/gi, "Heaven's Timing")
    .replace(/Địa Lợi/gi, "Earth's Ground")
    .replace(/Nhân Hòa/gi, "Human Harmony");
}

export const CATEGORIES_EN: Record<string, string> = {
  "Tổng quát": "General Inquiry",
  "Sự nghiệp & Công danh": "Career & Ambition",
  "Tài chính & Đầu tư": "Wealth & Investment",
  "Tình cảm & Hôn nhân": "Love & Relationships",
  "Sức khỏe & Bình an": "Health & Well-being",
  "Khởi sự & Ra quyết định": "New Ventures & Decisions",
};

export const QUESTION_SUGGESTIONS_EN: string[] = [
  "Will my upcoming business project flourish over the next 3 months?",
  "What should I watch for when starting a new venture with my partner in the next 6 months?",
  "How will the relationship between me and the person on my mind evolve in the next 1–3 months?",
  "Over the next 3 months, should I stay in my current role or move to a new opportunity?",
  "For my upcoming investment decision, is it wiser to advance now or hold steady?",
];

export const HOME_BLOG_ITEMS_EN = [
  {
    slug: "dream-teeth-falling-iching",
    url: "/en/blog/dream-teeth-falling-iching/",
    title: "What Does Dreaming of Teeth Falling Out Mean? — A Subconscious Dialogue on Loss, Shifting Order, and Knowing When to Rest",
    shortTitle: "Teeth Falling Out Dreams & Hexagram 23 (Splitting Apart)",
    category: "Subconscious & I Ching Philosophy",
    cover: "/assets/dream-teeth-falling-cover.webp",
    relatedHexagrams: [
      { num: 23, label: "#23 Splitting Apart (Bo)" },
      { num: 24, label: "#24 Return (Fu)" },
      { num: 52, label: "#52 Keeping Still (Gen)" },
    ],
    summary:
      "Teeth symbolize structural support and personal confidence. Through Hexagram 23 (Splitting Apart), dreaming of losing teeth is not a fatalistic omen—it is a subconscious signal that you are carrying too much strain while an old structure sheds away. Its core wisdom is 'yielding and coming to rest': pause, fortify your foundation, and prepare for renewal in Hexagram 24 (Return).",
    promptQuestion:
      "Little Dragon, could you share deeper insights from the monograph 'Teeth Falling Out Dreams & Hexagram 23 (Splitting Apart)' and connect it to my current spread?",
  },
  {
    slug: "iching-workplace-anxiety",
    url: "/en/blog/iching-workplace-anxiety/",
    title: "How Can the I Ching Ease Workplace Anxiety? Three Timeless Lessons from Oppression (#47), Waiting (#5), and Darkening of the Light (#36)",
    shortTitle: "Overcoming Workplace Anxiety: #47 · #5 · #36",
    category: "Career & Strategic Timing",
    cover: "/assets/iching-workplace-anxiety-cover.webp",
    relatedHexagrams: [
      { num: 47, label: "#47 Oppression (Kun)" },
      { num: 5, label: "#5 Waiting (Xu)" },
      { num: 36, label: "#36 Darkening of the Light (Ming Yi)" },
    ],
    summary:
      "Three classic I Ching strategies for modern career pressure: (1) Oppression (#47): when exhausted and words go unheard, stop over-explaining and rebuild inner reserves. (2) Waiting (#5): master active patience—nourish your strength and sharpen skills until the tide turns. (3) Darkening of the Light (#36): veil your sharpness outwardly while keeping your inner lamp bright.",
    promptQuestion:
      "Little Dragon, please connect the three workplace lessons (Hexagrams #47, #5, and #36) to my career situation in this spread.",
  },
  {
    slug: "shuini-yijing",
    url: "/en/blog/shuini-yijing/",
    title: "Cracked Phone Screen, Left on Read: Beyond Blaming Mercury Retrograde, How Does the I Ching View a Streak of Bad Luck?",
    shortTitle: "Transforming Rough Patches & Obstruction (#39)",
    category: "Navigating Adversity",
    cover: "/assets/shuini-yijing-cover.webp",
    relatedHexagrams: [
      { num: 39, label: "#39 Obstruction (Jian)" },
      { num: 40, label: "#40 Deliverance (Xie)" },
      { num: 12, label: "#12 Standstill (Pi)" },
    ],
    summary:
      "When minor setbacks pile up all at once, the I Ching never blames external planets. Hexagram 39 (Obstruction) teaches 'seeing danger and knowing when to halt': slow down, turn inward to refine your systems, and seek wise allies so Obstruction naturally opens into Deliverance (#40).",
    promptQuestion:
      "Little Dragon, how does the I Ching view streaks of bad luck (Hexagram #39 Obstruction & #40 Deliverance) in relation to the cards I drew today?",
  },
  {
    slug: "iching-beginners-guide",
    url: "/en/blog/iching-beginners-guide/",
    title: "I Ching from Scratch: Understanding the Probability, Ritual, and Reading of the Traditional Three-Coin Method",
    shortTitle: "Beginner's Guide: Probability & the Three-Coin Method",
    category: "I Ching Foundations",
    cover: "/assets/iching-beginners-guide-cover.webp",
    relatedHexagrams: [
      { num: 1, label: "#1 The Creative (Qian)" },
      { num: 2, label: "#2 The Receptive (Kun)" },
      { num: 5, label: "#5 Waiting (Xu)" },
    ],
    summary:
      "A clear, rational introduction to the Three-Coin Oracle: toss 6 times from bottom to top. Young Yang (3/8) and Young Yin (3/8) form stable lines; Old Yang (1/8) and Old Yin (1/8) become moving lines ('extremes turn into their opposite'), revealing how your present situation transforms.",
    promptQuestion:
      "Little Dragon, walk me through how moving lines and transformation work in this reading based on the Beginner's Guide.",
  },
  {
    slug: "iching-history-guide",
    url: "/en/blog/iching-history-guide/",
    title: "Three Thousand Years of the I Ching: From Yin–Yang Symbols and Binary Mathematics to Modern Decision Strategy",
    shortTitle: "3,000 Years of I Ching: From Symbols to Binary Logic",
    category: "History & Philosophy",
    cover: "/assets/iching-history-guide-cover.webp",
    relatedHexagrams: [
      { num: 1, label: "#1 The Creative (Qian)" },
      { num: 63, label: "#63 After Completion (Ji Ji)" },
      { num: 64, label: "#64 Before Completion (Wei Ji)" },
    ],
    summary:
      "Trace the evolution of the Book of Changes from Fu Xi's Eight Trigrams and King Wen's 64 Hexagrams to Leibniz's binary arithmetic and modern systems thinking—why the I Ching ends with Before Completion (#64), reminding us that growth is always an open horizon.",
    promptQuestion:
      "Little Dragon, how does the 3,000-year philosophy of perpetual change illuminate the cards on my table today?",
  },
  {
    slug: "tarot-vs-iching",
    url: "/en/blog/tarot-vs-iching/",
    title: "Tarot vs. I Ching: What Is the Difference, and Which Mirror Fits Your Question Best?",
    shortTitle: "Tarot vs. I Ching: Archetypes & Situational Timing",
    category: "Comparative Wisdom",
    cover: "/assets/tarot-vs-iching-cover.webp",
    relatedHexagrams: [
      { num: 30, label: "#30 The Clinging / Fire (Li)" },
      { num: 29, label: "#29 The Abysmal / Water (Kan)" },
      { num: 61, label: "#61 Inner Truth (Zhong Fu)" },
    ],
    summary:
      "Tarot excels at illuminating psychological archetypes, emotional nuance, and inner narratives; the I Ching excels at mapping timing, structural momentum, and strategic action. I Ching Tarot unites both worlds—evocative visual art paired with the rigorous transformation logic of the 64 Hexagrams.",
    promptQuestion:
      "Little Dragon, how do Tarot imagery and I Ching transformation logic work together in my current spread?",
  },
];
