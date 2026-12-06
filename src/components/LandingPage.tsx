/**
 * LandingPage – 100% Pixel-Perfect Replica of http://localhost:3000/ (Yilore)
 * - Dynamic spread modes: 1 lá, 1 ra 2 lá, 1 lên 3 lá, hoặc 3 lên 5 lá
 * - Random cards drawn from all 64 hexagrams & 384 yaos (hào)
 * - Preserved hero banner content from user screenshot ("I Ching Tarot", "Bốc bài Kinh Dịch, Tinh hoa Phương Đông", stats & buttons)
 * - Replaced Yilore logo with official Cửu Nhị BrandMark logo (header & hero)
 * - Full 3-phase scroll physics card stack layer (Hero -> Destiny -> Features)
 * - White Destiny Cards section + White Features section with mountain.svg decoration
 * - Interactive modals: Card Detail Inspector, Coin Toss Divination Studio, Life Config Thermal Receipt
 */
import React, { useEffect, useRef, useState, useCallback } from "react";
import { Camera, Bookmark, FolderOpen, Clock, Heart, QrCode, Compass, User, MessageCircle, Sparkles, X, RefreshCw, ArrowUpRight, Check, Pause, Play, Dices, ZoomIn } from "lucide-react";
import { CONTACT_LINKS } from "../utils/contactLinks";
import { useCopyFeedback } from "../utils/useCopyFeedback";
import { WhatsAppIcon, PayPalIcon } from "./ContactIcons";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { SaveSpreadDialog } from "./SaveSpreadDialog";
import { SavedSpreadsModal } from "./SavedSpreadsModal";
import { TempSpreadsModal } from "./TempSpreadsModal";
import {
  StructuredQuestionFields,
  StructuredFieldKey,
  StructuredQuestionParts,
  parseStructuredQuestion,
  composeStructuredQuestion,
  isStructuredQuestion,
} from "./StructuredQuestionInput";
import {
  CelestialOrbitDeck,
  CelestialOrbitCardInfo,
  RITUAL_DECK_CATALOG,
  RitualDeckId,
  getRitualDeckMeta,
} from "./CelestialOrbitDeck";
import {
  SpreadSelectorToolbar,
  SpreadSelectionPreference,
} from "./SpreadSelectorToolbar";
import {
  getSavedSpreads,
  saveSpreadItem,
  SavedSpreadItem,
  getTodayTempSpreads,
  addTempSpreadItem,
  updateTempSpreadItem,
  markTempSpreadAsSaved,
  deleteTempSpreadItem,
  clearTodayTempSpreads,
  TempSpreadItem,
} from "../services/savedSpreadsService";
import { toPng } from "html-to-image";
import { downloadDataUrlAsPng, getCaptureFontEmbedCSS } from "../utils/captureHelper";
import { ExportImageModal } from "./ExportImageModal";
import { BrandMark, LuopanRing } from "./BrandMark";
import { NavTab } from "./Header";
import { HEXAGRAMS, findHexagramByLines, getTransformedHexagram } from "../data/hexagrams";
import { BOOK_HEXAGRAMS } from "../data/bookHexagrams";
import { getKhongMinhForHexagram } from "../data/khongMinhBridgeData";
import { formatKhongMinhKinhDich, formatKhongMinhPromptForAI } from "../utils/khongMinhKinhDichFormatter";
import {
  NGU_CHE_DICE_ITEMS,
  NGU_CHE_DAY_STEMS,
  LUC_THAN_VI_MAP,
  CUNG_HAN_VI_MAP,
  NGU_HANH_VI_MAP,
  translateCanChiNguHanh,
  stripNguHanhFromCanChiHan,
  loadNguCheHexagram,
  type NguCheHexagramData,
  type NguCheSection,
} from "../data/nguCheTinhTuyData";
import { getJulianDay, getDayCanChi, convertSolarToLunar } from "../utils/lunarCalendar";
import {
  NINE_PALACES_POSITIONS,
  TEN_STARS_EXPANDED_POSITIONS,
  TWELVE_BRANCHES_DATA,
  getHouseForBranch,
} from "../data/spreads";
import { AppUser } from "../services/authService";
import { useLanguage } from "../i18n/LanguageContext";
import { getHexagramEn, getCardImageUrls } from "../data/hexagramsEn";
import { SPREAD_MODE_EN, TWELVE_BRANCHES_EN, NGU_CHE_DICE_EN, NGU_CHE_DAY_STEMS_EN, translatePositionLabel } from "../i18n/translations";
import { formatSpreadForAIEn, formatSingleCardForAIEn } from "../i18n/englishPromptHelper";
import {
  InkWashRenderer,
  decomposeCardToInkLayers,
  DecomposedCardInk,
  InkWashFilmPlan,
  stripHanziAndCleanVi,
} from "../utils/inkWashEngine";

export interface LandingPageProps {
  currentUser?: AppUser | null;
  onEnterApp: (tab?: NavTab, method?: string) => void;
  onOpenAuthModal?: (mode?: "login" | "register" | "upgrade") => void;
  onLogout?: () => void;
  onOpenDonateModal?: () => void;
}

const getHexagramsUrl = (lang: "vi" | "en" = "vi") => (lang === "en" ? "/en/hexagram" : "/vi/hexagram");
const getBlogUrl = (lang: "vi" | "en" = "vi") => (lang === "en" ? "/en/blog/" : "/vi/blog/");

export interface HomeBlogMonograph {
  slug: string;
  url: string;
  title: string;
  shortTitle: string;
  category: string;
  cover: string;
  relatedHexagrams: Array<{ num: number; label: string }>;
  summary: string;
  promptQuestion: string;
}

export const HOME_BLOG_ITEMS: HomeBlogMonograph[] = [
  {
    slug: "dream-teeth-falling-iching",
    url: "/vi/blog/dream-teeth-falling-iching/",
    title: "Mơ thấy rụng răng là điềm báo gì? — Cuộc đối thoại với tiềm thức về sự mất mát, trật tự lung lay và lúc cần dừng lại tĩnh dưỡng",
    shortTitle: "Giải mã giấc mơ rụng răng & Quẻ Bác (#23)",
    category: "Tâm Lý Tiềm Thức & Dịch Lý",
    cover: "/assets/dream-teeth-falling-cover.webp",
    relatedHexagrams: [
      { num: 23, label: "#23 Sơn Địa Bác" },
      { num: 24, label: "#24 Địa Lôi Phục" },
      { num: 52, label: "#52 Thuần Cấn" },
    ],
    summary:
      "Răng tượng trưng cho cấu trúc nâng đỡ và sự tự tin. Dưới góc nhìn Quẻ Sơn Địa Bác (#23), giấc mơ rụng răng không phải điềm gở định mệnh mà là tín hiệu tiềm thức báo hiệu bạn đang gồng gánh quá tải, một cấu trúc cũ đang bong tróc ('Bác cực tất Phục'). Lời khuyên cốt tủy là 'Thuận nhi chỉ' — thuận thế dừng lại tĩnh dưỡng, củng cố nền tảng để đón chu kỳ tái sinh.",
    promptQuestion:
      "Xin Tiểu Long chia sẻ sâu hơn về chuyên khảo Blog 'Giải mã giấc mơ rụng răng & Quẻ Sơn Địa Bác (#23)' và liên hệ với quẻ đang trải trên trang chủ?",
  },
  {
    slug: "iching-workplace-anxiety",
    url: "/vi/blog/iching-workplace-anxiety/",
    title: "Kinh Dịch giúp gì khi lo âu nơi công sở? Ba bài học tiến thoái từ Quẻ Khốn, Quẻ Nhu và Quẻ Minh Di",
    shortTitle: "Hóa giải lo âu công sở: Khốn • Nhu • Minh Di",
    category: "Sự Nghiệp & Đạo Tiến Thoái",
    cover: "/assets/iching-workplace-anxiety-cover.webp",
    relatedHexagrams: [
      { num: 47, label: "#47 Trạch Thủy Khốn" },
      { num: 5, label: "#5 Thủy Thiên Nhu" },
      { num: 36, label: "#36 Địa Hỏa Minh Di" },
    ],
    summary:
      "Ba chiến lược vượt áp lực công sở từ Chu Dịch: (1) Quẻ Khốn (#47): Khi kiệt sức và 'Hữu ngôn bất tín', đừng biện minh suông mà hãy quay về dưỡng nội lực. (2) Quẻ Nhu (#5): Nghệ thuật chờ đợi chủ động — bảo toàn thể lực, mài sắc kỹ năng đợi thời. (3) Quẻ Minh Di (#36): 'Dụng hối nhi minh' — thu giấu sự sắc sảo bên ngoài, giữ sáng ngọn lửa trí tuệ bên trong.",
    promptQuestion:
      "Xin Tiểu Long phân tích 3 bài học tiến thoái nơi công sở từ Blog (Quẻ Khốn #47, Quẻ Nhu #5, Quẻ Minh Di #36) và soi chiếu vào công việc của tôi theo trận pháp hiện tại?",
  },
  {
    slug: "shuini-yijing",
    url: "/vi/blog/shuini-yijing/",
    title: "Điện thoại vỡ màn hình, tin nhắn người cũ 'đã xem không trả lời': Ngoài đổ lỗi cho Sao Thủy nghịch hành, Kinh Dịch nhìn nhận chuỗi ngày 'mọi việc bất thuận' như thế nào?",
    shortTitle: "Hóa giải vận xui, tắc nghẽn & Thủy nghịch",
    category: "Chuyển Hóa Nghịch Cảnh",
    cover: "/assets/shuini-yijing-cover.webp",
    relatedHexagrams: [
      { num: 39, label: "#39 Thủy Sơn Kiển" },
      { num: 12, label: "#12 Thiên Địa Bĩ" },
      { num: 40, label: "#40 Lôi Thủy Giải" },
    ],
    summary:
      "Chuỗi ngày 'mọi việc bất thuận' tương ứng với trạng thái Quẻ Thủy Sơn Kiển (#39 - trước mặt là vực sâu, sau lưng là núi cao) và Quẻ Thiên Địa Bĩ (#12 - giao tiếp đứt gãy). Thay vì đổ lỗi ngoại cảnh, Dịch lý dạy chữ 'Phản thân tu đức' — dừng lại chỉnh đốn tâm thế, tìm về nơi bằng phẳng và người tri kỷ ('Kiển lợi tây nam') để tháo gỡ sang Quẻ Lôi Thủy Giải (#40).",
    promptQuestion:
      "Xin Tiểu Long giảng giải góc nhìn Blog về chuỗi ngày bất thuận / Thủy nghịch (Quẻ Kiển #39 & Quẻ Bĩ #12) và cách hóa giải bế tắc dựa trên quẻ đang trải?",
  },
  {
    slug: "iching-beginners-guide",
    url: "/vi/blog/iching-beginners-guide/",
    title: "Nhập môn Kinh Dịch từ con số 0: Hiểu rõ nguyên lý xác suất, cách gieo và đọc quẻ 'Kim Tiền Quái' bằng 3 đồng xu",
    shortTitle: "Nhập môn Kim Tiền Quái (Gieo 3 đồng xu)",
    category: "Cẩm Nang Nhập Môn",
    cover: "/assets/iching-beginners-guide-cover.webp",
    relatedHexagrams: [
      { num: 1, label: "#1 Thuần Càn" },
      { num: 2, label: "#2 Thuần Khôn" },
      { num: 5, label: "#5 Thủy Thiên Nhu" },
    ],
    summary:
      "Giải thích khoa học về phương pháp gieo quẻ 3 đồng xu (Kim Tiền Quái) qua 6 lần tung từ Sơ hào đến Thượng hào: Thiếu Dương (3/8) & Thiếu Âm (3/8) là hào tĩnh; Lão Dương (1/8) & Lão Âm (1/8) là hào động ('Vật cực tất phản' — phát triển đến cực điểm ắt biến đổi sang Biến Quái).",
    promptQuestion:
      "Xin Tiểu Long hướng dẫn nguyên lý Kim Tiền Quái, Hào động 'Vật cực tất phản' trong Blog Nhập môn và giải thích cách đọc trận pháp đang trải trên trang chủ?",
  },
  {
    slug: "iching-history-guide",
    url: "/vi/blog/iching-history-guide/",
    title: "Ba ngàn năm Kinh Dịch: Từ biểu tượng âm dương, quẻ hào đến tâm lý học và thuật toán hiện đại",
    shortTitle: "3.000 năm Kinh Dịch & Tâm lý học Carl Jung",
    category: "Lịch Sử & Triết Học Đông Tây",
    cover: "/assets/iching-history-guide-cover.webp",
    relatedHexagrams: [
      { num: 11, label: "#11 Địa Thiên Thái" },
      { num: 63, label: "#63 Thủy Hỏa Ký Tế" },
      { num: 64, label: "#64 Hỏa Thủy Vị Tế" },
    ],
    summary:
      "Hành trình 3.000 năm của Chu Dịch ('Quần kinh chi thủ' qua Nhân canh Tam Thánh: Phục Hy, Chu Văn Vương, Khổng Tử) kết nối với hệ nhị phân (0 và 1) của Leibniz và nguyên lý Tính Đồng Thời (Synchronicity) của Carl Jung: quẻ bài không phải ngẫu nhiên vô nghĩa mà phản chiếu trường tâm thức tại đúng thời khắc khởi niệm.",
    promptQuestion:
      "Xin Tiểu Long đàm đạo về nguyên lý Tính Đồng Thời (Synchronicity) trong Blog Lịch sử 3000 năm Kinh Dịch và lý giải vì sao tôi lại hữu duyên gặp các lá bài đang trải hôm nay?",
  },
  {
    slug: "tarot-vs-iching",
    url: "/vi/blog/tarot-vs-iching/",
    title: "Tarot và Kinh Dịch khác nhau ở đâu? Hoàn cảnh nào nên chọn công cụ nào?",
    shortTitle: "So sánh Tarot Phương Tây & Kinh Dịch",
    category: "Phương Pháp Luận",
    cover: "/assets/tarot-vs-iching-cover.webp",
    relatedHexagrams: [
      { num: 61, label: "#61 Phong Trạch Trung Phu" },
      { num: 14, label: "#14 Hỏa Thiên Đại Hữu" },
    ],
    summary:
      "Tarot mạnh về hình ảnh nguyên mẫu (Archetypes) giúp phóng chiếu cảm xúc và góc khuất nội tâm; trong khi Kinh Dịch mạnh về cấu trúc Thời - Vị - Trung - Chính (64 Quẻ & 384 Hào), chỉ dẫn chiến lược tiến thoái cụ thể. Bộ bài I Ching Tarot dung hòa trọn vẹn cả trực giác hình ảnh lẫn minh triết Thời - Vị của Chu Dịch.",
    promptQuestion:
      "Xin Tiểu Long phân tích sự kết hợp giữa hình ảnh trực giác và đạo Thời - Vị của bộ bài I Ching Tarot trên các lá bài đang trải hiện tại?",
  },
];


const HEX_SLUGS: Record<number, string> = {
  1: "qiangua1", 2: "kungua2", 3: "zhungua3", 4: "menggua4", 5: "xugua5",
  6: "songgua6", 7: "shigua7", 8: "bigua8", 9: "xiaochu9", 10: "lvgua10",
  11: "taigua11", 12: "pigua12", 13: "tongrengua13", 14: "dayougua14", 15: "qiangua15",
  16: "yugua16", 17: "suigua17", 18: "gugua18", 19: "lingua19", 20: "guangua20",
  21: "shikegua21", 22: "bigua22", 23: "bogua23", 24: "fugua24", 25: "wuwanggua25",
  26: "dachugua26", 27: "yigua27", 28: "daguogua28", 29: "kangua29", 30: "ligua30",
  31: "xiangua31", 32: "henggua32", 33: "dungua33", 34: "dazhuanggua34", 35: "jingua35",
  36: "mingyigua36", 37: "jiarengua37", 38: "kuigua38", 39: "jiangua39", 40: "jiegua40",
  41: "sungua41", 42: "yigua42", 43: "guaigua43", 44: "gougua44", 45: "cuigua45",
  46: "shenggua46", 47: "kungua47", 48: "jinggua48", 49: "gegua49", 50: "dinggua50",
  51: "zhengua51", 52: "gengua52", 53: "jiangua53", 54: "guimeigua54", 55: "fenggua55",
  56: "lvgua56", 57: "xungua57", 58: "duigua58", 59: "huangua59", 60: "jiegua60",
  61: "zhongfugua61", 62: "xiaoguogua62", 63: "jijigua63", 64: "weijigua64"
};

const getHexDetailUrl = (hexNumber: number, yaoNumber?: number, lang: "vi" | "en" = "vi") => {
  const slug = HEX_SLUGS[hexNumber] || `qiangua${hexNumber}`;
  const prefix = lang === "en" ? "/en/hexagram" : "/vi/hexagram";
  if (yaoNumber && yaoNumber >= 1 && yaoNumber <= 6) {
    return `${prefix}/${slug}/yao-${yaoNumber}`;
  }
  return `${prefix}/${slug}`;
};

export type SpreadMode =
  | "1_single"
  | "1_to_2"
  | "1_to_3"
  | "khong_minh"
  | "ngu_che"
  | "3_to_5"
  | "that_tinh"
  | "cuu_cung"
  | "thap_tinh"
  | "thap_nhat"
  | "thap_nhi"
  | "thap_la";

export interface DynamicCardItem {
  id: string;
  type: "hexagram" | "yao";
  hexNumber: number;
  yaoNumber?: number;
  symbol: string;
  hanzi: string;
  name: string;
  sub: string;
  desc: string;
  img: string;
  backImg: string;
  positionLabel?: string;
  shortBadgeLabel?: string;
  positionDesc?: string;
  isReversed?: boolean;
  deckNumber?: number;
  slotIndex?: number;
  branchNumber?: number;
  branchName?: string;
  isMenhCung?: boolean;
  khongMinhLine?: number;
  khongMinhOracleNum?: number;
  khongMinhFromMain64?: boolean;
  nguCheDice?: number;
}

export const SINGLE_POSITIONS = [
  { index: 0, label: "Tâm Điểm (Nhất Tiễn Định Tâm)", sub: "Cốt lõi vấn đề", desc: "Quẻ duy nhất nắm giữ thông điệp then chốt, tháo gỡ điểm nghẽn và chỉ dẫn hành động." },
];

export const AM_DUONG_POSITIONS = [
  { index: 0, label: "1. Thể: Bản Thể (Nội Tại)", sub: "Chủ thể & Nội tâm", desc: "Thực lực hiện tại, tâm thái bên trong và góc nhìn chủ quan của bạn." },
  { index: 1, label: "2. Dụng: Ứng Dụng (Ngoại Cảnh)", sub: "Khách quan & Tác động", desc: "Môi trường bên ngoài, đối tượng tương tác và cách thức ứng biến thực tế." },
];

export const TAM_TAI_POSITIONS = [
  { index: 0, label: "1. Thiên Thời (Thời Vận)", sub: "Cơ duyên & Thời thế", desc: "Xu thế vũ trụ, cơ hội khách quan và nhịp điệu của thời điểm hiện tại." },
  { index: 1, label: "2. Địa Lợi (Môi Trường)", sub: "Nền tảng & Không gian", desc: "Điều kiện vật chất, nguồn lực sẵn có, nơi chốn và môi trường hoạt động." },
  { index: 2, label: "3. Nhân Hòa (Con Người)", sub: "Tâm thế & Hành động", desc: "Mối quan hệ nhân sự, sự đoàn kết và quyết định chủ động từ chính bạn." },
];

export const KHONG_MINH_POSITIONS = [
  {
    index: 0,
    label: "",
    sub: "",
    desc: "",
  },
  {
    index: 1,
    label: "",
    sub: "",
    desc: "",
  },
  {
    index: 2,
    label: "★ 3. Quẻ Khổng Minh",
    sub: "Quẻ Chủ Khổng Minh Thần Toán (384 Xăm)",
    desc: "Lá cuối cùng định vị Quẻ Khổng Minh Thần Toán. Nếu bốc trúng 384 lá Hào Từ thì lấy chính hào đó; nếu bốc trúng 64 lá Quẻ Chính thì tự động random động 1 hào bất kỳ (1–6) để ứng chiếu 384 quẻ xăm Gia Cát Khổng Minh.",
  },
];

export const NGU_HANH_POSITIONS = [
  { index: 0, label: "1. Kim (Quyết Đoán)", sub: "Thu liễm & Kỷ luật", desc: "Sức mạnh cắt bỏ điều thừa thãi, ranh giới rõ ràng và sự kiên định." },
  { index: 1, label: "2. Mộc (Sinh Khí)", sub: "Phát triển & Khởi sắc", desc: "Năng lượng vươn lên, sức sáng tạo mới và tiềm năng mở rộng." },
  { index: 2, label: "3. Thủy (Trí Tuệ)", sub: "Uyển chuyển & Chiều sâu", desc: "Sự linh hoạt vượt qua chướng ngại, khả năng thấu cảm và trực giác." },
  { index: 3, label: "4. Hỏa (Nhiệt Huyết)", sub: "Tỏa sáng & Lan tỏa", desc: "Đam mê bùng cháy, danh tiếng lan xa và khả năng truyền cảm hứng." },
  { index: 4, label: "5. Thổ (Vững Vàng)", sub: "Bền chặt & Nuôi dưỡng", desc: "Nền móng ổn định, sự kiên nhẫn tích lũy và khả năng gánh vác trọng trách." },
];

export const THAT_TINH_POSITIONS = [
  { index: 0, label: "1. Quá Khứ", sub: "Căn nguyên & Nền tảng", desc: "Cội nguồn phát sinh vấn đề, nhân duyên khởi đầu và bài học kinh nghiệm tiền đề." },
  { index: 1, label: "2. Bản Thân Hiện Tại", sub: "Tâm thế & Thực lực", desc: "Vị thế nội tại, tâm lý, năng lực và cách ứng phó của chính bạn lúc này." },
  { index: 2, label: "3. Diễn Biến Tiếp Theo", sub: "Xu thế chuyển dịch", desc: "Chiều hướng vận động, bước ngoặt tiếp nối và các biến động chuẩn bị xảy ra." },
  { index: 3, label: "4. Lá Bài Gợi Ý", sub: "Minh triết & Sách lược", desc: "Lời chỉ dẫn then chốt từ Dịch lý, phương châm hành động tối ưu để hóa giải khó khăn." },
  { index: 4, label: "5. Kết Quả", sub: "Thành tựu & Triển vọng", desc: "Kết quả khả dĩ của sự việc theo đà phát triển hiện tại." },
  { index: 5, label: "6. Môi Trường Bên Ngoài", sub: "Ngoại duyên & Khách quan", desc: "Các yếu tố ngoại cảnh, sự hỗ trợ hay cản trở từ xã hội, thị trường, đối tác xung quanh." },
  { index: 6, label: "7. Thiếu Sót Của Bản Thân", sub: "Điểm mù & Khuyết điểm", desc: "Sơ hở nội tại, thói quen sai lầm, ảo tưởng hoặc điều bạn còn thiếu sót cần tu sửa." },
];

export const CUU_CUNG_SHORT_BADGES: string[] = [
  "★ Lá 1: Trung Cung (5)",
  "Lá 2: Tây Bắc (Càn 6)",
  "Lá 3: Chính Tây (Đoài 7)",
  "Lá 4: Đông Bắc (Cấn 8)",
  "Lá 5: Chính Nam (Ly 9)",
  "Lá 6: Chính Bắc (Khảm 1)",
  "Lá 7: Tây Nam (Khôn 2)",
  "Lá 8: Chính Đông (Chấn 3)",
  "Lá 9: Đông Nam (Tốn 4)",
];

export const THAP_TINH_POSITIONS = [
  { index: 0, label: "1. Tình Huống Hiện Tại", sub: "Tâm điểm vấn đề", desc: "Thực trạng cốt lõi đang diễn ra, bản chất năng lượng của sự việc tại thời điểm này." },
  { index: 1, label: "2. Xuôi: Hỗ Trợ / Ngược: Trở Ngại", sub: "Lực chắn ngang tâm điểm", desc: "Trợ lực tương sinh đẩy nhanh tiến trình hoặc chướng ngại vật trực tiếp chắn ngang tình huống hiện tại." },
  { index: 2, label: "3. Yếu Tố Bên Ngoài", sub: "Nền tảng khách quan", desc: "Cơ sở ngoại cảnh, các yếu tố môi trường hoặc hoàn cảnh bên ngoài tác động vào gốc rễ." },
  { index: 3, label: "4. Điều Bạn Không Biết", sub: "Góc khuất tiềm thức", desc: "Những sự việc ẩn giấu dưới mặt nước, động cơ tiềm thức hoặc sự việc bạn chưa nhận thấy." },
  { index: 4, label: "5. Tình Huống Trước Đây", sub: "Gốc rễ quá khứ", desc: "Bối cảnh và nguyên nhân vừa mới trải qua dẫn tới tình huống hiện nay." },
  { index: 5, label: "6. Tương Lai Tiếp Theo", sub: "Diễn biến ngắn hạn", desc: "Sự chuyển dịch sắp tới trong tương lai gần nhất." },
  { index: 6, label: "7. Vận Hạn Năm Nay", sub: "Chu kỳ vận khí", desc: "Xu hướng vận trình, cơ hội hay thách thức lớn trong chu kỳ năm / giai đoạn này." },
  { index: 7, label: "8. Cách Nhìn Của Người Ngoài", sub: "Nhãn quan xã hội", desc: "Đánh giá, nhận thức và thái độ của người khác (gia đình, đối tác, xã hội) đối với bạn." },
  { index: 8, label: "9. Kết Quả Cuối Cùng", sub: "Hồi kết đại định", desc: "Đích đến chung cuộc của toàn bộ tiến trình nếu mọi việc duy trì theo quỹ đạo hiện thời." },
  { index: 9, label: "10. Lá Bài Khuyên Bảo", sub: "Minh triết tối hậu", desc: "Lời chỉ dẫn thấu đáo nhất từ Kinh Dịch giúp bạn định hình vận mệnh và làm chủ tương lai." },
];

export const NGU_CHE_POSITIONS = [
  {
    index: 0,
    label: "1. Thiên Thời (Khởi Cơ)",
    sub: "Đạo Trời · Khí vận khởi nguồn",
    desc: "Đại diện đạo Trời, thời vận khách quan và khí số mở đầu của sự việc.",
  },
  {
    index: 1,
    label: "2. Địa Lợi (Nền Tảng)",
    sub: "Đạo Đất · Bối cảnh thực địa",
    desc: "Đại diện đạo Đất, hoàn cảnh thực địa, nội tình và môi trường trung gian.",
  },
  {
    index: 2,
    label: "★ 3. Đoán Dịch Tinh Túy",
    sub: "Quẻ Chủ Ngự Chế Cố Cung · Xí Ngầu 12 Mặt",
    desc: "Lá cuối cùng định vị Quẻ Chủ Ngự Chế Tân Tập Đoán Dịch Tinh Túy (1482), kết hợp Xí Ngầu 12 Mặt và Ca Đoán Thiên Can Ngày để trích xuất tranh lụa Cố Cung & thơ đoán.",
  },
];

export function rollRandomNguCheDice(): number {
  return Math.floor(Math.random() * 12) + 1;
}

export function getTodayNguCheDayMeta(targetTimestamp?: number | null) {
  const refDate =
    typeof targetTimestamp === "number" && Number.isFinite(targetTimestamp) && targetTimestamp > 0
      ? new Date(targetTimestamp)
      : new Date();
  const yy = refDate.getFullYear();
  const mm = refDate.getMonth() + 1;
  const dd = refDate.getDate();
  const jdn = getJulianDay(yy, mm, dd);
  const dayCC = getDayCanChi(jdn);
  const lunar = convertSolarToLunar(dd, mm, yy);
  const activeCanIdx = dayCC.canIdx;
  const dayStem = NGU_CHE_DAY_STEMS[activeCanIdx] || NGU_CHE_DAY_STEMS[0];
  return { yy, mm, dd, dayCC, lunar, activeCanIdx, dayStem };
}

export function extractNguCheSectionPoem(sec: NguCheSection | null) {
  if (!sec) return { headerHan: "", headerHv: "", headerVi: "", poemSegs: [] as Array<{ han: string; hv: string; vi: string }>, dichTho: "", notes: [] as string[] };
  const stripNH = (txt?: string) =>
    (txt || "")
      .replace(/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])[金木水火土]/g, "$1")
      .replace(/\b(Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý)\s+(Tý|Sửu|Dần|Mão|Thìn|Tỵ|Tị|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)\s+(Kim|Mộc|Thủy|Hỏa|Thổ)\b/gi, "$1 $2")
      .trim();
  const chuBlock = sec.blocks.find((b) => b.loai === "chu") || sec.blocks[0];
  const doan = chuBlock?.doan || [];
  const isShiYue = (h?: string) => /^詩\s*[曰日][：:\s]*$/.test((h || "").trim());
  const syIdx = doan.findIndex((sg) => isShiYue(sg.han));
  const headerItems = syIdx > 0 ? doan.slice(0, syIdx) : doan.slice(0, 1);
  const rawPoemItems = syIdx >= 0 ? doan.slice(syIdx + 1) : doan.slice(1);

  const poemSegs = rawPoemItems
    .filter((sg) => !isShiYue(sg.han))
    .map((sg) => ({
      han: (sg.han || "").replace(/^詩\s*[曰日][：:\s]*/, "").trim(),
      hv: (sg.hv || "").replace(/^(Thi\s*viết|Thơ\s*rằng)[：:\s]*/i, "").trim(),
      vi: (sg.vi || "").replace(/^(Thơ\s*(đoán\s*)?rằng|Thi\s*viết)[：:\s]*/i, "").trim(),
    }))
    .filter((sg) => sg.han || sg.vi);

  return {
    headerHan: stripNH(headerItems.map((x) => x.han || "").filter(Boolean).join(" ")),
    headerHv: stripNH(headerItems.map((x) => x.hv || "").filter(Boolean).join(" · ")),
    headerVi: stripNH(headerItems.map((x) => x.vi || "").filter(Boolean).join(" — ")),
    poemSegs,
    dichTho: chuBlock?.dichTho || "",
    notes: [...(chuBlock?.ghiChu || []), ...(sec.notes || [])],
  };
}

export function applyNguCheToThreeCards(
  rawCards: DynamicCardItem[],
  diceNumber?: number,
  targetTimestamp?: number | null
): DynamicCardItem[] {
  const validDice =
    diceNumber && diceNumber >= 1 && diceNumber <= 12
      ? diceNumber
      : rawCards[2]?.nguCheDice && rawCards[2].nguCheDice >= 1 && rawCards[2].nguCheDice <= 12
      ? rawCards[2].nguCheDice
      : rollRandomNguCheDice();
  const diceItem = NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === validDice) || NGU_CHE_DICE_ITEMS[8];
  const { dayStem } = getTodayNguCheDayMeta(targetTimestamp);

  return rawCards.slice(0, 3).map((card, idx) => {
    const pos = NGU_CHE_POSITIONS[idx] || NGU_CHE_POSITIONS[0];
    const hex = HEXAGRAMS.find((h) => h.number === card.hexNumber) || HEXAGRAMS[0];
    if (idx < 2) {
      return {
        ...card,
        slotIndex: idx,
        deckNumber: card.deckNumber || idx + 1,
        shortBadgeLabel: idx === 0 ? "1. Thiên Thời" : "2. Địa Lợi",
        positionLabel: pos.label,
        positionDesc: pos.desc,
        sub: `${hex.vietnameseName || hex.name} · ${pos.sub}`,
        desc: `【${pos.label}】Thoán từ: "${hex.judgment}" — ${hex.overview || hex.advice}`,
      };
    }

    return {
      ...card,
      slotIndex: idx,
      deckNumber: card.deckNumber || idx + 1,
      nguCheDice: validDice,
      shortBadgeLabel: `★ Đoán Dịch Tinh Túy · Xí Ngầu #${validDice} (${diceItem.shortLabel})`,
      positionLabel: `★ Lá 3 (Quẻ Chủ · Đoán Dịch Tinh Túy): Nhân Hòa · Xí Ngầu Mặt #${validDice}/12 (${diceItem.titleVi})`,
      positionDesc: pos.desc,
      sub: `${hex.vietnameseName || hex.name} · Xí Ngầu #${validDice}/12 (${diceItem.titleVi}) · Ngày ${dayStem.canVi} (${dayStem.canHan}日)`,
      desc: `【Ngự Chế Đoán Dịch Tinh Túy (1482) · Quẻ Chủ #${hex.number} ${hex.name}】Xí ngầu 12 mặt: Mặt #${validDice}/12 — ${diceItem.titleVi} (${diceItem.titleHan}): ${diceItem.description} | Ca đoán Thiên Can ngày xem: ${dayStem.titleVi} (${dayStem.titleHan}) | Thoán từ: "${hex.judgment}" — ${hex.advice || hex.overview}`,
    };
  });
}

export function rollRandomMenhBranch(): number {
  return Math.floor(Math.random() * 12) + 1;
}

export function applyTwelveHousesToCards(
  rawCards: DynamicCardItem[],
  menhBranchNumber: number
): DynamicCardItem[] {
  const validMenh = menhBranchNumber >= 1 && menhBranchNumber <= 12 ? menhBranchNumber : 3;
  return rawCards.map((card, idx) => {
    const branch = TWELVE_BRANCHES_DATA[idx] || TWELVE_BRANCHES_DATA[0];
    const house = getHouseForBranch(branch.number, validMenh, false);
    const isMenh = branch.number === validMenh;
    return {
      ...card,
      slotIndex: idx,
      deckNumber: card.deckNumber || idx + 1,
      branchNumber: branch.number,
      branchName: branch.name,
      isMenhCung: isMenh,
      shortBadgeLabel: isMenh ? `★ Cung Mệnh · ${branch.name}` : `${house.alias} · ${branch.name}`,
      positionLabel: isMenh
        ? `★ Cung Mệnh · Địa Chi ${branch.name}`
        : `${house.name} · Địa Chi ${branch.name}`,
      positionDesc: `${branch.lunarMonth} • Phương ${branch.direction} (${branch.element}) — ${house.description}`,
    };
  });
}

export function applyKhongMinhToThreeCards(
  rawCards: DynamicCardItem[],
  forceRandomLineOnLast?: number
): DynamicCardItem[] {
  return rawCards.slice(0, 3).map((card, idx) => {
    const pos = KHONG_MINH_POSITIONS[idx] || KHONG_MINH_POSITIONS[0];
    if (idx < 2) {
      return {
        ...card,
        slotIndex: idx,
        deckNumber: card.deckNumber || idx + 1,
        shortBadgeLabel: "",
        positionLabel: "",
        positionDesc: "",
        sub: "",
        desc: "",
      };
    }

    // Lá thứ 3 (idx === 2): Lá cuối cùng là Quẻ Khổng Minh Thần Toán
    // Nếu bốc trúng 64 lá chính (type === "hexagram") -> tự động random động 1 hào bất kỳ (1..6)
    const isFromMain64 = card.type === "hexagram";
    const activeLine =
      forceRandomLineOnLast && forceRandomLineOnLast >= 1 && forceRandomLineOnLast <= 6
        ? forceRandomLineOnLast
        : isFromMain64
        ? card.khongMinhLine && card.khongMinhLine >= 1 && card.khongMinhLine <= 6
          ? card.khongMinhLine
          : Math.floor(Math.random() * 6) + 1
        : card.yaoNumber && card.yaoNumber >= 1 && card.yaoNumber <= 6
        ? card.yaoNumber
        : card.khongMinhLine && card.khongMinhLine >= 1 && card.khongMinhLine <= 6
        ? card.khongMinhLine
        : Math.floor(Math.random() * 6) + 1;

    const hex = HEXAGRAMS.find((h) => h.number === card.hexNumber) || HEXAGRAMS[0];
    const kmBridge = getKhongMinhForHexagram(hex.number);
    const kmLine = kmBridge?.lines?.[activeLine - 1];
    const oracleNum = kmLine?.oracleNum || (hex.number - 1) * 6 + activeLine;
    const lineMeaning = hex.lineMeanings?.find((m) => m.line === activeLine);
    const lineName = lineMeaning?.name || kmLine?.lineName || `Hào ${activeLine}`;
    const kmFull = formatKhongMinhKinhDich(hex, activeLine);
    const isHung = kmFull.oracleBlock.isHung;
    const actionTag = isHung
      ? "Xăm HUNG ➔ Hành động NGƯỢC LẠI lời khuyên Kinh Dịch"
      : "Xăm CÁT ➔ Làm THEO lời khuyên Kinh Dịch";

    return {
      ...card,
      slotIndex: idx,
      deckNumber: card.deckNumber || idx + 1,
      khongMinhLine: activeLine,
      khongMinhOracleNum: oracleNum,
      khongMinhFromMain64: isFromMain64,
      shortBadgeLabel: isFromMain64
        ? `★ Quẻ Khổng Minh #${oracleNum} (${isHung ? "Hung" : "Cát"}) · Động Hào ${activeLine} (Random)`
        : `★ Quẻ Khổng Minh #${oracleNum} (${isHung ? "Hung" : "Cát"}) · Hào ${activeLine}`,
      positionLabel: isFromMain64
        ? `★ Lá 3 (Quẻ Khổng Minh #${oracleNum} · ${kmFull.oracleBlock.oracleType}): Nhân Đạo · Động Hào ${activeLine} (${lineName}) [64 Lá Chính ➔ Random Hào Động]`
        : `★ Lá 3 (Quẻ Khổng Minh #${oracleNum} · ${kmFull.oracleBlock.oracleType}): Nhân Đạo · Hào ${activeLine} (${lineName}) [Bộ 384 Lá Hào]`,
      positionDesc: pos.desc,
      sub: isFromMain64
        ? `${hex.vietnameseName || hex.name} · 64 Lá Chính (Random động Hào ${activeLine} · ${lineName}) · [${actionTag}]`
        : `${hex.vietnameseName || hex.name} · Hào ${activeLine}/6 (${lineName}) · [${actionTag}]`,
      desc: `【Quẻ Khổng Minh Thần Toán #${oracleNum} (${kmFull.oracleBlock.oracleType}) · Động Hào ${activeLine} (${lineName})】Xăm từ: "${kmLine?.oracleText || ""}" — ${kmFull.oracleBlock.poemMeaning} | ⚡ Chỉ dẫn hành động (${actionTag}): ${kmFull.oracleBlock.appliedKinhDichAction}`,
    };
  });
}

interface CombinedDeckBlueprint {
  type: "hexagram" | "yao";
  hexIndex: number;
  lineIndex?: number;
}

let cachedCombined448DeckPool: CombinedDeckBlueprint[] | null = null;

function getCombined448DeckPool(): CombinedDeckBlueprint[] {
  if (cachedCombined448DeckPool && cachedCombined448DeckPool.length > 0) {
    return cachedCombined448DeckPool;
  }
  const pool: CombinedDeckBlueprint[] = [];
  HEXAGRAMS.forEach((hex, hexIndex) => {
    // 1 lá thuộc 64 Quẻ Chính
    pool.push({ type: "hexagram", hexIndex });
    // 6 lá thuộc 384 Hào Từ
    if (hex.lineMeanings && hex.lineMeanings.length > 0) {
      hex.lineMeanings.forEach((_, lineIndex) => {
        pool.push({ type: "yao", hexIndex, lineIndex });
      });
    }
  });
  cachedCombined448DeckPool = pool;
  return pool;
}

/* ─── Helper: Rút 1 lá bài theo đúng Bộ Bài đang dùng:
   - Bộ Cửu Nhị (`deck_cuu_nhi_vi`): Rút từ trọn bộ 448 lá (64 Quẻ gốc + 384 Hào tượng)
   - Bộ 1 (`deck_bo_1`): Chỉ rút từ đúng 64 lá quẻ gốc (không dùng 384 lá hào) ─── */
function drawRandomCardFromSeparateDeck(
  slotIndex: number = 0,
  deckId?: RitualDeckId | null,
  usedHexNumbers?: Set<number>
): DynamicCardItem {
  const deckNumber = slotIndex + 1;
  const isBo1Only64 = deckId === "deck_bo_1";

  if (isBo1Only64) {
    if (!HEXAGRAMS || HEXAGRAMS.length === 0) {
      return {
        id: `deck${deckNumber}-bo1-1`,
        type: "hexagram",
        hexNumber: 1,
        symbol: "䷀",
        hanzi: "乾",
        name: "Thuần Càn",
        sub: "Càn Vi Thiên (Trời cương kiện)",
        desc: "Khởi đầu lớn lao, hanh thông suôn sẻ, thu được lợi ích chính đáng.",
        img: "/decks/deck_bo_1/1.png",
        backImg: "/decks/deck_bo_1/back.jpg",
        deckNumber,
        slotIndex,
      };
    }

    const available64 = usedHexNumbers
      ? HEXAGRAMS.filter((h) => !usedHexNumbers.has(h.number))
      : HEXAGRAMS;
    const source64 = available64.length > 0 ? available64 : HEXAGRAMS;
    const hex = source64[Math.floor(Math.random() * source64.length)] || HEXAGRAMS[0];
    if (usedHexNumbers) {
      usedHexNumbers.add(hex.number);
    }

    return {
      id: `deck${deckNumber}-bo1-${hex.number}`,
      type: "hexagram",
      hexNumber: hex.number,
      symbol: hex.symbol,
      hanzi: hex.upperTrigram && hex.lowerTrigram ? `${hex.upperTrigram}${hex.lowerTrigram}` : hex.name,
      name: hex.name,
      sub: hex.vietnameseName || `${hex.upperTrigram} trên ${hex.lowerTrigram}`,
      desc: hex.overview || hex.judgment || hex.image,
      img: `/decks/deck_bo_1/${hex.number}.png`,
      backImg: `/decks/deck_bo_1/back.jpg`,
      deckNumber,
      slotIndex,
    };
  }

  const pool = getCombined448DeckPool();
  if (!HEXAGRAMS || HEXAGRAMS.length === 0 || pool.length === 0) {
    return {
      id: `deck${deckNumber}-1`,
      type: "hexagram",
      hexNumber: 1,
      symbol: "䷀",
      hanzi: "乾",
      name: "Thuần Càn",
      sub: "Càn Vi Thiên (Trời cương kiện)",
      desc: "Khởi đầu lớn lao, hanh thông suôn sẻ, thu được lợi ích chính đáng.",
      img: "/assets/oss/1/1a.webp",
      backImg: "/assets/oss/1/1b.webp",
      deckNumber,
      slotIndex,
    };
  }

  // Bộ Cửu Nhị: Rút ngẫu nhiên đồng nhất trên tổng 448 lá (64 Quẻ + 384 Hào = 448 lá)
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const hex = HEXAGRAMS[picked.hexIndex] || HEXAGRAMS[0];

  if (
    picked.type === "yao" &&
    typeof picked.lineIndex === "number" &&
    hex.lineMeanings &&
    hex.lineMeanings[picked.lineIndex]
  ) {
    const line = hex.lineMeanings[picked.lineIndex];
    return {
      id: `deck${deckNumber}-${hex.number}-${line.line}`,
      type: "yao",
      hexNumber: hex.number,
      yaoNumber: line.line,
      symbol: hex.symbol,
      hanzi: line.name,
      name: `${hex.name} · ${line.name}`,
      sub: `${hex.vietnameseName || hex.name} · Hào ${line.line}/6`,
      desc: `${line.text} — ${line.meaning}`,
      img: `/assets/oss/${hex.number}/${hex.number}-${line.line}a.webp`,
      backImg: `/assets/oss/${hex.number}/${hex.number}-${line.line}b.webp`,
      deckNumber,
      slotIndex,
    };
  }

  return {
    id: `deck${deckNumber}-${hex.number}`,
    type: "hexagram",
    hexNumber: hex.number,
    symbol: hex.symbol,
    hanzi: hex.upperTrigram && hex.lowerTrigram ? `${hex.upperTrigram}${hex.lowerTrigram}` : hex.name,
    name: hex.name,
    sub: hex.vietnameseName || `${hex.upperTrigram} trên ${hex.lowerTrigram}`,
    desc: hex.overview || hex.judgment || hex.image,
    img: `/assets/oss/${hex.number}/${hex.number}a.webp`,
    backImg: `/assets/oss/${hex.number}/${hex.number}b.webp`,
    deckNumber,
    slotIndex,
  };
}

/* ─── Helper: Rút danh sách bài cho từng cấu hình (Bộ Cửu Nhị = 448 lá, Bộ 1 = 64 lá gốc) ─── */
function drawCardsForMode(
  mode: SpreadMode,
  customMenhBranch?: number,
  deckId?: RitualDeckId | null,
  customNguCheDice?: number
): DynamicCardItem[] {
  const isBo1Only64 = deckId === "deck_bo_1";
  const usedBo1Hex = isBo1Only64 ? new Set<number>() : undefined;

  if (mode === "thap_la") {
    // 1. Quẻ Chủ (Bản Quái): Đầu tiên là bốc lá Quẻ Chủ từ 64 quẻ
    const priHex = HEXAGRAMS[Math.floor(Math.random() * HEXAGRAMS.length)];

    // 2. Lựa chọn random động từ 0 đến 6 hào
    const numChanging = Math.floor(Math.random() * 7); // 0, 1, 2, 3, 4, 5, 6
    let changingLines: number[] = [];
    let transHex = priHex;

    if (numChanging === 0) {
      changingLines = [];
      transHex = priHex;
    } else if (numChanging === 1) {
      const randomLine = Math.floor(Math.random() * 6) + 1;
      changingLines = [randomLine];
      transHex = getTransformedHexagram(priHex, changingLines) || priHex;
    } else {
      const allLines = [1, 2, 3, 4, 5, 6];
      for (let i = allLines.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allLines[i], allLines[j]] = [allLines[j], allLines[i]];
      }
      changingLines = allLines.slice(0, numChanging).sort((a, b) => a - b);
      transHex = getTransformedHexagram(priHex, changingLines) || priHex;
    }

    if (priHex.number === transHex.number) {
      changingLines = [];
    }

    const isSameHex = priHex.number === transHex.number || changingLines.length === 0;

    const primaryCard: DynamicCardItem = {
      id: `thapla-primary-${priHex.number}`,
      type: "hexagram",
      hexNumber: priHex.number,
      symbol: priHex.symbol,
      hanzi: priHex.hanzi || priHex.name,
      name: `Quẻ Chủ: ${priHex.name}`,
      sub: `Bản Quái • Định vị bối cảnh (#${priHex.number})`,
      desc: `【Bản Quái: Định Vị Bối Cảnh】Thoán từ: "${priHex.judgment}" | Đại Tượng: "${priHex.image}" — ${priHex.overview || priHex.advice}`,
      img: isBo1Only64 ? `/decks/deck_bo_1/${priHex.number}.png` : `/assets/oss/${priHex.number}/${priHex.number}a.webp`,
      backImg: isBo1Only64 ? `/decks/deck_bo_1/back.jpg` : `/assets/oss/${priHex.number}/${priHex.number}b.webp`,
      positionLabel: "Quẻ Chủ (Bản Quái)",
      positionDesc: "Định vị hiện trạng và bức tranh nền tảng tổng quan",
      deckNumber: 1,
      slotIndex: 0,
    };

    const transformedCard: DynamicCardItem = {
      id: `thapla-transformed-${transHex.number}`,
      type: "hexagram",
      hexNumber: transHex.number,
      symbol: transHex.symbol,
      hanzi: transHex.hanzi || transHex.name,
      name: isSameHex ? `Quẻ Biến (Đồng Quẻ Chủ): ${transHex.name}` : `Quẻ Biến: ${transHex.name}`,
      sub: isSameHex ? `Biến Quái • Đồng Bản Quái (#${transHex.number})` : `Biến Quái • Định hướng tương lai (#${transHex.number})`,
      desc: `【Biến Quái: Định Hướng Tương Lai】Quái từ: "${transHex.judgment}" | Đại Tượng: "${transHex.image}" — ${transHex.overview || transHex.advice}`,
      img: isBo1Only64 ? `/decks/deck_bo_1/${transHex.number}.png` : `/assets/oss/${transHex.number}/${transHex.number}a.webp`,
      backImg: isBo1Only64 ? `/decks/deck_bo_1/back.jpg` : `/assets/oss/${transHex.number}/${transHex.number}b.webp`,
      positionLabel: isSameHex ? "Quẻ Biến (Đồng Quẻ Chủ)" : "Quẻ Biến (Biến Quái)",
      positionDesc: isSameHex ? "Quẻ Tĩnh: Quẻ biến giữ nguyên quẻ chủ, lấy tĩnh chế động" : "Định hướng xu thế phát triển và kết quả chuyển dịch",
      deckNumber: 2,
      slotIndex: 1,
    };

    if (isBo1Only64) {
      return [primaryCard, transformedCard];
    }

    const changingYaoCards: DynamicCardItem[] = [];
    if (!isSameHex) {
      changingLines.forEach((lineNum, cIdx) => {
        const isYangToYin = priHex.lines?.[lineNum - 1] === 1;
        const lineMeaning = priHex.lineMeanings?.find((m) => m.line === lineNum);
        const yaoName = lineMeaning?.name || `Hào ${lineNum}`;
        changingYaoCards.push({
          id: `thapla-yao-${priHex.number}-${lineNum}`,
          type: "yao",
          hexNumber: priHex.number,
          yaoNumber: lineNum,
          symbol: priHex.symbol,
          hanzi: yaoName,
          name: `Hào ${lineNum}: ${priHex.name} · ${yaoName}`,
          sub: `Hào Động • Lời khuyên then chốt (${isYangToYin ? "⚊ Dương ➔ ⚏ Âm" : "⚏ Âm ➔ ⚊ Dương"})`,
          desc: `【Hào Động: Lời Khuyên Then Chốt】Hào từ: "${lineMeaning?.text || ""}" — ${lineMeaning?.meaning || ""}${lineMeaning?.detailedExplanation ? ` | Biến số mấu chốt: ${lineMeaning.detailedExplanation}` : ""}`,
          img: `/assets/oss/${priHex.number}/${priHex.number}-${lineNum}a.webp`,
          backImg: `/assets/oss/${priHex.number}/${priHex.number}-${lineNum}b.webp`,
          positionLabel: `Hào Động: Hào ${lineNum}`,
          positionDesc: `Bước ngoặt biến dịch then chốt tại vị trí Hào ${lineNum}`,
          deckNumber: 3 + cIdx,
          slotIndex: 2 + cIdx,
        });
      });
    }

    return [primaryCard, transformedCard, ...changingYaoCards];
  }

  if (mode === "that_tinh") {
    return Array.from({ length: 7 }, (_, idx) => {
      const c = drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex);
      const pos = THAT_TINH_POSITIONS[idx];
      return {
        ...c,
        positionLabel: pos ? pos.label : `Lá ${idx + 1}`,
        positionDesc: pos ? pos.desc : "",
      };
    });
  }

  if (mode === "cuu_cung") {
    return Array.from({ length: 9 }, (_, idx) => {
      const c = drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex);
      const pos = NINE_PALACES_POSITIONS[idx];
      return {
        ...c,
        shortBadgeLabel: CUU_CUNG_SHORT_BADGES[idx] || (pos ? pos.name : `Lá ${idx + 1}`),
        positionLabel: pos ? `${pos.name} (${pos.subtitle})` : `Lá ${idx + 1}`,
        positionDesc: pos ? pos.description : "",
      };
    });
  }

  if (mode === "thap_tinh") {
    return Array.from({ length: 10 }, (_, idx) => {
      const c = drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex);
      const pos = THAP_TINH_POSITIONS[idx];
      return {
        ...c,
        positionLabel: pos ? pos.label : `Lá ${idx + 1}`,
        positionDesc: pos ? pos.desc : "",
      };
    });
  }

  if (mode === "thap_nhat") {
    return Array.from({ length: 11 }, (_, idx) => {
      const c = drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex);
      const pos = TEN_STARS_EXPANDED_POSITIONS[idx];
      return {
        ...c,
        positionLabel: pos ? pos.name : `Lá ${idx + 1}`,
        positionDesc: pos ? pos.description : "",
      };
    });
  }

  if (mode === "thap_nhi") {
    const menhBranch =
      customMenhBranch && customMenhBranch >= 1 && customMenhBranch <= 12
        ? customMenhBranch
        : rollRandomMenhBranch();
    const rawTwelve = Array.from({ length: 12 }, (_, idx) =>
      drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex)
    );
    return applyTwelveHousesToCards(rawTwelve, menhBranch);
  }

  if (mode === "khong_minh") {
    const rawThree = Array.from({ length: 3 }, (_, idx) =>
      drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex)
    );
    return applyKhongMinhToThreeCards(rawThree);
  }

  if (mode === "ngu_che") {
    const usedNguCheHex = new Set<number>();
    const rawThree: DynamicCardItem[] = Array.from({ length: 3 }, (_, idx) => {
      const pool = HEXAGRAMS.filter((h) => !usedNguCheHex.has(h.number));
      const source = pool.length > 0 ? pool : HEXAGRAMS;
      const hex = source[Math.floor(Math.random() * source.length)] || HEXAGRAMS[0];
      usedNguCheHex.add(hex.number);
      return {
        id: `deck${idx + 1}-nguche-${hex.number}`,
        type: "hexagram",
        hexNumber: hex.number,
        symbol: hex.symbol,
        hanzi: hex.upperTrigram && hex.lowerTrigram ? `${hex.upperTrigram}${hex.lowerTrigram}` : hex.name,
        name: hex.name,
        sub: hex.vietnameseName || `${hex.upperTrigram} trên ${hex.lowerTrigram}`,
        desc: hex.overview || hex.judgment || hex.image,
        img: isBo1Only64 ? `/decks/deck_bo_1/${hex.number}.png` : `/assets/oss/${hex.number}/${hex.number}a.webp`,
        backImg: isBo1Only64 ? `/decks/deck_bo_1/back.jpg` : `/assets/oss/${hex.number}/${hex.number}b.webp`,
        deckNumber: idx + 1,
        slotIndex: idx,
      };
    });
    const activeDice =
      customNguCheDice && customNguCheDice >= 1 && customNguCheDice <= 12
        ? customNguCheDice
        : rollRandomNguCheDice();
    return applyNguCheToThreeCards(rawThree, activeDice);
  }

  const count = mode === "1_single" ? 1 : mode === "1_to_2" ? 2 : mode === "1_to_3" ? 3 : 5;
  const positions =
    mode === "1_single"
      ? SINGLE_POSITIONS
      : mode === "1_to_2"
      ? AM_DUONG_POSITIONS
      : mode === "1_to_3"
      ? TAM_TAI_POSITIONS
      : NGU_HANH_POSITIONS;

  return Array.from({ length: count }, (_, idx) => {
    const c = drawRandomCardFromSeparateDeck(idx, deckId, usedBo1Hex);
    const pos = positions[idx];
    return {
      ...c,
      positionLabel: pos ? pos.label : `Lá ${idx + 1}`,
      positionDesc: pos ? pos.desc : "",
    };
  });
}

export const SPREAD_MODES: SpreadMode[] = [
  "that_tinh",
  "cuu_cung",
  "thap_tinh",
  "thap_nhat",
  "thap_nhi",
  "thap_la",
  "3_to_5",
  "khong_minh",
  "ngu_che",
  "1_to_3",
  "1_to_2",
  "1_single",
];

export const SPREAD_MODE_NAMES: Record<SpreadMode, string> = {
  "1_single": "Đơn Quẻ (1 Lá)",
  "1_to_2": "Trận Pháp Âm Dương (2 Lá)",
  "1_to_3": "Trận Pháp Tam Tài (3 Lá)",
  "khong_minh": "Quẻ Khổng Minh (3 Lá · Gia Cát Thần Toán)",
  "ngu_che": "Đoán Dịch Tinh Túy (3 Lá · Xí Ngầu 12 Mặt Cố Cung)",
  "3_to_5": "Trận Pháp Ngũ Hành (5 Lá)",
  "that_tinh": "Trận Pháp Thất Tinh (7 Lá)",
  "cuu_cung": "Trận Pháp Cửu Cung (9 Lá · Phi Tinh Lạc Thư)",
  "thap_tinh": "Trận Pháp Thập Tinh Celtic Cross (10 Lá)",
  "thap_nhat": "Trận Pháp Thập Tinh Mở Rộng (11 Lá)",
  "thap_nhi": "Trận Pháp Thập Nhị Cung (12 Lá · 12 Địa Chi)",
  "thap_la": "Tháp La Kinh Dịch (Bản Quái & Biến Quái)",
};

/* ─── Helper: Sao chép nội dung văn bản vào clipboard an toàn ─── */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.warn("navigator.clipboard.writeText failed:", err);
  }
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "-9999px";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error("Fallback execCommand failed:", err);
    return false;
  }
}

/* ─── Cache chứa dữ liệu bài viết chuyên sâu của các quẻ & hào đã tải ─── */
interface ExtractedArticleSection {
  title: string;
  text: string;
}

interface CardArticleData {
  url: string;
  sections: ExtractedArticleSection[];
}

const hexArticleCache = new Map<string, CardArticleData>();

function cleanHtmlToText(s: string): string {
  if (!s) return "";
  return s
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/h[1-6]>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+\n/g, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function fetchCardArticleSections(card: DynamicCardItem, lang: "vi" | "en" = "vi"): Promise<CardArticleData | null> {
  const slug = HEX_SLUGS[card.hexNumber] || `qiangua${card.hexNumber}`;
  const isYao = card.type === "yao" && card.yaoNumber && card.yaoNumber >= 1 && card.yaoNumber <= 6;
  const prefix = lang === "en" ? "/en/hexagram" : "/vi/hexagram";
  const path = isYao ? `${prefix}/${slug}/yao-${card.yaoNumber}/index.html` : `${prefix}/${slug}/index.html`;

  if (hexArticleCache.has(path)) {
    return hexArticleCache.get(path)!;
  }

  try {
    let res = await fetch(path);
    if (!res.ok) {
      const altPath = isYao ? `${prefix}/${slug}/yao-${card.yaoNumber}/` : `${prefix}/${slug}/`;
      res = await fetch(altPath);
    }
    if (!res.ok) return null;
    const html = await res.text();

    const mCol = html.match(/class=\"[^\"]*yilore-main-col[^\"]*\"/i);
    if (!mCol || mCol.index === undefined) return null;
    const start = mCol.index;
    const end = html.indexOf('<footer', start);
    const mainHtml = html.substring(start, end !== -1 ? end : undefined);

    const rawSections = [...mainHtml.matchAll(/<section[\s\S]*?<\/section>/gi)];
    const extracted: ExtractedArticleSection[] = [];

    for (const s of rawSections) {
      const sHtml = s[0];
      const mHeading = sHtml.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
      let title = mHeading ? mHeading[1].replace(/<[^>]+>/g, '').trim() : '';

      // Bỏ qua thanh điều hướng mục lục, gợi ý liên quan hay widget gieo quẻ
      if (!title || title.includes('Khám Phá Quẻ Liên Quan') || title.includes('Gieo Một Quẻ Dịch AI') || title.includes('Sản phẩm') || title.includes('Kho tri thức') || title.includes('Hỗ trợ')) {
        continue;
      }

      // Đối với 64 lá bài chính (Quẻ chính, không phải lá Hào động): bỏ phần nội dung 6 hào động
      if (!isYao && (sHtml.includes('id="yao-ci"') || title.includes('Giải Nghĩa Chi Tiết 6 Hào') || title.includes('Bộ Thẻ Bài Hào') || title.includes('Chi Tiết 6 Hào'))) {
        continue;
      }

      let text = cleanHtmlToText(sHtml);
      if (!isYao) {
        title = title.replace(/,\s*Hào Từ/gi, '');
        text = text
          .replace(/,\s*Hào Từ/gi, '')
          .replace(/,\s*trọn bộ ý nghĩa 6 hào\s*\([^)]*\)/gi, '');
      }
      if (text.length > 50) {
        extracted.push({ title, text });
      }
    }

    const canonicalUrl = `https://ichingtarot.com${isYao ? `${prefix}/${slug}/yao-${card.yaoNumber}/` : `${prefix}/${slug}/`}`;
    const result: CardArticleData = {
      url: canonicalUrl,
      sections: extracted,
    };

    hexArticleCache.set(path, result);
    return result;
  } catch (err) {
    console.warn("Could not fetch article sections for card:", path, err);
    return null;
  }
}

/* ─── Helper: Tính Quẻ Hỗ (Hỗ Quái từ Hào 2-3-4 làm Nội quái, Hào 3-4-5 làm Ngoại quái) ─── */
function getMutualHexagram(hex: (typeof HEXAGRAMS)[0]): (typeof HEXAGRAMS)[0] {
  if (!hex?.lines || hex.lines.length < 6) return hex;
  const mutualLines = [
    hex.lines[1],
    hex.lines[2],
    hex.lines[3],
    hex.lines[2],
    hex.lines[3],
    hex.lines[4],
  ];
  return findHexagramByLines(mutualLines);
}

/* ─── Helper: Trích xuất dòng cấu trúc Quẻ Hỗ (bẫy nội tại) & Quẻ Biến (khi là Lá Hào) ─── */
function buildHexStructuralTrapLines(
  hex: (typeof HEXAGRAMS)[0],
  activeYaoNumber?: number
): string[] {
  const out: string[] = [];
  const mutualHex = getMutualHexagram(hex);
  if (mutualHex) {
    out.push(
      `• Quẻ Hỗ (Hỗ Quái ẩn bên trong · Hào 2–5): #${mutualHex.number} ${mutualHex.name} (${mutualHex.hanzi || mutualHex.name}) [Thượng ${mutualHex.upperTrigram} • Hạ ${mutualHex.lowerTrigram} · ${mutualHex.omen}] -> Cơ chế / điểm nghẽn nội tại cần soi kỹ: ${mutualHex.overview || mutualHex.judgment}`
    );
  }
  if (activeYaoNumber && activeYaoNumber >= 1 && activeYaoNumber <= 6) {
    const transHex = getTransformedHexagram(hex, [activeYaoNumber]);
    if (transHex) {
      const wasYang = hex.lines?.[activeYaoNumber - 1] === 1;
      out.push(
        `• Quẻ Biến (khi Hào ${activeYaoNumber} chuyển ${wasYang ? "Dương -> Âm" : "Âm -> Dương"}): #${transHex.number} ${transHex.name} (${transHex.hanzi || transHex.name}) [Thượng ${transHex.upperTrigram} • Hạ ${transHex.lowerTrigram} · ${transHex.omen}] -> Hệ quả chuyển dịch / nguy cơ nếu lệch nhịp tại hào này: ${transHex.overview || transHex.judgment}`
      );
    }
  }
  return out;
}

/* ─── Helper: Định dạng thông tin tinh gọn chuẩn cấu trúc Dịch lý (chế độ cơ bản) ─── */
function formatBasicCardInfoVi(
  c: DynamicCardItem,
  posHeader?: string,
  extraBadge?: string
): string[] {
  const lines: string[] = [];
  if (posHeader) {
    lines.push(`▶ ${posHeader}${extraBadge ? ` ${extraBadge}` : ""}`);
  }
  const hex = HEXAGRAMS.find((h) => h.number === c.hexNumber);
  lines.push(`• Quẻ tượng & Tên lá bài: ${c.symbol} ${c.name}`);
  if (hex) {
    lines.push(
      `• Cấu trúc quẻ gốc: #${hex.number} ${hex.name} (${hex.hanzi || hex.name}) | Thượng [${hex.upperTrigram}] • Hạ [${hex.lowerTrigram}] | Ngũ hành: ${hex.element} | Khí số: ${hex.omen}`
    );
    lines.push(`• Thoán Từ (Quái Từ): "${hex.judgment}"`);
    lines.push(`• Đại Tượng Truyện: "${hex.image}"`);
    if (c.type === "yao" && c.yaoNumber) {
      const lm = hex.lineMeanings?.find((m) => m.line === c.yaoNumber);
      const isYang = hex.lines?.[c.yaoNumber - 1] === 1;
      lines.push(
        `• Hào vị trọng tâm: Hào thứ ${c.yaoNumber}/6 (${lm?.name || `Hào ${c.yaoNumber}`} · ${isYang ? "⚊ Dương" : "⚏ Âm"})`
      );
      if (lm?.text) lines.push(`• Hào Từ: "${lm.text}"`);
      if (lm?.meaning) lines.push(`• Ý nghĩa hào vị: ${lm.meaning}`);
    }
    lines.push(...buildHexStructuralTrapLines(hex, c.type === "yao" ? c.yaoNumber : undefined));
  }
  if (c.sub) lines.push(`• Ý nghĩa thẻ bài: ${c.sub}`);
  if (c.desc) lines.push(`• Lời giải cốt lõi: ${c.desc}`);
  return lines;
}

/* ─── Helper: Lấy toàn bộ thông tin chi tiết đầy đủ từ Hexagram cho lá bài (Quẻ hoặc Hào) ─── */
function formatCardFullInfoFromHexagram(
  c: DynamicCardItem,
  posHeader?: string,
  extraBadge?: string,
  articleData?: CardArticleData | null
): string[] {
  const lines: string[] = [];
  const hex = HEXAGRAMS.find((h) => h.number === c.hexNumber);

  if (posHeader) {
    lines.push(`▶ 【${posHeader}】${extraBadge ? ` ${extraBadge}` : ""}`);
  }

  if (!hex) {
    lines.push(`• Quẻ tượng: ${c.symbol} - ${c.name}`);
    lines.push(`• Ý nghĩa: ${c.sub}`);
    lines.push(`• Lời giải: ${c.desc}`);
    return lines;
  }

  // 1. Nếu là Lá Bài Hào (thuộc bộ 384 Hào Từ)
  if (c.type === "yao" && c.yaoNumber) {
    const lineNum = c.yaoNumber;
    const lineMeaning = hex.lineMeanings?.find((m) => m.line === lineNum);
    const isYang = hex.lines?.[lineNum - 1] === 1;
    const lineTypeStr = isYang ? "⚊ Hào Dương" : "⚏ Hào Âm";

    lines.push(`• Lá bài hào: ${c.name}`);
    lines.push(`• Vị trí: Hào thứ ${lineNum}/6 (${lineMeaning?.name || `Hào ${lineNum}`}) • Khí chất: ${lineTypeStr}`);
    if (lineMeaning?.text) {
      lines.push(`• Hào Từ (Lời Kinh): "${lineMeaning.text}"`);
    }
    if (lineMeaning?.meaning) {
      lines.push(`• Ý nghĩa cốt lõi: ${lineMeaning.meaning}`);
    }
    if (lineMeaning?.detailedExplanation) {
      lines.push(`• Luận giải chuyên sâu & Trọng tâm hành động: ${lineMeaning.detailedExplanation}`);
    }

    lines.push(`• Thuộc Quẻ gốc: #${hex.number} ${hex.name} (${hex.hanzi || hex.name}) [${hex.symbol}] - ${hex.vietnameseName || ""}`);
    lines.push(`• Cấu tạo quẻ gốc: Thượng quái [${hex.upperTrigram}] vi Thượng • Hạ quái [${hex.lowerTrigram}] vi Hạ | Ngũ hành: ${hex.element} | Khí số: ${hex.omen}`);
    lines.push(`• Cấu trúc 6 hào quẻ gốc (từ Hào 1 lên Hào 6): ${hex.lines.map((v, i) => `Hào ${i + 1}: ${v === 1 ? "⚊ Dương" : "⚏ Âm"}`).join(" | ")}`);
    lines.push(`• Thoán Từ (Quái Từ) quẻ gốc: "${hex.judgment}"`);
    lines.push(`• Đại Tượng Truyện quẻ gốc: "${hex.image}"`);
    lines.push(...buildHexStructuralTrapLines(hex, lineNum));
    if (hex.overview) lines.push(`• Tổng quan thời vận quẻ: ${hex.overview}`);
    if (hex.career) lines.push(`• Vận trình sự nghiệp: ${hex.career}`);
    if (hex.wealth) lines.push(`• Vận trình tài lộc: ${hex.wealth}`);
    if (hex.love) lines.push(`• Tình cảm nhân duyên: ${hex.love}`);
    if (hex.health) lines.push(`• Sức khỏe thể chất: ${hex.health}`);
    if (hex.advice) lines.push(`• Lời khuyên hành đạo: ${hex.advice}`);
  } else {
    // 2. Nếu là Lá Bài Quẻ (thuộc bộ 64 Quẻ chính — không kèm nội dung 6 hào động)
    lines.push(`• Lá bài quẻ: #${hex.number} - ${hex.name} (${hex.hanzi || hex.name}) [${hex.symbol}]`);
    if (hex.vietnameseName) lines.push(`• Tên thuần Việt: ${hex.vietnameseName}`);
    lines.push(`• Cấu tạo: Thượng quái [${hex.upperTrigram}] vi Thượng • Hạ quái [${hex.lowerTrigram}] vi Hạ | Ngũ hành: ${hex.element} | Khí số cát hung: ${hex.omen}`);
    lines.push(`• Cấu trúc 6 vạch âm dương (từ Hào 1 dưới lên Hào 6 trên): ${hex.lines.map((v, i) => `Hào ${i + 1}: ${v === 1 ? "⚊ Dương" : "⚏ Âm"}`).join(" | ")}`);
    lines.push(`• Thoán Từ (Quái Từ): "${hex.judgment}"`);
    lines.push(`• Đại Tượng Truyện: "${hex.image}"`);
    lines.push(...buildHexStructuralTrapLines(hex));
    if (hex.overview) lines.push(`• Tổng quan thời vận: ${hex.overview}`);
    if (hex.career) lines.push(`• Vận trình sự nghiệp: ${hex.career}`);
    if (hex.wealth) lines.push(`• Vận trình tài lộc: ${hex.wealth}`);
    if (hex.love) lines.push(`• Tình cảm nhân duyên: ${hex.love}`);
    if (hex.health) lines.push(`• Sức khỏe thể chất: ${hex.health}`);
    if (hex.advice) lines.push(`• Lời khuyên hành vi cốt lõi: ${hex.advice}`);
  }

  // 3. Toàn bộ thông tin bài viết chuyên sâu từ Bách khoa (Tổng quan, Cửu Nhị Luận Giải, Chiêm đoán, FAQ)
  if (articleData && articleData.sections && articleData.sections.length > 0) {
    const isYaoCard = c.type === "yao" && Boolean(c.yaoNumber);
    const filteredSections = isYaoCard
      ? articleData.sections
      : articleData.sections.filter(
          (sec) =>
            !sec.title.includes("Giải Nghĩa Chi Tiết 6 Hào") &&
            !sec.title.includes("Bộ Thẻ Bài Hào") &&
            !sec.title.includes("Chi Tiết 6 Hào")
        );
    if (filteredSections.length > 0) {
      lines.push("");
      lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      lines.push(`【BÁCH KHOA KINH DỊCH TOÀN THƯ (NGUỒN CHI TIẾT: ${articleData.url})】`);
      filteredSections.forEach((sec) => {
        lines.push("");
        lines.push(`◆ ${sec.title.toUpperCase()}:`);
        lines.push(sec.text);
      });
    }
  }

  return lines;
}

/* ─── Helper: Phân tích tâm niệm & câu hỏi của người dùng theo Dịch lý ─── */
type QuestionDomain = "career" | "wealth" | "love" | "health" | "general";

interface QuestionAnalysisResult {
  domain: QuestionDomain;
  domainLabel: string;
  cleanedQuestion: string;
  isQuestionEmpty: boolean;
}

function analyzeQuestionIntent(questionText?: string): QuestionAnalysisResult {
  const cleaned = (questionText || "").trim();
  if (!cleaned) {
    return {
      domain: "general",
      domainLabel: "Chiêm nghiệm tổng quan",
      cleanedQuestion: "",
      isQuestionEmpty: true,
    };
  }

  const qLower = cleaned.toLowerCase();

  const careerKeywords = [
    "việc", "công việc", "sự nghiệp", "công danh", "xin việc", "chuyển việc", "đổi việc", "nhảy việc",
    "phỏng vấn", "thăng chức", "thăng tiến", "sếp", "đồng nghiệp", "hợp tác", "dự án", "kinh doanh",
    "mở quán", "khởi nghiệp", "làm ăn", "công ty", "hợp đồng", "học", "thi", "thi cử", "đỗ", "trúng tuyển",
    "du học", "bằng cấp", "nghề", "nghỉ việc", "deal lương", "vị trí", "bổ nhiệm", "thăng quan", "tiến chức",
    "buôn bán", "đối tác", "khách hàng", "dự án mới", "thương vụ", "nghề nghiệp"
  ];

  const wealthKeywords = [
    "tiền", "tài chính", "tài lộc", "đầu tư", "chứng khoán", "cổ phiếu", "crypto", "coin", "bất động sản",
    "đất", "nhà đất", "mua nhà", "bán nhà", "mua đất", "bán đất", "nợ", "đòi nợ", "vay", "mượn", "lỗ", "lãi",
    "lợi nhuận", "thu nhập", "giàu", "tiết kiệm", "vốn", "kinh phí", "tiền bạc", "lương", "tài sản", "mua xe",
    "bán xe", "tiền nong", "phát tài", "chi tiêu", "doanh thu", "tiền về"
  ];

  const loveKeywords = [
    "tình", "yêu", "tình cảm", "tình duyên", "người yêu", "bạn gái", "bạn trai", "crush", "người ấy",
    "hôn nhân", "kết hôn", "cưới", "ly hôn", "chia tay", "quay lại", "tỏ tình", "thích", "gia đình", "vợ",
    "chồng", "con cái", "bố mẹ", "mẹ chồng", "nàng dâu", "mối quan hệ", "người thứ 3", "người thứ ba",
    "hẹn hò", "độc thân", "bồ", "bén duyên", "duyên số", "lấy vợ", "lấy chồng", "tình ái"
  ];

  const healthKeywords = [
    "sức khỏe", "bệnh", "khám", "mổ", "phẫu thuật", "thuốc", "tai nạn", "bình an", "thân thể", "ốm",
    "mệt mỏi", "stress", "tâm lý", "chữa bệnh", "hồi phục", "sống thọ", "tinh thần", "mất ngủ", "đau",
    "viện", "khỏe mạnh", "tai ương", "bệnh tật", "nguy kịch", "sinh con", "mang thai"
  ];

  let careerScore = 0;
  for (const kw of careerKeywords) {
    if (qLower.includes(kw)) careerScore += kw.length > 5 ? 2 : 1;
  }

  let wealthScore = 0;
  for (const kw of wealthKeywords) {
    if (qLower.includes(kw)) wealthScore += kw.length > 5 ? 2 : 1;
  }

  let loveScore = 0;
  for (const kw of loveKeywords) {
    if (qLower.includes(kw)) loveScore += kw.length > 5 ? 2 : 1;
  }

  let healthScore = 0;
  for (const kw of healthKeywords) {
    if (qLower.includes(kw)) healthScore += kw.length > 5 ? 2 : 1;
  }

  const maxScore = Math.max(careerScore, wealthScore, loveScore, healthScore);

  if (maxScore > 0) {
    if (maxScore === careerScore) return { domain: "career", domainLabel: "Sự nghiệp & Công việc", cleanedQuestion: cleaned, isQuestionEmpty: false };
    if (maxScore === wealthScore) return { domain: "wealth", domainLabel: "Tài chính & Tiền bạc", cleanedQuestion: cleaned, isQuestionEmpty: false };
    if (maxScore === loveScore) return { domain: "love", domainLabel: "Tình duyên & Gia đạo", cleanedQuestion: cleaned, isQuestionEmpty: false };
    if (maxScore === healthScore) return { domain: "health", domainLabel: "Sức khỏe & Thân tâm", cleanedQuestion: cleaned, isQuestionEmpty: false };
  }

  return { domain: "general", domainLabel: "Chiêm nghiệm tổng quan", cleanedQuestion: cleaned, isQuestionEmpty: false };
}

function getHexDomainInsight(hex: typeof HEXAGRAMS[0] | undefined, domain: QuestionDomain): string {
  if (!hex) return "";
  if (domain === "career" && hex.career) return hex.career;
  if (domain === "wealth" && hex.wealth) return hex.wealth;
  if (domain === "love" && hex.love) return hex.love;
  if (domain === "health" && hex.health) return hex.health;
  return hex.overview || "";
}

function getOmenOutlookText(omen?: string): string {
  if (!omen) return "Cục diện đang trong tiến trình biến dịch, cần tùy thời ứng biến.";
  if (omen.includes("Đại Cát")) return "Khí vận đại cát, thế sự hanh thông đón nhận cát lợi và thành quả lớn.";
  if (omen.includes("Cát") || omen.includes("Thứ Cát")) return "Khí vận cát tường, thuận buồm xuôi gió nếu hành sự đúng đạo.";
  if (omen.includes("Bình Hòa")) return "Khí vận bình hòa, cần giữ tâm định tĩnh, tích lũy nội lực chờ thời cơ chín muồi.";
  if (omen.includes("Đại Hung")) return "Khí vận gặp trở ngại lớn, hiểm nguy rình rập, tuyệt đối chớ nóng vội mạo hiểm.";
  if (omen.includes("Hung") || omen.includes("Thứ Hung")) return "Khí vận có phần trắc trở, cần cẩn trọng từng bước để hóa giải hung hại.";
  return "Cục diện đang biến dịch, cần tĩnh tâm quan sát thời cuộc.";
}

const EMPTY_QUESTION_REMINDER = "\n💡 Lời dặn: Hãy nhập câu hỏi/việc cần xem vào ô 'Nội dung tâm niệm / Câu hỏi' ở trên rồi nhấn lại '✨ Gợi ý từ quẻ' để nhận dự đoán luận giải trực diện cho việc cụ thể của bạn.";

/* ─── Helper: Sinh lời dự đoán tự động từ các lá bài trong trải trận (Tham khảo tâm niệm & câu hỏi) ─── */
function generateHexagramPrediction(
  cardsList: DynamicCardItem[],
  currentMode: SpreadMode,
  isCard2ReversedState: boolean = false,
  questionText?: string,
  extraOpts?: {
    isCard2AReversed?: boolean;
    isCard2BReversed?: boolean;
    menhBranchNumber?: number;
    nguCheDice?: number;
    nguCheTimestamp?: number;
  }
): string {
  if (!cardsList || cardsList.length === 0) return "";

  const analysis = analyzeQuestionIntent(questionText);
  const { domain, domainLabel, cleanedQuestion, isQuestionEmpty } = analysis;

  if (currentMode === "1_single") {
    const c = cardsList[0];
    if (!c) return "";
    const hex = HEXAGRAMS.find((h) => h.number === c.hexNumber);
    const omen = hex?.omen ? `[${hex.omen}] ` : "";

    if (isQuestionEmpty) {
      return `${c.symbol} ${c.name} ${omen}- ${c.sub}. Điềm báo: ${hex?.overview || c.desc}. Lời khuyên: ${hex?.advice || "Hành động thuận theo đạo Dịch để đón cát tránh hung."}${EMPTY_QUESTION_REMINDER}`;
    }

    const domainInsight = getHexDomainInsight(hex, domain);
    const omenOutlook = getOmenOutlookText(hex?.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Tượng quẻ: ${c.symbol} ${c.name} ${omen}- ${c.sub}.
• Chiêm đoán theo ${domainLabel}: ${domainInsight || hex?.overview || c.desc}
• Dự đoán viễn cảnh: Đối với việc bạn đang tâm niệm: ${omenOutlook}
• Phương châm hành động: ${hex?.advice || "Hành động thuận theo đạo Dịch, giữ vững chính đạo để đón cát tránh hung."}`;
  }

  if (currentMode === "1_to_2") {
    const c0 = cardsList[0];
    const c1 = cardsList[1];
    const hex0 = HEXAGRAMS.find((h) => h.number === c0?.hexNumber);
    const hex1 = HEXAGRAMS.find((h) => h.number === c1?.hexNumber);
    const omen0 = hex0?.omen ? `[${hex0.omen}] ` : "";
    const omen1 = hex1?.omen ? `[${hex1.omen}] ` : "";

    if (isQuestionEmpty) {
      return `Bản Thể: ${c0?.name} (${c0?.sub}) ➔ Ứng Dụng: ${c1?.name} (${c1?.sub}). Dự đoán: Cần lấy nội lực vững vàng từ ${c0?.name} để linh hoạt ứng biến thích hợp với ngoại cảnh ${c1?.name}. Lời khuyên: ${hex1?.advice || "Tùy thời tiến thoái."}${EMPTY_QUESTION_REMINDER}`;
    }

    const insight0 = getHexDomainInsight(hex0, domain);
    const insight1 = getHexDomainInsight(hex1, domain);
    const omenOutlook = getOmenOutlookText(hex1?.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Chuyển biến Dịch lý: Bản Thể: ${c0?.name} ${omen0}(${c0?.sub}) ➔ Ứng Dụng: ${c1?.name} ${omen1}(${c1?.sub}).
• Chiêm đoán theo ${domainLabel}:
  - Khởi điểm (${c0?.name}): ${insight0 || c0?.desc}
  - Chuyển biến (${c1?.name}): ${insight1 || c1?.desc}
• Dự đoán kết quả: Về việc bạn đang hỏi, cục diện chuyển dịch từ ${c0?.name} sang ${c1?.name}. ${omenOutlook} Cần lấy nội lực vững vàng từ ${c0?.name} để linh hoạt thích ứng với bối cảnh mới ${c1?.name}.
• Phương châm hành động: ${hex1?.advice || hex0?.advice || "Thuận theo lẽ biến dịch, tùy thời tiến thoái hợp lý."}`;
  }

  if (currentMode === "1_to_3") {
    const c0 = cardsList[0];
    const c1 = cardsList[1];
    const c2 = cardsList[2];
    const hex0 = HEXAGRAMS.find((h) => h.number === c0?.hexNumber);
    const hex1 = HEXAGRAMS.find((h) => h.number === c1?.hexNumber);
    const hex2 = HEXAGRAMS.find((h) => h.number === c2?.hexNumber);
    const omen2 = hex2?.omen ? `[${hex2.omen}] ` : "";

    if (isQuestionEmpty) {
      return `Thiên thời: ${c0?.name} | Hiện tại: ${c1?.name} ➔ Tương lai: ${c2?.name} (${c2?.sub}). Dự đoán: ${c2?.desc || "Cần chủ động nắm bắt cơ hội để kiến tạo thành tựu."}${EMPTY_QUESTION_REMINDER}`;
    }

    const insight1 = getHexDomainInsight(hex1, domain);
    const insight2 = getHexDomainInsight(hex2, domain);
    const omenOutlook = getOmenOutlookText(hex2?.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Tiến trình thời gian: Quá khứ / Thiên thời: ${c0?.name} ➔ Hiện tại: ${c1?.name} ➔ Tương lai: ${c2?.name} ${omen2}(${c2?.sub}).
• Chiêm đoán theo ${domainLabel}:
  - Hiện trạng (${c1?.name}): ${insight1 || c1?.desc}
  - Tương lai (${c2?.name}): ${insight2 || c2?.desc}
• Dự đoán viễn cảnh: Chiêm nghiệm việc "${cleanedQuestion}", diễn biến sắp tới định hình theo thế ${c2?.name}. ${omenOutlook}
• Phương châm hành động: ${hex2?.advice || hex1?.advice || "Chủ động nắm bắt thời cơ để kiến tạo thành tựu như ý."}`;
  }

  if (currentMode === "khong_minh") {
    const c2 = cardsList[2] || cardsList[cardsList.length - 1];
    const hex2 = HEXAGRAMS.find((h) => h.number === c2?.hexNumber) || HEXAGRAMS[0];
    const activeLine = c2?.khongMinhLine || c2?.yaoNumber || 2;
    const isFromMain64 = c2?.khongMinhFromMain64 ?? (c2?.type === "hexagram");
    const kmBridge = getKhongMinhForHexagram(hex2.number);
    const kmLine = kmBridge?.lines?.[activeLine - 1];
    const oracleNum = c2?.khongMinhOracleNum || kmLine?.oracleNum || (hex2.number - 1) * 6 + activeLine;
    const lineMeaning = hex2.lineMeanings?.find((m) => m.line === activeLine);
    const lineName = lineMeaning?.name || kmLine?.lineName || `Hào ${activeLine}`;
    const sourceTag = isFromMain64
      ? `Bốc trúng 64 Lá Chính ➔ Random động Hào ${activeLine} (${lineName})`
      : `Bộ 384 Lá Hào ➔ Hào ${activeLine} (${lineName})`;
    const kmFull = formatKhongMinhKinhDich(hex2, activeLine, sourceTag);
    const isHung = kmFull.oracleBlock.isHung;
    const actionRuleSummary = isHung
      ? `Quẻ Khổng Minh #${oracleNum} là HUNG (${kmFull.oracleBlock.oracleType}) ➔ Hành động NGƯỢC LẠI với hướng tiến hành thuận thông thường của Kinh Dịch: ${kmFull.oracleBlock.doList} (${kmFull.oracleBlock.avoidList})`
      : `Quẻ Khổng Minh #${oracleNum} là CÁT (${kmFull.oracleBlock.oracleType}) ➔ Làm THEO lời khuyên hành động của Kinh Dịch: ${kmFull.oracleBlock.doList} (Tránh: ${kmFull.oracleBlock.avoidList})`;

    if (isQuestionEmpty) {
      return `★ Quẻ Khổng Minh #${oracleNum} (${kmFull.oracleBlock.oracleType} · Lá 3): ${hex2.name} · Động Hào ${activeLine} (${sourceTag}). Xăm từ: "${kmLine?.oracleText || ""}". ⚡ Chỉ dẫn: ${actionRuleSummary}.${EMPTY_QUESTION_REMINDER}`;
    }

    const insight2 = getHexDomainInsight(hex2, domain);
    const omenOutlook = getOmenOutlookText(hex2.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• ★ Quẻ Khổng Minh #${oracleNum} (${kmFull.oracleBlock.oracleType} · Lá 3): ${hex2.name} · Động Hào ${activeLine} (${lineName}) [${sourceTag}].
• Xăm Khổng Minh Thần Toán #${oracleNum}: "${kmLine?.oracleText || ""}" — ${kmFull.oracleBlock.poemMeaning}
• Chiêm đoán theo ${domainLabel}: ${insight2 || lineMeaning?.meaning || c2?.desc}
• Dự đoán viễn cảnh: ${omenOutlook}
• ⚡ Phương châm hành động (Khi Quẻ Khổng Minh Cát thì làm theo lời khuyên Kinh Dịch, khi Hung thì làm ngược lại lời khuyên Kinh Dịch): ${actionRuleSummary}`;
  }

  if (currentMode === "ngu_che") {
    const c0 = cardsList[0];
    const c1 = cardsList[1];
    const c2 = cardsList[2] || cardsList[cardsList.length - 1];
    const hex2 = HEXAGRAMS.find((h) => h.number === c2?.hexNumber) || HEXAGRAMS[0];
    const activeDice = extraOpts?.nguCheDice || c2?.nguCheDice || 9;
    const diceItem = NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === activeDice) || NGU_CHE_DICE_ITEMS[8];
    const { dayStem } = getTodayNguCheDayMeta();
    const activeLine = activeDice >= 1 && activeDice <= 6 ? activeDice : undefined;
    const lineMeaning = activeLine ? hex2.lineMeanings?.find((m) => m.line === activeLine) : undefined;
    const omen2 = hex2.omen ? `[${hex2.omen}] ` : "";

    if (isQuestionEmpty) {
      return `★ Đoán Dịch Tinh Túy (Lá 3 Quẻ Chủ: #${hex2.number} ${hex2.name} ${omen2}| Thiên: ${c0?.name || ""} · Địa: ${c1?.name || ""}) · Xí ngầu 12 mặt: Mặt #${activeDice}/12 (${diceItem.titleVi}) · Ca đoán ${dayStem.titleVi}. Chỉ dẫn: ${lineMeaning?.meaning || hex2.advice || hex2.overview}.${EMPTY_QUESTION_REMINDER}`;
    }

    const insight2 = getHexDomainInsight(hex2, domain);
    const omenOutlook = getOmenOutlookText(hex2.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• ★ Đoán Dịch Tinh Túy (Tam Tài: Thiên ${c0?.name || ""} · Địa ${c1?.name || ""} ➔ Nhân Hòa Quẻ Chủ #${hex2.number} ${hex2.name} ${omen2}):
  - Xí Ngầu 12 Mặt Cố Cung: Mặt #${activeDice}/12 — ${diceItem.titleVi} (${diceItem.titleHan}): ${diceItem.description}
  - Ca Đoán Thiên Can Ngày: ${dayStem.titleVi} (${dayStem.titleHan})
• Chiêm đoán theo ${domainLabel}: ${insight2 || lineMeaning?.meaning || hex2.overview}
• Dự đoán viễn cảnh: ${omenOutlook}
• Phương châm hành động: ${lineMeaning?.detailedExplanation || hex2.advice || "Thuận theo tượng họa & thi đoán Ngự Chế, giữ tâm trung chính để đón cát tránh hung."}`;
  }

  if (currentMode === "3_to_5") {
    const cPri = cardsList[2] || cardsList[0];
    const cRes = cardsList[4] || cardsList[cardsList.length - 1];
    const hexPri = HEXAGRAMS.find((h) => h.number === cPri?.hexNumber);
    const hexRes = HEXAGRAMS.find((h) => h.number === cRes?.hexNumber);
    const omenRes = hexRes?.omen ? `[${hexRes.omen}] ` : "";
    const allFiveLines = cardsList
      .map((c, idx) => {
        const pos = NGU_HANH_POSITIONS[idx]?.label || c.positionLabel || `Lá ${idx + 1}`;
        const h = HEXAGRAMS.find((x) => x.number === c?.hexNumber);
        const brief = getHexDomainInsight(h, domain) || c?.desc || c?.sub || "";
        return `  - Lá ${idx + 1} (${pos} · ${c?.name}): ${brief}`;
      })
      .join("\n");

    if (isQuestionEmpty) {
      return `Ngũ Hành 5 Lá: ${cardsList.map((c, i) => `Lá ${i + 1}: ${c?.name}`).join(" ➔ ")}. Dự đoán: Vượt qua thử thách chuyển dịch để đạt lối thoát hanh thông.\n${allFiveLines}${EMPTY_QUESTION_REMINDER}`;
    }

    const insightPri = getHexDomainInsight(hexPri, domain);
    const insightRes = getHexDomainInsight(hexRes, domain);
    const omenOutlook = getOmenOutlookText(hexRes?.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Ngũ Hành chuyển hóa (Đủ 5 lá): ${cardsList.map((c, i) => `Lá ${i + 1}: ${c?.name}`).join(" ➔ ")} ${omenRes}.
• Luận giải chi tiết đủ 5 lá theo ${domainLabel}:
${allFiveLines}
• Trọng tâm chuyển hóa: Khởi từ ${cPri?.name} (${insightPri || cPri?.desc}), hội tụ tại ${cRes?.name} (${insightRes || cRes?.desc}).
• Dự đoán kết quả: Về sự việc này: ${omenOutlook}
• Phương châm hành động: ${hexRes?.advice || "Giữ vững sơ tâm, biến chuyển linh hoạt theo thời cuộc."}`;
  }

  if (currentMode === "that_tinh") {
    const cur = cardsList[1];
    const adv = cardsList[3];
    const res = cardsList[4];
    const hexAdv = HEXAGRAMS.find((h) => h.number === adv?.hexNumber);
    const hexRes = HEXAGRAMS.find((h) => h.number === res?.hexNumber);
    const omenRes = hexRes?.omen ? `[${hexRes.omen}] ` : "";
    const allSevenLines = cardsList
      .map((c, idx) => {
        const pos = THAT_TINH_POSITIONS[idx]?.label || c.positionLabel || `Lá ${idx + 1}`;
        const h = HEXAGRAMS.find((x) => x.number === c?.hexNumber);
        const brief = getHexDomainInsight(h, domain) || c?.desc || c?.sub || "";
        return `  - Lá ${idx + 1} (${pos} · ${c?.name}): ${brief}`;
      })
      .join("\n");

    if (isQuestionEmpty) {
      return `Thất Tinh 7 Lá: Hiện tại: ${cur?.name} | Lời khuyên: ${adv?.name} | Kết quả: ${res?.name}.\n${allSevenLines}${EMPTY_QUESTION_REMINDER}`;
    }

    const omenOutlook = getOmenOutlookText(hexRes?.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Thất Tinh Bắc Đẩu (Đủ 7 lá): Hiện tại: ${cur?.name} ➔ Lá Sách Lược: ${adv?.name} ➔ Kết quả: ${res?.name} ${omenRes}(${res?.sub}).
• Luận giải chi tiết đủ 7 lá theo ${domainLabel}:
${allSevenLines}
• Dự đoán & Sách lược: Về tâm niệm "${cleanedQuestion}": Chìa khóa hóa giải và bứt phá nằm ở Lá Gợi Ý ${adv?.name}. Nếu hành động chuẩn xác theo minh triết "${hexAdv?.advice || adv?.sub}" thì kết quả ${res?.name} sẽ: ${omenOutlook}
• Phương châm hành động: Hành động theo minh triết ${adv?.name} để đón cát tránh hung, đạt được kết quả như ý.`;
  }

  if (currentMode === "cuu_cung") {
    const trungCung = cardsList[0];
    const canTayBac = cardsList[1];
    const lyChinhNam = cardsList[4];
    const khamChinhBac = cardsList[5];
    const tonDongNam = cardsList[8];
    const hexTrung = HEXAGRAMS.find((h) => h.number === trungCung?.hexNumber);
    const omenTrung = hexTrung?.omen ? `[${hexTrung.omen}] ` : "";
    const allNineLines = cardsList
      .map((c, idx) => {
        const pos = NINE_PALACES_POSITIONS[idx];
        const posTitle = pos ? `${pos.name} · ${pos.subtitle}` : c?.positionLabel || `Lá ${idx + 1}`;
        const h = HEXAGRAMS.find((x) => x.number === c?.hexNumber);
        const brief = getHexDomainInsight(h, domain) || c?.desc || c?.sub || "";
        return `  - ${posTitle} (${c?.name}): ${brief}`;
      })
      .join("\n");

    if (isQuestionEmpty) {
      return `Trận Cửu Cung 9 Lá (Phi Tinh Lạc Thư): ★ Trung Cung (Cung 5): ${trungCung?.name} | Quý Nhân Càn 6: ${canTayBac?.name} | Danh Trí Ly 9: ${lyChinhNam?.name} | Tiềm Năng Khảm 1: ${khamChinhBac?.name} | Hòa Hợp Tốn 4: ${tonDongNam?.name}.\n${allNineLines}${EMPTY_QUESTION_REMINDER}`;
    }

    const omenOutlook = getOmenOutlookText(hexTrung?.omen);
    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Cửu Cung Phi Tinh Lạc Thư (Đủ 9 lá · ★ Trung Cung làm Trục Tâm thống lĩnh 8 phương Bát Quái):
  ★ Trung Cung (Cung 5): ${trungCung?.name} ${omenTrung}| Quý Nhân (Càn 6): ${canTayBac?.name} | Danh Trí (Ly 9): ${lyChinhNam?.name} | Tiềm Năng (Khảm 1): ${khamChinhBac?.name} | Văn Xương Hòa Hợp (Tốn 4): ${tonDongNam?.name}.
• Luận giải chi tiết 9 Cung Lạc Thư theo ${domainLabel}:
${allNineLines}
• Dự đoán viễn cảnh: Soi chiếu từ ★ Trung Cung (${trungCung?.name}) lan tỏa 8 phương Hậu Thiên Bát Quái: ${omenOutlook}
• Phương châm hành động: ${hexTrung?.advice || "Giữ vững trục tâm Trung Cung, thuận theo vận khí Cửu Cung Phi Tinh để đón lành tránh dữ."}`;
  }

  if (currentMode === "thap_tinh") {
    const s0 = cardsList[0];
    const s1 = cardsList[1];
    const s8 = cardsList[8] || cardsList[cardsList.length - 2];
    const s9 = cardsList[9] || cardsList[cardsList.length - 1];
    const card2Effect = isCard2ReversedState ? "Trở ngại rào cản" : "Trợ lực tương sinh";
    const hexS8 = HEXAGRAMS.find((h) => h.number === s8?.hexNumber);
    const hexS9 = HEXAGRAMS.find((h) => h.number === s9?.hexNumber);
    const omenS8 = hexS8?.omen ? `[${hexS8.omen}] ` : "";
    const allTenLines = cardsList
      .map((c, idx) => {
        const basePos = THAP_TINH_POSITIONS[idx]?.label || c.positionLabel || `Lá ${idx + 1}`;
        const pos = idx === 1 ? `2. ${card2Effect}` : basePos;
        const h = HEXAGRAMS.find((x) => x.number === c?.hexNumber);
        const brief = getHexDomainInsight(h, domain) || c?.desc || c?.sub || "";
        return `  - Lá ${idx + 1} (${pos} · ${c?.name}): ${brief}`;
      })
      .join("\n");

    if (isQuestionEmpty) {
      return `Thập Tinh 10 Lá: Tâm điểm: ${s0?.name} | Lực tác động: ${s1?.name} (${card2Effect}) | Kết quả: ${s8?.name} | Chỉ dẫn: ${s9?.name}.\n${allTenLines}${EMPTY_QUESTION_REMINDER}`;
    }

    const omenOutlook = getOmenOutlookText(hexS8?.omen);

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Cục diện Thập Tinh (Đủ 10 lá): Tâm điểm: ${s0?.name} | Lực tác động: ${s1?.name} (${card2Effect}) ➔ Kết quả: ${s8?.name} ${omenS8}(${s8?.sub}) | Chỉ dẫn: ${s9?.name}.
• Luận giải chi tiết đủ 10 lá theo ${domainLabel}:
${allTenLines}
• Dự đoán viễn cảnh: Đối với vấn đề "${cleanedQuestion}": ${omenOutlook}
• Chỉ dẫn then chốt: ${hexS9?.advice || s9?.desc || "Thấu suốt bản chất biến dịch, hành xử cẩn trọng vững vàng."}`;
  }

  if (currentMode === "thap_nhat") {
    const s0 = cardsList[0];
    const s2A = cardsList[1];
    const s2B = cardsList[2];
    const s9 = cardsList[9] || cardsList[cardsList.length - 2];
    const s10 = cardsList[10] || cardsList[cardsList.length - 1];
    const rev2A = Boolean(extraOpts?.isCard2AReversed);
    const rev2B = Boolean(extraOpts?.isCard2BReversed);
    const eff2A = rev2A ? "Trở ngại 2A" : "Hỗ trợ 2A";
    const eff2B = rev2B ? "Trở ngại 2B" : "Hỗ trợ 2B";
    const hexS9 = HEXAGRAMS.find((h) => h.number === s9?.hexNumber);
    const hexS10 = HEXAGRAMS.find((h) => h.number === s10?.hexNumber);
    const omenS9 = hexS9?.omen ? `[${hexS9.omen}] ` : "";
    const allElevenLines = cardsList
      .map((c, idx) => {
        const basePos = TEN_STARS_EXPANDED_POSITIONS[idx]?.name || c.positionLabel || `Lá ${idx + 1}`;
        const pos = idx === 1 ? `2A. ${eff2A}` : idx === 2 ? `2B. ${eff2B}` : basePos;
        const h = HEXAGRAMS.find((x) => x.number === c?.hexNumber);
        const brief = getHexDomainInsight(h, domain) || c?.desc || c?.sub || "";
        return `  - Lá ${idx + 1} (${pos} · ${c?.name}): ${brief}`;
      })
      .join("\n");

    if (isQuestionEmpty) {
      return `Thập Tinh Mở Rộng 11 Lá: Tâm điểm: ${s0?.name} | 2A: ${s2A?.name} (${eff2A}) & 2B: ${s2B?.name} (${eff2B}) | Kết quả: ${s9?.name} | Khuyên bảo: ${s10?.name}.\n${allElevenLines}${EMPTY_QUESTION_REMINDER}`;
    }

    const omenOutlook = getOmenOutlookText(hexS9?.omen);
    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Cục diện Thập Tinh Mở Rộng (Đủ 11 lá): Tâm điểm: ${s0?.name} | Tác nhân kép: 2A ${s2A?.name} (${eff2A}) & 2B ${s2B?.name} (${eff2B}) ➔ Kết quả: ${s9?.name} ${omenS9}(${s9?.sub}) | Khuyên bảo: ${s10?.name}.
• Luận giải chi tiết đủ 11 lá theo ${domainLabel}:
${allElevenLines}
• Dự đoán viễn cảnh: Đối với vấn đề "${cleanedQuestion}": ${omenOutlook}
• Chỉ dẫn then chốt: ${hexS10?.advice || s10?.desc || "Hài hòa hai nhánh lực 2A & 2B, giữ tâm trung chính."}`;
  }

  if (currentMode === "thap_nhi") {
    const detectedMenhCard = cardsList.find((c) => c.isMenhCung);
    const menhBranchNum =
      extraOpts?.menhBranchNumber ||
      detectedMenhCard?.branchNumber ||
      3;
    const menhBranchObj =
      TWELVE_BRANCHES_DATA.find((b) => b.number === menhBranchNum) || TWELVE_BRANCHES_DATA[2];
    const menhCard = cardsList[menhBranchObj.number - 1] || cardsList[0];
    const quanLocIdx = ((menhBranchObj.number - 1 + 4) % 12);
    const taiBachIdx = ((menhBranchObj.number - 1 + 8) % 12);
    const phuTheIdx = ((menhBranchObj.number - 1 + 10) % 12);
    const quanCard = cardsList[quanLocIdx];
    const taiCard = cardsList[taiBachIdx];
    const phuTheCard = cardsList[phuTheIdx];
    const hexMenh = HEXAGRAMS.find((h) => h.number === menhCard?.hexNumber);
    const omenMenh = hexMenh?.omen ? `[${hexMenh.omen}] ` : "";

    const allTwelveLines = cardsList
      .map((c, idx) => {
        const branch = TWELVE_BRANCHES_DATA[idx] || TWELVE_BRANCHES_DATA[0];
        const house = getHouseForBranch(branch.number, menhBranchObj.number, false);
        const h = HEXAGRAMS.find((x) => x.number === c?.hexNumber);
        const brief = getHexDomainInsight(h, domain) || c?.desc || c?.sub || "";
        const prefix = branch.number === menhBranchObj.number ? "★ " : "";
        return `  - Chi ${branch.name} (${prefix}${house.name} · ${c?.name}): ${brief}`;
      })
      .join("\n");

    if (isQuestionEmpty) {
      return `Thập Nhị Cung 12 Lá (★ Cung Mệnh an ngẫu nhiên tại Chi ${menhBranchObj.name}): Bản Mệnh: ${menhCard?.name} | Quan Lộc: ${quanCard?.name} | Tài Bạch: ${taiCard?.name} | Phu Thê: ${phuTheCard?.name}.\n${allTwelveLines}${EMPTY_QUESTION_REMINDER}`;
    }

    const omenOutlook = getOmenOutlookText(hexMenh?.omen);
    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Thập Nhị Cung Tử Vi × Chu Dịch (Đủ 12 lá · ★ Cung Mệnh tự động an tại Địa Chi ${menhBranchObj.name}):
  Bản Mệnh: ${menhCard?.name} ${omenMenh}| Quan Lộc: ${quanCard?.name} | Tài Bạch: ${taiCard?.name} | Phu Thê: ${phuTheCard?.name}.
• Luận giải chi tiết 12 Cung theo ${domainLabel}:
${allTwelveLines}
• Dự đoán viễn cảnh: Soi chiếu từ ★ Cung Mệnh tại Chi ${menhBranchObj.name} (${menhCard?.name}): ${omenOutlook}
• Phương châm hành động: ${hexMenh?.advice || "Thuận theo khí vận 12 cung Địa Chi, giữ tâm sáng suốt để chuyển hóa cát tường."}`;
  }

  if (currentMode === "thap_la") {
    const pri = cardsList[0];
    const trans = cardsList[1];
    const isSameHex = pri?.hexNumber !== undefined && trans?.hexNumber !== undefined && pri.hexNumber === trans.hexNumber;
    const yaos = isSameHex ? [] : cardsList.slice(2).filter((c) => !c.id.endsWith("-tinh"));
    const transHex = HEXAGRAMS.find((h) => h.number === trans?.hexNumber);
    const priHex = HEXAGRAMS.find((h) => h.number === pri?.hexNumber);
    const omenTrans = transHex?.omen ? `[${transHex.omen}] ` : "";
    const yaoText = yaos.length > 0 ? yaos.map((y) => y.name).join(", ") : "";

    if (isQuestionEmpty) {
      if (yaos.length === 0) {
        return `Bản Quái: ${pri?.name} ➔ Biến Quái: ${trans?.name} (Quẻ Tĩnh • Không có hào động). Dự đoán: Quẻ Chủ và Quẻ Biến cùng 1 quẻ, cục diện kiên định bất biến (${transHex?.overview || trans?.sub}).${EMPTY_QUESTION_REMINDER}`;
      }
      return `Bản Quái: ${pri?.name} ➔ Hào Động: ${yaoText} ➔ Biến Quái: ${trans?.name}. Dự đoán: Khởi đầu từ bối cảnh ${pri?.name}, sau khi chuyển biến tại các hào động, tương lai chuyển hóa viên mãn về ${trans?.name} (${transHex?.overview || trans?.sub}).${EMPTY_QUESTION_REMINDER}`;
    }

    const insightTrans = getHexDomainInsight(transHex, domain);
    const omenOutlook = getOmenOutlookText(transHex?.omen);

    if (yaos.length === 0) {
      return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Mai Hoa Dịch Số: Bản Quái: ${pri?.name} ➔ Biến Quái: ${trans?.name} ${omenTrans}(Quẻ Tĩnh • Không có hào động).
• Chiêm đoán theo ${domainLabel}: Quẻ Chủ và Quẻ Biến cùng 1 quẻ (${pri?.name}), không phát sinh hào động (${insightTrans || trans?.sub}).
• Dự đoán viễn cảnh: Về việc bạn đang tâm niệm: ${omenOutlook}
• Phương châm hành động: ${transHex?.advice || priHex?.advice || "Giữ vững tâm tĩnh, dĩ bất biến ứng vạn biến để đón nhận thành quả viên mãn."}`;
    }

    return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Mai Hoa Dịch Số: Bản Quái: ${pri?.name} ➔ Hào Động: ${yaoText} ➔ Biến Quái: ${trans?.name} ${omenTrans}.
• Chiêm đoán theo ${domainLabel}: Khởi phát từ bối cảnh ${pri?.name}. Điểm mấu chốt nằm ở sự chuyển động của các hào [${yaoText}], định hình chuyển hóa về ${trans?.name} (${insightTrans || trans?.sub}).
• Dự đoán viễn cảnh: Về việc bạn đang tâm niệm: ${omenOutlook}
• Phương châm hành động: ${transHex?.advice || priHex?.advice || "Thuận theo hào động, tùy thời ứng biến để đón nhận thành quả viên mãn."}`;
  }

  const cFirst = cardsList[0];
  const cLast = cardsList[cardsList.length - 1];
  const hexLast = HEXAGRAMS.find((h) => h.number === cLast?.hexNumber);
  const omenLast = hexLast?.omen ? `[${hexLast.omen}] ` : "";

  if (isQuestionEmpty) {
    return `Khởi đầu: ${cFirst?.name} (${cFirst?.sub}) ➔ Kết quả: ${cLast?.name} (${cLast?.sub}). Lời khuyên: Giữ vững chính đạo để thành tựu như ý.${EMPTY_QUESTION_REMINDER}`;
  }

  const insightLast = getHexDomainInsight(hexLast, domain);
  const omenOutlook = getOmenOutlookText(hexLast?.omen);

  return `🕊️ Tâm niệm / Câu hỏi: "${cleanedQuestion}"
• Diễn biến trải bài: Khởi đầu: ${cFirst?.name} (${cFirst?.sub}) ➔ Kết quả: ${cLast?.name} ${omenLast}(${cLast?.sub}).
• Chiêm đoán theo ${domainLabel}: Đích đến của tiến trình thể hiện tại ${cLast?.name} (${insightLast || cLast?.desc}).
• Dự đoán kết quả: Đối với việc "${cleanedQuestion}": ${omenOutlook}
• Phương châm hành động: ${hexLast?.advice || "Giữ vững chính đạo, kiên tâm hành sự để vạn sự hanh thông."}`;
}


/* ─── Helper: Khối khảo sát bối cảnh thực địa (Quan dân thiết giáo) cho Prompt ─── */
function buildContextSurveyHeaderVi(
  cleanedQuestion?: string,
  cleanedPrediction?: string,
  cleanedAnswer?: string
): string[] {
  const out: string[] = [];
  out.push(`【KHẢO SÁT BỐI CẢNH THỰC ĐỊA & CÂU HỎI TÂM NIỆM · QUAN DÂN THIẾT GIÁO】:`);
  if (cleanedQuestion) {
    if (isStructuredQuestion(cleanedQuestion)) {
      const parts = parseStructuredQuestion(cleanedQuestion);
      out.push(`• Trạng thái bối cảnh: Đã khai báo 4 tọa độ Hương Án Tâm Niệm để khóa Dụng Thần`);
      if (parts.initialQuestion.trim()) {
        out.push(`  1. Tâm niệm câu hỏi ban đầu: ${parts.initialQuestion.trim()}`);
      }
      out.push(`  2. Nghề nghiệp / Vị thế & Mối quan hệ hiện tại: ${parts.currentPosition.trim() || "(Chưa nêu chi tiết)"}`);
      out.push(`  3. Quyết định đang kẹt / Phương án cân nhắc: ${parts.optionsConsidered.trim() || "(Chưa nêu chi tiết)"}`);
      out.push(`  4. Giới hạn nguồn lực cứng & Khung thời gian: ${parts.hardConstraints.trim() || "(Chưa nêu chi tiết)"}`);
    } else {
      out.push(`• Tâm niệm câu hỏi ban đầu: "${cleanedQuestion}"`);
      out.push(
        `• Lưu ý thực địa: Người hỏi mới nêu câu hỏi ngắn, chưa tách đủ 4 bước (tâm niệm câu hỏi ban đầu, nghề nghiệp/vị thế hoặc mối quan hệ hiện tại, các phương án cụ thể đang kẹt, giới hạn nguồn lực & thời hạn). Hãy trả lời trực diện câu hỏi trên, nêu rõ giả định thực tế đang dùng và gợi mở ngắn gọn các ý thực địa còn thiếu ở cuối bài nếu cần khóa sâu hơn.`
      );
    }
  } else {
    out.push(`• Trạng thái bối cảnh: Người hỏi chưa nhập câu hỏi và hoàn cảnh thực tế.`);
    out.push(
      `• Quy tắc bắt buộc: Không viết bài đọc dài chung chung tách rời đời thực. Hãy giải mã ngắn gọn cấu trúc năng lượng của quẻ bài hiện tại, sau đó hỏi ngay 4 ý khảo sát ngắn gọn (1. Câu hỏi tâm niệm ban đầu; 2. Nghề nghiệp/vị thế hoặc mối quan hệ cha con, họ hàng, người yêu; 3. Quyết định cụ thể đang cân nhắc; 4. Giới hạn nguồn lực & mốc thời gian phải chốt) để người hỏi phản hồi trước khi chốt sâu bản đồ hành động cá nhân hóa.`
    );
  }
  out.push("");

  if (cleanedPrediction) {
    out.push(`【DỰ ĐOÁN SƠ BỘ / ĐIỀM BÁO TỪ QUẺ】:`);
    out.push(`"${cleanedPrediction}"\n`);
  }
  if (cleanedAnswer) {
    out.push(`【GHI CHÚ / CHIÊM NGHIỆM THỰC TẾ TỰ ĐIỀN】:`);
    out.push(`"${cleanedAnswer}"\n`);
  }
  return out;
}

/* ─── Helper: Khung yêu cầu luận giải Chuẩn Quân Sư Thượng Khách (Phong Địa Quan · Lục Tứ) ─── */
function buildRoyalGuestPromptSectionVi(opts: {
  cleanedQuestion?: string;
  spreadLabel: string;
  spreadAnalysisBullets: string[];
  hasYao: boolean;
  includeFullBakhKhoa: boolean;
}): string[] {
  const { cleanedQuestion, spreadLabel, spreadAnalysisBullets, hasYao, includeFullBakhKhoa } = opts;
  const lines: string[] = [];
  lines.push(`========================================`);
  lines.push(`[PHƯƠNG PHÁP & YÊU CẦU LUẬN GIẢI · CHUẨN QUÂN SƯ THƯỢNG KHÁCH (TÂN VU VƯƠNG)]:`);
  lines.push(
    `Định vị vai trò: Đóng vai bậc Quân sư Thượng khách (Tân vu vương) đứng ngang hàng phò tá người ra quyết định, soi rõ điểm mù nhân quả dựa trên ${spreadLabel} và Sách Thuyết Minh 64 Quẻ Đi Kèm Bộ Bài (Thoán Từ, Đại Tượng${hasYao ? ", Hào Từ" : ""}, Ngũ Hành, Quẻ Hỗ, Quẻ Biến${includeFullBakhKhoa ? ", Cửu Nhị Luận Giải và Chiêm đoán 4 phương diện" : ""}) kết hợp quản trị rủi ro và tâm lý hành vi thực chứng.`
  );
  if (cleanedQuestion) {
    lines.push(`▶ Trọng tâm giải quyết: Soi chiếu và tháo gỡ trực diện bài toán thực tế của người hỏi.`);
  }
  lines.push("");
  lines.push(`NGUYÊN TẮC CỐT TỬ (BẮT BUỘC TUÂN THỦ):`);
  lines.push(
    `- Chặn bẫy Quẻ Bác (rỗng nền, phun chữ giải trí): Cấm mở đầu rào đón sáo rỗng, cấm chép lại nguyên văn dài dòng sách cổ hay bình luận vận hạn mơ hồ. Cô đọng, sắc bén để người hỏi đọc trọn trong 3 phút là biết rõ việc cần làm kế tiếp.`
  );
  lines.push(
    `- Chặn bẫy Quẻ Bĩ (phán áp đặt, đứt mạch niềm tin): Tuyệt đối không thần bí hóa, không dọa dẫm mê tín, không phán số mệnh bất biến lấn át quyền tự chủ của người hỏi. Nếu câu hỏi liên quan tới chuyên môn y tế, pháp lý hoặc tài chính trọng yếu, giữ rõ ranh giới tham vấn tư duy quản trị rủi ro và nhắc tham khảo chuyên gia chuyên ngành.`
  );
  lines.push(
    `- Khóa chặt bối cảnh thực địa (Quan dân thiết giáo): Mọi nhận định và hành động đề xuất phải bám sát nghề nghiệp, vị thế, phương án đang cân nhắc và giới hạn nguồn lực thật của người hỏi; thông tin chung chung tách rời hoàn cảnh thật có giá trị bằng không.`
  );
  lines.push("");
  lines.push(`CẤU TRÚC ĐẦU RA BẮT BUỘC (4 PHẦN GỌN RÕ, THỰC CHỨNG):`);
  lines.push("");
  lines.push(`PHẦN 1 · LỌC NHIỄU 30 GIÂY ĐẦU (QUÁN NHI BẤT TIẾN):`);
  lines.push(
    `- Đi thẳng vào trọng tâm ngay từ câu đầu tiên (tối đa 4 đến 6 dòng): Lọc sạch nhiễu cảm xúc, gọi đúng tên nút thắt thực tế cốt lõi đang kẹt và trả lời trực diện câu hỏi tâm niệm.`
  );
  if (!cleanedQuestion || !isStructuredQuestion(cleanedQuestion)) {
    lines.push(
      `- Nêu rõ điều kiện biên thực tế đang giả định; nếu bối cảnh còn thiếu, đặt kèm 3 câu hỏi ngắn về nghề nghiệp/vị thế, quyết định đang kẹt và giới hạn nguồn lực để khóa chuẩn xác hơn ở lượt đối thoại kế tiếp.`
    );
  }
  lines.push("");
  lines.push(`PHẦN 2 · GIẢI MÃ DÒNG NĂNG LƯỢNG, HAI CẠM BẪY ẨN & ĐÒN BẨY CHUYỂN TẦNG (QUÁN QUỐC CHI QUANG):`);
  spreadAnalysisBullets.forEach((b) => lines.push(b));
  lines.push(
    `- Chuyển hóa cấu trúc cổ học sang cơ chế nhân quả và quản trị rủi ro đời thực:`
  );
  lines.push(
    `  + Hai nguy cơ tiềm ẩn cần chặn: (1) Bẫy bào mòn nội tại từ Quẻ Hỗ / điểm mù bên trong làm rò rỉ nguồn lực; (2) Bẫy chệch quỹ đạo từ Quẻ Biến / lực cản trận pháp làm đứt gãy kết quả nếu hành xử sai nhịp.`
  );
  lines.push(
    `  + Hai cơ hội chuyển tầng: Chỉ rõ đòn bẩy nội lực sẵn có và điểm mở thời thế có thể kích hoạt ngay với chi phí biên thấp nhất.`
  );
  lines.push("");
  lines.push(`PHẦN 3 · BẢN ĐỒ HÀNH ĐỘNG QUÂN SƯ BA PHẦN & PHÉP THỬ BƯỚC ĐẦU (TÂN VU VƯƠNG):`);
  lines.push(`Xuất thẳng bản đồ hành động gọn rõ, vừa vặn với giới hạn nguồn lực và thời hạn thực tế của người hỏi:`);
  lines.push(`1. Nhân gốc cần gieo: Việc căn bản nhất cần chủ động tạo dựng ngay từ gốc nhân quả trong tầm kiểm soát.`);
  lines.push(`2. Bước kế tiếp giữ thành quả: Nhịp triển khai cụ thể để bảo toàn thế chủ động và khóa chặt kết quả.`);
  lines.push(`3. Vùng cấm tuyệt đối cần tránh: 2 đến 3 sai lầm chí mạng hoặc hành vi ngược thời thế tuyệt đối không bước vào lúc này.`);
  lines.push(`4. Việc nhỏ kiểm chứng bước đầu (khớp nhịp thời gian câu hỏi, ngay trước giờ chốt việc hoặc trong bước khởi động đầu tiên): Đúng 01 hành động thực địa nhỏ, rủi ro thấp, đo đếm được ngay ngoài đời thật.`);
  lines.push("");
  lines.push(`PHẦN 4 · NHẬT KÝ NGHIỆM CHỨNG THỰC TẾ & RANH GIỚI TỰ QUYẾT (ĐÓNG VÒNG LẶP THEO KHUNG THỜI GIAN CÂU HỎI):`);
  lines.push(`Thiết lập bảng đối chiếu thực chứng để người gieo lưu lại và tự chấm độ khớp bằng dữ liệu của chính mình:`);
  lines.push(`- Câu hỏi & Vùng cấm đã khóa: Tóm tắt 1 dòng bài toán đang giải và giới hạn đỏ cần giữ.`);
  lines.push(
    `- Bảng mốc dấu hiệu thực tế theo khung thời gian của câu hỏi (tuyệt đối không áp cứng mốc ngày cố định, mà căn cứ trực tiếp vào thời hạn trong câu hỏi của người gieo: việc gấp trong ngày/tuần thì chia mốc theo giờ hoặc từng ngày; việc trong vài tuần/tháng thì chia mốc đầu - giữa - cuối kỳ hạn; việc dài hạn thì chia theo quý, mốc Tiết khí hoặc ứng kỳ của quẻ; nếu câu hỏi chưa nêu mốc thời gian thì tự chọn nhịp đối chiếu sát nhất với bản chất sự việc): Tại mỗi mốc, chỉ rõ dấu hiệu thực tế ngoài đời báo hiệu đang đi đúng mạch quẻ so với dấu hiệu cảnh báo cần dừng lại điều chỉnh.`
  );
  lines.push(
    `- Ranh giới Thượng khách & Quyền tự quyết: Giữ tư thế ngang hàng, không thần bí dọa dẫm hay phán định mệnh áp đặt (chặn Quẻ biến Bĩ), phân định rõ ranh giới chuyên môn y tế, pháp lý, tài chính; quyết định cuối cùng thuộc về trí tuệ và dữ liệu thực chứng của chính người gieo.`
  );
  return lines;
}

/* ─── Helper: Định dạng thông tin các lá bài để dán cho AI phân tích ─── */
/* Nếu nhấn nhẹ / bốc quẻ thông thường -> trích thông tin cấu trúc chuẩn Dịch lý (Quẻ Chủ, Quẻ Hỗ, Quẻ Biến)
   Nếu đắc pháp Kính Thiên, Kính Địa, Kính Nhân -> trích toàn bộ 100% bách khoa toàn thư */
async function formatSpreadForAI(
  cardsList: DynamicCardItem[],
  currentMode: SpreadMode,
  isCard2ReversedState: boolean = false,
  includeFullBakhKhoa: boolean = false,
  userQuestion?: string,
  userPrediction?: string,
  userAnswer?: string,
  extraOpts?: {
    isCard2AReversed?: boolean;
    isCard2BReversed?: boolean;
    menhBranchNumber?: number;
    nguCheDice?: number;
    nguCheTimestamp?: number;
  }
): Promise<string> {
  const cleanedQuestion = userQuestion?.trim();
  const cleanedPrediction = userPrediction?.trim();
  const cleanedAnswer = userAnswer?.trim();

  if (currentMode === "khong_minh") {
    const c2 = cardsList[2] || cardsList[cardsList.length - 1];
    const hex2 = HEXAGRAMS.find((h) => h.number === c2?.hexNumber) || HEXAGRAMS[0];
    const activeLine = c2?.khongMinhLine || c2?.yaoNumber || 2;
    const isFromMain64 = c2?.khongMinhFromMain64 ?? (c2?.type === "hexagram");
    const sourceMethod = isFromMain64
      ? `Bốc trúng 64 Lá Chính ➔ Động Hào ${activeLine}`
      : `Bốc trúng trực tiếp Lá Hào ${activeLine} (Bộ 384 Hào Từ)`;
    return formatKhongMinhPromptForAI({
      primaryHex: hex2,
      activeLine,
      sourceName: sourceMethod,
      question: cleanedQuestion,
      prediction: cleanedPrediction,
      answer: cleanedAnswer,
    });
  }

  if (currentMode === "ngu_che") {
    const c0 = cardsList[0];
    const c1 = cardsList[1];
    const c2 = cardsList[2] || cardsList[cardsList.length - 1];
    const hex0 = HEXAGRAMS.find((h) => h.number === c0?.hexNumber) || HEXAGRAMS[0];
    const hex1 = HEXAGRAMS.find((h) => h.number === c1?.hexNumber) || HEXAGRAMS[0];
    const hex2 = HEXAGRAMS.find((h) => h.number === c2?.hexNumber) || HEXAGRAMS[0];
    const activeDice = extraOpts?.nguCheDice || c2?.nguCheDice || 9;
    const diceItem = NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === activeDice) || NGU_CHE_DICE_ITEMS[8];
    const { yy, mm, dd, dayCC, lunar, dayStem } = getTodayNguCheDayMeta(extraOpts?.nguCheTimestamp);
    const hexData = await loadNguCheHexagram(hex2.number).catch(() => null);
    const activeLine = activeDice >= 1 && activeDice <= 6 ? activeDice : undefined;

    const lines: string[] = [];
    lines.push(
      `=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · NGỰ CHẾ TÂN TẬP ĐOÁN DỊCH TINH TÚY (1482 · TAM TÀI 3 LÁ & XÍ NGẦU 12 MẶT${includeFullBakhKhoa ? " - ĐẮC PHÁP TAM KÍNH" : ""}) ===`
    );
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    lines.push(`Khẩu quyết cổ thư Cố Cung (1482): Rút 3 lá Tam Tài (Thiên — Địa — Nhân), lấy ★ Lá thứ 3 (Đạo Nhân) làm Quẻ Chủ tra quyển Ngự Chế, lắc Xí Ngầu 12 Mặt định ngôi hào/tượng đoán và đối chiếu Ca Đoán Dịch Ảnh theo Thiên Can ngày xem.`);
    lines.push(`• Ngày xem quẻ: ${String(dd).padStart(2, "0")}/${String(mm).padStart(2, "0")}/${yy} (Âm lịch: ${lunar.day}/${lunar.month}/${lunar.year}${lunar.isLeap ? " Nhuận" : ""}) — Nhật thần: Ngày ${dayCC.fullName} (Ca đoán ${dayStem.titleVi} · ${dayStem.titleHan})\n`);

    lines.push(`----------------------------------------`);
    lines.push(`【I. TAM TÀI ĐỊNH QUẺ (3 LÁ BÀI ĐÃ RÚT — LẤY LÁ 3 LÀM QUẺ CHỦ)】`);
    if (c0) lines.push(`• Lá 1 [Thiên Thời · Khởi Cơ]: Quẻ #${hex0.number} ${hex0.name} (${hex0.hanzi || hex0.name} ${hex0.symbol}) — ${hex0.overview || hex0.judgment}`);
    if (c1) lines.push(`• Lá 2 [Địa Lợi · Nền Tảng]: Quẻ #${hex1.number} ${hex1.name} (${hex1.hanzi || hex1.name} ${hex1.symbol}) — ${hex1.overview || hex1.judgment}`);
    lines.push(`• ★ Lá 3 [Nhân Hòa · QUẺ CHỦ ĐOÁN DỊCH TINH TÚY]: Quẻ #${hex2.number} ${hex2.name} (${hex2.hanzi || hex2.name} ${hex2.symbol}) — Thượng ${hex2.upperTrigram} / Hạ ${hex2.lowerTrigram} · Hành ${hex2.element} · ${hex2.omen}`);
    lines.push(`  - Thoán Từ: "${hex2.judgment}"`);
    lines.push(`  - Đại Tượng Truyện: "${hex2.image}"`);
    lines.push(...buildHexStructuralTrapLines(hex2, activeLine));
    lines.push("");

    if (hexData) {
      const cungVi = CUNG_HAN_VI_MAP[hexData.quyen.cungHan] || hexData.quyen.cungTen;
      const nguHanhVi = NGU_HANH_VI_MAP[hexData.cungElem] || hexData.cungElem;
      lines.push(`----------------------------------------`);
      lines.push(`【II. QUYỂN ${hexData.quyenSo}/64 TRONG CỐ CUNG BẢN & LỤC HÀO NẠP GIÁP】`);
      lines.push(`• Tên quyển: ${hexData.quyen.tenQue} (${hexData.quyen.chuHan}) — Cung ${cungVi} (${hexData.quyen.theQuai} · Hành ${nguHanhVi})`);
      lines.push(`• Vị trí Thế / Ứng: Thế tại Hào ${hexData.theHao} — Ứng tại Hào ${hexData.ungHao}`);
      if (hexData.haoRows?.length) {
        lines.push(`• Đồ hình 6 Hào Nạp Giáp:`);
        hexData.haoRows.forEach((hr) => {
          const lucThanVi = LUC_THAN_VI_MAP[hr.lucThan] || hr.lucThan;
          const canChiVi = translateCanChiNguHanh(hr.canChi);
          const canChiHan = stripNguHanhFromCanChiHan(hr.canChi);
          const tags: string[] = [];
          if (hr.isThe) tags.push("THẾ");
          if (hr.isUng) tags.push("ỨNG");
          if ((activeDice >= 1 && activeDice <= 6 && hr.hao === activeDice) || (activeDice >= 7 && hr.hao === activeDice - 6)) {
            tags.push("⚡ XÍ NGẦU KÍCH HOẠT");
          }
          lines.push(`  - Hào ${hr.hao} (${hr.isYang ? "Dương ⚊" : "Âm ⚋"}): ${lucThanVi} — ${canChiVi} (${canChiHan})${tags.length ? ` [${tags.join(" | ")}]` : ""}`);
        });
      }
      const ovSec = hexData.sections[2] || null;
      if (ovSec) {
        const ovParsed = extractNguCheSectionPoem(ovSec);
        if (ovParsed.dichTho) {
          lines.push(`• Thi Đoán Tổng Quát Đầu Quyển:\n${ovParsed.dichTho.split("\n").map((l) => `  ${l}`).join("\n")}`);
        } else if (ovParsed.poemSegs.length > 0) {
          lines.push(`• Thi Đoán Tổng Quát Đầu Quyển: ${ovParsed.poemSegs.map((s) => `${s.hv} (${s.vi})`).join(" / ")}`);
        }
      }
      lines.push("");

      const diceSec = hexData.sections[diceItem.mucIdx] || null;
      lines.push(`----------------------------------------`);
      lines.push(`【III. KẾT QUẢ LẮC XÍ NGẦU 12 MẶT: MẶT SỐ ${activeDice}/12 — ${diceItem.titleVi.toUpperCase()} (${diceItem.titleHan})】`);
      lines.push(`• Ý nghĩa ngôi xí ngầu: ${diceItem.description}`);
      if (diceSec) {
        const dParsed = extractNguCheSectionPoem(diceSec);
        if (dParsed.headerVi || dParsed.headerHan) {
          lines.push(`• Đề mục cổ thư: ${dParsed.headerHan} | ${dParsed.headerHv} | ${dParsed.headerVi}`);
        }
        if (dParsed.poemSegs.length > 0) {
          lines.push(`• Nguyên bản chữ Hán: ${dParsed.poemSegs.map((s) => s.han).join(" ")}`);
          lines.push(`• Phiên âm Hán-Việt: ${dParsed.poemSegs.map((s) => s.hv).filter(Boolean).join(" / ")}`);
          if (dParsed.dichTho) {
            lines.push(`• Dịch thơ:\n${dParsed.dichTho.split("\n").map((l) => `  ${l}`).join("\n")}`);
          }
          lines.push(`• Giải nghĩa từng câu thơ đoán:`);
          dParsed.poemSegs.forEach((s, idx) => {
            lines.push(`  (${idx + 1}) ${s.han} (${s.hv}) => ${s.vi}`);
          });
        }
        if (diceSec.moTaTranh) {
          lines.push(`• Họa cảnh tranh lụa Cố Cung (Tượng hình của Hào/Quẻ): ${diceSec.moTaTranh}`);
        }
      }
      lines.push("");

      const daySec = hexData.sections[dayStem.mucIdx] || null;
      lines.push(`----------------------------------------`);
      lines.push(`【IV. CA ĐOÁN & HỌA CẢNH THEO THIÊN CAN NGÀY XEM (${dayStem.titleVi.toUpperCase()} — ${dayStem.titleHan})】`);
      if (daySec) {
        const dayParsed = extractNguCheSectionPoem(daySec);
        if (dayParsed.poemSegs.length > 0) {
          lines.push(`• Nguyên bản chữ Hán: ${dayParsed.poemSegs.map((s) => s.han).join(" ")}`);
          lines.push(`• Phiên âm Hán-Việt: ${dayParsed.poemSegs.map((s) => s.hv).filter(Boolean).join(" / ")}`);
          if (dayParsed.dichTho) {
            lines.push(`• Dịch thơ:\n${dayParsed.dichTho.split("\n").map((l) => `  ${l}`).join("\n")}`);
          }
          lines.push(`• Giải nghĩa từng câu ca đoán ngày ${dayStem.canVi}:`);
          dayParsed.poemSegs.forEach((s, idx) => {
            lines.push(`  (${idx + 1}) ${s.han} (${s.hv}) => ${s.vi}`);
          });
        }
        if (daySec.moTaTranh) {
          lines.push(`• Họa cảnh tranh lụa Cố Cung ngày ${dayStem.canVi}: ${daySec.moTaTranh}`);
        }
      }
      lines.push("");
    }

    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: `Ngự Chế Tân Tập Đoán Dịch Tinh Túy (Quẻ Chủ #${hex2.number} ${hex2.name} · Xí Ngầu Mặt #${activeDice}/12 ${diceItem.titleVi} · ${dayStem.titleVi})`,
        hasYao: Boolean(activeLine),
        includeFullBakhKhoa,
        spreadAnalysisBullets: [
          `- Khóa chặt trọng tâm vào ★ Lá 3 Quẻ Chủ (#${hex2.number} ${hex2.name}), giải mã sự giao thoa giữa Thơ đoán & Họa cảnh Cố Cung của Mặt Xí Ngầu #${activeDice}/12 (${diceItem.titleVi}) với Ca đoán & Họa cảnh của Ngày ${dayStem.canVi} (${dayStem.titleHan}), đồng thời đối chiếu nền Thiên Thời (Lá 1: ${hex0.name}) và Địa Lợi (Lá 2: ${hex1.name}).`,
          `- Từ điển tích/tượng hình trong tranh lụa Cố Cung và vị trí Thế - Ứng Lục Hào Nạp Giáp, quy chiếu thẳng sang cơ chế nhân quả thực tế của bài toán người hỏi (tránh dịch chữ suông xa rời thực địa).`,
        ],
      })
    );
    return lines.join("\n");
  }

  // Chỉ tải bài viết bách khoa chuyên sâu khi đã đắc pháp nghi thức (Kính Thiên, Kính Địa, Kính Nhân)
  const articles: (CardArticleData | null)[] = includeFullBakhKhoa
    ? await Promise.all(cardsList.map((c) => fetchCardArticleSections(c)))
    : cardsList.map(() => null);

  const bakhKhoaNotice = includeFullBakhKhoa ? " - ĐẮC PHÁP KÍNH THIÊN • ĐỊA • NHÂN (TOÀN THƯ BÁCH KHOA)" : "";

  if (currentMode === "that_tinh") {
    const lines: string[] = [];
    lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · TRẬN PHÁP THẤT TINH (7 LÁ CHU DỊCH${bakhKhoaNotice}) ===`);
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    lines.push(`Khẩu quyết trận pháp: Thất Tinh Bắc Đẩu soi chiếu 7 phương diện nhân quả: Quá khứ (Lá 1), Bản thân hiện tại (Lá 2), Diễn biến tiếp theo (Lá 3), Lá gợi ý sách lược (Lá 4), Kết quả (Lá 5), Môi trường khách quan (Lá 6) và Điểm mù thiếu sót nội tại (Lá 7).\n`);
    cardsList.forEach((c, idx) => {
      const pos = THAT_TINH_POSITIONS[idx] || { label: `Lá ${idx + 1}`, sub: "", desc: "" };
      const posHeader = `Vị trí ${pos.label} [${pos.sub}]: ${pos.desc}`;
      lines.push(`----------------------------------------`);
      if (!includeFullBakhKhoa) {
        lines.push(...formatBasicCardInfoVi(c, posHeader));
      } else {
        lines.push(...formatCardFullInfoFromHexagram(c, posHeader, undefined, articles[idx]));
      }
      lines.push("");
    });
    const hasYaoInThatTinh = cardsList.some((c) => c.type === "yao" && Boolean(c.yaoNumber));
    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: "Trận Pháp Thất Tinh (7 Lá Chu Dịch Bắc Đẩu)",
        hasYao: hasYaoInThatTinh,
        includeFullBakhKhoa,
        spreadAnalysisBullets: [
          `- Bóc tách mạch nhân quả qua 7 vị trí Thất Tinh: từ Nền tảng quá khứ (Lá 1) & Thực lực hiện tại (Lá 2) sang Diễn biến sắp tới (Lá 3) dưới tác động của Môi trường khách quan (Lá 6).`,
          `- Soi thẳng Điểm mù thiếu sót của bản thân tại Lá 7 kết hợp Quẻ Hỗ để vạch trần chỗ rò rỉ nội lực, sau đó dùng Lá Bài Gợi Ý (Lá 4) làm đòn bẩy dẫn tới Kết quả (Lá 5).`,
        ],
      })
    );
    return lines.join("\n");
  }

  if (currentMode === "cuu_cung") {
    const lines: string[] = [];
    lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · TRẬN PHÁP CỬU CUNG (9 LÁ · PHI TINH LẠC THƯ${bakhKhoaNotice}) ===`);
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    lines.push(`Khẩu quyết trận pháp: Lạc Thư Cửu Cung Phi Tinh lấy Lá 1 tọa ★ Trung Cung (Cung 5 · Ngũ Hoàng Thổ) làm trục tâm bản thể, 8 lá còn lại bay thuận chiều Phi Tinh Lạc Thư (5 ➔ 6 Càn Tây Bắc ➔ 7 Đoài Chính Tây ➔ 8 Cấn Đông Bắc ➔ 9 Ly Chính Nam ➔ 1 Khảm Chính Bắc ➔ 2 Khôn Tây Nam ➔ 3 Chấn Chính Đông ➔ 4 Tốn Đông Nam).\n`);
    cardsList.forEach((c, idx) => {
      const pos = NINE_PALACES_POSITIONS[idx] || {
        name: `Lá ${idx + 1}`,
        subtitle: "",
        description: "",
      };
      const posHeader = `Vị trí ${pos.name} [${pos.subtitle}]: ${pos.description}`;
      const extraBadge = idx === 0 ? "[★ TRUNG CUNG TRỌNG TÂM · BẢN THỂ]" : undefined;
      lines.push(`----------------------------------------`);
      if (!includeFullBakhKhoa) {
        lines.push(...formatBasicCardInfoVi(c, posHeader, extraBadge));
      } else {
        lines.push(...formatCardFullInfoFromHexagram(c, posHeader, extraBadge, articles[idx]));
      }
      lines.push("");
    });
    const hasYaoInCuuCung = cardsList.some((c) => c.type === "yao" && Boolean(c.yaoNumber));
    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: "Trận Pháp Cửu Cung (9 Lá Phi Tinh Lạc Thư & Bát Quái Hậu Thiên)",
        hasYao: hasYaoInCuuCung,
        includeFullBakhKhoa,
        spreadAnalysisBullets: [
          `- Lấy ★ Trung Cung (Lá 1 · Cung 5 Ngũ Hoàng Thổ) làm trục tâm bản thể để định vị nội lực chủ đạo của người hỏi.`,
          `- Đối chiếu tương sinh tương khắc Ngũ Hành trên trục Tứ Chính (Nam Ly Lửa Lá 5, Bắc Khảm Nước Lá 6, Đông Chấn Mộc Lá 8, Tây Đoài Kim Lá 3) và trục Tứ Duy (Tây Bắc Càn Quý nhân Lá 2, Đông Bắc Cấn Điểm dừng Lá 4, Tây Nam Khôn Hậu phương Lá 7, Đông Nam Tốn Hòa hợp Lá 9) để chỉ ra cung vị đòn bẩy cần kích hoạt và cung vị xung khắc cần khóa rủi ro.`,
        ],
      })
    );
    return lines.join("\n");
  }

  if (currentMode === "thap_tinh") {
    const lines: string[] = [];
    lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · TRẬN PHÁP THẬP TINH (10 LÁ CELTIC CROSS CHU DỊCH${bakhKhoaNotice}) ===`);
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    lines.push(`Khẩu quyết trận pháp: Tâm điểm thập tự kết hợp chuỗi thời vận 10 vị thế nhân duyên.`);
    lines.push(`* QUY CHUẨN ĐẶC BIỆT LÁ THỨ 2: Chiều Xuôi là HỖ TRỢ (Trợ lực tương sinh), Chiều Ngược là TRỞ NGẠI (Thử thách, rào cản chắn ngang).`);
    lines.push(`* Trạng thái Lá 2 hiện thời: [${isCard2ReversedState ? "CHIỀU NGƯỢC: TRỞ NGẠI / RÀO CẢN" : "CHIỀU XUÔI: HỖ TRỢ / TRỢ LỰC TƯƠNG SINH"}]\n`);
    cardsList.forEach((c, idx) => {
      const pos = THAP_TINH_POSITIONS[idx] || { label: `Lá ${idx + 1}`, sub: "", desc: "" };
      const posHeader = `Vị trí ${pos.label} [${pos.sub}]: ${pos.desc}`;
      const extraBadge = idx === 1 ? (isCard2ReversedState ? "[ĐANG Ở THẾ NGƯỢC: TRỞ NGẠI / RÀO CẢN]" : "[ĐANG Ở THẾ XUÔI: HỖ TRỢ / TRỢ LỰC]") : undefined;
      lines.push(`----------------------------------------`);
      if (!includeFullBakhKhoa) {
        lines.push(...formatBasicCardInfoVi(c, posHeader, extraBadge));
      } else {
        lines.push(...formatCardFullInfoFromHexagram(c, posHeader, extraBadge, articles[idx]));
      }
      lines.push("");
    });
    const hasYaoInThapTinh = cardsList.some((c) => c.type === "yao" && Boolean(c.yaoNumber));
    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: "Trận Pháp Thập Tinh (10 Lá Celtic Cross Dịch Lý)",
        hasYao: hasYaoInThapTinh,
        includeFullBakhKhoa,
        spreadAnalysisBullets: [
          `- Mổ xẻ trục giao cắt trung tâm giữa Tình huống hiện tại (Lá 1) và lực tác động trực diện của Lá 2 (${isCard2ReversedState ? "THẾ NGƯỢC: rào cản chắn ngang cần tháo gỡ" : "THẾ XUÔI: trợ lực tương sinh cần tận dụng ngay"}).`,
          `- Kết nối mạch nhân quả từ Gốc rễ trước đây (Lá 5), Yếu tố ngoại cảnh (Lá 3), Góc khuất chưa biết (Lá 4) sang Diễn biến ngắn hạn (Lá 6), Vận hạn chu kỳ (Lá 7), Nhãn quan người ngoài (Lá 8), Kết quả dự kiến (Lá 9) và Lá Bài Khuyên Bảo tối hậu (Lá 10).`,
        ],
      })
    );
    return lines.join("\n");
  }

  if (currentMode === "thap_nhat") {
    const rev2A = Boolean(extraOpts?.isCard2AReversed);
    const rev2B = Boolean(extraOpts?.isCard2BReversed);
    const lines: string[] = [];
    lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · TRẬN PHÁP THẬP TINH MỞ RỘNG (11 LÁ · TÁC NHÂN KÉP 2A & 2B${bakhKhoaNotice}) ===`);
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    lines.push(`Khẩu quyết trận pháp: Tâm điểm thập tự mở rộng 11 lá, tách lực tác động ngang thành 2 nhánh 2A & 2B độc lập.`);
    lines.push(`* Trạng thái Lá 2A hiện thời: [${rev2A ? "CHIỀU NGƯỢC: TRỞ NGẠI / BỔ TRỢ SUY YẾU (NHÁNH A)" : "CHIỀU XUÔI: HỖ TRỢ / TRỢ LỰC TÍCH CỰC (NHÁNH A)"}]`);
    lines.push(`* Trạng thái Lá 2B hiện thời: [${rev2B ? "CHIỀU NGƯỢC: ÁP LỰC GIẢM NHẸ / RÀO CẢN LÙI (NHÁNH B)" : "CHIỀU XUÔI: THÁCH THỨC TRỰC DIỆN (NHÁNH B)"}]\n`);
    cardsList.forEach((c, idx) => {
      const pos = TEN_STARS_EXPANDED_POSITIONS[idx] || {
        name: `Lá ${idx + 1}`,
        subtitle: "",
        description: "",
      };
      const posHeader = `Vị trí ${pos.name} [${pos.subtitle}]: ${pos.description}`;
      const extraBadge =
        idx === 1
          ? rev2A
            ? "[2A ĐANG Ở THẾ NGƯỢC: TRỞ NGẠI]"
            : "[2A ĐANG Ở THẾ XUÔI: HỖ TRỢ]"
          : idx === 2
          ? rev2B
            ? "[2B ĐANG Ở THẾ NGƯỢC: TRỞ NGẠI]"
            : "[2B ĐANG Ở THẾ XUÔI: HỖ TRỢ]"
          : undefined;
      lines.push(`----------------------------------------`);
      if (!includeFullBakhKhoa) {
        lines.push(...formatBasicCardInfoVi(c, posHeader, extraBadge));
      } else {
        lines.push(...formatCardFullInfoFromHexagram(c, posHeader, extraBadge, articles[idx]));
      }
      lines.push("");
    });
    const hasYaoInThapNhat = cardsList.some((c) => c.type === "yao" && Boolean(c.yaoNumber));
    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: "Trận Pháp Thập Tinh Mở Rộng (11 Lá · Tác Nhân Kép 2A & 2B)",
        hasYao: hasYaoInThapNhat,
        includeFullBakhKhoa,
        spreadAnalysisBullets: [
          `- Phân tích thế giằng co hoặc cộng hưởng tại tâm điểm hiện tại (Lá 1) dưới tác động kép của Nhánh 2A (${rev2A ? "Ngược: Trở ngại" : "Xuôi: Hỗ trợ"}) và Nhánh 2B (${rev2B ? "Ngược: Trở ngại" : "Xuôi: Hỗ trợ"}).`,
          `- Xâu chuỗi hệ thống từ Ngoại cảnh (Lá 3), Góc khuất tiềm thức (Lá 4), Quá khứ (Lá 5) sang Tương lai gần (Lá 6), Chu kỳ năm (Lá 7), Góc nhìn xã hội (Lá 8), Kết quả chung cuộc (Lá 9) và Lá Bài Khuyên Bảo (Lá 10).`,
        ],
      })
    );
    return lines.join("\n");
  }

  if (currentMode === "thap_nhi") {
    const detectedMenhCard = cardsList.find((c) => c.isMenhCung);
    const menhBranchNum =
      extraOpts?.menhBranchNumber ||
      detectedMenhCard?.branchNumber ||
      3;
    const menhBranchObj =
      TWELVE_BRANCHES_DATA.find((b) => b.number === menhBranchNum) || TWELVE_BRANCHES_DATA[2];
    const lines: string[] = [];
    lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · TRẬN PHÁP THẬP NHỊ CUNG (12 LÁ ĐỊA CHI & 12 CUNG TỬ VI${bakhKhoaNotice}) ===`);
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    lines.push(`Khẩu quyết trận pháp: Vòng thiên bàn 12 Địa Chi (Tý ➔ Hợi) kết hợp 12 Cung Tử Vi, mỗi cung là 1 bộ bài độc lập.`);
    lines.push(`* ★ VỊ TRÍ CUNG MỆNH: An tại 【Địa Chi ${menhBranchObj.name}】 (${menhBranchObj.lunarMonth} • Phương ${menhBranchObj.direction} • Hành ${menhBranchObj.element}).`);
    lines.push(`* Quy tắc an 12 Cung thuận chiều Địa Chi khởi từ Cung Mệnh tại Chi ${menhBranchObj.name}: Mệnh ➔ Phụ Mẫu ➔ Phúc Đức ➔ Điền Trạch ➔ Quan Lộc ➔ Nô Bộc ➔ Thiên Di ➔ Tật Ách ➔ Tài Bạch ➔ Tử Tức ➔ Phu Thê ➔ Huynh Đệ.\n`);

    cardsList.forEach((c, idx) => {
      const branch = TWELVE_BRANCHES_DATA[idx] || TWELVE_BRANCHES_DATA[0];
      const house = getHouseForBranch(branch.number, menhBranchObj.number, false);
      const isMenh = branch.number === menhBranchObj.number;
      const posTitle = `${isMenh ? "★ " : ""}${house.name} · Địa Chi ${branch.name} (${branch.lunarMonth} • ${branch.direction})`;
      const posHeader = `Cung thứ ${idx + 1}/12 [${posTitle}]: ${house.description}`;
      const extraBadge = isMenh ? "[★ BẢN MỆNH TRUNG TÂM]" : undefined;
      lines.push(`----------------------------------------`);
      if (!includeFullBakhKhoa) {
        lines.push(...formatBasicCardInfoVi(c, posHeader, extraBadge));
      } else {
        lines.push(...formatCardFullInfoFromHexagram(c, posHeader, extraBadge, articles[idx]));
      }
      lines.push("");
    });

    const hasYaoInThapNhi = cardsList.some((c) => c.type === "yao" && Boolean(c.yaoNumber));
    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: "Trận Pháp Thập Nhị Cung (12 Lá Địa Chi & 12 Cung Tử Vi)",
        hasYao: hasYaoInThapNhi,
        includeFullBakhKhoa,
        spreadAnalysisBullets: [
          `- Trọng tâm tam hợp & xung chiếu: Bắt đầu từ ★ Cung Mệnh tại Địa Chi ${menhBranchObj.name}, đối chiếu tam hợp Mệnh - Tài Bạch - Quan Lộc và cung xung chiếu Thiên Di, sau đó khoanh đúng các cung liên quan trực tiếp nhất tới câu hỏi (không dàn trải rời rạc cả 12 cung ngang nhau).`,
          `- Định vị thời điểm ứng kỳ và mốc kiểm chứng dựa trên tháng Âm lịch của các Địa Chi trọng điểm trên bàn quẻ.`,
        ],
      })
    );
    return lines.join("\n");
  }

  if (currentMode === "thap_la") {
    const pri = cardsList[0];
    const trans = cardsList[1];
    const isSameHex = pri?.hexNumber !== undefined && trans?.hexNumber !== undefined && pri.hexNumber === trans.hexNumber;
    const yaos = isSameHex ? [] : cardsList.slice(2).filter((c) => !c.id.endsWith("-tinh"));
    const totalThapLaCards = yaos.length > 0 ? 2 + yaos.length : 2;

    const priHex = HEXAGRAMS.find((h) => h.number === pri?.hexNumber) || HEXAGRAMS[0];
    const transHex = HEXAGRAMS.find((h) => h.number === trans?.hexNumber) || HEXAGRAMS[1];

    const lines: string[] = [];
    lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · THÁP LA KINH DỊCH (${totalThapLaCards} LÁ · 周易塔羅${bakhKhoaNotice}) ===`);
    lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));
    if (yaos.length > 0) {
      lines.push(`Cấu trúc (${totalThapLaCards} lá bài): Quẻ Chủ & Quẻ Biến song song Trên - Dưới • ${yaos.length} lá Hào Động (Bộ 384 Lá) kế bên Quẻ Chủ`);
      lines.push(`Thứ tự đọc & đồng bộ từng lá bài (từ Lá 1 đến Lá ${totalThapLaCards}): Lá 1: Bản Quái (Quẻ Chủ) ➔ Lá 2..Lá ${1 + yaos.length}: Lần lượt ${yaos.length} lá Hào Động (từ Hào Sơ lên Hào Lục) ➔ Lá ${totalThapLaCards}: Biến Quái (Quẻ Biến)\n`);
    } else {
      lines.push(`Cấu trúc (2 lá bài): Quẻ Chủ & Quẻ Biến cùng 1 quẻ (Quẻ Tĩnh • Không có hào động)`);
      lines.push(`Thứ tự đọc & đồng bộ từng lá bài: Lá 1: Bản Quái (Quẻ Chủ) ➔ Lá 2: Biến Quái (Đồng Quẻ Chủ)\n`);
    }

    if (!includeFullBakhKhoa) {
      if (pri) {
        lines.push(`----------------------------------------`);
        lines.push(`【Lá 1 / ${totalThapLaCards} · BẢN QUÁI (QUẺ CHỦ) — LÁ TRÊN SONG SONG】`);
        lines.push(...formatBasicCardInfoVi(pri, `Vị trí Lá 1 [Quẻ Chủ (Bản Quái)]: Định vị hiện trạng và bức tranh nền tảng tổng quan`));
        lines.push("");
      }

      if (yaos.length > 0) {
        lines.push(`----------------------------------------`);
        lines.push(`【CÁC LÁ HÀO ĐỘNG (LÁ 2 ĐẾN LÁ ${1 + yaos.length}) — BỘ 384 LÁ BÀI HÀO TỪ KẾ BÊN QUẺ CHỦ】`);
        yaos.forEach((y, idx) => {
          const cardNum = idx + 2;
          lines.push(...formatBasicCardInfoVi(y, `Vị trí Lá ${cardNum} [Hào Động thứ ${idx + 1}]: ${y.name}`));
          lines.push("");
        });
      }

      if (trans) {
        lines.push(`----------------------------------------`);
        lines.push(`【Lá ${totalThapLaCards} / ${totalThapLaCards} · BIẾN QUÁI (QUẺ BIẾN) — LÁ DƯỚI SONG SONG】`);
        lines.push(...formatBasicCardInfoVi(trans, `Vị trí Lá ${totalThapLaCards} [Quẻ Biến (Biến Quái)]: Định hướng xu thế phát triển và kết quả chuyển dịch`));
        lines.push("");
      }
    } else {
      if (pri) {
        lines.push(`----------------------------------------`);
        lines.push(`【Lá 1 / ${totalThapLaCards} · BẢN QUÁI (QUẺ CHỦ) — LÁ TRÊN SONG SONG】`);
        lines.push(`▶ Vị trí Lá 1 [Quẻ Chủ (Bản Quái)]: Định vị hiện trạng và bức tranh nền tảng tổng quan`);
        lines.push(`• Văn Bản Trọng Tâm: Thoán Từ (Quái Từ), Đại Tượng Truyện`);
        lines.push(`• Ý Nghĩa Thực Tiễn Trong Đời Sống: Định vị bối cảnh: Nhận diện bản chất loại hoàn cảnh thực tại bạn đang đối mặt`);
        lines.push(`• Quẻ số: #${priHex.number} - ${priHex.name} (${priHex.hanzi || priHex.name}) [${priHex.symbol}]`);
        if (priHex.vietnameseName) lines.push(`• Tên thuần Việt: ${priHex.vietnameseName}`);
        lines.push(`• Cấu tạo: Thượng [${priHex.upperTrigram}] vi Thượng • Hạ [${priHex.lowerTrigram}] vi Hạ | Ngũ hành: ${priHex.element} | Khí số: ${priHex.omen}`);
        lines.push(`• Cấu trúc 6 hào (từ hào 1 lên hào 6): ${priHex.lines.map((v, i) => `Hào ${i + 1}: ${v === 1 ? "⚊ Dương" : "⚏ Âm"}`).join(" | ")}`);
        lines.push(`• Thoán Từ (Quái Từ): "${priHex.judgment}"`);
        lines.push(`• Đại Tượng Truyện: "${priHex.image}"`);
        lines.push(...buildHexStructuralTrapLines(priHex));
        if (priHex.overview) lines.push(`• Bối cảnh thực tại & Thời vận: ${priHex.overview}`);
        if (priHex.career) lines.push(`• Vận trình sự nghiệp: ${priHex.career}`);
        if (priHex.wealth) lines.push(`• Vận trình tài lộc: ${priHex.wealth}`);
        if (priHex.love) lines.push(`• Tình cảm nhân duyên: ${priHex.love}`);
        if (priHex.health) lines.push(`• Sức khỏe thể chất: ${priHex.health}`);
        if (priHex.advice) lines.push(`• Lời khuyên nền tảng: ${priHex.advice}`);

        if (articles[0] && articles[0].sections && articles[0].sections.length > 0) {
          lines.push("");
          lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
          lines.push(`【BẢN QUÁI: TOÀN BỘ BÁCH KHOA CHUYÊN SÂU (${articles[0].url})】`);
          articles[0].sections.forEach((sec) => {
            lines.push("");
            lines.push(`◆ ${sec.title.toUpperCase()}:`);
            lines.push(sec.text);
          });
        }
        lines.push("");
      }

      if (yaos.length > 0) {
        lines.push(`----------------------------------------`);
        lines.push(`【CÁC LÁ HÀO ĐỘNG (LÁ 2 ĐẾN LÁ ${1 + yaos.length}) — BỘ 384 LÁ BÀI HÀO TỪ KẾ BÊN QUẺ CHỦ】`);
        lines.push(`• Văn Bản Trọng Tâm: Hào Từ của chính hào biến động`);
        lines.push(`• Ý Nghĩa Thực Tiễn Trong Đời Sống: Lời khuyên then chốt: Trọng tâm hành động và biến số mấu chốt bạn cần lưu tâm`);
        lines.push(`• Số lượng hào biến động: ${yaos.length} hào (Sắp xếp theo thứ tự từ Hào Sơ ➔ Hào Lục, tương ứng từ Lá 2 đến Lá ${1 + yaos.length})`);
        lines.push("");

        yaos.forEach((y, idx) => {
          const cardNum = idx + 2;
          const lineNum = y.yaoNumber || (idx + 1);
          const lineMeaning = priHex.lineMeanings?.find((m) => m.line === lineNum);
          const isYangToYin = (priHex.lines?.[lineNum - 1] === 1);
          const yaoArticle = articles[idx + 2];

          lines.push(`▶ Vị trí Lá ${cardNum} [Hào Động thứ ${idx + 1}]: ${y.name}`);
          lines.push(`  - Biến chuyển: ${isYangToYin ? "⚊ Dương biến sang ⚏ Âm" : "⚏ Âm biến sang ⚊ Dương"}`);
          lines.push(`  - Hào Từ: "${lineMeaning?.text || y.desc}"`);
          lines.push(`  - Lời khuyên then chốt: ${lineMeaning?.meaning || y.sub}`);
          if (lineMeaning?.detailedExplanation) {
            lines.push(`  - Trọng tâm hành động & Biến số mấu chốt: ${lineMeaning.detailedExplanation}`);
          }

          if (yaoArticle && yaoArticle.sections && yaoArticle.sections.length > 0) {
            lines.push("");
            lines.push(`  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            lines.push(`  【HÀO ĐỘNG: TOÀN BỘ BÁCH KHOA CHUYÊN SÂU (${yaoArticle.url})】`);
            yaoArticle.sections.forEach((sec) => {
              lines.push("");
              lines.push(`  ◆ ${sec.title.toUpperCase()}:`);
              lines.push(sec.text);
            });
          }
        });
        lines.push("");
      }

      if (trans) {
        lines.push(`----------------------------------------`);
        lines.push(`【Lá ${totalThapLaCards} / ${totalThapLaCards} · BIẾN QUÁI (QUẺ BIẾN) — LÁ DƯỚI SONG SONG】`);
        lines.push(`▶ Vị trí Lá ${totalThapLaCards} [Quẻ Biến (Biến Quái)]: Định hướng xu thế phát triển và kết quả chuyển dịch`);
        lines.push(`• Văn Bản Trọng Tâm: Quái Từ của Quẻ Biến (Thoán Từ, Đại Tượng Truyện)`);
        lines.push(`• Ý Nghĩa Thực Tiễn Trong Đời Sống: Định hướng tương lai: Xu thế phát triển tiếp theo sau khi sự chuyển hóa hoàn tất`);
        lines.push(`• Quẻ số: #${transHex.number} - ${transHex.name} (${transHex.hanzi || transHex.name}) [${transHex.symbol}]`);
        if (transHex.vietnameseName) lines.push(`• Tên thuần Việt: ${transHex.vietnameseName}`);
        lines.push(`• Cấu tạo: Thượng [${transHex.upperTrigram}] vi Thượng • Hạ [${transHex.lowerTrigram}] vi Hạ | Ngũ hành: ${transHex.element} | Khí số: ${transHex.omen}`);
        lines.push(`• Cấu trúc 6 hào (từ hào 1 lên hào 6): ${transHex.lines.map((v, i) => `Hào ${i + 1}: ${v === 1 ? "⚊ Dương" : "⚏ Âm"}`).join(" | ")}`);
        lines.push(`• Quái Từ (Thoán Từ Quẻ Biến): "${transHex.judgment}"`);
        lines.push(`• Đại Tượng Truyện: "${transHex.image}"`);
        if (transHex.overview) lines.push(`• Định hướng xu thế tương lai & Thời vận: ${transHex.overview}`);
        if (transHex.career) lines.push(`• Vận trình sự nghiệp: ${transHex.career}`);
        if (transHex.wealth) lines.push(`• Vận trình tài lộc: ${transHex.wealth}`);
        if (transHex.love) lines.push(`• Tình cảm nhân duyên: ${transHex.love}`);
        if (transHex.health) lines.push(`• Sức khỏe thể chất: ${transHex.health}`);
        if (transHex.advice) lines.push(`• Phương châm hành động sáng suốt: ${transHex.advice}`);

        if (articles[1] && articles[1].sections && articles[1].sections.length > 0) {
          lines.push("");
          lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
          lines.push(`【BIẾN QUÁI: TOÀN BỘ BÁCH KHOA CHUYÊN SÂU (${articles[1].url})】`);
          articles[1].sections.forEach((sec) => {
            lines.push("");
            lines.push(`◆ ${sec.title.toUpperCase()}:`);
            lines.push(sec.text);
          });
        }
        lines.push("");
      }
    }

    const thapLaSpecificBullets =
      yaos.length > 0
        ? [
            `- Luận giải chuẩn trình tự ${totalThapLaCards} lá Tháp La Kinh Dịch: Lá 1 Bản Quái (định vị thực trạng & Quẻ Hỗ ẩn bên trong) -> Phân tích TÁCH BIỆT TỪNG LÁ HÀO ĐỘNG theo đúng thứ tự từ Hào Sơ lên Hào Lục (từ Lá 2 đến Lá ${1 + yaos.length}, tuyệt đối không gộp chung các hào động) -> Lá ${totalThapLaCards} Biến Quái (hệ quả chuyển dịch sau cùng).`,
          ]
        : [
            `- Luận giải chuẩn Quẻ Tĩnh Tháp La Kinh Dịch (2 lá bài đồng nhất, không có hào động): Phân tích sâu cấu trúc Bản Quái, Quẻ Hỗ ẩn bên trong và nguyên tắc giữ vững trục cốt lõi trước biến động.`,
          ];

    lines.push(
      ...buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: `Tháp La Kinh Dịch (${totalThapLaCards} Lá · Bản Quái • Hào Động • Biến Quái)`,
        hasYao: yaos.length > 0,
        includeFullBakhKhoa,
        spreadAnalysisBullets: thapLaSpecificBullets,
      })
    );

    return lines.join("\n");
  }

  const getSpreadName = (m: SpreadMode) => {
    switch (m) {
      case "1_single": return "1 Lá (Đơn Quẻ Chí Tôn)";
      case "1_to_2": return "2 Lá (Âm Dương Đối Đãi)";
      case "1_to_3": return "3 Lá (Tam Tài: Thiên Thời - Địa Lợi - Nhân Hòa / Quá Khứ - Hiện Tại - Tương Lai)";
      case "khong_minh": return "Quẻ Khổng Minh (3 Lá · Gia Cát Thần Toán)";
      case "ngu_che": return "Ngự Chế Đoán Dịch Tinh Túy (3 Lá Tam Tài · Xí Ngầu 12 Mặt Cố Cung)";
      case "3_to_5": return "5 Lá (Ngũ Hành Tương Sinh Tương Khắc)";
      case "that_tinh": return "Trận Pháp Thất Tinh (7 Lá Chu Dịch Bắc Đẩu)";
      case "cuu_cung": return "Trận Pháp Cửu Cung (9 Lá · Phi Tinh Lạc Thư)";
      case "thap_tinh": return "Trận Pháp Thập Tinh (10 Lá Celtic Cross Dịch Lý)";
      case "thap_nhat": return "Trận Pháp Thập Tinh Mở Rộng (11 Lá · Tác Nhân Kép 2A & 2B)";
      case "thap_nhi": return "Trận Pháp Thập Nhị Cung (12 Lá · 12 Địa Chi & 12 Cung Tử Vi)";
      case "thap_la": return "Tháp La Kinh Dịch (Bản Quái • Hào Động • Biến Quái)";
      default: return `${cardsList.length} Lá`;
    }
  };

  const getPositionLabel = (idx: number, total: number) => {
    if (total === 1) return "Lá Bài Trung Tâm (Đơn Quẻ Chí Tôn · Tâm Điểm Vấn Đề)";
    if (total === 2) {
      return idx === 0 ? "Lá 1 (Bên Trái · Thể / Nội Tại & Thực Lực)" : "Lá 2 (Bên Phải · Dụng / Ngoại Cảnh & Ứng Biến)";
    }
    if (total === 3) {
      if (idx === 0) return "Lá 1 (Bên Trái · Thiên Thời / Khởi Nguyên)";
      if (idx === 1) return "Lá 2 (Ở Giữa · Địa Lợi / Trọng Tâm Hiện Tại)";
      return "Lá 3 (Bên Phải · Nhân Hòa / Kết Quả Chuyển Dịch)";
    }
    if (total === 5) {
      const labels = [
        "Lá 1 (Cực Trái · Kim / Căn Nguyên & Ranh Giới)",
        "Lá 2 (Cận Trái · Mộc / Bối Cảnh & Sinh Khí)",
        "Lá 3 (Chính Giữa · Thủy / Quẻ Chủ & Trí Tuệ Ứng Biến)",
        "Lá 4 (Cận Phải · Hỏa / Biến Chuyển & Thử Thách)",
        "Lá 5 (Cực Phải · Thổ / Kết Quả & Điểm Đậu Vững Chắc)",
      ];
      return labels[idx] || `Lá ${idx + 1} (Từ trái sang phải)`;
    }
    return `Lá ${idx + 1} (Từ trái sang phải)`;
  };

  const spreadTitleLabel = getSpreadName(currentMode);
  const lines: string[] = [];
  lines.push(`=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · ${spreadTitleLabel.toUpperCase()}${bakhKhoaNotice} ===`);
  lines.push(`Trải bài: ${spreadTitleLabel} | Số lượng: ${cardsList.length} lá (Thứ tự từ trái sang phải)\n`);
  lines.push(...buildContextSurveyHeaderVi(cleanedQuestion, cleanedPrediction, cleanedAnswer));

  cardsList.forEach((c, idx) => {
    const pos = getPositionLabel(idx, cardsList.length);
    lines.push(`----------------------------------------`);
    lines.push(`【${pos}】`);
    if (!includeFullBakhKhoa) {
      lines.push(...formatBasicCardInfoVi(c));
    } else {
      const cardLines = formatCardFullInfoFromHexagram(c, undefined, undefined, articles[idx]);
      lines.push(...cardLines);
    }
    lines.push("");
  });

  const hasYaoInSpread = cardsList.some((c) => c.type === "yao" && Boolean(c.yaoNumber));
  const defaultBullets =
    cardsList.length === 1
      ? [
          `- Giải mã 4 lớp nghĩa cốt lõi của lá bài trung tâm (Thoán Từ, Đại Tượng${hasYaoInSpread ? ", Hào Từ & Vị thế hào" : ""}, Thượng Hạ quái & Ngũ hành) đối chiếu trực diện vào bài toán thực tế.`,
          `- Tách bạch rõ mạch tạo giá trị thực so với hai vùng gãy ẩn bên trong lá quẻ (Quẻ Hỗ chỉ điểm nghẽn bào mòn nền móng${hasYaoInSpread ? "; Quẻ Biến chỉ hệ quả lệch hướng khi hào chuyển cứng/mềm sai nhịp" : ""}).`,
        ]
      : [
          `- Phân tích tuần tự từng lá bài theo đúng vị trí từ trái sang phải và mối quan hệ nhân quả, tương sinh tương khắc Ngũ hành chuyển dịch xuyên suốt ${cardsList.length} lá bài.`,
        ];

  lines.push(
    ...buildRoyalGuestPromptSectionVi({
      cleanedQuestion,
      spreadLabel: spreadTitleLabel,
      hasYao: hasYaoInSpread,
      includeFullBakhKhoa,
      spreadAnalysisBullets: defaultBullets,
    })
  );

  return lines.join("\n");
}

/* ─── 15 drifting particles in hero ─── */
const PARTICLES = [
  { left: "5%",  top: "12%", size: 4, dur: 9,  delay: 0 },
  { left: "22%", top: "35%", size: 6, dur: 11, delay: 0.8 },
  { left: "39%", top: "58%", size: 8, dur: 8,  delay: 1.6 },
  { left: "56%", top: "21%", size: 5, dur: 12, delay: 2.4 },
  { left: "73%", top: "74%", size: 10,dur: 10, delay: 3.2 },
  { left: "90%", top: "47%", size: 6, dur: 9,  delay: 4.0 },
  { left: "14%", top: "82%", size: 7, dur: 11, delay: 4.8 },
  { left: "48%", top: "8%",  size: 5, dur: 13, delay: 5.6 },
  { left: "65%", top: "90%", size: 8, dur: 8,  delay: 6.4 },
  { left: "82%", top: "15%", size: 4, dur: 10, delay: 7.2 },
  { left: "31%", top: "45%", size: 9, dur: 12, delay: 8.0 },
  { left: "8%",  top: "62%", size: 6, dur: 9,  delay: 8.8 },
  { left: "76%", top: "38%", size: 5, dur: 11, delay: 9.6 },
  { left: "52%", top: "70%", size: 7, dur: 10, delay: 10.4 },
  { left: "18%", top: "25%", size: 8, dur: 13, delay: 11.2 },
];

function smoothstep(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/* ══════════════════════════════════════════════════════════════════
   RITUAL HOLD BUTTON COMPONENT
   - Yêu cầu: Đè giữ ~3 giây và thực hiện 3 lần liên tục mới kích hoạt
   - Hiệu ứng: Vòng sáng xung quanh viền lan hết 1 vòng (100%) mỗi lần đè
   - Hỗ trợ: Đè liên tục 3 vòng (3 x 3s = 9s) HOẶC nhả ra đè 3 lần riêng biệt
   ══════════════════════════════════════════════════════════════════ */
interface RitualHoldButtonProps {
  id: string;
  onClick: (isRitual?: boolean) => void;
  active?: boolean;
  locked?: boolean;
  className?: string;
  wrapperClassName?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  title?: string;
  holdDuration?: number; // 3000ms
  requiredCount?: number; // 3 lần
}

const RitualHoldButton: React.FC<RitualHoldButtonProps> = ({
  id,
  onClick,
  active = false,
  locked = false,
  className = "",
  wrapperClassName = "",
  style,
  children,
  title,
  holdDuration = 3000,
  requiredCount = 3,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dimensions, setDimensions] = useState({ width: 120, height: 36 });
  const [holdProgress, setHoldProgress] = useState(0); // 0 đến 1
  const [isHolding, setIsHolding] = useState(false);
  const [revealedStep, setRevealedStep] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);

  const holdStartRef = useRef<number | null>(null);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const currentCountRef = useRef(0);
  const hasFinishedCycleRef = useRef(false);

  const RITUAL_STEPS = ["Kính Thiên", "Kính Địa", "Kính Nhân"];

  // Đo kích thước thực tế của nút để vẽ đường viền SVG khít hoàn hảo
  useEffect(() => {
    if (!buttonRef.current) return;
    const updateSize = () => {
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setDimensions({ width: rect.width, height: rect.height });
        }
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(buttonRef.current);
    return () => ro.disconnect();
  }, []);

  const clearHold = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    holdStartRef.current = null;
    setIsHolding(false);
    setHoldProgress(0);
  };

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (locked) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    touchStartPosRef.current = { x: e.clientX, y: e.clientY };

    // Chỉ gọi setPointerCapture với chuột để không chặn cử chỉ cuộn dọc trên màn hình cảm ứng:
    if (e.pointerType === "mouse") {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {}
    }

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    setIsHolding(true);
    setRevealedStep(null); // Đang chạy thì không hiện chữ
    setShowHint(false); // Đang giữ thì tắt tooltip nhắc nhở
    hasFinishedCycleRef.current = false;
    holdStartRef.current = performance.now();

    const loop = (now: number) => {
      if (!holdStartRef.current) return;
      const elapsed = now - holdStartRef.current;
      const progress = Math.min(1, elapsed / holdDuration);
      setHoldProgress(progress);

      if (progress >= 1) {
        // ĐÃ CHẠY XONG 1 VÒNG TRỌN VẸN (3 GIÂY) -> BÂY GIỜ MỚI HIỆN CHỮ!
        hasFinishedCycleRef.current = true;
        setHoldProgress(1);

        // Hiện chữ thiêng liêng tương ứng ngay khi chạy xong 1 vòng
        const stepName = RITUAL_STEPS[currentCountRef.current] || "Kính Thiên";
        setRevealedStep(stepName);

        // Chớp sáng báo hiệu vòng sáng đã lan đủ 1 vòng
        setIsFlashing(true);
        setTimeout(() => setIsFlashing(false), 380);

        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try { navigator.vibrate(60); } catch (_) {}
        }

        // BẮT BUỘC BUÔNG TAY RA MỚI TÍNH LẦN TIẾP THEO:
        return;
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isHolding || !touchStartPosRef.current) return;
    const dx = e.clientX - touchStartPosRef.current.x;
    const dy = e.clientY - touchStartPosRef.current.y;
    // Nếu ngón tay di chuyển quá 10px (người dùng đang vuốt để kéo cuộn màn hình trên điện thoại):
    if (Math.hypot(dx, dy) > 10) {
      clearHold();
      touchStartPosRef.current = null;
    }
  };

  const endHold = (e?: React.PointerEvent<HTMLButtonElement>) => {
    touchStartPosRef.current = null;
    if (e && e.currentTarget && e.pointerId !== undefined) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    }

    if (!isHolding && !holdStartRef.current) return;

    const finished = hasFinishedCycleRef.current;
    clearHold();

    if (finished) {
      // Đã đè đủ 3s và bây giờ buông tay ra -> Chính thức tính 1 lần!
      const nextCount = currentCountRef.current + 1;
      currentCountRef.current = nextCount;

      if (nextCount >= requiredCount) {
        // Đã hoàn thành đủ 3 lần: Kính Thiên -> Kính Địa -> Kính Nhân!
        currentCountRef.current = 0;
        setRevealedStep("Kính Nhân ➔ Khai mở quẻ!");
        setTimeout(() => setRevealedStep(null), 2500);

        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try { navigator.vibrate([60, 40, 100]); } catch (_) {}
        }
        onClick(true);
        return;
      }

      // Giữ chữ vừa hoàn thành trong 2.5 giây để người dùng chiêm ngưỡng
      setTimeout(() => {
        setRevealedStep(null);
      }, 2500);

      // Giữ số lần tích lũy trong 8 giây; quá 8s không đè tiếp thì reset về 0
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        currentCountRef.current = 0;
      }, 8000);
    } else {
      // Buông tay sớm khi vòng sáng chưa hoàn thành 1 vòng -> Không hiện chữ
      setHoldProgress(0);
      setRevealedStep(null);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    // Nếu người dùng click chuột bình thường (nhấn nhanh 1 cái), lập tức gọi onClick(false) để ra trận pháp với dữ liệu tiêu chuẩn
    if (!hasFinishedCycleRef.current) {
      onClick(false);
    }
  };

  // Tính chu vi chính xác của hình viên thuốc (pill shape)
  const rx = Math.max(12, (dimensions.height - 2) / 2);
  const straightEdge = Math.max(0, dimensions.width - 2 * rx);
  const perimeter = 2 * straightEdge + 2 * Math.PI * rx;
  const strokeOffset = perimeter * (1 - holdProgress);

  return (
    <div className={`relative inline-flex items-center justify-center ${wrapperClassName || "w-full sm:w-auto"}`}>
      {/* Chỉ hiện chữ khi ĐÃ CHẠY XONG 1 VÒNG */}
      {revealedStep && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-50 pointer-events-none whitespace-nowrap px-3.5 py-1.5 rounded-full bg-zinc-950/95 border border-[#C4963E] shadow-2xl text-xs sm:text-[11px] font-serif font-bold text-amber-300 flex items-center gap-1.5 animate-bounce">
          <span className="text-amber-400">✦</span>
          <span>{revealedStep}</span>
          <span className="text-amber-400">✦</span>
        </div>
      )}

      {/* Nhắc nhở người dùng khi bấm nhẹ thay vì giữ */}
      {showHint && !revealedStep && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-50 pointer-events-none whitespace-nowrap px-3 py-1 rounded-full bg-zinc-950/95 border border-amber-400/80 shadow-2xl text-[11px] font-sans font-semibold text-amber-300 flex items-center gap-1 animate-fadeIn">
          <span>✦ Nhấn & giữ 3 giây ✦</span>
        </div>
      )}

      <button
        id={id}
        ref={buttonRef}
        type="button"
        aria-pressed={active}
        aria-disabled={locked || undefined}
        title={title || "Kính Thiên, Kính Địa, Kính Nhân"}
        onClick={handleClick}
        onPointerDown={startHold}
        onPointerMove={handlePointerMove}
        onPointerUp={endHold}
        onPointerLeave={endHold}
        onPointerCancel={endHold}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative w-full sm:w-auto select-none touch-pan-y overflow-visible transition-all duration-200 ${className} ${
          isHolding ? "scale-[0.97] brightness-110 shadow-lg ring-2 ring-amber-400/60" : ""
        } ${isFlashing ? "ring-4 ring-amber-400/80 shadow-[0_0_24px_rgba(245,158,11,0.6)]" : ""} ${
          showHint ? "animate-ritual-wiggle" : ""
        }`}
        style={{
          WebkitTouchCallout: "none",
          WebkitUserSelect: "none",
          ...style,
        }}
      >
        {/* SVG viền sáng lan tỏa 1 vòng xung quanh viền ngoài nút */}
        <svg
          className="absolute -inset-[2px] pointer-events-none overflow-visible rounded-full"
          style={{
            width: "calc(100% + 4px)",
            height: "calc(100% + 4px)",
            zIndex: 20,
          }}
        >
          <defs>
            <linearGradient id={`glowGrad-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="35%" stopColor="#FFFBEB" />
              <stop offset="70%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <filter id={`glowFilter-${id}`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Vòng nền mờ khi đang giữ */}
          {isHolding && (
            <rect
              x="2"
              y="2"
              width={Math.max(1, dimensions.width)}
              height={Math.max(1, dimensions.height)}
              rx={rx}
              fill="none"
              stroke="rgba(245, 158, 11, 0.25)"
              strokeWidth="2.5"
            />
          )}

          {/* Vòng tia sáng vàng lan tỏa chính xác 1 vòng theo tiến độ */}
          {isHolding && (
            <rect
              x="2"
              y="2"
              width={Math.max(1, dimensions.width)}
              height={Math.max(1, dimensions.height)}
              rx={rx}
              fill="none"
              stroke={`url(#glowGrad-${id})`}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray={perimeter}
              strokeDashoffset={strokeOffset}
              filter={`url(#glowFilter-${id})`}
            />
          )}
        </svg>

        {/* Nội dung nút sạch sẽ 100%, không hiện 3 dấu chấm, giữ nguyên thiết kế ban đầu */}
        <span className="relative z-10 flex items-center justify-center gap-1.5 pointer-events-none">
          {children}
        </span>
      </button>
    </div>
  );
};

const DAILY_ACTIVE_SPREAD_STORAGE_KEY = "cuunhi_daily_active_spread_v1";

interface PersistedDailySpreadState {
  dateKey: string;
  mode: SpreadMode;
  cards: DynamicCardItem[];
  isCard2Reversed: boolean;
  isCard2AReversed: boolean;
  isCard2BReversed: boolean;
  menhBranchNumber: number;
  nguCheDice?: number;
  isRitualCompleted: boolean;
}

/** Lấy ngày lịch địa phương chuẩn ISO (YYYY-MM-DD) ưu tiên Temporal.PlainDate khi khả dụng */
function getLocalCalendarDateKey(): string {
  const TemporalApi = (globalThis as Record<string, any>).Temporal;
  if (TemporalApi?.Now?.plainDateISO) {
    return TemporalApi.Now.plainDateISO().toString();
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** So sánh hai ngày lịch địa phương bằng Temporal.PlainDate.equals() (kèm fallback an toàn cho Safari) */
function isSameLocalCalendarDay(savedDateKey?: string): boolean {
  if (!savedDateKey || !/^\d{4}-\d{2}-\d{2}$/.test(savedDateKey)) return false;
  const TemporalApi = (globalThis as Record<string, any>).Temporal;
  if (TemporalApi?.PlainDate?.from && TemporalApi?.Now?.plainDateISO) {
    try {
      const savedPlain = TemporalApi.PlainDate.from(savedDateKey);
      const todayPlain = TemporalApi.Now.plainDateISO();
      return Boolean(todayPlain.equals(savedPlain));
    } catch {
      return savedDateKey === getLocalCalendarDateKey();
    }
  }
  return savedDateKey === getLocalCalendarDateKey();
}

function persistDailySpreadState(state: PersistedDailySpreadState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DAILY_ACTIVE_SPREAD_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

/** Cờ cấu hình: Tạm ẩn thanh nút chọn trận pháp thủ công trên Command Dock, trong khi mỗi lần mở web tự động random 1 trong 11 trận bài */
export const TEMPORARILY_HIDE_OTHER_SPREADS = true;

function loadOrCreateDailySpreadState(): PersistedDailySpreadState {
  const todayKey = getLocalCalendarDateKey();
  let previousMode: SpreadMode | null = null;

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(DAILY_ACTIVE_SPREAD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedDailySpreadState>;
        if (parsed.mode && SPREAD_MODES.includes(parsed.mode)) {
          previousMode = parsed.mode;
        }
      }
    } catch {}
  }

  // Mỗi lần mở / tải lại web: tự động random hiển thị 1 trong 12 trận bài (khác với lần mở liền trước)
  const candidateModes = previousMode ? SPREAD_MODES.filter((m) => m !== previousMode) : SPREAD_MODES;
  const nextMode: SpreadMode =
    candidateModes.length > 0
      ? candidateModes[Math.floor(Math.random() * candidateModes.length)]
      : SPREAD_MODES[Math.floor(Math.random() * SPREAD_MODES.length)];
  const nextMenhBranch = rollRandomMenhBranch();
  const nextNguCheDice = rollRandomNguCheDice();
  const nextCards = drawCardsForMode(nextMode, nextMenhBranch, undefined, nextNguCheDice);
  const nextReversed = Math.random() < 0.5;
  const nextReversed2A = Math.random() < 0.5;
  const nextReversed2B = Math.random() < 0.5;

  const freshDailyState: PersistedDailySpreadState = {
    dateKey: todayKey,
    mode: nextMode,
    cards: nextCards,
    isCard2Reversed: nextReversed,
    isCard2AReversed: nextReversed2A,
    isCard2BReversed: nextReversed2B,
    menhBranchNumber: nextMenhBranch,
    nguCheDice: nextNguCheDice,
    isRitualCompleted: false,
  };
  persistDailySpreadState(freshDailyState);
  return freshDailyState;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  currentUser,
  onEnterApp,
  onOpenAuthModal,
  onLogout,
  onOpenDonateModal,
}) => {
  const { lang, setLang, isEn, t } = useLanguage();
  const {
    liveMessage: contactCopyLiveMsg,
    triggerCopy: triggerContactCopy,
    getStatus: getContactCopyStatus,
  } = useCopyFeedback(2400);
  const handlePayPalLinkClick = (key: string) => {
    void triggerContactCopy(
      key,
      CONTACT_LINKS.paypalEmail,
      t("Đã sao chép tài khoản PayPal thedat.hk@gmail.com", "PayPal account thedat.hk@gmail.com copied"),
      t("Không thể sao chép tài khoản PayPal", "Failed to copy PayPal account")
    );
  };
  const isRegisteredMember = Boolean(currentUser);
  const pendingLockedModeRef = useRef<SpreadMode | null>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const altarCardRef = useRef<HTMLDivElement>(null);
  const spotlightRafRef = useRef<number | null>(null);
  const [isHeaderOverDarkHero, setIsHeaderOverDarkHero] = useState<boolean>(true);
  const [isQuickShuffling, setIsQuickShuffling] = useState<boolean>(false);

  /* Chuyển đổi màu thanh Sticky Header mượt từ Sơn Mài Kính Lỏng (Hero) sang Giấy Tuyên Thành (Bàn bài) */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncHeaderTheme = () => {
      const heroEl = heroSectionRef.current;
      const threshold = heroEl ? Math.max(240, heroEl.offsetHeight - 108) : Math.max(240, window.innerHeight * 0.72);
      setIsHeaderOverDarkHero(window.scrollY < threshold);
    };
    syncHeaderTheme();
    window.addEventListener("scroll", syncHeaderTheme, { passive: true });
    window.addEventListener("resize", syncHeaderTheme, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncHeaderTheme);
      window.removeEventListener("resize", syncHeaderTheme);
    };
  }, []);

  /* Hiệu ứng ánh sáng vàng 2800K phản chiếu theo con trỏ chuột (GPU CSS variables, không re-render) */
  const handleHeroPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (spotlightRafRef.current) return;
    spotlightRafRef.current = window.requestAnimationFrame(() => {
      spotlightRafRef.current = null;
      const heroEl = heroSectionRef.current;
      if (heroEl) {
        const r = heroEl.getBoundingClientRect();
        heroEl.style.setProperty("--mx", `${(clientX - r.left).toFixed(1)}px`);
        heroEl.style.setProperty("--my", `${(clientY - r.top).toFixed(1)}px`);
      }
      const altarEl = altarCardRef.current;
      if (altarEl) {
        const ar = altarEl.getBoundingClientRect();
        altarEl.style.setProperty("--ax", `${(clientX - ar.left).toFixed(1)}px`);
        altarEl.style.setProperty("--ay", `${(clientY - ar.top).toFixed(1)}px`);
      }
    });
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    const heroEl = heroSectionRef.current;
    if (heroEl) {
      heroEl.style.setProperty("--mx", "68%");
      heroEl.style.setProperty("--my", "46%");
    }
    const altarEl = altarCardRef.current;
    if (altarEl) {
      altarEl.style.setProperty("--ax", "50%");
      altarEl.style.setProperty("--ay", "38%");
    }
  }, []);

  const getSpreadName = useCallback(
    (m: SpreadMode) => (isEn ? SPREAD_MODE_EN[m]?.name || SPREAD_MODE_NAMES[m] : SPREAD_MODE_NAMES[m]),
    [isEn]
  );

  const getLocalizedHexDetailUrl = useCallback(
    (hexNumber: number, yaoNumber?: number) => {
      const slug = HEX_SLUGS[hexNumber] || `qiangua${hexNumber}`;
      const base = isEn ? "/en/hexagram" : "/vi/hexagram";
      if (yaoNumber && yaoNumber >= 1 && yaoNumber <= 6) {
        return `${base}/${slug}/yao-${yaoNumber}`;
      }
      return `${base}/${slug}`;
    },
    [isEn]
  );

  /* Mỗi lần vào web khởi mở một quẻ trận ngẫu nhiên mới khác với lần vào trước */
  const [initialDailySpread] = useState<PersistedDailySpreadState>(() => loadOrCreateDailySpreadState());
  const activeSpreadDateRef = useRef<string>(initialDailySpread.dateKey);

  const [mode, setMode] = useState<SpreadMode>(initialDailySpread.mode);
  const [cards, setCards] = useState<DynamicCardItem[]>(initialDailySpread.cards);

  /* Trạng thái chiều của Lá thứ 2 trong Thập Tinh Trận: false = Xuôi (Hỗ Trợ), true = Ngược (Trở Ngại) */
  const [isCard2Reversed, setIsCard2Reversed] = useState<boolean>(initialDailySpread.isCard2Reversed);
  /* Trạng thái chiều của Lá 2A & 2B trong Thập Tinh Mở Rộng (11 Lá) */
  const [isCard2AReversed, setIsCard2AReversed] = useState<boolean>(initialDailySpread.isCard2AReversed);
  const [isCard2BReversed, setIsCard2BReversed] = useState<boolean>(initialDailySpread.isCard2BReversed);
  /* Vị trí Địa Chi (1..12: Tý..Hợi) an ★ Cung Mệnh tự động ngẫu nhiên trong Trận Thập Nhị Cung (12 Lá) */
  const [menhBranchNumber, setMenhBranchNumber] = useState<number>(initialDailySpread.menhBranchNumber);
  /* Mặt Xí Ngầu 12 Mặt Ngự Chế (1..12) tự động gieo khi vào chế độ Đoán Dịch Tinh Túy */
  const [nguCheDice, setNguCheDice] = useState<number>(
    initialDailySpread.nguCheDice && initialDailySpread.nguCheDice >= 1 && initialDailySpread.nguCheDice <= 12
      ? initialDailySpread.nguCheDice
      : initialDailySpread.cards[2]?.nguCheDice || 9
  );
  const [nguCheHexData, setNguCheHexData] = useState<NguCheHexagramData | null>(null);
  const [nguCheLoading, setNguCheLoading] = useState<boolean>(false);
  const [nguCheCastTimestamp, setNguCheCastTimestamp] = useState<number>(() => Date.now());
  const [nguCheLightbox, setNguCheLightbox] = useState<{
    src: string;
    title: string;
    subtitle: string;
    moTa: string;
    poem?: string;
  } | null>(null);

  /* Nghi thức Tam Kính 3 lần nhấn tuần tự:
     0 = Chưa nhấn (Vòng tròn lớn xoay toàn bộ các bộ bài)
     1 = Kính Thiên (Đã chọn 1 trong 6 Bộ Bài)
     2 = Kính Địa (Đã chọn Trận Pháp & rút các lá bài từ Bộ Bài đó)
     3 = Kính Nhân (Đã mở khóa "Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI") */
  const [ritualStage, setRitualStage] = useState<0 | 1 | 2 | 3>(0);
  const [selectedDeckId, setSelectedDeckId] = useState<RitualDeckId | null>(null);
  /* Lựa chọn trận pháp của người dùng: mặc định "random" (Lần 2 Kính Địa tự định ngẫu nhiên 1 trong 12 trận;
     nếu người dùng chọn trước 1 trận cụ thể thì Lần 2 mở đúng trận đó; sau khi đã trải bài thì bấm đổi & rút lại ngay) */
  const [spreadChoice, setSpreadChoice] = useState<SpreadSelectionPreference>("random");
  const [isRandomRolling, setIsRandomRolling] = useState<boolean>(false);
  const [spreadLiveStatus, setSpreadLiveStatus] = useState<string>("");
  const spreadLiveLastRef = useRef<string>("");
  const randomRollTimerRef = useRef<number | null>(null);

  const announceSpreadStatus = useCallback((msg: string) => {
    const next = msg === spreadLiveLastRef.current ? `${msg}\u00A0` : msg;
    spreadLiveLastRef.current = next;
    setSpreadLiveStatus("");
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => setSpreadLiveStatus(next));
    }
  }, []);

  useEffect(() => {
    return () => {
      if (randomRollTimerRef.current) window.clearTimeout(randomRollTimerRef.current);
    };
  }, []);

  const getCardDisplay = useCallback(
    (card: DynamicCardItem) => {
      const yaoForUrl = card.type === "yao" ? card.yaoNumber : null;
      const effectiveDeckId: RitualDeckId | null =
        selectedDeckId || (card.img?.startsWith("/decks/deck_bo_1/") ? "deck_bo_1" : null);
      const urls = effectiveDeckId
        ? {
            front: getRitualDeckMeta(effectiveDeckId).getFrontUrl(card.hexNumber, yaoForUrl, isEn),
            back: getRitualDeckMeta(effectiveDeckId).getBackUrl(card.hexNumber, yaoForUrl, isEn),
          }
        : getCardImageUrls(card.hexNumber, yaoForUrl, lang);
      if (!isEn) {
        return {
          front: effectiveDeckId ? urls.front : card.img || urls.front,
          back: effectiveDeckId ? urls.back : card.backImg || urls.back,
          name: card.name,
          sub: card.sub,
          desc: card.desc,
          positionLabel: card.positionLabel,
          shortBadgeLabel: card.shortBadgeLabel,
        };
      }
      const hexEn = getHexagramEn(card.hexNumber);
      const activeYao = card.type === "yao" ? card.yaoNumber : card.khongMinhLine;
      const lineEn = activeYao ? hexEn?.lines.find((l) => l.line === activeYao) : undefined;
      const nameEn = hexEn
        ? card.type === "yao" && lineEn
          ? `#${card.hexNumber} ${hexEn.name} · ${lineEn.name}`
          : `#${card.hexNumber} ${hexEn.name}`
        : card.name;
      const subEn = hexEn
        ? `${card.symbol || "☯"} · ${hexEn.fullName} · ${hexEn.omen}`
        : card.sub;

      let descEn = "";
      if (mode === "khong_minh" && card.slotIndex === 2) {
        const kmBridge = getKhongMinhForHexagram(card.hexNumber);
        const kmLine = kmBridge?.lines.find((l) => l.line === (activeYao || 1));
        const oracleNum = card.khongMinhOracleNum || kmLine?.oracleNum || 1;
        descEn = [
          `【Zhuge Liang Oracle #${String(oracleNum).padStart(3, "0")} · Moving Line ${activeYao || 1} (${lineEn?.name || `Line ${activeYao || 1}`})】`,
          lineEn?.text ? `Line Text: ${lineEn.text}` : "",
          lineEn?.meaning ? `Meaning: ${lineEn.meaning}` : hexEn?.overview || "",
        ]
          .filter(Boolean)
          .join(" ");
      } else if (mode === "ngu_che" && card.slotIndex === 2) {
        const dNum = card.nguCheDice || nguCheDice || 9;
        const dMeta = NGU_CHE_DICE_EN[dNum] || NGU_CHE_DICE_EN[9];
        descEn = [
          `【Imperial Essence of Changes (1482) · 12-Sided Die #${dNum}/12: ${dMeta.title}】`,
          dMeta.desc,
          hexEn?.judgment ? `Judgment: ${hexEn.judgment}` : "",
          hexEn?.advice || hexEn?.overview || "",
        ]
          .filter(Boolean)
          .join(" ");
      } else if (lineEn) {
        descEn = [
          lineEn.title ? `${lineEn.title}.` : "",
          lineEn.text ? `Line Text: ${lineEn.text}` : "",
          lineEn.meaning,
        ]
          .filter(Boolean)
          .join(" ");
      } else if (hexEn) {
        descEn = `Judgment: ${hexEn.judgment} — ${hexEn.overview}`;
      } else {
        descEn = card.desc;
      }

      const posEn = card.positionLabel ? translatePositionLabel(card.positionLabel, "en") : undefined;
      let badgeEn = card.shortBadgeLabel ? translatePositionLabel(card.shortBadgeLabel, "en") : posEn;
      if (mode === "khong_minh" && card.slotIndex === 2) {
        badgeEn = `★ 3. Zhuge Liang #${card.khongMinhOracleNum || 1}`;
      } else if (mode === "ngu_che" && card.slotIndex === 2) {
        const dNum = card.nguCheDice || nguCheDice || 9;
        const dMeta = NGU_CHE_DICE_EN[dNum] || NGU_CHE_DICE_EN[9];
        badgeEn = `★ 3. Essence of Changes · Die #${dNum} (${dMeta.short})`;
      } else if (mode === "cuu_cung" && card.slotIndex === 0) {
        badgeEn = "★ Card 1: Center Palace (5)";
      } else if (mode === "thap_nhi" && card.isMenhCung) {
        const bEn = TWELVE_BRANCHES_EN[menhBranchNumber];
        badgeEn = `★ Life Palace · ${bEn?.name || ""}`;
      }

      return {
        front: urls.front,
        back: urls.back,
        name: nameEn,
        sub: subEn,
        desc: descEn,
        positionLabel: posEn,
        shortBadgeLabel: badgeEn,
      };
    },
    [lang, isEn, mode, menhBranchNumber, nguCheDice, selectedDeckId]
  );

  /* Trạng thái đã khởi trận pháp hay chưa: khi mới vào web luôn là false (chỉ xoay vòng 64 lá bài trên Thiên Bàn Huyền Đàn) */
  const [hasActiveSpread, setHasActiveSpread] = useState<boolean>(false);
  const hasActiveSpreadRef = useRef<boolean>(false);
  hasActiveSpreadRef.current = hasActiveSpread;
  const [isOrbitPaused, setIsOrbitPaused] = useState<boolean>(false);
  const [hoveredOrbitCard, setHoveredOrbitCard] = useState<CelestialOrbitCardInfo | null>(null);
  const [frontOrbitCard, setFrontOrbitCard] = useState<CelestialOrbitCardInfo | null>(null);

  /* Trạng thái đắc pháp nghi thức: false = nhấn nhanh (trích chuẩn như cũ), true = nhấn đủ Kính Thiên - Kính Địa - Kính Nhân (trích 100% bách khoa) */
  const [isRitualCompleted, setIsRitualCompleted] = useState<boolean>(false);

  /* Trạng thái giữ nguyên các lá bài hiện tại (khóa quẻ không bị rút lại khi thực hiện Tam Kính) */
  const [isKeepCards, setIsKeepCards] = useState<boolean>(false);

  /* Đồng bộ trận bài hiện tại vào bộ nhớ theo ngày để khi reset / F5 web trong ngày không bị đổi bài */
  useEffect(() => {
    if (!Array.isArray(cards) || cards.length === 0) return;
    const todayKey = getLocalCalendarDateKey();
    activeSpreadDateRef.current = todayKey;
    persistDailySpreadState({
      dateKey: todayKey,
      mode,
      cards,
      isCard2Reversed,
      isCard2AReversed,
      isCard2BReversed,
      menhBranchNumber,
      nguCheDice,
      isRitualCompleted,
    });
  }, [mode, cards, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, isRitualCompleted]);

  /* Nếu người dùng treo tab qua 00:00 sang ngày hôm sau và quay lại xem, tự động khởi mở trận bài khác cho ngày mới */
  useEffect(() => {
    const checkNextDayRollover = () => {
      if (document.visibilityState === "hidden") return;
      if (!isSameLocalCalendarDay(activeSpreadDateRef.current)) {
        const nextDaySpread = loadOrCreateDailySpreadState();
        activeSpreadDateRef.current = nextDaySpread.dateKey;
        setMode(nextDaySpread.mode);
        setCards(nextDaySpread.cards);
        setIsCard2Reversed(nextDaySpread.isCard2Reversed);
        setIsCard2AReversed(nextDaySpread.isCard2AReversed);
        setIsCard2BReversed(nextDaySpread.isCard2BReversed);
        setMenhBranchNumber(nextDaySpread.menhBranchNumber);
        if (nextDaySpread.nguCheDice) {
          setNguCheDice(nextDaySpread.nguCheDice);
        }
        setIsRitualCompleted(false);
        setIsKeepCards(true);
      }
    };
    window.addEventListener("focus", checkNextDayRollover);
    document.addEventListener("visibilitychange", checkNextDayRollover);
    return () => {
      window.removeEventListener("focus", checkNextDayRollover);
      document.removeEventListener("visibilitychange", checkNextDayRollover);
    };
  }, []);

  const handleToggleCard2Reversed = useCallback(() => {
    setIsCard2Reversed((prev) => !prev);
  }, []);

  const handleToggleCard2AReversed = useCallback(() => {
    setIsCard2AReversed((prev) => !prev);
  }, []);

  const handleToggleCard2BReversed = useCallback(() => {
    setIsCard2BReversed((prev) => !prev);
  }, []);

  const handleRerollMenhBranch = useCallback(() => {
    let nextMenh = rollRandomMenhBranch();
    if (TWELVE_BRANCHES_DATA.length > 1) {
      let guard = 0;
      while (nextMenh === menhBranchNumber && guard < 12) {
        nextMenh = rollRandomMenhBranch();
        guard++;
      }
    }
    setMenhBranchNumber(nextMenh);
    setCards((prev) => (mode === "thap_nhi" ? applyTwelveHousesToCards(prev, nextMenh) : prev));
    const branchInfo = TWELVE_BRANCHES_DATA.find((b) => b.number === nextMenh);
    setCopiedToast(
      `🎲 Đã tự động an ngẫu nhiên ★ Cung Mệnh sang Địa Chi ${branchInfo?.name || nextMenh} (${branchInfo?.lunarMonth || ""})!`
    );
    setTimeout(() => setCopiedToast(null), 3200);
  }, [menhBranchNumber, mode]);

  const handleRerollKhongMinhLine = useCallback(() => {
    if (mode !== "khong_minh") return;
    const currentLast = cards[2];
    if (!currentLast) return;
    const prevLine = currentLast.khongMinhLine || currentLast.yaoNumber || 1;
    let nextLine = Math.floor(Math.random() * 6) + 1;
    let guard = 0;
    while (nextLine === prevLine && guard < 12) {
      nextLine = Math.floor(Math.random() * 6) + 1;
      guard++;
    }
    const updated = applyKhongMinhToThreeCards(cards, nextLine);
    setCards(updated);
    const updatedLast = updated[2];
    if (updatedLast) {
      setSelectedCard((prev) => (prev && prev.slotIndex === 2 ? updatedLast : prev));
    }
    setCopiedToast(
      `🎲 Lá 3 (${currentLast.name}): Đã random động sang Hào ${nextLine} ➔ Quẻ Khổng Minh #${updatedLast?.khongMinhOracleNum || ""}!`
    );
    setTimeout(() => setCopiedToast(null), 3200);
  }, [mode, cards]);

  /* Tự động tải dữ liệu Họa Cảnh & Thơ Đoán Cố Cung (1482) cho Lá 3 Quẻ Chủ khi mở chế độ Đoán Dịch Tinh Túy */
  useEffect(() => {
    if (!hasActiveSpread || mode !== "ngu_che") return;
    const primaryHexNum = cards[2]?.hexNumber || cards[0]?.hexNumber;
    if (!primaryHexNum) return;
    let cancelled = false;
    setNguCheLoading(true);
    loadNguCheHexagram(primaryHexNum)
      .then((data) => {
        if (!cancelled) {
          setNguCheHexData(data);
          setNguCheLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNguCheLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [hasActiveSpread, mode, cards[2]?.hexNumber, cards[0]?.hexNumber]);

  /* Anchors for scroll physics */
  const heroAnchorRef = useRef<HTMLDivElement>(null);
  const destinyAnchorRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const destinyTitleRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const featuresAnchorRef = useRef<HTMLDivElement>(null);
  const featuresSecRef = useRef<HTMLElement>(null);

  /* Layer & stage refs */
  const layerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pullShellRefs = useRef<(HTMLDivElement | null)[]>([]);

  /* Hiệu ứng kéo lá bài ra tại Thiên Bàn Huyền Đàn (lia chuột, chạm/nhấn tay, bàn phím) */
  const isHeroAltarRef = useRef<boolean>(true);
  const [isHeroFanActive, setIsHeroFanActive] = useState<boolean>(true);
  const [heroPulledIdx, setHeroPulledIdx] = useState<number | null>(null);
  const [heroPressedIdx, setHeroPressedIdx] = useState<number | null>(null);
  const heroPulledIdxRef = useRef<number | null>(null);
  const heroPressedIdxRef = useRef<number | null>(null);
  const heroLeaveTimerRef = useRef<number | null>(null);
  const heroTiltRafRef = useRef<number | null>(null);
  const suppressNextCardClickRef = useRef<boolean>(false);
  const suppressClickTimerRef = useRef<number | null>(null);
  const heroDragStateRef = useRef<{
    idx: number;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    wasAlreadyPulled: boolean;
    moved: boolean;
    scrubbed: boolean;
  } | null>(null);

  const resetPullShellMotionVars = useCallback((idx: number | null) => {
    if (idx === null) return;
    const shell = pullShellRefs.current[idx];
    if (!shell) return;
    shell.removeAttribute("data-dragging");
    shell.style.setProperty("--drag-x", "0px");
    shell.style.setProperty("--drag-y", "0px");
    shell.style.setProperty("--tilt-x", "0deg");
    shell.style.setProperty("--tilt-y", "0deg");
    shell.style.setProperty("--sheen-x", "50%");
    shell.style.setProperty("--sheen-y", "26%");
  }, []);

  const syncHeroPulledZIndex = useCallback((activeIdx: number | null) => {
    const slots = slotRefs.current;
    const inHero = isHeroAltarRef.current;
    for (let i = 0; i < slots.length; i++) {
      const sl = slots[i];
      if (!sl) continue;
      if (inHero && activeIdx === i) {
        sl.style.zIndex = "65";
      } else if (sl.dataset.baseZ) {
        sl.style.zIndex = sl.dataset.baseZ;
      }
    }
  }, []);

  const setHeroPulledCard = useCallback(
    (nextIdx: number | null) => {
      if (heroLeaveTimerRef.current !== null) {
        window.clearTimeout(heroLeaveTimerRef.current);
        heroLeaveTimerRef.current = null;
      }
      const prevIdx = heroPulledIdxRef.current;
      if (prevIdx !== null && prevIdx !== nextIdx) {
        resetPullShellMotionVars(prevIdx);
      }
      heroPulledIdxRef.current = nextIdx;
      syncHeroPulledZIndex(nextIdx);
      setHeroPulledIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    },
    [resetPullShellMotionVars, syncHeroPulledZIndex]
  );

  const setHeroPressedCard = useCallback((nextIdx: number | null) => {
    heroPressedIdxRef.current = nextIdx;
    setHeroPressedIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  }, []);

  const clearHeroCardPull = useCallback(() => {
    if (heroLeaveTimerRef.current !== null) {
      window.clearTimeout(heroLeaveTimerRef.current);
      heroLeaveTimerRef.current = null;
    }
    if (heroTiltRafRef.current !== null) {
      window.cancelAnimationFrame(heroTiltRafRef.current);
      heroTiltRafRef.current = null;
    }
    if (heroPulledIdxRef.current !== null) {
      resetPullShellMotionVars(heroPulledIdxRef.current);
    }
    if (heroPressedIdxRef.current !== null) {
      resetPullShellMotionVars(heroPressedIdxRef.current);
    }
    heroDragStateRef.current = null;
    heroPulledIdxRef.current = null;
    heroPressedIdxRef.current = null;
    syncHeroPulledZIndex(null);
    setHeroPulledIdx(null);
    setHeroPressedIdx(null);
  }, [resetPullShellMotionVars, syncHeroPulledZIndex]);

  const scheduleSuppressNextClick = useCallback(() => {
    suppressNextCardClickRef.current = true;
    if (suppressClickTimerRef.current !== null) {
      window.clearTimeout(suppressClickTimerRef.current);
    }
    suppressClickTimerRef.current = window.setTimeout(() => {
      suppressNextCardClickRef.current = false;
      suppressClickTimerRef.current = null;
    }, 360);
  }, []);

  const applyElasticPullOffset = useCallback(
    (cardIdx: number, rawDx: number, rawDy: number, maxX: number, maxUpY: number, maxDownY: number) => {
      const slot = slotRefs.current[cardIdx];
      const shell = pullShellRefs.current[cardIdx];
      if (!shell) return;
      const fanRotDeg = parseFloat(slot?.dataset.fanRot || "0") || 0;
      const rad = (-fanRotDeg * Math.PI) / 180;
      const cosR = Math.cos(rad);
      const sinR = Math.sin(rad);
      const localDx = rawDx * cosR - rawDy * sinR;
      const localDy = rawDx * sinR + rawDy * cosR;
      const elasticX = Math.tanh(localDx / 58) * maxX;
      const elasticY =
        localDy < 0
          ? Math.tanh(localDy / 68) * maxUpY
          : Math.tanh(localDy / 68) * maxDownY;
      shell.setAttribute("data-dragging", "true");
      shell.style.setProperty("--drag-x", `${elasticX.toFixed(1)}px`);
      shell.style.setProperty("--drag-y", `${elasticY.toFixed(1)}px`);
    },
    []
  );

  const handleHeroCardPointerEnter = useCallback(
    (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch" || !isHeroAltarRef.current) return;
      setHeroPulledCard(idx);
    },
    [setHeroPulledCard]
  );

  const handleHeroCardPointerLeave = useCallback(
    (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") return;
      if (heroDragStateRef.current && heroDragStateRef.current.idx === idx) return;
      resetPullShellMotionVars(idx);
      const rel = e.relatedTarget;
      if (rel instanceof Element && rel.closest(".destiny-card-item")) {
        return;
      }
      if (heroLeaveTimerRef.current !== null) {
        window.clearTimeout(heroLeaveTimerRef.current);
      }
      heroLeaveTimerRef.current = window.setTimeout(() => {
        heroLeaveTimerRef.current = null;
        if (heroPulledIdxRef.current === idx && heroPressedIdxRef.current === null) {
          setHeroPulledCard(null);
        }
      }, 55);
    },
    [resetPullShellMotionVars, setHeroPulledCard]
  );

  const handleHeroCardPointerDown = useCallback(
    (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (!isHeroAltarRef.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      suppressNextCardClickRef.current = false;
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
        suppressClickTimerRef.current = null;
      }
      if (heroLeaveTimerRef.current !== null) {
        window.clearTimeout(heroLeaveTimerRef.current);
        heroLeaveTimerRef.current = null;
      }

      const wasAlreadyPulled = heroPulledIdxRef.current === idx;
      heroDragStateRef.current = {
        idx,
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        startX: e.clientX,
        startY: e.clientY,
        wasAlreadyPulled,
        moved: false,
        scrubbed: false,
      };

      setHeroPulledCard(idx);
      setHeroPressedCard(idx);

      if (e.pointerType === "mouse") {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture is unavailable
        }
      } else if (e.pointerType === "touch") {
        try {
          if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
            navigator.vibrate(10);
          }
        } catch {
          // ignore unsupported haptics
        }
      }
    },
    [setHeroPressedCard, setHeroPulledCard]
  );

  const handleHeroCardPointerMove = useCallback(
    (idx: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (!isHeroAltarRef.current) return;
      const drag = heroDragStateRef.current;

      if (drag && drag.pointerId === e.pointerId) {
        const rawDx = e.clientX - drag.startX;
        const rawDy = e.clientY - drag.startY;
        const dist = Math.hypot(rawDx, rawDy);
        if (dist > 8) {
          drag.moved = true;
        }

        if (drag.pointerType === "touch") {
          if (Math.abs(rawDx) > 8 && Math.abs(rawDx) >= Math.abs(rawDy) * 0.85) {
            const hitEls = document.elementsFromPoint(e.clientX, e.clientY);
            let targetIdx: number | null = null;
            for (const el of hitEls) {
              const cardEl = el.closest?.(".destiny-card-item[data-card-idx]") as HTMLElement | null;
              if (cardEl) {
                const parsed = Number(cardEl.dataset.cardIdx);
                if (!Number.isNaN(parsed)) {
                  targetIdx = parsed;
                  break;
                }
              }
            }
            if (targetIdx !== null && targetIdx !== heroPulledIdxRef.current) {
              drag.scrubbed = true;
              drag.idx = targetIdx;
              drag.startX = e.clientX;
              drag.startY = e.clientY;
              setHeroPulledCard(targetIdx);
              setHeroPressedCard(targetIdx);
              try {
                if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
                  navigator.vibrate(8);
                }
              } catch {
                // ignore
              }
              return;
            }
          }
          if (dist > 4) {
            applyElasticPullOffset(drag.idx, rawDx, rawDy, 20, 28, 10);
          }
          return;
        }

        // Mouse / pen press-and-pull drag
        if (dist > 4) {
          applyElasticPullOffset(drag.idx, rawDx, rawDy, 26, 36, 12);
        }
        return;
      }

      // Hover 3D inspection tilt + gilded sheen follow (mouse only, zero React re-render)
      if (e.pointerType !== "mouse" || heroPulledIdxRef.current !== idx) return;
      const shell = pullShellRefs.current[idx];
      if (!shell) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

      if (heroTiltRafRef.current !== null) return;
      heroTiltRafRef.current = window.requestAnimationFrame(() => {
        heroTiltRafRef.current = null;
        if (heroPulledIdxRef.current !== idx) return;
        const activeShell = pullShellRefs.current[idx];
        if (!activeShell) return;
        activeShell.style.setProperty("--tilt-x", `${(-ny * 5 + 2.5).toFixed(2)}deg`);
        activeShell.style.setProperty("--tilt-y", `${(nx * 6).toFixed(2)}deg`);
        activeShell.style.setProperty("--sheen-x", `${((nx + 1) * 50).toFixed(1)}%`);
        activeShell.style.setProperty("--sheen-y", `${((ny + 1) * 50).toFixed(1)}%`);
      });
    },
    [applyElasticPullOffset, setHeroPressedCard, setHeroPulledCard]
  );

  const handleHeroCardPointerEnd = useCallback(
    (idx: number, e: React.PointerEvent<HTMLDivElement>, isCancel: boolean) => {
      if (e.pointerType === "mouse") {
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // ignore
        }
      }

      const drag = heroDragStateRef.current;
      heroDragStateRef.current = null;

      const activeShellIdx = drag?.idx ?? heroPressedIdxRef.current ?? idx;
      const shell = pullShellRefs.current[activeShellIdx];
      if (shell) {
        shell.removeAttribute("data-dragging");
        shell.style.setProperty("--drag-x", "0px");
        shell.style.setProperty("--drag-y", "0px");
      }

      setHeroPressedCard(null);
      if (!drag) return;

      if (isCancel) {
        if (drag.pointerType === "touch" && !drag.wasAlreadyPulled) {
          setHeroPulledCard(null);
        }
        return;
      }

      if (drag.pointerType === "touch") {
        if (!drag.wasAlreadyPulled || drag.moved || drag.scrubbed) {
          scheduleSuppressNextClick();
        }
      } else if (drag.moved) {
        scheduleSuppressNextClick();
      }
    },
    [scheduleSuppressNextClick, setHeroPressedCard, setHeroPulledCard]
  );

  useEffect(() => {
    return () => {
      if (heroLeaveTimerRef.current !== null) window.clearTimeout(heroLeaveTimerRef.current);
      if (heroTiltRafRef.current !== null) window.cancelAnimationFrame(heroTiltRafRef.current);
      if (suppressClickTimerRef.current !== null) window.clearTimeout(suppressClickTimerRef.current);
    };
  }, []);

  const handleInspectOrbitHexagram = useCallback(
    (hexNum: number, yaoNum?: number | null, slotDeckId?: RitualDeckId) => {
      const h = HEXAGRAMS.find((item) => item.number === hexNum) || HEXAGRAMS[0];
      const effectiveDeck: RitualDeckId = slotDeckId || selectedDeckId || "deck_cuu_nhi_vi";
      setModalCardView("both");

      if (effectiveDeck === "deck_cuu_nhi_vi" && yaoNum && yaoNum >= 1 && yaoNum <= 6) {
        const line = h.lineMeanings?.find((m) => m.line === yaoNum);
        const yaoName = line?.name || `Hào ${yaoNum}`;
        setSelectedCard({
          id: `orbit-yao-${h.number}-${yaoNum}`,
          type: "yao",
          hexNumber: h.number,
          yaoNumber: yaoNum,
          symbol: h.symbol,
          hanzi: yaoName,
          name: `Quẻ #${h.number}: ${h.name} · ${yaoName}`,
          sub: `Bộ Cửu Nhị · 384 Hào Tượng (Hào ${yaoNum}/6)`,
          desc: `${line?.text || ""} — ${line?.meaning || ""}`,
          img: `/assets/oss/${h.number}/${h.number}-${yaoNum}a.webp`,
          backImg: `/assets/oss/${h.number}/${h.number}-${yaoNum}b.webp`,
          positionLabel: "Thiên Bàn Huyền Đàn · Bộ Cửu Nhị (448 Lá)",
          positionDesc: "Nhấp từ vòng xoay Thiên Bàn để chiêm ngưỡng thẻ Hào Tượng",
          deckNumber: 1,
          slotIndex: 0,
        });
        return;
      }

      const isBo1 = effectiveDeck === "deck_bo_1";
      setSelectedCard({
        id: `orbit-hex-${effectiveDeck}-${h.number}`,
        type: "hexagram",
        hexNumber: h.number,
        symbol: h.symbol,
        hanzi: h.hanzi || h.name,
        name: `Quẻ #${h.number}: ${h.name}`,
        sub: isBo1 ? `Bộ 1 · 64 Lá Gốc (#${h.number})` : `Bộ Cửu Nhị · 64 Quẻ Chu Dịch (#${h.number})`,
        desc: `Thoán từ: "${h.judgment}" | Đại Tượng: "${h.image}" — ${h.overview || h.advice}`,
        img: isBo1 ? `/decks/deck_bo_1/${h.number}.png` : `/assets/oss/${h.number}/${h.number}a.webp`,
        backImg: isBo1 ? `/decks/deck_bo_1/back.jpg` : `/assets/oss/${h.number}/${h.number}b.webp`,
        positionLabel: isBo1 ? "Thiên Bàn Huyền Đàn · Bộ 1 (64 Lá Gốc)" : "Thiên Bàn Huyền Đàn · Bộ Cửu Nhị (448 Lá)",
        positionDesc: "Nhấp từ vòng xoay Thiên Bàn để chiêm ngưỡng trước khi khởi trận pháp",
        deckNumber: 1,
        slotIndex: 0,
      });
    },
    [selectedDeckId]
  );
  const [selectedCard, setSelectedCard] = useState<DynamicCardItem | null>(null);
  const [modalCardView, setModalCardView] = useState<"both" | "front" | "back">("both");
  const [isOracleOpen, setIsOracleOpen] = useState(false);
  const [isLifeConfigOpen, setIsLifeConfigOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  useEffect(() => {
    if (!isHeroFanActive || selectedCard) {
      clearHeroCardPull();
    }
  }, [isHeroFanActive, selectedCard, clearHeroCardPull]);

  useEffect(() => {
    clearHeroCardPull();
  }, [cards, mode, clearHeroCardPull]);

  useEffect(() => {
    if (heroPulledIdx === null) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest(".destiny-card-item, [data-hero-card-pill='true']")) {
        return;
      }
      clearHeroCardPull();
    };
    const handleEscRetract = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearHeroCardPull();
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown, { passive: true });
    document.addEventListener("keydown", handleEscRetract);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleEscRetract);
    };
  }, [heroPulledIdx, clearHeroCardPull]);

  /* Oracle mini-game state */
  const [oracleQuestion, setOracleQuestion] = useState("");
  const [coinsTossStep, setCoinsTossStep] = useState(0);
  const [lines, setLines] = useState<number[]>([]);
  const [isFlipping, setIsFlipping] = useState(false);
  const [oracleResult, setOracleResult] = useState<{ name: string; symbol: string; text: string; ai: string } | null>(null);

  /* Life config receipt state */
  const [birthDate, setBirthDate] = useState("2000-01-01");
  const [birthHour, setBirthHour] = useState("7-9");
  const [gender, setGender] = useState("Nam");
  const [receiptGenerated, setReceiptGenerated] = useState(false);

  /* Copy to AI states */
  const [copiedAI, setCopiedAI] = useState(false);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);

  /* Ref lưu ID quẻ tạm hiện tại đang mở trên màn hình */
  const currentTempSpreadIdRef = useRef<string | null>(null);

  /* Nội dung tâm niệm / Câu hỏi cho AI (Mặc định mỗi lần vào web sẽ luôn reset về chưa điền chữ) */
  const [userIntentQuestion, setUserIntentQuestion] = useState<string>("");
  const activeQuestionFieldRef = useRef<StructuredFieldKey>("initialQuestion");
  const voiceBasePartsRef = useRef<StructuredQuestionParts>({
    initialQuestion: "",
    currentPosition: "",
    optionsConsidered: "",
    hardConstraints: "",
  });
  /* Câu trả lời tại Hương Án Khởi Niệm · Câu Hỏi Chiêm Bốc (Căn cứ bắt buộc để mở khóa Chat và để Tiểu Long Cửu Nhị dựa vào khuyên bảo) */
  const [huongAnAnswer, setHuongAnAnswer] = useState<string>("");
  const [isHuongAnHighlighted, setIsHuongAnHighlighted] = useState<boolean>(false);
  /* Trạng thái đã nhấn nút "Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI" khi đã có câu hỏi */
  const [hasCopiedWithQuestion, setHasCopiedWithQuestion] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.removeItem("cuunhi_user_intent_question");
    } catch {}
  }, []);

  const handleQuestionChange = useCallback((val: string) => {
    setUserIntentQuestion(val);
    if (!val.trim()) {
      setHasCopiedWithQuestion(false);
      setHuongAnAnswer("");
    }
    if (currentTempSpreadIdRef.current) {
      updateTempSpreadItem(currentTempSpreadIdRef.current, { question: val });
    }
  }, []);

  /* Dự đoán của quẻ / Điềm báo dịch lý (Nằm ở giữa câu hỏi và đáp án) */
  const [hexagramPrediction, setHexagramPrediction] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("cuunhi_hexagram_prediction");
      if (saved) return saved;
    } catch {}
    return "";
  });

  const handleHexagramPredictionChange = useCallback((val: string) => {
    setHexagramPrediction(val);
    try {
      localStorage.setItem("cuunhi_hexagram_prediction", val);
    } catch {}
    if (currentTempSpreadIdRef.current) {
      updateTempSpreadItem(currentTempSpreadIdRef.current, { hexagramPrediction: val });
    }
  }, []);

  /* Đáp án tự điền / Chiêm nghiệm thực tế của người dùng */
  const [userCustomAnswer, setUserCustomAnswer] = useState(() => {
    try {
      return localStorage.getItem("cuunhi_user_custom_answer") || "";
    } catch {
      return "";
    }
  });

  const handleCustomAnswerChange = useCallback((val: string) => {
    setUserCustomAnswer(val);
    try {
      localStorage.setItem("cuunhi_user_custom_answer", val);
    } catch {}
    if (currentTempSpreadIdRef.current) {
      updateTempSpreadItem(currentTempSpreadIdRef.current, { userAnswer: val });
    }
  }, []);

  /* Cửu Long tự động tổng hợp câu trả lời Hương Án ngầm phía sau dựa trên câu hỏi & quẻ đang trải (không hiển thị ra giao diện) */
  const getAutoHuongAnAnswer = useCallback(() => {
    const qClean = userIntentQuestion.trim();
    if (!qClean) return "";
    const pred = generateHexagramPrediction(cards, mode, isCard2Reversed, qClean, {
      isCard2AReversed,
      isCard2BReversed,
      menhBranchNumber,
      nguCheDice,
    });
    const firstCard = mode === "khong_minh" || mode === "ngu_che" ? cards[2] || cards[0] : cards[0];
    const book0 = BOOK_HEXAGRAMS.find((b) => b.number === firstCard?.hexNumber) || BOOK_HEXAGRAMS[0];
    return [
      `📕 Tôn chỉ Sách Thuyết Minh (Quẻ #${book0.number} ${book0.name}): "${book0.redHeadline}" — ${book0.destiny}`,
      pred,
    ]
      .filter(Boolean)
      .join("\n");
  }, [userIntentQuestion, cards, mode, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice]);

  useEffect(() => {
    const autoAns = getAutoHuongAnAnswer();
    setHuongAnAnswer(autoAns);
  }, [getAutoHuongAnAnswer]);

  const isHuongAnReadyForChat = Boolean(userIntentQuestion.trim());

  const scrollToHuongAnForChat = useCallback(() => {
    setIsPhoneChatModalExpanded(false);
    setIsHuongAnHighlighted(true);
    setTimeout(() => setIsHuongAnHighlighted(false), 3200);
    const huongAnEl = document.getElementById("huong-an-khoi-niem");
    if (huongAnEl) {
      huongAnEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => {
      const qInput = document.getElementById("user-intent-question-input") as HTMLTextAreaElement | null;
      if (qInput) qInput.focus();
    }, 350);
  }, []);

  const handleRefreshPredictionFromCards = useCallback(() => {
    const pred = generateHexagramPrediction(cards, mode, isCard2Reversed, userIntentQuestion, {
      isCard2AReversed,
      isCard2BReversed,
      menhBranchNumber,
      nguCheDice,
    });
    handleHexagramPredictionChange(pred);
    if (userIntentQuestion && userIntentQuestion.trim()) {
      setCopiedToast("✨ Đã tham khảo tâm niệm & điền gợi ý dự đoán từ quẻ!");
    } else {
      setCopiedToast("💡 Đã điền dự đoán từ quẻ. Nhập tâm niệm ở trên để dự đoán sát việc hơn!");
    }
    setTimeout(() => setCopiedToast(null), 3000);
  }, [cards, mode, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, userIntentQuestion, handleHexagramPredictionChange]);

  /* Quản lý danh sách quẻ đã lưu & Popups */
  const [savedSpreads, setSavedSpreads] = useState<SavedSpreadItem[]>(() => {
    return typeof window !== "undefined" ? getSavedSpreads() : [];
  });
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState<boolean>(false);
  const [isSavedSpreadsModalOpen, setIsSavedSpreadsModalOpen] = useState<boolean>(false);

  /* Quản lý danh sách quẻ tạm thời trong ngày (chưa nhấn lưu) */
  const [tempSpreads, setTempSpreads] = useState<TempSpreadItem[]>(() => {
    return typeof window !== "undefined" ? getTodayTempSpreads() : [];
  });
  const [isTempSpreadsModalOpen, setIsTempSpreadsModalOpen] = useState<boolean>(false);

  const reloadSavedSpreads = useCallback(() => {
    setSavedSpreads(getSavedSpreads());
  }, []);

  const reloadTempSpreads = useCallback(() => {
    setTempSpreads(getTodayTempSpreads());
  }, []);

  /* Hàm ghi nhận một quẻ vừa mở vào danh sách quẻ tạm thời trong ngày */
  const recordDrawnSpreadToTemp = useCallback((
    targetMode: SpreadMode,
    targetCards: DynamicCardItem[],
    targetReversed?: boolean,
    targetRitual?: boolean,
    customQuestion?: string,
    customPrediction?: string,
    extraOpts?: {
      isCard2AReversed?: boolean;
      isCard2BReversed?: boolean;
      menhBranchNumber?: number;
      nguCheDice?: number;
    }
  ) => {
    if (!Array.isArray(targetCards) || targetCards.length === 0) return;
    const spreadTitle = SPREAD_MODE_NAMES[targetMode] || "Trận Pháp Kinh Dịch";
    const item = addTempSpreadItem({
      mode: targetMode,
      spreadTitle,
      cards: targetCards,
      isCard2Reversed: targetMode === "thap_tinh" ? targetReversed : undefined,
      isCard2AReversed: targetMode === "thap_nhat" ? extraOpts?.isCard2AReversed : undefined,
      isCard2BReversed: targetMode === "thap_nhat" ? extraOpts?.isCard2BReversed : undefined,
      menhBranchNumber: targetMode === "thap_nhi" ? extraOpts?.menhBranchNumber : undefined,
      nguCheDice: targetMode === "ngu_che" ? extraOpts?.nguCheDice : undefined,
      question: typeof customQuestion === "string" ? customQuestion : userIntentQuestion,
      hexagramPrediction: typeof customPrediction === "string" ? customPrediction : hexagramPrediction,
      isRitualCompleted: targetRitual,
    });
    if (item) {
      currentTempSpreadIdRef.current = item.id;
      setTempSpreads(getTodayTempSpreads());
    }
  }, [userIntentQuestion, hexagramPrediction]);

  /* Tự động ghi nhận quẻ của ngày khi mở ứng dụng (không tạo bản trùng khi F5 / reset web) */
  const initialTempRecordedRef = useRef<boolean>(false);
  useEffect(() => {
    if (!initialTempRecordedRef.current && cards.length > 0) {
      initialTempRecordedRef.current = true;
      const existingToday = getTodayTempSpreads().find(
        (t) =>
          t.mode === mode &&
          Array.isArray(t.cards) &&
          t.cards.length === cards.length &&
          t.cards.every((c: any, idx: number) => c?.id === cards[idx]?.id)
      );
      if (existingToday) {
        currentTempSpreadIdRef.current = existingToday.id;
      } else {
        recordDrawnSpreadToTemp(mode, cards, isCard2Reversed, isRitualCompleted, userIntentQuestion, hexagramPrediction, {
          isCard2AReversed,
          isCard2BReversed,
          menhBranchNumber,
          nguCheDice,
        });
      }
    }
  }, []);

  const handleConfirmSaveSpread = useCallback((data: { question: string; prediction: string; answer: string }) => {
    if (data.question !== userIntentQuestion) {
      handleQuestionChange(data.question);
    }
    if (data.prediction !== hexagramPrediction) {
      handleHexagramPredictionChange(data.prediction);
    }
    if (data.answer !== userCustomAnswer) {
      handleCustomAnswerChange(data.answer);
    }

    const spreadTitle = SPREAD_MODE_NAMES[mode] || "Trận Pháp Kinh Dịch";
    saveSpreadItem({
      mode,
      spreadTitle,
      cards,
      isCard2Reversed: mode === "thap_tinh" ? isCard2Reversed : undefined,
      isCard2AReversed: mode === "thap_nhat" ? isCard2AReversed : undefined,
      isCard2BReversed: mode === "thap_nhat" ? isCard2BReversed : undefined,
      menhBranchNumber: mode === "thap_nhi" ? menhBranchNumber : undefined,
      nguCheDice: mode === "ngu_che" ? nguCheDice : undefined,
      question: data.question,
      hexagramPrediction: data.prediction,
      userAnswer: data.answer,
      isRitualCompleted,
    });

    // Quẻ này đã được nhấn lưu chính thức, gỡ khỏi danh sách quẻ tạm chưa lưu
    if (currentTempSpreadIdRef.current) {
      markTempSpreadAsSaved(currentTempSpreadIdRef.current);
    } else {
      markTempSpreadAsSaved(cards);
    }

    reloadSavedSpreads();
    reloadTempSpreads();
    setIsSaveDialogOpen(false);
    setCopiedToast("💾 Đã lưu quẻ (kèm câu hỏi, dự đoán & đáp án) thành công!");
    setTimeout(() => setCopiedToast(null), 3000);
  }, [mode, cards, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, isRitualCompleted, userIntentQuestion, hexagramPrediction, userCustomAnswer, handleQuestionChange, handleHexagramPredictionChange, handleCustomAnswerChange, reloadSavedSpreads, reloadTempSpreads]);

  const handleLoadSavedSpread = useCallback((item: SavedSpreadItem) => {
    const loadedMode = item.mode && SPREAD_MODES.includes(item.mode as SpreadMode) ? (item.mode as SpreadMode) : mode;
    if (!TEMPORARILY_HIDE_OTHER_SPREADS && !isRegisteredMember && loadedMode !== "khong_minh") {
      pendingLockedModeRef.current = loadedMode;
      setIsSavedSpreadsModalOpen(false);
      setCopiedToast("🔒 Chỉ thành viên đăng ký / đăng nhập mới sử dụng được full quẻ trận. Vui lòng đăng nhập!");
      setTimeout(() => setCopiedToast(null), 4000);
      onOpenAuthModal?.("login");
      return;
    }
    setMode(loadedMode);
    const loadedMenh =
      typeof item.menhBranchNumber === "number" && item.menhBranchNumber >= 1 && item.menhBranchNumber <= 12
        ? item.menhBranchNumber
        : item.cards?.find((c: any) => c?.isMenhCung)?.branchNumber || menhBranchNumber;
    const loadedNguCheDice =
      typeof item.nguCheDice === "number" && item.nguCheDice >= 1 && item.nguCheDice <= 12
        ? item.nguCheDice
        : item.cards?.[2]?.nguCheDice || nguCheDice;
    if (loadedMode === "thap_nhi") {
      setMenhBranchNumber(loadedMenh);
    } else if (loadedMode === "ngu_che") {
      setNguCheDice(loadedNguCheDice);
      setNguCheCastTimestamp(item.timestamp || Date.now());
    }
    if (Array.isArray(item.cards) && item.cards.length > 0) {
      let loadedCards: DynamicCardItem[] =
        loadedMode === "thap_la" &&
        item.cards.length >= 2 &&
        item.cards[0]?.hexNumber !== undefined &&
        item.cards[0]?.hexNumber === item.cards[1]?.hexNumber
          ? item.cards.slice(0, 2)
          : item.cards;
      if (loadedMode === "thap_nhi") {
        loadedCards = applyTwelveHousesToCards(loadedCards, loadedMenh);
      } else if (loadedMode === "khong_minh") {
        loadedCards = applyKhongMinhToThreeCards(loadedCards);
      } else if (loadedMode === "ngu_che") {
        loadedCards = applyNguCheToThreeCards(loadedCards, loadedNguCheDice, item.timestamp);
      }
      setCards(loadedCards);
    }
    if (typeof item.isCard2Reversed === "boolean") {
      setIsCard2Reversed(item.isCard2Reversed);
    }
    if (typeof item.isCard2AReversed === "boolean") {
      setIsCard2AReversed(item.isCard2AReversed);
    }
    if (typeof item.isCard2BReversed === "boolean") {
      setIsCard2BReversed(item.isCard2BReversed);
    }
    if (typeof item.isRitualCompleted === "boolean") {
      setIsRitualCompleted(item.isRitualCompleted);
    }
    if (typeof item.question === "string") {
      handleQuestionChange(item.question);
    }
    if (typeof item.hexagramPrediction === "string") {
      handleHexagramPredictionChange(item.hexagramPrediction);
    }
    if (typeof item.userAnswer === "string") {
      handleCustomAnswerChange(item.userAnswer);
    }

    setSpreadChoice(loadedMode);
    setHasActiveSpread(true);
    setRitualStage(3);
    setIsKeepCards(true);
    setIsSavedSpreadsModalOpen(false);
    setCopiedToast(`📂 Đã mở quẻ: ${item.spreadTitle} (Đã giữ nguyên quẻ)`);
    setTimeout(() => setCopiedToast(null), 3500);

    setTimeout(() => {
      if (requestTickRef.current) requestTickRef.current();
      const sec = document.getElementById("destiny-cards");
      if (sec) {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  }, [isRegisteredMember, onOpenAuthModal, mode, menhBranchNumber, nguCheDice, handleQuestionChange, handleHexagramPredictionChange, handleCustomAnswerChange]);

  const [showPhoneVideoMode, setShowPhoneVideoMode] = useState<boolean>(true);
  const getTodayDragonDateKey = useCallback(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }, []);
  const [dragonWakeState, setDragonWakeState] = useState<"sleeping" | "waking" | "awake">("awake");
  const isDragonSleeping = false;
  const [isDragonUnlocked, setIsDragonUnlocked] = useState<boolean>(true);
  const isDragonLocked = false;
  const dragonUnlockTimerRef = useRef<number | null>(null);
  const [dragonIdleAct, setDragonIdleAct] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7>(0);
  const [dragonAutoFullAct, setDragonAutoFullAct] = useState<6 | 7>(6);
  const [isPlayingCopyFullClips, setIsPlayingCopyFullClips] = useState<boolean>(false);
  const [isDragonAutoCycle, setIsDragonAutoCycle] = useState<boolean>(false);
  const [isDragonSendingFinale, setIsDragonSendingFinale] = useState<boolean>(false);
  const dragonVideoRef = useRef<HTMLVideoElement | null>(null);

  /* ── Trạng thái Khung Chatbox, Bách Khoa 64 Quẻ, Blog Dịch Học & Video Thủy Mặc trong màn hình điện thoại Cửu Nhị Tiểu Long ── */
  const [phoneDisplayTab, setPhoneDisplayTab] = useState<"chat" | "bakh_khoa" | "blog" | "thuy_mac" | "stage">("chat");
  const [isExportingInkWashClip, setIsExportingInkWashClip] = useState<boolean>(false);
  const [inkWashWorkingAct, setInkWashWorkingAct] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [inkWashExportPercent, setInkWashExportPercent] = useState<number>(0);
  const [inkWashExportStage, setInkWashExportStage] = useState<string>(
    "Tiểu Long Cửu Nhị sẵn sàng xuất Video Thủy Mặc ngắn gọn trả lời trực tiếp câu hỏi từ quẻ"
  );
  const [conciseInkWashResult, setConciseInkWashResult] = useState<{
    question: string;
    hexagram_title: string;
    direct_answer: string;
    card_analyses: Array<{
      card_number: number;
      card_title: string;
      position_label: string;
      concise_analysis: string;
    }>;
    key_turning_point: string;
    final_verdict: string;
    seal_chars: string;
    video_url: string;
    video_ext: string;
    audio_url?: string;
    duration: number;
  } | null>(null);
  const [selectedPhoneHexNum, setSelectedPhoneHexNum] = useState<number>(() =>
    (mode === "khong_minh" || mode === "ngu_che" ? cards[2]?.hexNumber : cards[0]?.hexNumber) || 1
  );
  const [selectedPhoneYaoNum, setSelectedPhoneYaoNum] = useState<number | null>(() =>
    mode === "khong_minh"
      ? cards[2]?.khongMinhLine || cards[2]?.yaoNumber || null
      : mode === "ngu_che"
      ? cards[2]?.nguCheDice && cards[2].nguCheDice <= 6
        ? cards[2].nguCheDice
        : null
      : cards[0]?.yaoNumber || null
  );
  useEffect(() => {
    const primaryCard = mode === "khong_minh" || mode === "ngu_che" ? cards[2] || cards[0] : cards[0];
    if (primaryCard?.hexNumber) {
      setSelectedPhoneHexNum(primaryCard.hexNumber);
      setSelectedPhoneYaoNum(
        mode === "ngu_che"
          ? primaryCard.nguCheDice && primaryCard.nguCheDice <= 6
            ? primaryCard.nguCheDice
            : null
          : primaryCard.khongMinhLine || primaryCard.yaoNumber || null
      );
    }
  }, [cards, mode]);
  const [isPhoneChatModalExpanded, setIsPhoneChatModalExpanded] = useState<boolean>(false);
  const [isPhoneMockupHighlighted, setIsPhoneMockupHighlighted] = useState<boolean>(false);
  const [phoneChatMessages, setPhoneChatMessages] = useState<
    Array<{
      id: string;
      role: "user" | "assistant";
      content: string;
      timestamp: string;
      poseBadge?: string;
      hexagramFocus?: string;
    }>
  >([]);
  const [phoneChatInput, setPhoneChatInput] = useState<string>("");
  const [isPhoneChatLoading, setIsPhoneChatLoading] = useState<boolean>(false);
  const [phoneChatAct, setPhoneChatAct] = useState<1 | 2 | 3 | 5 | null>(null);
  const [copiedChatMsgId, setCopiedChatMsgId] = useState<string | null>(null);
  const [phoneQuickQuestions, setPhoneQuickQuestions] = useState<string[]>([
    "✨ Luận giải quẻ đang trải",
    "📚 Phân tích sâu theo Bách Khoa 64 Quẻ & 384 Hào",
    "📕 Dòng chữ đỏ & Đại tượng khuyên gì?",
    "📰 Góc nhìn Blog Dịch Học & Tâm Lý Học?",
    "💼 Công việc & Tài lộc theo quẻ?",
    "❤️ Tình cảm & Nhân duyên?",
  ]);
  const phoneChatScrollRef = useRef<HTMLDivElement | null>(null);
  const phoneModalChatScrollRef = useRef<HTMLDivElement | null>(null);
  const phoneChatActTimerRef = useRef<number | null>(null);

  const triggerDragonFullAnimations = useCallback(() => {
    if (!isDragonUnlocked) return;
    setDragonWakeState("awake");
    setShowPhoneVideoMode(false);
    setDragonAutoFullAct(6);
    setIsPlayingCopyFullClips(true);
    if (dragonVideoRef.current) {
      dragonVideoRef.current.currentTime = 0;
      dragonVideoRef.current.play().catch(() => {});
    }
  }, [isDragonUnlocked]);

  const handleCopySavedSpreadForAI = useCallback(async (item: SavedSpreadItem) => {
    triggerDragonFullAnimations();
    const text = await formatSpreadForAI(
      item.cards,
      item.mode as SpreadMode,
      item.isCard2Reversed,
      item.isRitualCompleted,
      item.question,
      item.hexagramPrediction,
      item.userAnswer,
      {
        isCard2AReversed: item.isCard2AReversed,
        isCard2BReversed: item.isCard2BReversed,
        menhBranchNumber: item.menhBranchNumber,
        nguCheDice: item.nguCheDice,
        nguCheTimestamp: item.timestamp,
      }
    );
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedToast(`📋 Đã chép quẻ "${item.spreadTitle}" (kèm câu hỏi & đáp án) cho AI!`);
      setTimeout(() => setCopiedToast(null), 3000);
    }
  }, [triggerDragonFullAnimations]);

  const handleLoadTempSpread = useCallback((item: TempSpreadItem) => {
    const loadedMode = item.mode && SPREAD_MODES.includes(item.mode as SpreadMode) ? (item.mode as SpreadMode) : mode;
    if (!TEMPORARILY_HIDE_OTHER_SPREADS && !isRegisteredMember && loadedMode !== "khong_minh") {
      pendingLockedModeRef.current = loadedMode;
      setIsTempSpreadsModalOpen(false);
      setCopiedToast("🔒 Chỉ thành viên đăng ký / đăng nhập mới sử dụng được full quẻ trận. Vui lòng đăng nhập!");
      setTimeout(() => setCopiedToast(null), 4000);
      onOpenAuthModal?.("login");
      return;
    }
    setMode(loadedMode);
    const loadedMenh =
      typeof item.menhBranchNumber === "number" && item.menhBranchNumber >= 1 && item.menhBranchNumber <= 12
        ? item.menhBranchNumber
        : item.cards?.find((c: any) => c?.isMenhCung)?.branchNumber || menhBranchNumber;
    const loadedNguCheDice =
      typeof item.nguCheDice === "number" && item.nguCheDice >= 1 && item.nguCheDice <= 12
        ? item.nguCheDice
        : item.cards?.[2]?.nguCheDice || nguCheDice;
    if (loadedMode === "thap_nhi") {
      setMenhBranchNumber(loadedMenh);
    } else if (loadedMode === "ngu_che") {
      setNguCheDice(loadedNguCheDice);
      setNguCheCastTimestamp(item.timestamp || Date.now());
    }
    if (Array.isArray(item.cards) && item.cards.length > 0) {
      let loadedCards: DynamicCardItem[] =
        loadedMode === "thap_la" &&
        item.cards.length >= 2 &&
        item.cards[0]?.hexNumber !== undefined &&
        item.cards[0]?.hexNumber === item.cards[1]?.hexNumber
          ? item.cards.slice(0, 2)
          : item.cards;
      if (loadedMode === "thap_nhi") {
        loadedCards = applyTwelveHousesToCards(loadedCards, loadedMenh);
      } else if (loadedMode === "khong_minh") {
        loadedCards = applyKhongMinhToThreeCards(loadedCards);
      } else if (loadedMode === "ngu_che") {
        loadedCards = applyNguCheToThreeCards(loadedCards, loadedNguCheDice, item.timestamp);
      }
      setCards(loadedCards);
    }
    if (typeof item.isCard2Reversed === "boolean") {
      setIsCard2Reversed(item.isCard2Reversed);
    }
    if (typeof item.isCard2AReversed === "boolean") {
      setIsCard2AReversed(item.isCard2AReversed);
    }
    if (typeof item.isCard2BReversed === "boolean") {
      setIsCard2BReversed(item.isCard2BReversed);
    }
    if (typeof item.isRitualCompleted === "boolean") {
      setIsRitualCompleted(item.isRitualCompleted);
    }
    if (typeof item.question === "string") {
      handleQuestionChange(item.question);
    }
    if (typeof item.hexagramPrediction === "string") {
      handleHexagramPredictionChange(item.hexagramPrediction);
    }
    if (typeof item.userAnswer === "string") {
      handleCustomAnswerChange(item.userAnswer);
    }

    currentTempSpreadIdRef.current = item.id;
    setSpreadChoice(loadedMode);
    setHasActiveSpread(true);
    setRitualStage(3);
    setIsKeepCards(true);
    setIsTempSpreadsModalOpen(false);
    setCopiedToast(`📂 Đã nạp quẻ tạm: ${item.spreadTitle} (Đã giữ nguyên quẻ)`);
    setTimeout(() => setCopiedToast(null), 3500);

    setTimeout(() => {
      if (requestTickRef.current) requestTickRef.current();
      const sec = document.getElementById("destiny-cards");
      if (sec) {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  }, [isRegisteredMember, onOpenAuthModal, mode, menhBranchNumber, nguCheDice, handleQuestionChange, handleHexagramPredictionChange, handleCustomAnswerChange]);

  const handleSaveTempSpreadPermanently = useCallback((item: TempSpreadItem) => {
    saveSpreadItem({
      mode: item.mode,
      spreadTitle: item.spreadTitle,
      cards: item.cards,
      isCard2Reversed: item.isCard2Reversed,
      isCard2AReversed: item.isCard2AReversed,
      isCard2BReversed: item.isCard2BReversed,
      menhBranchNumber: item.menhBranchNumber,
      nguCheDice: item.nguCheDice,
      question: item.question,
      hexagramPrediction: item.hexagramPrediction,
      userAnswer: item.userAnswer,
      isRitualCompleted: item.isRitualCompleted,
    });
    markTempSpreadAsSaved(item.id);
    reloadSavedSpreads();
    reloadTempSpreads();
    setCopiedToast(`💾 Đã chuyển quẻ "${item.spreadTitle}" vào danh sách quẻ đã lưu chính thức!`);
    setTimeout(() => setCopiedToast(null), 3500);
  }, [reloadSavedSpreads, reloadTempSpreads]);

  const handleCopyTempSpreadForAI = useCallback(async (item: TempSpreadItem) => {
    triggerDragonFullAnimations();
    const text = await formatSpreadForAI(
      item.cards,
      item.mode as SpreadMode,
      item.isCard2Reversed,
      item.isRitualCompleted,
      item.question,
      item.hexagramPrediction,
      item.userAnswer,
      {
        isCard2AReversed: item.isCard2AReversed,
        isCard2BReversed: item.isCard2BReversed,
        menhBranchNumber: item.menhBranchNumber,
        nguCheDice: item.nguCheDice,
        nguCheTimestamp: item.timestamp,
      }
    );
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedToast(`📋 Đã chép quẻ tạm "${item.spreadTitle}" cho AI!`);
      setTimeout(() => setCopiedToast(null), 3000);
    }
  }, [triggerDragonFullAnimations]);

  /* Trigger tick ref for recalculating physics */
  const requestTickRef = useRef<() => void>(() => {});
  const renderFullSpreadRef = useRef<() => void>(() => {});

  /* Card spread capture snapshot states */
  const [isCapturingSnapshot, setIsCapturingSnapshot] = useState(false);
  const [snapshotImageUrl, setSnapshotImageUrl] = useState<string | null>(null);
  const [isSnapshotModalOpen, setIsSnapshotModalOpen] = useState(false);
  const directHomeCardImgsRef = useRef<string[]>([]);

  /* ══════════════════════════════════════════════════════════════════
     YILORE CARD SCROLL & TILT PHYSICS ENGINE (DYNAMIC MULTI-MODE)
     ══════════════════════════════════════════════════════════════════ */
  useEffect(() => {
    const layer = layerRef.current;
    const stage = stageRef.current;
    if (!layer || !stage) return;

    let curX = 0, curY = 0, curG = 0, curF = 0, curHero = 0, curOpacity = 1;
    let tgtX = 0, tgtY = 0, tgtG = 0, tgtF = 0, tgtHero = 0, tgtOpacity = 1;
    let isAnimating = false;
    let isInitialized = false;

    function calcTargets() {
      if (!hasActiveSpreadRef.current) {
        tgtOpacity = 0;
        curOpacity = 0;
        tgtHero = 0;
        curHero = 0;
        return;
      }
      const scrollY = window.scrollY;
      const originX = window.innerWidth / 2;
      const originY = window.innerHeight / 2;
      const isDesktop = window.innerWidth >= 1024;

      let heroDocY = isDesktop ? window.innerHeight * 0.35 : window.innerHeight * 0.40;
      let destinyDocY = window.innerHeight * 1.45;
      let featuresDocY = window.innerHeight * 2.50;

      let heroStageX = isDesktop ? window.innerWidth * 0.25 : 0;
      let destinyStageX = 0;
      let featuresStageX = isDesktop ? window.innerWidth * 0.23 : 0;

      const hr = heroAnchorRef.current?.getBoundingClientRect();
      const dr = destinyAnchorRef.current?.getBoundingClientRect();
      const tr = destinyTitleRef.current?.getBoundingClientRect();
      const br = bridgeRef.current?.getBoundingClientRect();
      const cr = captionRef.current?.getBoundingClientRect();

      if (hr) {
        // Neo trực tiếp vào tâm khung Huyền Đàn Khởi Quẻ (#hero-card-anchor)
        heroDocY = hr.top + scrollY + hr.height / 2;
        heroStageX = (hr.left + hr.width / 2) - originX;
      }
      if (dr) {
        destinyDocY = dr.top + scrollY + dr.height / 2;
        destinyStageX = (dr.left + dr.width / 2) - originX;
      }
      if (featuresAnchorRef.current) {
        const fr = featuresAnchorRef.current.getBoundingClientRect();
        featuresDocY = fr.top + scrollY + fr.height / 2;
        featuresStageX = (fr.left + fr.width / 2) - originX;
      }

      const s1 = Math.max(120, destinyDocY - originY);
      // Giữ cố định trên bàn trải bài cho đến khi cuộn qua dòng chú thích
      let s1_hold = s1 + 340;
      if (cr) {
        s1_hold = Math.max(s1 + 80, cr.top + scrollY - originY + 40);
      }

      const curHeroY = (heroDocY - scrollY) - originY;
      const curDestinyY = (destinyDocY - scrollY) - originY;

      // ── XÁC ĐỊNH VÙNG CHỮ ĐỂ TẠM ẨN BÀI ("bài đụng tới chỗ có chữ sẽ tạm ẩn") ──
      // 1. Độ trong suốt Hero:
      // Ở đầu trang (Hero), các lá bài hiển thị ở dáng quạt bên phải/dưới.
      // Khi người dùng bắt đầu cuộn xuống, bài đụng tới chỗ có chữ (cầu thủy mặc & tiêu đề): tạm ẩn bài đi.
      const cardHalfH = isDesktop ? 140 : 110;
      const heroCardBottomScreen = (heroDocY - scrollY) + cardHalfH;
      const textTopScreen = br ? br.top : (tr ? tr.top - 100 : window.innerHeight * 0.85);
      const distToText = textTopScreen - heroCardBottomScreen;

      let heroOpacity = 0;
      if (scrollY <= 30) {
        heroOpacity = 1;
      } else if (distToText > 140) {
        heroOpacity = 1;
      } else if (distToText > -20) {
        heroOpacity = Math.max(0, Math.min(1, (distToText + 20) / 160));
      } else {
        heroOpacity = 0;
      }

      if (isDesktop && scrollY >= 170) {
        heroOpacity = 0;
      }

      // 2. Độ trong suốt Trận Pháp ("xuống tới chỗ trống bên dưới đặt trận pháp full mới hiện ra lại"):
      // Khi cuộn qua hết khối chữ tiêu đề, tới khu vực vòng tròn Bát Quái / khoảng trống Bàn Trải Bài:
      const textBottomScreen = tr ? tr.bottom : (destinyDocY - scrollY - 260);
      const spreadCardTopScreen = curDestinyY + originY - cardHalfH;
      const spaceCleared = spreadCardTopScreen - textBottomScreen;

      let spreadOpacity = 0;
      if (scrollY > s1_hold) {
        // Cuộn qua dòng chú thích xuống dưới: mờ dần và ẩn
        const fadeOut = Math.max(0, Math.min(1, 1 - (scrollY - s1_hold) / 180));
        spreadOpacity = smoothstep(fadeOut);
      } else if (textBottomScreen <= window.innerHeight * 0.28 || spaceCleared >= 40 || scrollY >= s1 - 80) {
        // Đã vào trọn vẹn khoảng trống bên dưới đặt trận pháp
        spreadOpacity = 1;
      } else if (textBottomScreen <= window.innerHeight * 0.65 || spaceCleared >= -80 || scrollY >= s1 - 260) {
        // Đang tiến dần vào khoảng trống: hiện dần ra mượt mà
        const p1 = tr
          ? Math.max(0, Math.min(1, (window.innerHeight * 0.65 - textBottomScreen) / (window.innerHeight * 0.37)))
          : Math.max(0, Math.min(1, (scrollY - (s1 - 260)) / 180));
        spreadOpacity = smoothstep(p1);
      } else {
        // Đang ở đúng ngay chỗ có chữ: hoàn toàn tạm ẩn!
        spreadOpacity = 0;
      }

      // 3. Phân vùng điều khiển:
      const isTourCardsStep =
        typeof document !== "undefined" && document.body.classList.contains("cuunhi-tour-step-cards");
      const midScroll = (170 + Math.max(220, s1 - 260)) / 2;
      const isHeroDominant = !isTourCardsStep && scrollY < midScroll;

      if (isHeroDominant) {
        tgtOpacity = heroOpacity;
        tgtX = heroStageX;
        tgtY = curHeroY;
        tgtG = 0;
        tgtF = 0; // Dáng quạt bài gọn gàng ở Hero
        tgtHero = 1;
      } else {
        tgtOpacity = isTourCardsStep ? 1 : spreadOpacity;
        tgtX = destinyStageX;
        tgtY = curDestinyY;
        tgtG = 1;
        tgtF = 1; // Bung mở 100% TRẬN PHÁP FULL tại khoảng trống bên dưới
        tgtHero = 0;
      }
    }

    // Hàm tính tọa độ Dáng Quạt Bài (Fan) ở phần màu đen Hero
    function getFanCardTransform(idx: number, total: number, isMobile: boolean, factor: number) {
      if (total <= 1) {
        return { x: 0, y: 0, rot: 0, scale: isMobile ? 0.85 : 1.05, zIndex: 14 };
      }

      const m = (total - 1) / 2;
      const delta = idx - m;

      if (total === 2) {
        const stepX = (isMobile ? 24 : 36) * factor;
        return {
          x: delta * stepX,
          y: 4,
          rot: delta * 6,
          scale: isMobile ? 0.72 : 0.98,
          zIndex: 10 + idx,
        };
      }

      if (total === 3) {
        // 3 lá (Tam Tài: Thiên Thời, Địa Lợi, Nhân Hòa)
        // Dáng quạt thanh thoát, góc mở vừa vặn, lá giữa nhô cao trang nhã
        const stepX = (isMobile ? 32 : 46) * factor;
        const rotStep = 8.5; // -8.5° cho lá trái, 0° cho lá giữa, +8.5° cho lá phải
        const yArc = Math.abs(delta) * 8;
        const zIdx = idx === 1 ? 12 : idx === 2 ? 11 : 10;
        return {
          x: delta * stepX,
          y: yArc,
          rot: delta * rotStep,
          scale: isMobile ? 0.68 : 0.96,
          zIndex: zIdx,
        };
      }

      if (total <= 5) {
        // 4 hoặc 5 lá (Ngũ Hành)
        const stepX = (isMobile ? 24 : 34) * factor;
        const rotStep = 5.5;
        const yArc = Math.abs(delta) ** 1.5 * 3;
        const zIdx = 10 + Math.round(m - Math.abs(delta));
        return {
          x: delta * stepX,
          y: yArc,
          rot: delta * rotStep,
          scale: isMobile ? 0.58 : 0.90,
          zIndex: zIdx,
        };
      }

      // 6 lá trở lên (Thất Tinh, Thập Tinh, Tháp La)
      const maxHalfWidth = (isMobile ? 80 : 130) * factor;
      const stepX = maxHalfWidth / m;
      const maxHalfRot = 14;
      const rotStep = maxHalfRot / m;
      const yArc = (Math.abs(delta) / m) ** 1.8 * 14;
      const zIdx = 10 + idx;

      const baseScale = isMobile
        ? Math.max(0.44, 0.60 - total * 0.015)
        : Math.max(0.66, 0.88 - total * 0.018);

      return {
        x: delta * stepX,
        y: yArc,
        rot: delta * rotStep,
        scale: baseScale,
        zIndex: zIdx,
      };
    }

    let currentRenderOpacity = 1;

    // Hàm áp dụng transform kết hợp giữa Dáng Quạt (Hero) và Trận Pháp Trải Rộng (Destiny)
    function applySlotTransform(
      slot: HTMLDivElement | null,
      fan: { x: number; y: number; rot: number; scale: number; zIndex: number },
      dest: { x: number; y: number; rot: number; scale: number; zIndex: number },
      f: number,
      _heroF: number,
      _isPrimary: boolean
    ) {
      if (!slot) return;

      // Nội suy mượt mà giữa Dáng Quạt (Fan ở Hero) và Thế Bài Trải Rộng (Destiny Cards)
      const x = fan.x * (1 - f) + dest.x * f;
      const y = fan.y * (1 - f) + dest.y * f;
      const rot = fan.rot * (1 - f) + dest.rot * f;
      const sc = fan.scale * (1 - f) + dest.scale * f;
      const z = f > 0.5 ? dest.zIndex : fan.zIndex;
      const isHidden = currentRenderOpacity < 0.15;
      const isHeroModeNow = f < 0.5 && currentRenderOpacity >= 0.15;
      const isPulledInHero =
        isHeroModeNow &&
        heroPulledIdxRef.current !== null &&
        slot === slotRefs.current[heroPulledIdxRef.current];
      const effectiveZ = isPulledInHero ? 65 : z;

      slot.dataset.baseZ = z.toString();
      slot.dataset.fanRot = fan.rot.toFixed(2);
      slot.style.setProperty("--fan-counter-rot", `${(-fan.rot * 0.45).toFixed(2)}deg`);
      slot.style.setProperty("--fan-counter-rot-press", `${(-fan.rot * 0.65).toFixed(2)}deg`);
      slot.style.pointerEvents = isHidden ? "none" : "auto";
      slot.tabIndex = isHidden ? -1 : 0;
      slot.style.transform = `perspective(1200px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      slot.style.opacity = "1";
      slot.style.zIndex = effectiveZ.toString();
    }

    function renderCards(sX: number, sY: number, g: number, f: number, heroF: number = 0, op: number = curOpacity) {
      currentRenderOpacity = op;
      const heroActiveNow = f < 0.5 && heroF > 0.5 && op >= 0.15;
      if (stage) {
        stage.style.transform = `translate3d(${sX.toFixed(2)}px, ${sY.toFixed(2)}px, 0)`;
        stage.dataset.heroFan = heroActiveNow ? "true" : "false";
      }
      if (isHeroAltarRef.current !== heroActiveNow) {
        isHeroAltarRef.current = heroActiveNow;
        setIsHeroFanActive(heroActiveNow);
        if (!heroActiveNow && (heroPulledIdxRef.current !== null || heroPressedIdxRef.current !== null)) {
          heroPulledIdxRef.current = null;
          heroPressedIdxRef.current = null;
          setHeroPulledIdx(null);
          setHeroPressedIdx(null);
        }
      }

      const w = window.innerWidth;
      const vh = window.innerHeight;
      const factor = w < 380 ? 0.52 : w < 480 ? 0.60 : w < 640 ? 0.72 : w < 900 ? 0.85 : w < 1200 ? 0.95 : 1.05;
      const slots = slotRefs.current;
      const cardCount = cards.length;

      // 0. Đảm bảo an toàn: Ẩn mọi slot thừa vượt quá số lượng lá bài hiện hành
      for (let i = cardCount; i < slots.length; i++) {
        const sl = slots[i];
        if (sl) {
          sl.style.opacity = "0";
          sl.style.pointerEvents = "none";
        }
      }

      if (mode === "thap_la") {
        // ── CHẾ ĐỘ: THÁP LA KINH DỊCH ──
        const yaoCount = cardCount - 2;

        if (w < 640) {
          // ── 1. ĐIỆN THOẠI THÔNG MINH (MOBILE: w < 640px) ──
          const scaleMob = yaoCount >= 5 ? 0.44 : yaoCount >= 3 ? 0.48 : 0.54;
          const scaleYaoMob = scaleMob * 0.96;

          // Hàng 1: Quẻ Chủ & Quẻ Biến
          const yTopMob = yaoCount === 0 ? 0 : yaoCount <= 2 ? -75 : -110;
          applySlotTransform(
            slots[0],
            getFanCardTransform(0, cardCount, true, factor),
            { x: -70, y: yTopMob, rot: 0, scale: scaleMob, zIndex: 22 },
            f, heroF, true
          );
          applySlotTransform(
            slots[1],
            getFanCardTransform(1, cardCount, true, factor),
            { x: 70, y: yTopMob, rot: 0, scale: scaleMob, zIndex: 21 },
            f, heroF, false
          );

          // Dải Hào Động bên dưới:
          if (yaoCount === 1) {
            applySlotTransform(
              slots[2],
              getFanCardTransform(2, cardCount, true, factor),
              { x: 0, y: 75, rot: 0, scale: scaleYaoMob, zIndex: 18 },
              f, heroF, false
            );
          } else if (yaoCount === 2) {
            applySlotTransform(
              slots[2],
              getFanCardTransform(2, cardCount, true, factor),
              { x: -70, y: 75, rot: 0, scale: scaleYaoMob, zIndex: 17 },
              f, heroF, false
            );
            applySlotTransform(
              slots[3],
              getFanCardTransform(3, cardCount, true, factor),
              { x: 70, y: 75, rot: 0, scale: scaleYaoMob, zIndex: 18 },
              f, heroF, false
            );
          } else if (yaoCount === 3) {
            const yYao = 65;
            const xStep3 = 96;
            for (let i = 0; i < 3; i++) {
              const sIdx = i + 2;
              const xPos = -xStep3 + i * xStep3;
              applySlotTransform(
                slots[sIdx],
                getFanCardTransform(sIdx, cardCount, true, factor),
                { x: xPos, y: yYao, rot: 0, scale: scaleYaoMob, zIndex: 15 + i },
                f, heroF, false
              );
            }
          } else if (yaoCount === 4) {
            const coords = [
              { x: -70, y: 15 },
              { x: 70, y: 15 },
              { x: -70, y: 135 },
              { x: 70, y: 135 }
            ];
            coords.forEach((pt, i) => {
              const sIdx = i + 2;
              applySlotTransform(
                slots[sIdx],
                getFanCardTransform(sIdx, cardCount, true, factor),
                { x: pt.x, y: pt.y, rot: 0, scale: scaleYaoMob, zIndex: 15 + i },
                f, heroF, false
              );
            });
          } else if (yaoCount === 5) {
            const xStep3 = 96;
            const coords = [
              { x: -xStep3, y: 10 },
              { x: 0, y: 10 },
              { x: xStep3, y: 10 },
              { x: -55, y: 125 },
              { x: 55, y: 125 }
            ];
            coords.forEach((pt, i) => {
              const sIdx = i + 2;
              applySlotTransform(
                slots[sIdx],
                getFanCardTransform(sIdx, cardCount, true, factor),
                { x: pt.x, y: pt.y, rot: 0, scale: scaleYaoMob, zIndex: 14 + i },
                f, heroF, false
              );
            });
          } else if (yaoCount === 6) {
            const xStep3 = 98;
            const coords = [
              { x: -xStep3, y: 5 },
              { x: 0, y: 5 },
              { x: xStep3, y: 5 },
              { x: -xStep3, y: 120 },
              { x: 0, y: 120 },
              { x: xStep3, y: 120 }
            ];
            coords.forEach((pt, i) => {
              const sIdx = i + 2;
              applySlotTransform(
                slots[sIdx],
                getFanCardTransform(sIdx, cardCount, true, factor),
                { x: pt.x, y: pt.y, rot: 0, scale: scaleYaoMob, zIndex: 14 + i },
                f, heroF, false
              );
            });
          }
        } else if (w < 1024) {
          // ── 2. MÁY TÍNH BẢNG (TABLET: 640px <= w < 1024px) ──
          const scaleTab = yaoCount >= 5 ? 0.58 : 0.65;
          const scaleYaoTab = scaleTab * 0.95;
          const cardWTab = 180 * scaleTab;
          const colStepTab = (cardWTab + 18);
          const topCols = 1 + (yaoCount <= 3 ? yaoCount : Math.min(3, Math.ceil(yaoCount / 2)));
          const startXTab = -((topCols - 1) * colStepTab) / 2;

          const cardHTab = (w >= 768 ? 288 : 272) * scaleTab;
          const distYTab = cardHTab + 52;
          const yTopTab = -distYTab / 2;
          const yBottomTab = distYTab / 2;
          const xCol0Tab = startXTab;

          // 1. Quẻ Chủ ở trên bên trái
          applySlotTransform(
            slots[0],
            getFanCardTransform(0, cardCount, false, factor),
            { x: xCol0Tab, y: yTopTab, rot: 0, scale: scaleTab, zIndex: 22 },
            f, heroF, true
          );
          // 2. Quẻ Biến ở dưới bên trái song song
          applySlotTransform(
            slots[1],
            getFanCardTransform(1, cardCount, false, factor),
            { x: xCol0Tab, y: yBottomTab, rot: 0, scale: scaleTab, zIndex: 21 },
            f, heroF, false
          );
          // 3. Các lá hào
          for (let i = 0; i < yaoCount; i++) {
            const sIdx = i + 2;
            let xYao = 0;
            let yYao = 0;
            if (yaoCount <= 3) {
              const col = i + 1;
              xYao = startXTab + col * colStepTab;
              yYao = yTopTab;
            } else {
              if (i < 3) {
                const col = i + 1;
                xYao = startXTab + col * colStepTab;
                yYao = yTopTab;
              } else {
                const col = (i - 3) + 1;
                xYao = startXTab + col * colStepTab;
                yYao = yBottomTab;
              }
            }
            applySlotTransform(
              slots[sIdx],
              getFanCardTransform(sIdx, cardCount, false, factor),
              { x: xYao, y: yYao, rot: 0, scale: scaleYaoTab, zIndex: 12 + i },
              f, heroF, false
            );
          }
        } else {
          // ── 3. MÁY TÍNH ĐỂ BÀN (DESKTOP: w >= 1024px) ──
          let baseScaleDesk = 0.82;
          if (yaoCount >= 5) {
            baseScaleDesk = 0.63;
          } else if (yaoCount >= 3) {
            baseScaleDesk = 0.72;
          } else {
            baseScaleDesk = 0.82;
          }

          if (w < 1050) baseScaleDesk *= 0.88;
          else if (w < 1250) baseScaleDesk *= 0.94;
          if (vh < 780) baseScaleDesk *= 0.88;

          const scaleHexDesk = Math.max(0.50, Math.min(0.85, baseScaleDesk));
          const scaleYaoDesk = scaleHexDesk * 0.95;

          const topYaoLimit = yaoCount <= 3 ? yaoCount : Math.ceil(yaoCount / 2);
          const totalCols = 1 + topYaoLimit;
          const cardWDesk = 192 * scaleHexDesk;
          const cardHDesk = 288 * scaleHexDesk;
          const colStep = (cardWDesk + 22) * factor;
          const startX = -((totalCols - 1) * colStep) / 2;

          const xCol0 = startX;
          const distYDesk = cardHDesk + 60;
          const yTop = -distYDesk / 2;
          const yBottom = distYDesk / 2;

          // 1. Quẻ Chủ ở trên
          applySlotTransform(
            slots[0],
            getFanCardTransform(0, cardCount, false, factor),
            { x: xCol0, y: yTop, rot: 0, scale: scaleHexDesk, zIndex: 22 },
            f, heroF, true
          );
          // 2. Quẻ Biến ở dưới song song
          applySlotTransform(
            slots[1],
            getFanCardTransform(1, cardCount, false, factor),
            { x: xCol0, y: yBottom, rot: 0, scale: scaleHexDesk, zIndex: 21 },
            f, heroF, false
          );
          // 3. Các lá hào
          for (let i = 0; i < yaoCount; i++) {
            const sIdx = i + 2;
            let xYao = 0;
            let yYao = 0;
            if (yaoCount <= 3) {
              const col = i + 1;
              xYao = startX + col * colStep;
              yYao = yTop;
            } else {
              if (i < topYaoLimit) {
                const col = i + 1;
                xYao = startX + col * colStep;
                yYao = yTop;
              } else {
                const col = (i - topYaoLimit) + 1;
                xYao = startX + col * colStep;
                yYao = yBottom;
              }
            }
            applySlotTransform(
              slots[sIdx],
              getFanCardTransform(sIdx, cardCount, false, factor),
              { x: xYao, y: yYao, rot: 0, scale: scaleYaoDesk, zIndex: 10 + i },
              f, heroF, false
            );
          }
        }
      } else if (mode === "that_tinh") {
        // ── CHẾ ĐỘ: TRẬN PHÁP THẤT TINH (7 LÁ CHU DỊCH BẮC ĐẨU) ──
        const isSmallScreen = w < 860;
        const mobScale7 = w < 380 ? 0.44 : w < 440 ? 0.48 : 0.54;
        const deskScale7 = w < 1000 ? 0.60 : w < 1200 ? 0.68 : w < 1440 ? 0.74 : 0.80;
        const scale7 = isSmallScreen ? mobScale7 : deskScale7;

        const stepX = isSmallScreen ? 102 * (scale7 / 0.50) : 185 * (scale7 / 0.74) * factor;
        const stepY = isSmallScreen ? 148 * (scale7 / 0.50) : 230 * (scale7 / 0.74) * factor;

        const posMap7: { x: number; y: number; z: number }[] = [
          { x: 0, y: stepY, z: 12 },          // 0: Lá 1 (Quá Khứ)
          { x: -stepX, y: 0, z: 14 },         // 1: Lá 2 (Bản Thân Hiện Tại)
          { x: 0, y: 0, z: 16 },              // 2: Lá 3 (Diễn Biến Tiếp Theo)
          { x: 0, y: -stepY, z: 15 },         // 3: Lá 4 (Lá Bài Gợi Ý)
          { x: stepX, y: 0, z: 14 },          // 4: Lá 5 (Kết Quả)
          { x: stepX, y: stepY, z: 12 },      // 5: Lá 6 (Môi Trường Bên Ngoài)
          { x: -stepX, y: stepY, z: 12 },     // 6: Lá 7 (Thiếu Sót Của Bản Thân)
        ];

        posMap7.forEach((p, idx) => {
          applySlotTransform(
            slots[idx],
            getFanCardTransform(idx, cardCount, isSmallScreen, factor),
            { x: p.x, y: p.y, rot: 0, scale: scale7, zIndex: p.z },
            f, heroF, idx === 2
          );
        });
      } else if (mode === "cuu_cung") {
        // ── CHẾ ĐỘ: TRẬN PHÁP CỬU CUNG (9 LÁ · PHI TINH LẠC THƯ 3×3: NAM TRÊN - BẮC DƯỚI - TRUNG CUNG Ở GIỮA) ──
        const isSmallScreen = w < 860;
        const mobScale9 = w < 380 ? 0.42 : w < 440 ? 0.46 : 0.52;
        const deskScale9 = w < 1000 ? 0.58 : w < 1200 ? 0.65 : w < 1440 ? 0.71 : 0.76;
        const scale9 = isSmallScreen ? mobScale9 : deskScale9;

        const stepX = isSmallScreen ? 102 * (scale9 / 0.50) : 185 * (scale9 / 0.72) * factor;
        const stepY = isSmallScreen ? 150 * (scale9 / 0.50) : 232 * (scale9 / 0.72) * factor;

        // Tọa độ Lạc Thư 3×3 theo đúng thứ tự rút 9 lá của NINE_PALACES_POSITIONS (Cung 5 -> 6 -> 7 -> 8 -> 9 -> 1 -> 2 -> 3 -> 4):
        // Hàng 1 (Phía Nam, y = -stepY): Đông Nam Tốn 4 (idx 8, x = -stepX) | Chính Nam Ly 9 (idx 4, x = 0) | Tây Nam Khôn 2 (idx 6, x = +stepX)
        // Hàng 2 (Trục Ngang, y = 0):    Chính Đông Chấn 3 (idx 7, x = -stepX) | ★ Trung Cung 5 (idx 0, x = 0) | Chính Tây Đoài 7 (idx 2, x = +stepX)
        // Hàng 3 (Phía Bắc, y = +stepY): Đông Bắc Cấn 8 (idx 3, x = -stepX) | Chính Bắc Khảm 1 (idx 5, x = 0) | Tây Bắc Càn 6 (idx 1, x = +stepX)
        const posMap9: { x: number; y: number; z: number }[] = [
          { x: 0, y: 0, z: 18 },              // 0: Lá 1 (★ Cung 5 • Trung Cung - Trọng Tâm)
          { x: stepX, y: stepY, z: 12 },      // 1: Lá 2 (Cung 6 • Càn Tây Bắc)
          { x: stepX, y: 0, z: 14 },          // 2: Lá 3 (Cung 7 • Đoài Chính Tây)
          { x: -stepX, y: stepY, z: 12 },     // 3: Lá 4 (Cung 8 • Cấn Đông Bắc)
          { x: 0, y: -stepY, z: 15 },         // 4: Lá 5 (Cung 9 • Ly Chính Nam)
          { x: 0, y: stepY, z: 13 },          // 5: Lá 6 (Cung 1 • Khảm Chính Bắc)
          { x: stepX, y: -stepY, z: 14 },     // 6: Lá 7 (Cung 2 • Khôn Tây Nam)
          { x: -stepX, y: 0, z: 14 },         // 7: Lá 8 (Cung 3 • Chấn Chính Đông)
          { x: -stepX, y: -stepY, z: 14 },    // 8: Lá 9 (Cung 4 • Tốn Đông Nam)
        ];

        posMap9.forEach((p, idx) => {
          applySlotTransform(
            slots[idx],
            getFanCardTransform(idx, cardCount, isSmallScreen, factor),
            { x: p.x, y: p.y, rot: 0, scale: scale9, zIndex: p.z },
            f, heroF, idx === 0
          );
        });
      } else if (mode === "thap_tinh") {
        // ── CHẾ ĐỘ: TRẬN PHÁP THẬP TINH (10 LÁ DỊCH LÝ) ──
        const isSmallScreen = w < 860;
        const mobScale10 = w < 380 ? 0.35 : w < 440 ? 0.39 : 0.43;
        const deskScale10 = w < 1000 ? 0.52 : w < 1200 ? 0.58 : w < 1440 ? 0.63 : 0.68;
        const scale10 = isSmallScreen ? mobScale10 : deskScale10;

        const stepX = isSmallScreen
          ? (w < 380 ? 56 : w < 440 ? 62 : 68) : (w < 1000 ? 132 : w < 1200 ? 146 : w < 1440 ? 160 : 172) * factor;
        const stepY = isSmallScreen
          ? (w < 380 ? 112 : w < 440 ? 122 : 134) : (w < 1000 ? 190 : w < 1200 ? 212 : w < 1440 ? 228 : 242) * factor;

        const midAnchor = isSmallScreen ? 14 : 26;
        const col1X = midAnchor - stepX * 2.22;  // Lá 10
        const col2X = midAnchor - stepX * 1.15;  // Lá 7, 8, 9
        const card2X = midAnchor - stepX * 0.12; // Lá 2
        const card1X = midAnchor + stepX * 0.88; // Lá 1
        const col5X = midAnchor + stepX * 1.88;  // Lá 5, 6

        const posMap10: { x: number; y: number; z: number; rot?: number }[] = [
          { x: card1X, y: 0, z: 15, rot: 0 },                       // 0: Lá 1
          { x: card2X, y: 0, z: 16, rot: 0 },                       // 1: Lá 2
          { x: card1X, y: stepY, z: 14, rot: 0 },                   // 2: Lá 3
          { x: card1X, y: -stepY, z: 14, rot: 0 },                  // 3: Lá 4
          { x: col5X, y: -stepY * 0.58, z: 13, rot: 0 },            // 4: Lá 5
          { x: col5X, y: stepY * 0.58, z: 13, rot: 0 },             // 5: Lá 6
          { x: col2X, y: -stepY, z: 13, rot: 0 },                    // 6: Lá 7
          { x: col2X, y: 0, z: 13, rot: 0 },                         // 7: Lá 8
          { x: col2X, y: stepY, z: 13, rot: 0 },                     // 8: Lá 9
          { x: col1X, y: 0, z: 14, rot: 0 },                        // 9: Lá 10
        ];

        posMap10.forEach((p, idx) => {
          applySlotTransform(
            slots[idx],
            getFanCardTransform(idx, cardCount, isSmallScreen, factor),
            { x: p.x, y: p.y, rot: p.rot || 0, scale: scale10, zIndex: p.z },
            f, heroF, idx === 0
          );
        });
      } else if (mode === "thap_nhat") {
        // ── CHẾ ĐỘ: TRẬN PHÁP THẬP TINH MỞ RỘNG (11 LÁ DỊCH LÝ: LÁ 2 TÁCH THÀNH 2A BỔ TRỢ & 2B THÁCH THỨC) ──
        const isSmallScreen = w < 860;
        const mobScale11 = w < 380 ? 0.34 : w < 440 ? 0.38 : w < 640 ? 0.42 : 0.46;
        const deskScale11 = w < 1000 ? 0.50 : w < 1200 ? 0.56 : w < 1440 ? 0.61 : 0.66;
        const scale11 = isSmallScreen ? mobScale11 : deskScale11;

        const stepX = isSmallScreen
          ? (w < 380 ? 56 : w < 440 ? 62 : w < 640 ? 70 : 104)
          : (w < 1000 ? 132 : w < 1200 ? 146 : w < 1440 ? 160 : 172) * factor;
        const stepY = isSmallScreen
          ? (w < 380 ? 114 : w < 440 ? 124 : w < 640 ? 136 : 168)
          : (w < 1000 ? 192 : w < 1200 ? 214 : w < 1440 ? 230 : 246) * factor;

        const midAnchor = isSmallScreen ? 14 : 26;
        const col1X = midAnchor - stepX * 2.22;  // Lá 10 (idx 10)
        const col2X = midAnchor - stepX * 1.15;  // Lá 7, 8, 9 (idx 7, 8, 9)
        const card2X = midAnchor - stepX * 0.12; // Cột Lá 2A & 2B (idx 1, 2)
        const card1X = midAnchor + stepX * 0.88; // Lá 1, 3, 4 (idx 0, 3, 4)
        const col5X = midAnchor + stepX * 1.88;  // Lá 5, 6 (idx 5, 6)

        const posMap11: { x: number; y: number; z: number; rot?: number }[] = [
          { x: card1X, y: 0, z: 15, rot: 0 },                       // 0: Lá 1 (Tình Huống Hiện Tại)
          { x: card2X, y: -stepY * 0.58, z: 16, rot: 0 },           // 1: Lá 2A (Bổ Trợ Tích Cực)
          { x: card2X, y: stepY * 0.58, z: 16, rot: 0 },            // 2: Lá 2B (Thách Thức Trở Ngại)
          { x: card1X, y: stepY, z: 14, rot: 0 },                   // 3: Lá 3 (Nền Tảng Tiềm Thức)
          { x: card1X, y: -stepY, z: 14, rot: 0 },                  // 4: Lá 4 (Mục Tiêu Ý Thức)
          { x: col5X, y: -stepY * 0.58, z: 13, rot: 0 },            // 5: Lá 5 (Quá Khứ Gần)
          { x: col5X, y: stepY * 0.58, z: 13, rot: 0 },             // 6: Lá 6 (Tương Lai Gần)
          { x: col2X, y: -stepY, z: 13, rot: 0 },                   // 7: Lá 7 (Thái Độ Bản Thân)
          { x: col2X, y: 0, z: 13, rot: 0 },                        // 8: Lá 8 (Môi Trường Bên Ngoài)
          { x: col2X, y: stepY, z: 13, rot: 0 },                    // 9: Lá 9 (Hy Vọng & Nỗi Sợ)
          { x: col1X, y: 0, z: 14, rot: 0 },                        // 10: Lá 10 (Lá Bài Khuyên Bảo)
        ];

        posMap11.forEach((p, idx) => {
          applySlotTransform(
            slots[idx],
            getFanCardTransform(idx, cardCount, isSmallScreen, factor),
            { x: p.x, y: p.y, rot: p.rot || 0, scale: scale11, zIndex: p.z },
            f, heroF, idx === 0
          );
        });
      } else if (mode === "thap_nhi") {
        // ── CHẾ ĐỘ: TRẬN PHÁP THẬP NHỊ CUNG (12 LÁ THIÊN BÀN TỬ VI 4×4 QUANH TÂM BÁT QUÁI) ──
        const isSmallScreen = w < 860;
        const scale12 =
          w < 380
            ? 0.34
            : w < 440
            ? 0.38
            : w < 640
            ? 0.42
            : w < 860
            ? 0.43
            : w < 1000
            ? 0.46
            : w < 1200
            ? 0.50
            : w < 1440
            ? 0.54
            : 0.58;

        const stepX12 =
          w < 380
            ? 78
            : w < 440
            ? 88
            : w < 640
            ? 104
            : w < 860
            ? 142
            : w < 1000
            ? 162
            : w < 1200
            ? 182
            : w < 1440
            ? 198
            : 214;

        const stepY12 =
          w < 380
            ? 112
            : w < 440
            ? 124
            : w < 640
            ? 136
            : w < 860
            ? 154
            : w < 1000
            ? 168
            : w < 1200
            ? 180
            : w < 1440
            ? 192
            : 204;

        TWELVE_BRANCHES_DATA.forEach((branch, idx) => {
          const x = (branch.gridCol - 2.5) * stepX12;
          const y = (branch.gridRow - 2.5) * stepY12;
          const isMenh = cards[idx]?.isMenhCung || branch.number === menhBranchNumber;
          applySlotTransform(
            slots[idx],
            getFanCardTransform(idx, cardCount, isSmallScreen, factor),
            { x, y, rot: 0, scale: scale12, zIndex: isMenh ? 20 : 12 + branch.gridRow },
            f,
            heroF,
            Boolean(isMenh)
          );
        });
      } else if (cardCount === 5 || mode === "3_to_5") {
        // ── CHẾ ĐỘ: 5 LÁ (NGŨ HÀNH) ──
        const isSmallScreen = w < 860;
        const mobFactor = w < 380 ? 0.76 : w < 440 ? 0.88 : 1.0;
        const mobScale = w < 380 ? 0.70 : w < 440 ? 0.76 : 0.82;

        if (isSmallScreen) {
          applySlotTransform(
            slots[0],
            getFanCardTransform(0, cardCount, true, factor),
            { x: -115 * mobFactor, y: -82, rot: -4.5, scale: mobScale, zIndex: 8 },
            f, heroF, false
          );
          applySlotTransform(
            slots[1],
            getFanCardTransform(1, cardCount, true, factor),
            { x: 0, y: -88, rot: 0, scale: mobScale, zIndex: 10 },
            f, heroF, false
          );
          applySlotTransform(
            slots[2],
            getFanCardTransform(2, cardCount, true, factor),
            { x: 115 * mobFactor, y: -82, rot: 4.5, scale: mobScale, zIndex: 14 },
            f, heroF, true
          );
          applySlotTransform(
            slots[3],
            getFanCardTransform(3, cardCount, true, factor),
            { x: -65 * mobFactor, y: 105, rot: -3, scale: mobScale, zIndex: 9 },
            f, heroF, false
          );
          applySlotTransform(
            slots[4],
            getFanCardTransform(4, cardCount, true, factor),
            { x: 65 * mobFactor, y: 105, rot: 3, scale: mobScale, zIndex: 9 },
            f, heroF, false
          );
        } else {
          const scale5Desk = w < 1000 ? 0.74 : w < 1200 ? 0.82 : w < 1440 ? 0.90 : 0.98;
          const col5Step = 220 * (scale5Desk / 0.98) * factor;

          applySlotTransform(
            slots[0],
            getFanCardTransform(0, cardCount, false, factor),
            { x: -col5Step * 2, y: 8, rot: -7, scale: scale5Desk, zIndex: 8 },
            f, heroF, false
          );
          applySlotTransform(
            slots[1],
            getFanCardTransform(1, cardCount, false, factor),
            { x: -col5Step, y: 3, rot: -3.5, scale: scale5Desk, zIndex: 10 },
            f, heroF, false
          );
          applySlotTransform(
            slots[2],
            getFanCardTransform(2, cardCount, false, factor),
            { x: 0, y: 0, rot: 0, scale: scale5Desk, zIndex: 14 },
            f, heroF, true
          );
          applySlotTransform(
            slots[3],
            getFanCardTransform(3, cardCount, false, factor),
            { x: col5Step, y: 3, rot: 3.5, scale: scale5Desk, zIndex: 10 },
            f, heroF, false
          );
          applySlotTransform(
            slots[4],
            getFanCardTransform(4, cardCount, false, factor),
            { x: col5Step * 2, y: 8, rot: 7, scale: scale5Desk, zIndex: 8 },
            f, heroF, false
          );
        }
      } else if (cardCount === 3 || mode === "1_to_3" || mode === "khong_minh" || mode === "ngu_che") {
        // ── CHẾ ĐỘ: 3 LÁ (TAM TÀI / QUẺ KHỔNG MINH / ĐOÁN DỊCH TINH TÚY) ──
        const isFocusThird = mode === "khong_minh" || mode === "ngu_che";
        applySlotTransform(
          slots[0],
          getFanCardTransform(0, 3, w < 640, factor),
          { x: -340 * factor, y: 3, rot: -4.5, scale: 1.02, zIndex: 10 },
          f, heroF, false
        );
        applySlotTransform(
          slots[1],
          getFanCardTransform(1, 3, w < 640, factor),
          { x: 0, y: 0, rot: 0, scale: isFocusThird ? 1.04 : 1.08, zIndex: isFocusThird ? 12 : 14 },
          f, heroF, !isFocusThird
        );
        applySlotTransform(
          slots[2],
          getFanCardTransform(2, 3, w < 640, factor),
          { x: 340 * factor, y: isFocusThird ? -4 : 3, rot: isFocusThird ? 0 : 4.5, scale: isFocusThird ? 1.08 : 1.02, zIndex: isFocusThird ? 16 : 10 },
          f, heroF, isFocusThird
        );
      } else if (cardCount === 2 || mode === "1_to_2") {
        // ── CHẾ ĐỘ: 2 LÁ (ÂM DƯƠNG) ──
        applySlotTransform(
          slots[0],
          getFanCardTransform(0, 2, w < 640, factor),
          { x: -220 * factor, y: 0, rot: -3, scale: 1.05, zIndex: 10 },
          f, heroF, false
        );
        applySlotTransform(
          slots[1],
          getFanCardTransform(1, 2, w < 640, factor),
          { x: 220 * factor, y: 0, rot: 3, scale: 1.05, zIndex: 14 },
          f, heroF, true
        );
      } else {
        // ── CHẾ ĐỘ: 1 LÁ DUY NHẤT (ĐƠN QUẺ CHÍ TÔN) ──
        applySlotTransform(
          slots[0],
          getFanCardTransform(0, 1, w < 640, factor),
          { x: 0, y: 0, rot: 0, scale: 1.15, zIndex: 14 },
          f, heroF, true
        );
      }
    }

    function tick() {
      const dx = tgtX - curX;
      const dy = tgtY - curY;
      const dg = tgtG - curG;
      const df = tgtF - curF;
      const dh = tgtHero - curHero;
      const dop = tgtOpacity - curOpacity;

      curX += dx * 0.20;
      curY += dy * 0.20;
      curG += dg * 0.18;
      curF += df * 0.16;
      curHero += dh * 0.16;
      curOpacity += dop * 0.22;

      renderCards(curX, curY, curG, curF, curHero, curOpacity);
      if (layer) {
        layer.style.opacity = curOpacity.toFixed(3);
        layer.style.visibility = curOpacity <= 0.01 ? "hidden" : "visible";
        layer.style.pointerEvents = "none";
      }

      if (
        Math.abs(dx) > 0.1 ||
        Math.abs(dy) > 0.1 ||
        Math.abs(dg) > 0.005 ||
        Math.abs(df) > 0.005 ||
        Math.abs(dh) > 0.005 ||
        Math.abs(dop) > 0.005
      ) {
        requestAnimationFrame(tick);
      } else {
        curX = tgtX;
        curY = tgtY;
        curG = tgtG;
        curF = tgtF;
        curHero = tgtHero;
        curOpacity = tgtOpacity;
        renderCards(curX, curY, curG, curF, curHero, curOpacity);
        if (layer) {
          layer.style.opacity = curOpacity.toFixed(3);
          layer.style.visibility = curOpacity <= 0.01 ? "hidden" : "visible";
          layer.style.pointerEvents = "none";
        }
        isAnimating = false;
      }
    }

    function requestTick() {
      calcTargets();
      if (!isInitialized) {
        isInitialized = true;
        curX = tgtX;
        curY = tgtY;
        curG = tgtG;
        curF = tgtF;
        curHero = tgtHero;
        curOpacity = tgtOpacity;
        renderCards(curX, curY, curG, curF, curHero, curOpacity);
        if (layer) {
          layer.style.opacity = curOpacity.toFixed(3);
          layer.style.visibility = curOpacity <= 0.01 ? "hidden" : "visible";
          layer.style.pointerEvents = "none";
        }
        return;
      }
      if (!isAnimating) {
        isAnimating = true;
        requestAnimationFrame(tick);
      }
    }

    requestTickRef.current = requestTick;
    renderFullSpreadRef.current = () => {
      curOpacity = 1;
      tgtOpacity = 1;
      curF = 1;
      tgtF = 1;
      curHero = 0;
      tgtHero = 0;
      if (layer) {
        layer.style.opacity = "1";
        layer.style.visibility = "visible";
        layer.style.pointerEvents = "none";
      }
      renderCards(0, 0, 0, 1, 0, 1);
    };
    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });
    requestTick();

    return () => {
      window.removeEventListener("scroll", requestTick);
      window.removeEventListener("resize", requestTick);
    };
  }, [hasActiveSpread, mode, cards, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber]);

  useEffect(() => {
    if (requestTickRef.current) {
      requestTickRef.current();
    }
  }, [isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber]);

  /* Đồng bộ thẻ bài đang mở trong Modal nếu danh sách cards được cập nhật (ví dụ khi gieo lại Cung Mệnh) */
  useEffect(() => {
    if (!selectedCard) return;
    const updated = cards.find((c) => c.id === selectedCard.id);
    if (updated && updated !== selectedCard) {
      setSelectedCard(updated);
    }
  }, [cards, selectedCard]);

  /* ── Switch Mode Handler ── */
  const handleSwitchMode = (newMode: SpreadMode, isRitual: boolean = false) => {
    if (isKeepCards && newMode === mode) {
      setIsRitualCompleted(isRitual);
      return;
    }
    setIsRitualCompleted(isRitual);
    setMode(newMode);
    let rev: boolean | undefined = undefined;
    let rev2A: boolean | undefined = isCard2AReversed;
    let rev2B: boolean | undefined = isCard2BReversed;
    let nextMenh: number = menhBranchNumber;
    let nextDice: number = nguCheDice;
    if (newMode === "thap_tinh") {
      rev = Math.random() < 0.5;
      setIsCard2Reversed(rev);
    } else if (newMode === "thap_nhat") {
      rev2A = Math.random() < 0.5;
      rev2B = Math.random() < 0.5;
      setIsCard2AReversed(rev2A);
      setIsCard2BReversed(rev2B);
    } else if (newMode === "thap_nhi") {
      nextMenh = rollRandomMenhBranch();
      setMenhBranchNumber(nextMenh);
    } else if (newMode === "ngu_che") {
      nextDice = rollRandomNguCheDice();
      setNguCheDice(nextDice);
      setNguCheCastTimestamp(Date.now());
    }
    const newCards = drawCardsForMode(newMode, nextMenh, selectedDeckId, nextDice);
    setCards(newCards);
    recordDrawnSpreadToTemp(newMode, newCards, rev, isRitual, undefined, undefined, {
      isCard2AReversed: rev2A,
      isCard2BReversed: rev2B,
      menhBranchNumber: nextMenh,
      nguCheDice: nextDice,
    });
    setTimeout(() => {
      requestTickRef.current();
    }, 50);
  };

  /* ── Shuffle Cards (Rút bài ngẫu nhiên mới từ 384 hào & 64 quẻ) ── */
  const handleShuffleCards = useCallback((isRitual: boolean = false) => {
    setIsRitualCompleted(isRitual);
    let rev: boolean | undefined = isCard2Reversed;
    let rev2A: boolean | undefined = isCard2AReversed;
    let rev2B: boolean | undefined = isCard2BReversed;
    let nextMenh: number = menhBranchNumber;
    let nextDice: number = nguCheDice;
    if (mode === "thap_tinh") {
      rev = Math.random() < 0.5;
      setIsCard2Reversed(rev);
    } else if (mode === "thap_nhat") {
      rev2A = Math.random() < 0.5;
      rev2B = Math.random() < 0.5;
      setIsCard2AReversed(rev2A);
      setIsCard2BReversed(rev2B);
    } else if (mode === "thap_nhi") {
      nextMenh = rollRandomMenhBranch();
      setMenhBranchNumber(nextMenh);
    } else if (mode === "ngu_che") {
      nextDice = rollRandomNguCheDice();
      setNguCheDice(nextDice);
      setNguCheCastTimestamp(Date.now());
    }
    const newCards = drawCardsForMode(mode, nextMenh, selectedDeckId, nextDice);
    setCards(newCards);
    recordDrawnSpreadToTemp(mode, newCards, rev, isRitual, undefined, undefined, {
      isCard2AReversed: rev2A,
      isCard2BReversed: rev2B,
      menhBranchNumber: nextMenh,
      nguCheDice: nextDice,
    });
    setTimeout(() => {
      requestTickRef.current();
    }, 50);
  }, [mode, selectedDeckId, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, recordDrawnSpreadToTemp]);

  const handleShuffleCardsAndScroll = useCallback((isRitual: boolean = false) => {
    handleShuffleCards(isRitual);
  }, [handleShuffleCards]);

  const [copyAiFailed, setCopyAiFailed] = useState(false);
  const [copyAiLiveStatus, setCopyAiLiveStatus] = useState("");
  const copyAiStateTimerRef = useRef<number | null>(null);
  const copyAiToastTimerRef = useRef<number | null>(null);
  const lastCopyAiLiveMsgRef = useRef("");

  useEffect(() => {
    return () => {
      if (copyAiStateTimerRef.current) window.clearTimeout(copyAiStateTimerRef.current);
      if (copyAiToastTimerRef.current) window.clearTimeout(copyAiToastTimerRef.current);
    };
  }, []);

  /* ── Sao chép toàn bộ trải bài cho AI (Mở khóa sau lần nhấn thứ 3: Kính Nhân) ── */
  const handleCopyCardsForAI = useCallback(async () => {
    if (!hasActiveSpread || ritualStage < 3) {
      setCopiedToast(
        isEn
          ? "🕯️ Please complete all 3 taps (1. Heaven · 2. Earth · 3. Human) to unlock Copy Reading!"
          : "🕯️ Hãy nhấn đủ 3 lần (1. Kính Thiên · 2. Kính Địa · 3. Kính Nhân) để mở Chép Toàn Bộ Quẻ Bài & Câu Hỏi!"
      );
      setTimeout(() => setCopiedToast(null), 3500);
      return;
    }
    if (isDragonLocked) {
      try {
        localStorage.setItem("cuunhi_dragon_awake_date_v1", getTodayDragonDateKey());
      } catch {}
      setDragonWakeState("awake");
      setIsDragonUnlocked(true);
    }
    triggerDragonFullAnimations();
    const hasQuestion = !!userIntentQuestion.trim();
    const hasAnswer = !!userCustomAnswer.trim();

    if (copyAiStateTimerRef.current) {
      window.clearTimeout(copyAiStateTimerRef.current);
      copyAiStateTimerRef.current = null;
    }
    if (copyAiToastTimerRef.current) {
      window.clearTimeout(copyAiToastTimerRef.current);
      copyAiToastTimerRef.current = null;
    }

    if (isEn) {
      setCopiedToast(
        mode === "khong_minh"
          ? "📜 Preparing Zhuge Liang Oracle & I Ching reading prompt..."
          : mode === "ngu_che"
          ? "📜 Preparing Imperial Essence of Changes (1482) reading prompt..."
          : "✨ Preparing full English I Ching spread & question for AI..."
      );
    } else if (mode === "khong_minh") {
      setCopiedToast("📜 Đang trích xuất hồ sơ Quẻ Khổng Minh Thần Toán Gia Kinh Dịch cho AI...");
    } else if (mode === "ngu_che") {
      setCopiedToast("📜 Đang trích xuất hồ sơ Ngự Chế Đoán Dịch Tinh Túy (Xí ngầu 12 mặt & Ca đoán ngày) cho AI...");
    } else if (isRitualCompleted) {
      setCopiedToast("✨ Đang trích xuất 100% Bách Khoa Toàn Thư Kinh Dịch (Cửu Nhị Luận Giải & FAQ) cho AI...");
    } else {
      setCopiedToast("Đang chuẩn bị dữ liệu quẻ & luận giải tiêu chuẩn cho AI...");
    }

    const rawText = isEn
      ? formatSpreadForAIEn({
          cards,
          mode,
          question: userIntentQuestion,
          prediction: hexagramPrediction,
          answer: userCustomAnswer,
          isCard2Reversed,
          isCard2AReversed,
          isCard2BReversed,
          nguCheDice,
        })
      : await formatSpreadForAI(
          cards,
          mode,
          isCard2Reversed,
          isRitualCompleted,
          userIntentQuestion,
          hexagramPrediction,
          userCustomAnswer,
          { isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, nguCheTimestamp: nguCheCastTimestamp }
        );
    const chosenDeckMeta = getRitualDeckMeta(selectedDeckId);
    const deckHeaderLine = isEn
      ? `【DECK SELECTED AT HEAVEN BOW (1/3)】: ${chosenDeckMeta.nameEn}\n`
      : `【BỘ BÀI ĐƯỢC CHỌN TẠI KÍNH THIÊN (1/3)】: ${chosenDeckMeta.nameVi}\n`;
    const text = `${deckHeaderLine}${rawText}`;
    const ok = await copyToClipboard(text);
    let liveMsg = ok
      ? isEn
        ? "Copied reading and question to clipboard"
        : "Đã sao chép quẻ bài và câu hỏi"
      : isEn
      ? "Copy failed"
      : "Sao chép thất bại";
    if (liveMsg === lastCopyAiLiveMsgRef.current) {
      liveMsg += "\u00A0";
    }
    lastCopyAiLiveMsgRef.current = liveMsg;
    setCopyAiLiveStatus("");
    window.requestAnimationFrame(() => setCopyAiLiveStatus(liveMsg));

    if (ok) {
      setCopyAiFailed(false);
      setCopiedAI(true);
      if (hasQuestion) {
        setHasCopiedWithQuestion(true);
      }
      if (isEn) {
        const suffixEn = hasQuestion ? " (with your question)" : "";
        setCopiedToast(
          mode === "khong_minh"
            ? `📜 Copied Zhuge Liang Oracle & I Ching prompt${suffixEn}!`
            : `✨ Copied full I Ching spread${suffixEn} for AI!`
        );
      } else {
        const suffix = (hasQuestion && hasAnswer)
          ? " (kèm Câu hỏi & Đáp án)"
          : hasQuestion
          ? " (kèm Câu hỏi)"
          : hasAnswer
          ? " (kèm Đáp án)"
          : "";
        if (mode === "khong_minh") {
          setCopiedToast(
            `📜 Đã sao chép hồ sơ Quẻ Khổng Minh Thần Toán Gia Kinh Dịch${suffix} cho AI!`
          );
        } else if (mode === "ngu_che") {
          setCopiedToast(
            `📜 Đã sao chép hồ sơ Ngự Chế Đoán Dịch Tinh Túy (Xí ngầu 12 mặt & Ca đoán ngày)${suffix} cho AI!`
          );
        } else if (isRitualCompleted) {
          setCopiedToast(
            `✨ Đã sao chép 100% Bách Khoa Toàn Thư${suffix} cho AI!`
          );
        } else {
          setCopiedToast(
            `Đã chép thông tin các lá bài${suffix} cho AI!`
          );
        }
      }
    } else {
      setCopiedAI(false);
      setCopyAiFailed(true);
      setCopiedToast(
        isEn
          ? "Could not access clipboard — please click Copy again!"
          : "Không thể truy cập bộ nhớ tạm — vui lòng thử bấm sao chép lại!"
      );
    }

    copyAiStateTimerRef.current = window.setTimeout(() => {
      setCopiedAI(false);
      setCopyAiFailed(false);
      setCopyAiLiveStatus("");
      copyAiStateTimerRef.current = null;
    }, 2500);
    copyAiToastTimerRef.current = window.setTimeout(() => {
      setCopiedToast(null);
      copyAiToastTimerRef.current = null;
    }, 3500);
  }, [isEn, hasActiveSpread, ritualStage, selectedDeckId, isDragonLocked, getTodayDragonDateKey, cards, mode, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, nguCheCastTimestamp, isRitualCompleted, userIntentQuestion, hexagramPrediction, userCustomAnswer, triggerDragonFullAnimations]);

  /* ── Sao chép 1 lá bài đơn lẻ cho AI (Chế độ Khổng Minh dùng chuẩn sách Khổng Minh Thần Toán Gia Kinh Dịch) ── */
  const handleCopySingleCardForAI = useCallback(async (card: DynamicCardItem) => {
    triggerDragonFullAnimations();
    const cleanedQuestion = userIntentQuestion.trim();

    if (isEn) {
      const text =
        mode === "khong_minh"
          ? formatSpreadForAIEn({
              cards: [card, card, card],
              mode: "khong_minh",
              question: cleanedQuestion,
              prediction: hexagramPrediction,
              answer: userCustomAnswer,
            })
          : formatSingleCardForAIEn(card, cleanedQuestion);
      const ok = await copyToClipboard(text);
      if (ok) {
        const hexEn = getHexagramEn(card.hexNumber);
        setCopiedSingle(true);
        setCopiedToast(
          cleanedQuestion
            ? `📜 Copied ${hexEn?.name || card.name} (with question) for AI!`
            : `📜 Copied ${hexEn?.name || card.name} for AI!`
        );
        setTimeout(() => setCopiedSingle(false), 2200);
        setTimeout(() => setCopiedToast(null), 3200);
      }
      return;
    }

    if (mode === "khong_minh") {
      const hexTarget = HEXAGRAMS.find((h) => h.number === card.hexNumber) || HEXAGRAMS[0];
      const activeLine = card.khongMinhLine || card.yaoNumber || 2;
      const isFromMain64 = card.khongMinhFromMain64 ?? (card.type === "hexagram");
      const sourceMethod = isFromMain64
        ? `Bốc trúng 64 Lá Chính ➔ Động Hào ${activeLine}`
        : `Bốc trúng trực tiếp Lá Hào ${activeLine} (Bộ 384 Hào Từ)`;
      const text = formatKhongMinhPromptForAI({
        primaryHex: hexTarget,
        activeLine,
        sourceName: sourceMethod,
        question: cleanedQuestion,
        prediction: hexagramPrediction.trim(),
        answer: userCustomAnswer.trim(),
      });
      const ok = await copyToClipboard(text);
      if (ok) {
        setCopiedSingle(true);
        setCopiedToast(
          cleanedQuestion
            ? `📜 Đã sao chép Quẻ Khổng Minh (${hexTarget.name} - Hào ${activeLine}) kèm Câu hỏi cho AI!`
            : `📜 Đã sao chép Quẻ Khổng Minh (${hexTarget.name} - Hào ${activeLine}) cho AI!`
        );
        setTimeout(() => setCopiedSingle(false), 2200);
        setTimeout(() => setCopiedToast(null), 3200);
      }
      return;
    }

    if (mode === "ngu_che") {
      const text = await formatSpreadForAI(
        cards.length >= 3 ? cards : [card, card, card],
        "ngu_che",
        false,
        isRitualCompleted,
        cleanedQuestion,
        hexagramPrediction.trim(),
        userCustomAnswer.trim(),
        { nguCheDice: card.nguCheDice || nguCheDice, nguCheTimestamp: nguCheCastTimestamp }
      );
      const ok = await copyToClipboard(text);
      if (ok) {
        setCopiedSingle(true);
        setCopiedToast(
          cleanedQuestion
            ? `📜 Đã sao chép Quẻ Đoán Dịch Tinh Túy (${card.name}) kèm Câu hỏi cho AI!`
            : `📜 Đã sao chép Quẻ Đoán Dịch Tinh Túy (${card.name}) cho AI!`
        );
        setTimeout(() => setCopiedSingle(false), 2200);
        setTimeout(() => setCopiedToast(null), 3200);
      }
      return;
    }

    const contextLines = buildContextSurveyHeaderVi(
      cleanedQuestion,
      hexagramPrediction.trim(),
      userCustomAnswer.trim()
    );
    const isSingleYao = card.type === "yao" && Boolean(card.yaoNumber);
    const singleSpreadBullets = [
      `- Giải mã 4 lớp nghĩa cốt lõi của lá bài (Thoán Từ, Đại Tượng${isSingleYao ? ", Hào Từ & Vị thế hào" : ""}, Thượng Hạ quái & Ngũ hành) đối chiếu trực diện vào bài toán thực tế của người hỏi.`,
      `- Chỉ rõ mạch tạo giá trị thực và tách bạch hai vùng gãy ẩn bên trong lá quẻ (Quẻ Hỗ chỉ cơ chế bào mòn nội tại${isSingleYao ? "; Quẻ Biến chỉ hệ quả lệch hướng khi hào vị chuyển biến sai nhịp" : ""}).`,
    ];

    if (!isRitualCompleted) {
      const cardBasicLines = formatBasicCardInfoVi(card, `LÁ BÀI KINH DỊCH: ${card.name}`);
      const promptLines = buildRoyalGuestPromptSectionVi({
        cleanedQuestion,
        spreadLabel: `Đơn Quẻ Chí Tôn (${card.name})`,
        hasYao: isSingleYao,
        includeFullBakhKhoa: false,
        spreadAnalysisBullets: singleSpreadBullets,
      });
      const text = [
        `=== HỒ SƠ CHIÊM BỐC & THAM VẤN QUÂN SƯ · ĐƠN QUẺ KINH DỊCH ===`,
        ...contextLines,
        `----------------------------------------`,
        ...cardBasicLines,
        "",
        ...promptLines,
      ].join("\n");

      const ok = await copyToClipboard(text);
      if (ok) {
        setCopiedSingle(true);
        setCopiedToast(
          cleanedQuestion
            ? `Đã sao chép lá bài ${card.name} (kèm Câu hỏi tâm niệm) cho AI!`
            : `Đã sao chép thông tin lá bài ${card.name} cho AI!`
        );
        setTimeout(() => setCopiedSingle(false), 2200);
        setTimeout(() => setCopiedToast(null), 3200);
      }
      return;
    }

    setCopiedToast(`✨ Đang trích xuất 100% bách khoa toàn thư cho lá bài ${card.name}...`);
    const article = await fetchCardArticleSections(card);
    const cardInfoLines = formatCardFullInfoFromHexagram(card, `LÁ BÀI KINH DỊCH: ${card.name}`, undefined, article);
    const promptLines = buildRoyalGuestPromptSectionVi({
      cleanedQuestion,
      spreadLabel: `Đơn Quẻ Chí Tôn (${card.name})`,
      hasYao: isSingleYao,
      includeFullBakhKhoa: true,
      spreadAnalysisBullets: singleSpreadBullets,
    });
    const text = [
      `=== HỒ SƠ 100% BÁCH KHOA TOÀN THƯ (ĐẮC PHÁP KÍNH THIÊN • ĐỊA • NHÂN) · ĐƠN QUẺ KINH DỊCH ===`,
      ...contextLines,
      `----------------------------------------`,
      ...cardInfoLines,
      "",
      ...promptLines,
    ].join("\n");

    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedSingle(true);
      setCopiedToast(
        cleanedQuestion
          ? `✨ Đã sao chép 100% Bách Khoa lá ${card.name} (kèm Câu hỏi tâm niệm) cho AI!`
          : `✨ Đã sao chép 100% bách khoa toàn thư lá bài ${card.name} cho AI!`
      );
      setTimeout(() => setCopiedSingle(false), 2200);
      setTimeout(() => setCopiedToast(null), 3200);
    }
  }, [mode, isRitualCompleted, userIntentQuestion, hexagramPrediction, userCustomAnswer, triggerDragonFullAnimations]);

  /* ── Chụp hình tự động căn trọn vẹn toàn bộ các lá bài đang trải trận ── */
  const handleCaptureCardsSnapshot = useCallback(async (opts?: { silent?: boolean } | React.MouseEvent): Promise<string | null> => {
    const isSilent = Boolean(opts && typeof opts === "object" && "silent" in opts && opts.silent);
    if (!hasActiveSpread) {
      if (!isSilent) {
        setCopiedToast(
          isEn
            ? "🕯️ Please draw a spread first before capturing cards!"
            : "🕯️ Bạn chưa khởi trận pháp! Hãy bấm “☯ Bắt Đầu Bốc Quẻ” để rút bài trước khi chụp hình."
        );
        setTimeout(() => setCopiedToast(null), 3500);
      }
      return null;
    }
    if (isCapturingSnapshot && !isSilent) return null;
    if (!isSilent) {
      setIsCapturingSnapshot(true);
    }

    try {
      // 1. Force các lá bài bung mở toàn phần ở chế độ xòe rộng (f = 1, sX = 0, sY = 0)
      if (renderFullSpreadRef.current) {
        renderFullSpreadRef.current();
      }

      // Đợi 1 frame để trình duyệt áp dụng styles transform lên DOM
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 60)));

      const stage = stageRef.current;
      if (!stage) {
        throw new Error("Không tìm thấy khung bài để chụp");
      }

      const stageRect = stage.getBoundingClientRect();
      const stageW = stageRect.width || stage.offsetWidth || 1000;
      const stageH = stageRect.height || stage.offsetHeight || 600;
      const activeSlots = slotRefs.current.slice(0, cards.length).filter(Boolean) as HTMLElement[];

      if (activeSlots.length === 0) {
        throw new Error("Không có lá bài nào để chụp");
      }

      // 2. Phân tích tọa độ transform thực tế & tính toán khung bao (Bounding Box) chuẩn xác
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      interface SlotDrawMeta {
        idx: number;
        card: DynamicCardItem;
        slot: HTMLElement;
        cx: number;
        cy: number;
        unscaledW: number;
        unscaledH: number;
        rotDeg: number;
        sc: number;
        zIndex: number;
      }

      const slotMetas: SlotDrawMeta[] = activeSlots.map((slot, idx) => {
        const card = cards[idx];
        const tf = slot.style.transform || "";
        const t3d = tf.match(/translate3d\(\s*([-\d.]+)px\s*,\s*([-\d.]+)px/i);
        const rotM = tf.match(/rotate\(\s*([-\d.]+)deg\)/i);
        const scaleM = tf.match(/scale\(\s*([-\d.]+)\)/i);
        const tx = t3d ? parseFloat(t3d[1]) : 0;
        const ty = t3d ? parseFloat(t3d[2]) : 0;
        const rotDeg = rotM ? parseFloat(rotM[1]) : 0;
        const sc = scaleM ? parseFloat(scaleM[1]) : 1;
        const zIndex = parseFloat(slot.style.zIndex || String(10 + idx)) || 10 + idx;

        const unscaledW = slot.offsetWidth || (card?.type === "yao" ? 208 : 176);
        const unscaledH = slot.offsetHeight || (card?.type === "yao" ? 240 : 272);
        const cx = stageW / 2 + tx;
        const cy = stageH / 2 + ty;

        // Tính khung bao hình học có tính góc xoay và nhãn phía trên lá bài (Trận 7, 10, 11 và 12 lá có nhãn trên)
        const rad = Math.abs((rotDeg * Math.PI) / 180);
        const halfW = ((unscaledW * Math.cos(rad) + unscaledH * Math.sin(rad)) * sc) / 2;
        const halfH = ((unscaledW * Math.sin(rad) + unscaledH * Math.cos(rad)) * sc) / 2;
        const hasTopBadge =
          (mode === "khong_minh" || mode === "ngu_che" || mode === "that_tinh" || mode === "cuu_cung" || mode === "thap_tinh" || mode === "thap_nhat" || mode === "thap_nhi") &&
          Boolean(card?.positionLabel);
        const topBadgeExtra = hasTopBadge ? 42 : 12;

        minX = Math.min(minX, cx - halfW - 14);
        maxX = Math.max(maxX, cx + halfW + 14);
        minY = Math.min(minY, cy - halfH - topBadgeExtra);
        maxY = Math.max(maxY, cy + halfH + 14);

        const r = slot.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && stageRect.width > 0) {
          minX = Math.min(minX, r.left - stageRect.left);
          minY = Math.min(minY, r.top - stageRect.top);
          maxX = Math.max(maxX, r.right - stageRect.left);
          maxY = Math.max(maxY, r.bottom - stageRect.top);
        }

        const badge = hasTopBadge ? (slot.querySelector("div.absolute") as HTMLElement | null) : null;
        if (badge && stageRect.width > 0) {
          const br = badge.getBoundingClientRect();
          if (br.width > 0 && br.height > 0) {
            minX = Math.min(minX, br.left - stageRect.left);
            minY = Math.min(minY, br.top - stageRect.top);
            maxX = Math.max(maxX, br.right - stageRect.left);
            maxY = Math.max(maxY, br.bottom - stageRect.top);
          }
        }

        return { idx, card, slot, cx, cy, unscaledW, unscaledH, rotDeg, sc, zIndex };
      });

      if (!isFinite(minX) || !isFinite(maxX)) {
        minX = 0;
        minY = 0;
        maxX = stageW;
        maxY = stageH;
      }

      // Căn lề padding thanh thoát (~44px) đúng như ảnh mẫu chuẩn
      const padX = 44;
      const padY = 44;
      const cropW = Math.max(320, Math.round(maxX - minX + padX * 2));
      const cropH = Math.max(220, Math.round(maxY - minY + padY * 2));
      const maxCanvasDim = 3840;
      const idealRatio = Math.min(3, Math.max(2, Math.ceil(1600 / cropW)));
      const exportRatio = Math.min(idealRatio, maxCanvasDim / cropW, maxCanvasDim / cropH);

      let dataUrl = "";

      // 3. Phương thức chính: Kết xuất trực tiếp lên HTML5 Canvas 2D (Sắc nét tuyệt đối, không bị lỗi SVG/CSS/Brave)
      try {
        const loadCardImg = async (card: DynamicCardItem, slotEl: HTMLElement): Promise<HTMLImageElement | null> => {
          const domImg = slotEl.querySelector("img") as HTMLImageElement | null;
          if (domImg && domImg.complete && domImg.naturalWidth > 0) {
            return domImg;
          }
          const localizedUrls = getCardImageUrls(card.hexNumber, card.type === "yao" ? card.yaoNumber : null, lang);
          const preferredSrc = localizedUrls.front;
          const fallbackSrc =
            card.type === "yao"
              ? `/assets/oss/${card.hexNumber}/${card.hexNumber}-${card.yaoNumber}a.webp`
              : `/assets/oss/${card.hexNumber}/${card.hexNumber}a.webp`;

          const tryLoad = (src: string) =>
            new Promise<HTMLImageElement | null>((resolve) => {
              const img = new Image();
              img.crossOrigin = "anonymous";
              const timer = setTimeout(() => resolve(null), 3500);
              img.onload = async () => {
                clearTimeout(timer);
                if (typeof img.decode === "function") {
                  await img.decode().catch(() => {});
                }
                resolve(img.naturalWidth > 0 ? img : null);
              };
              img.onerror = () => {
                clearTimeout(timer);
                resolve(null);
              };
              img.src = src;
            });

          const primary = await tryLoad(preferredSrc);
          if (primary) return primary;
          if (fallbackSrc !== preferredSrc) {
            return await tryLoad(fallbackSrc);
          }
          return null;
        };

        const loadedImages = await Promise.all(
          slotMetas.map((m) => loadCardImg(m.card, m.slot))
        );

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(cropW * exportRatio));
        canvas.height = Math.max(1, Math.round(cropH * exportRatio));
        const ctx = canvas.getContext("2d");

        if (ctx) {
          ctx.scale(exportRatio, exportRatio);

          // Vẽ nền Giấy Tuyên Thành (#F6F3EB) và lưới tọa độ Tơ Đồng Cổ 48x48px giống hệt #destiny-cards
          ctx.fillStyle = "#F6F3EB";
          ctx.fillRect(0, 0, cropW, cropH);

          ctx.strokeStyle = "rgba(180, 145, 70, 0.14)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let gx = 0; gx <= cropW; gx += 48) {
            ctx.moveTo(gx + 0.5, 0);
            ctx.lineTo(gx + 0.5, cropH);
          }
          for (let gy = 0; gy <= cropH; gy += 48) {
            ctx.moveTo(0, gy + 0.5);
            ctx.lineTo(cropW, gy + 0.5);
          }
          ctx.stroke();

          const drawRoundRect = (
            c: CanvasRenderingContext2D,
            x: number,
            y: number,
            w: number,
            h: number,
            r: number
          ) => {
            const radius = Math.min(r, w / 2, h / 2);
            c.beginPath();
            c.moveTo(x + radius, y);
            c.lineTo(x + w - radius, y);
            c.quadraticCurveTo(x + w, y, x + w, y + radius);
            c.lineTo(x + w, y + h - radius);
            c.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
            c.lineTo(x + radius, y + h);
            c.quadraticCurveTo(x, y + h, x, y + h - radius);
            c.lineTo(x, y + radius);
            c.quadraticCurveTo(x, y, x + radius, y);
            c.closePath();
          };

          const sortedMetas = [...slotMetas].sort(
            (a, b) => a.zIndex - b.zIndex || a.idx - b.idx
          );

          // Lớp 1: Vẽ thân thẻ bài, hình ảnh quẻ/hào, viền vàng & nhãn chân bài
          for (const item of sortedMetas) {
            const img = loadedImages[item.idx];
            const cw = item.unscaledW;
            const ch = item.unscaledH;
            const rx = -cw / 2;
            const ry = -ch / 2;
            const cardRadius = 16;

            ctx.save();
            ctx.translate(item.cx - minX + padX, item.cy - minY + padY);
            ctx.rotate((item.rotDeg * Math.PI) / 180);
            ctx.scale(item.sc, item.sc);

            // Bóng đổ thẻ bài
            ctx.save();
            ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
            ctx.shadowBlur = 24;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 10;
            drawRoundRect(ctx, rx, ry, cw, ch, cardRadius);
            const bgGrad = ctx.createLinearGradient(rx, ry, rx + cw, ry + ch);
            bgGrad.addColorStop(0, "#2D2820");
            bgGrad.addColorStop(1, "#1C1A15");
            ctx.fillStyle = bgGrad;
            ctx.fill();
            ctx.restore();

            // Vẽ ảnh thẻ bài bên trong khung bo góc
            ctx.save();
            drawRoundRect(ctx, rx, ry, cw, ch, cardRadius);
            ctx.clip();

            if (
              (mode === "thap_tinh" && item.idx === 1 && isCard2Reversed) ||
              (mode === "thap_nhat" && ((item.idx === 1 && isCard2AReversed) || (item.idx === 2 && isCard2BReversed)))
            ) {
              ctx.rotate(Math.PI);
            }

            if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
              const imgRatio = img.naturalWidth / img.naturalHeight;
              const boxRatio = cw / ch;
              if (item.card.type === "yao") {
                ctx.fillStyle = "#09090B";
                ctx.fillRect(rx, ry, cw, ch);
                let dw = cw;
                let dh = ch;
                if (imgRatio > boxRatio) {
                  dh = cw / imgRatio;
                } else {
                  dw = ch * imgRatio;
                }
                ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
              } else {
                let dw = cw;
                let dh = ch;
                if (imgRatio > boxRatio) {
                  dw = ch * imgRatio;
                } else {
                  dh = cw / imgRatio;
                }
                ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
              }
            } else {
              // Dự phòng nếu ảnh chưa tải kịp
              ctx.fillStyle = "rgba(255,255,255,0.65)";
              ctx.font = "32px serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(item.card.symbol || "☯", 0, -14);
              ctx.fillStyle = "#FFFFFF";
              ctx.font = "bold 13px 'Lora', Georgia, serif";
              ctx.fillText(getCardDisplay(item.card).name, 0, 18);
            }
            ctx.restore();

            // Viền chỉ vàng quanh lá bài
            drawRoundRect(ctx, rx + 0.5, ry + 0.5, cw - 1, ch - 1, cardRadius);
            ctx.strokeStyle = "rgba(196, 150, 62, 0.42)";
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.restore();
          }

          // Lớp 2: Vẽ nhãn vị trí trận pháp phía trên từng lá bài (Quẻ Khổng Minh, Đoán Dịch Tinh Túy, Trận 7, 9, 10, 11 và 12 lá)
          if (mode === "khong_minh" || mode === "ngu_che" || mode === "that_tinh" || mode === "cuu_cung" || mode === "thap_tinh" || mode === "thap_nhat" || mode === "thap_nhi") {
            for (const item of sortedMetas) {
              if (!item.card.positionLabel) continue;
              const itemDisp = getCardDisplay(item.card);

              let topText = itemDisp.shortBadgeLabel || itemDisp.positionLabel || "";
              let pillBg = "rgba(24, 24, 27, 0.92)";
              let pillBorder = "rgba(120, 113, 108, 0.65)";
              let pillColor = "#F5F5F4";

              if ((mode === "khong_minh" || mode === "ngu_che") && item.idx === 2) {
                topText =
                  itemDisp.shortBadgeLabel ||
                  (mode === "ngu_che"
                    ? t("★ 3. Đoán Dịch Tinh Túy", "★ 3. Essence of Changes")
                    : t("★ 3. Quẻ Khổng Minh", "★ 3. Zhuge Liang Oracle"));
                pillBg = "rgba(69, 26, 3, 0.96)";
                pillBorder = "#F59E0B";
                pillColor = "#FEF08A";
              } else if (mode === "cuu_cung" && item.idx === 0) {
                topText = itemDisp.shortBadgeLabel || t("★ Lá 1: Trung Cung (5)", "★ Card 1: Center Palace (5)");
                pillBg = "rgba(69, 26, 3, 0.96)";
                pillBorder = "#F59E0B";
                pillColor = "#FEF08A";
              } else if (mode === "thap_tinh" && item.idx === 1) {
                topText = isCard2Reversed ? t("2. Ngược: Trở Ngại 🔄", "2. Reversed: Obstacle 🔄") : t("2. Xuôi: Hỗ Trợ 🔄", "2. Upright: Support 🔄");
                pillBg = isCard2Reversed ? "#4C0519" : "#022C22";
                pillBorder = isCard2Reversed ? "#F43F5E" : "#10B981";
                pillColor = isCard2Reversed ? "#FECDD3" : "#A7F3D0";
              } else if (mode === "thap_tinh" && item.idx === 0) {
                topText = t("1. Tình Huống Hiện Tại", "1. Present Situation");
                pillBg = "rgba(24, 24, 27, 0.95)";
                pillBorder = "rgba(217, 119, 6, 0.7)";
                pillColor = "#FDE68A";
              } else if (mode === "thap_tinh" && item.idx === 9) {
                topText = t("10. Lá Bài Khuyên Bảo", "10. Guiding Counsel");
                pillBg = "rgba(69, 26, 3, 0.95)";
                pillBorder = "rgba(245, 158, 11, 0.85)";
                pillColor = "#FDE68A";
              } else if (mode === "thap_nhat" && item.idx === 0) {
                topText = t("1. Tình Huống Hiện Tại", "1. Present Situation");
                pillBg = "rgba(24, 24, 27, 0.95)";
                pillBorder = "rgba(217, 119, 6, 0.7)";
                pillColor = "#FDE68A";
              } else if (mode === "thap_nhat" && item.idx === 1) {
                topText = isCard2AReversed ? t("2A. Ngược: Bổ Trợ Suy 🔄", "2A. Rev: Weak Support 🔄") : t("2A. Xuôi: Bổ Trợ 🔄", "2A. Up: Support 🔄");
                pillBg = isCard2AReversed ? "#4C0519" : "#022C22";
                pillBorder = isCard2AReversed ? "#F43F5E" : "#10B981";
                pillColor = isCard2AReversed ? "#FECDD3" : "#A7F3D0";
              } else if (mode === "thap_nhat" && item.idx === 2) {
                topText = isCard2BReversed ? t("2B. Ngược: Áp Lực Giảm 🔄", "2B. Rev: Easing 🔄") : t("2B. Xuôi: Thách Thức 🔄", "2B. Up: Challenge 🔄");
                pillBg = isCard2BReversed ? "#022C22" : "#4C0519";
                pillBorder = isCard2BReversed ? "#10B981" : "#F43F5E";
                pillColor = isCard2BReversed ? "#A7F3D0" : "#FECDD3";
              } else if (mode === "thap_nhat" && item.idx === 10) {
                topText = t("10. Lá Bài Khuyên Bảo", "10. Guiding Counsel");
                pillBg = "rgba(69, 26, 3, 0.95)";
                pillBorder = "rgba(245, 158, 11, 0.85)";
                pillColor = "#FDE68A";
              } else if (mode === "thap_nhi" && item.card.isMenhCung) {
                topText = itemDisp.shortBadgeLabel || `★ ${t("Cung Mệnh", "Life Palace")} · ${item.card.branchName || ""}`;
                pillBg = "rgba(69, 26, 3, 0.96)";
                pillBorder = "#F59E0B";
                pillColor = "#FEF08A";
              }

              ctx.save();
              ctx.translate(item.cx - minX + padX, item.cy - minY + padY);
              ctx.rotate((item.rotDeg * Math.PI) / 180);
              ctx.scale(item.sc, item.sc);

              ctx.font = "bold 11.5px 'Lora', Georgia, serif";
              const tMetrics = ctx.measureText(topText);
              const pW = tMetrics.width + 22;
              const pH = 24;
              const pX = -pW / 2;
              const pY = -item.unscaledH / 2 - pH - 8;

              ctx.save();
              ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
              ctx.shadowBlur = 8;
              ctx.shadowOffsetY = 3;
              drawRoundRect(ctx, pX, pY, pW, pH, 12);
              ctx.fillStyle = pillBg;
              ctx.fill();
              ctx.restore();

              drawRoundRect(ctx, pX, pY, pW, pH, 12);
              ctx.strokeStyle = pillBorder;
              ctx.lineWidth = 1.2;
              ctx.stroke();

              ctx.fillStyle = pillColor;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(topText, 0, pY + pH / 2 + 0.5);

              ctx.restore();
            }
          }

          dataUrl = canvas.toDataURL("image/png");
          if (!dataUrl || dataUrl === "data:," || dataUrl.length < 200) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.92);
          }

          // Kết xuất riêng từng lá bài theo đúng thứ tự đọc 1 -> N (riêng Tháp La: Quẻ Chủ -> các Hào Động -> Quẻ Biến) để Video 9:16 đồng bộ 100%
          try {
            const orderedByIdx = [...slotMetas].sort((a, b) => {
              if (mode === "thap_la" && slotMetas.length > 2) {
                const rank = (idx: number) => (idx === 0 ? 0 : idx === 1 ? 999 : idx);
                return rank(a.idx) - rank(b.idx);
              }
              return a.idx - b.idx;
            });
            const perCardUrls: string[] = [];
            for (let seqIdx = 0; seqIdx < orderedByIdx.length; seqIdx++) {
              const item = orderedByIdx[seqIdx];
              const img = loadedImages[item.idx];
              const cw = Math.max(240, Math.round(item.unscaledW * 1.45));
              const ch = Math.max(368, Math.round(item.unscaledH * 1.45));
              const padC = 28;
              const badgeSpace = 44;
              const singleW = cw + padC * 2;
              const singleH = ch + padC * 2 + badgeSpace;

              const cCanvas = document.createElement("canvas");
              cCanvas.width = singleW;
              cCanvas.height = singleH;
              const cCtx = cCanvas.getContext("2d");
              if (!cCtx) continue;

              cCtx.fillStyle = "#F6F3EB";
              cCtx.fillRect(0, 0, singleW, singleH);
              cCtx.strokeStyle = "rgba(180, 145, 70, 0.14)";
              cCtx.lineWidth = 1;
              cCtx.beginPath();
              for (let gx = 0; gx <= singleW; gx += 48) {
                cCtx.moveTo(gx + 0.5, 0);
                cCtx.lineTo(gx + 0.5, singleH);
              }
              for (let gy = 0; gy <= singleH; gy += 48) {
                cCtx.moveTo(0, gy + 0.5);
                cCtx.lineTo(singleW, gy + 0.5);
              }
              cCtx.stroke();

              // Nhãn vị trí cung vị phía trên lá bài
              const cDisp = getCardDisplay(item.card);
              const cardPrefix = isEn ? "Card" : "Lá";
              const posTitle =
                mode === "thap_la"
                  ? `${cardPrefix} ${seqIdx + 1} · ${cDisp.positionLabel || cDisp.name}`
                  : cDisp.positionLabel ||
                    `${cardPrefix} ${item.idx + 1} · ${cDisp.name}`;
              cCtx.save();
              cCtx.font = "bold 15px 'Lora', Georgia, serif";
              const mText = cCtx.measureText(posTitle);
              const bW = Math.min(singleW - 16, mText.width + 28);
              const bH = 30;
              const bX = (singleW - bW) / 2;
              const bY = 14;
              drawRoundRect(cCtx, bX, bY, bW, bH, 15);
              cCtx.fillStyle = "rgba(24, 24, 27, 0.94)";
              cCtx.fill();
              cCtx.strokeStyle = "rgba(212, 175, 55, 0.75)";
              cCtx.lineWidth = 1.4;
              cCtx.stroke();
              cCtx.fillStyle = "#FDE68A";
              cCtx.textAlign = "center";
              cCtx.textBaseline = "middle";
              cCtx.fillText(posTitle, singleW / 2, bY + bH / 2 + 0.5);
              cCtx.restore();

              // Vẽ thân lá bài
              const cardX = padC;
              const cardY = badgeSpace + 12;
              cCtx.save();
              cCtx.shadowColor = "rgba(0, 0, 0, 0.28)";
              cCtx.shadowBlur = 20;
              cCtx.shadowOffsetY = 8;
              drawRoundRect(cCtx, cardX, cardY, cw, ch, 18);
              cCtx.fillStyle = "#1E1B16";
              cCtx.fill();
              cCtx.restore();

              cCtx.save();
              drawRoundRect(cCtx, cardX, cardY, cw, ch, 18);
              cCtx.clip();
              if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
                const iRatio = img.naturalWidth / img.naturalHeight;
                const bRatio = cw / ch;
                let dw = cw;
                let dh = ch;
                if (item.card.type === "yao") {
                  cCtx.fillStyle = "#09090B";
                  cCtx.fillRect(cardX, cardY, cw, ch);
                  if (iRatio > bRatio) dh = cw / iRatio;
                  else dw = ch * iRatio;
                } else {
                  if (iRatio > bRatio) dw = ch * iRatio;
                  else dh = cw / iRatio;
                }
                cCtx.drawImage(
                  img,
                  cardX + (cw - dw) / 2,
                  cardY + (ch - dh) / 2,
                  dw,
                  dh
                );
              }
              cCtx.restore();

              drawRoundRect(cCtx, cardX + 0.5, cardY + 0.5, cw - 1, ch - 1, 18);
              cCtx.strokeStyle = "rgba(212, 175, 55, 0.65)";
              cCtx.lineWidth = 1.6;
              cCtx.stroke();

              const cUrl = cCanvas.toDataURL("image/png");
              if (cUrl && cUrl.length > 200) {
                perCardUrls.push(cUrl);
              }
            }
            if (perCardUrls.length === cards.length) {
              directHomeCardImgsRef.current = perCardUrls;
            }
          } catch (perCardErr) {
            console.warn("Không thể tạo ảnh rời từng lá:", perCardErr);
          }
        }
      } catch (canvasErr) {
        console.warn("Canvas 2D snapshot fallback sang html-to-image:", canvasErr);
      }

      // 4. Phương thức dự phòng: Sử dụng html-to-image nếu Canvas 2D chưa tạo được ảnh
      if (!dataUrl || dataUrl === "data:," || dataUrl.length < 200) {
        const outerWrapper = document.createElement("div");
        outerWrapper.setAttribute("data-capture-root", "true");
        outerWrapper.setAttribute("data-capture-fixed-size", "true");
        outerWrapper.style.position = "fixed";
        outerWrapper.style.left = "-99999px";
        outerWrapper.style.top = "0";
        outerWrapper.style.width = `${cropW}px`;
        outerWrapper.style.height = `${cropH}px`;
        outerWrapper.style.overflow = "hidden";
        outerWrapper.style.zIndex = "-9999";

        const container = document.createElement("div");
        container.setAttribute("data-capture-fixed-size", "true");
        container.style.position = "relative";
        container.style.width = `${cropW}px`;
        container.style.height = `${cropH}px`;
        container.style.overflow = "hidden";
        container.style.backgroundColor = "#FFFFFF";
        container.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.055) 1px, transparent 1px)`;
        container.style.backgroundSize = "48px 48px";
        container.style.boxSizing = "border-box";

        const stageClone = stage.cloneNode(true) as HTMLElement;
        stageClone.setAttribute("data-capture-fixed-size", "true");
        stageClone.style.position = "absolute";
        stageClone.style.left = `${Math.round(-minX + padX)}px`;
        stageClone.style.top = `${Math.round(-minY + padY)}px`;
        stageClone.style.transform = "none";
        stageClone.style.width = `${stageW}px`;
        stageClone.style.height = `${stageH}px`;
        stageClone.style.margin = "0";
        stageClone.style.pointerEvents = "none";

        container.appendChild(stageClone);
        outerWrapper.appendChild(container);
        document.body.appendChild(outerWrapper);

        try {
          const imgs = Array.from(stageClone.querySelectorAll("img"));
          await Promise.all(
            imgs.map(async (img) => {
              img.loading = "eager";
              img.removeAttribute("loading");
              if (img.complete && img.naturalWidth > 0) {
                if (typeof img.decode === "function") await img.decode().catch(() => {});
                return true;
              }
              return new Promise((res) => {
                img.onload = async () => {
                  if (typeof img.decode === "function") await img.decode().catch(() => {});
                  res(true);
                };
                img.onerror = () => res(false);
                setTimeout(() => res(false), 2000);
              });
            })
          );
          await new Promise((resolve) => setTimeout(resolve, 80));

          const fontEmbedCSS = await getCaptureFontEmbedCSS();
          dataUrl = await toPng(container, {
            width: cropW,
            height: cropH,
            canvasWidth: Math.round(cropW * exportRatio),
            canvasHeight: Math.round(cropH * exportRatio),
            pixelRatio: exportRatio,
            backgroundColor: "#FFFFFF",
            cacheBust: false,
            skipFonts: true,
            fontEmbedCSS,
            filter: (node: Node) => {
              if (node instanceof HTMLElement) {
                if (node.classList.contains("no-capture")) return false;
                const tag = node.tagName.toLowerCase();
                if (tag === "script" || tag === "noscript" || tag === "iframe") return false;
              }
              return true;
            },
          });
        } finally {
          if (outerWrapper.parentNode) {
            outerWrapper.parentNode.removeChild(outerWrapper);
          }
        }
      }

      if (!dataUrl || dataUrl === "data:," || dataUrl.length < 200) {
        throw new Error("Dữ liệu ảnh xuất ra không hợp lệ");
      }

      // 6. Đặt tên tệp theo loại trải bài & ngày tháng rồi tự động tải về
      const modeSlug =
        mode === "khong_minh"
          ? "que-khong-minh-3-la"
          : mode === "ngu_che"
          ? "doan-dich-tinh-tuy-3-la"
          : mode === "that_tinh"
          ? "that-tinh-7-la"
          : mode === "cuu_cung"
          ? "cuu-cung-9-la"
          : mode === "thap_tinh"
          ? "thap-tinh-10-la"
          : mode === "thap_nhat"
          ? "thap-tinh-mo-rong-11-la"
          : mode === "thap_nhi"
          ? "thap-nhi-cung-12-la"
          : mode === "thap_la"
          ? "thap-la"
          : `${cards.length}-la-bai`;
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `trai-bai-iching-tarot-${modeSlug}-${dateStr}.png`;

      setSnapshotImageUrl(dataUrl);
      if (!isSilent) {
        downloadDataUrlAsPng(dataUrl, filename);
        setIsSnapshotModalOpen(true);
        setCopiedToast("Đã chụp hình toàn bộ thẻ bài thành công!");
        setTimeout(() => setCopiedToast(null), 3500);
      }
      return dataUrl;
    } catch (err) {
      console.error("Lỗi khi chụp hình thẻ bài:", err);
      if (!isSilent) {
        setCopiedToast("Chưa thể chụp ảnh thẻ bài, vui lòng thử lại!");
        setTimeout(() => setCopiedToast(null), 3500);
      }
      return null;
    } finally {
      // 7. Khôi phục lại trạng thái vị trí cuộn ban đầu
      if (requestTickRef.current) {
        requestTickRef.current();
      }
      if (!isSilent) {
        setIsCapturingSnapshot(false);
      }
    }
  }, [cards, mode, isCard2Reversed, isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, isCapturingSnapshot]);

  /* ── TÍCH HỢP MẪU 2: LUẬN TRỰC TIẾP & VIDEO 9:16 NGAY TẠI TRANG CHỦ (CHẠY NGẦM + DỰ BÁO ETA + THÔNG BÁO ĐA KÊNH) ── */
  const [directHomeVoice, setDirectHomeVoice] = useState<string>("nam_tram_am");
  const [isDirectHomeRunning, setIsDirectHomeRunning] = useState<boolean>(false);
  const [directHomePercent, setDirectHomePercent] = useState<number>(0);
  const [directHomeStage, setDirectHomeStage] = useState<string>("");
  const [directHomeMessage, setDirectHomeMessage] = useState<string>(
    "Sẵn sàng tự chụp thẻ bài & luận giải trực tiếp ngay trên trang chủ"
  );
  const [directHomeElapsed, setDirectHomeElapsed] = useState<number>(0);
  const [directHomeEtaRemaining, setDirectHomeEtaRemaining] = useState<number>(0);
  const [directHomeEtaText, setDirectHomeEtaText] = useState<string>("");
  const [directHomeEstimatedTotal, setDirectHomeEstimatedTotal] = useState<number>(65);
  const [directHomeReadyBanner, setDirectHomeReadyBanner] = useState<{
    hexagramTitle: string;
    duration?: number;
    videoUrl?: string;
    totalTime?: number;
  } | null>(null);
  const [isBgPillMinimized, setIsBgPillMinimized] = useState<boolean>(false);
  const [directHomeCapturedImg, setDirectHomeCapturedImg] = useState<string>("");
  const [directHomeRawAIText, setDirectHomeRawAIText] = useState<string>("");
  const [directHomeResult, setDirectHomeResult] = useState<{
    question?: string;
    hexagram_title?: string;
    hook?: string;
    summary_advice?: string;
    full_interpretation?: string;
    video_script?: string;
    video_url?: string;
    audio_url?: string;
    image_url?: string;
    duration?: number;
    total_time?: number;
  } | null>(null);
  const [isDirectResultModalOpen, setIsDirectResultModalOpen] = useState<boolean>(false);
  const [directResultActiveTab, setDirectResultActiveTab] = useState<"interp" | "script" | "raw">("interp");
  const [isRecordingVoiceQ, setIsRecordingVoiceQ] = useState<boolean>(false);
  const [isTranscribingVoiceQ, setIsTranscribingVoiceQ] = useState<boolean>(false);
  const [voiceRecordSec, setVoiceRecordSec] = useState<number>(0);
  const speechRecRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<number | null>(null);
  const webSpeechBrokenRef = useRef<boolean>(false);
  const liveSpeechTextRef = useRef<string>("");
  const voiceBaseTextRef = useRef<string>("");
  const directHomePollRef = useRef<number | null>(null);
  const directHomeWorkerRef = useRef<Worker | null>(null);
  const titleBlinkRef = useRef<number | null>(null);
  const lastNotifiedJobIdRef = useRef<string>(
    typeof window !== "undefined" ? localStorage.getItem("cuunhi_home_notified_job_id") || "" : ""
  );

  const formatSecondsMMSS = useCallback((sec?: number) => {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m < 10 ? "0" : ""}${m}:${r < 10 ? "0" : ""}${r}`;
  }, []);

  const playGoldenChime432Hz = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [432, 648, 864].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.001, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.18 / (idx + 1), now + idx * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 2.5);
      });
    } catch {}
  }, []);

  const stopDirectHomePolling = useCallback(() => {
    if (directHomePollRef.current) {
      window.clearInterval(directHomePollRef.current);
      directHomePollRef.current = null;
    }
    if (directHomeWorkerRef.current) {
      try {
        directHomeWorkerRef.current.terminate();
      } catch {}
      directHomeWorkerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const origTitle = "Cửu Nhị · Mệnh Lý, Phong Thủy & Kinh Dịch";
    const clearTitleBlink = () => {
      if (titleBlinkRef.current) {
        window.clearInterval(titleBlinkRef.current);
        titleBlinkRef.current = null;
      }
      document.title = origTitle;
    };
    window.addEventListener("focus", clearTitleBlink);
    return () => {
      window.removeEventListener("focus", clearTitleBlink);
    };
  }, []);

  const isDragonWorking =
    isDirectHomeRunning ||
    isExportingInkWashClip ||
    isPlayingCopyFullClips ||
    isDragonSendingFinale ||
    isCapturingSnapshot ||
    isRecordingVoiceQ ||
    isTranscribingVoiceQ ||
    isPhoneChatLoading;

  const activeDragonAct: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 =
    dragonWakeState === "sleeping"
      ? 0
      : dragonWakeState === "waking"
      ? 8
      : isExportingInkWashClip
      ? inkWashWorkingAct
      : phoneChatAct !== null
      ? phoneChatAct
      : isDirectHomeRunning || isCapturingSnapshot || isPlayingCopyFullClips
      ? dragonAutoFullAct
      : 9;

  const handleWakeUpDragon = useCallback(() => {
    if (dragonWakeState !== "sleeping") return;
    try {
      localStorage.setItem("cuunhi_dragon_awake_date_v1", getTodayDragonDateKey());
    } catch {}
    setShowPhoneVideoMode(false);
    setDragonWakeState("waking");
    if (dragonUnlockTimerRef.current) {
      window.clearTimeout(dragonUnlockTimerRef.current);
    }
    dragonUnlockTimerRef.current = window.setTimeout(() => {
      setIsDragonUnlocked(true);
      dragonUnlockTimerRef.current = null;
    }, 5000);
  }, [dragonWakeState, getTodayDragonDateKey]);

  useEffect(() => {
    return () => {
      if (dragonUnlockTimerRef.current) {
        window.clearTimeout(dragonUnlockTimerRef.current);
      }
      if (phoneChatActTimerRef.current) {
        window.clearTimeout(phoneChatActTimerRef.current);
      }
    };
  }, []);

  /* ── Tự động cuộn khung chatbox trong màn hình điện thoại Cửu Nhị Tiểu Long xuống tin nhắn mới nhất ── */
  useEffect(() => {
    if (phoneChatScrollRef.current) {
      phoneChatScrollRef.current.scrollTop = phoneChatScrollRef.current.scrollHeight;
    }
    if (phoneModalChatScrollRef.current) {
      phoneModalChatScrollRef.current.scrollTop = phoneModalChatScrollRef.current.scrollHeight;
    }
  }, [phoneChatMessages, isPhoneChatLoading, isPhoneChatModalExpanded, phoneDisplayTab]);

  /* ── Hàm gửi câu hỏi đàm đạo & luận giải quẻ trực tiếp cùng Tiểu Long Cửu Nhị trong màn hình điện thoại ── */
  const handleSendPhoneChatMessage = useCallback(
    async (customQuestion?: string) => {
      if (isPhoneChatLoading) return;

      // Bắt buộc phải có Câu hỏi tại "Hương Án Khởi Niệm · Câu Hỏi Chiêm Bốc" trước khi mở Chat (Cửu Long sẽ tự động tổng hợp lời giải Hương Án ngầm phía sau)
      if (!userIntentQuestion.trim()) {
        setCopiedToast(
          "🕯️ Vui lòng nhập Câu hỏi tại 「Hương Án Khởi Niệm · Câu Hỏi Chiêm Bốc」 trước để Tiểu Long Cửu Nhị dựa vào đó khuyên bảo!"
        );
        setTimeout(() => setCopiedToast(null), 4000);
        scrollToHuongAnForChat();
        return;
      }

      const autoHuongAn = huongAnAnswer.trim() || getAutoHuongAnAnswer();
      const spreadName = SPREAD_MODE_NAMES[mode] || "Trận Pháp Kinh Dịch";
      const activeChatCards = mode === "khong_minh" && cards[2] ? [cards[2]] : cards;
      const cardNamesList = activeChatCards
        .map((c) => c.name.replace(/^Quẻ (Chủ|Biến):\s*/i, "").trim())
        .join(" • ");
      const rawInput = typeof customQuestion === "string" ? customQuestion.trim() : phoneChatInput.trim();
      const effectiveUserMsg =
        rawInput ||
        `Xin Tiểu Long Cửu Nhị dựa trực tiếp vào Câu hỏi ("${userIntentQuestion.trim()}") và quẻ đang trải để khuyên bảo thấu đáo cho tôi?`;

      // Nếu Tiểu Long đang ngủ thì tự động đánh thức ngay khi người dùng bắt đầu đàm đạo
      if (dragonWakeState === "sleeping" || !isDragonUnlocked) {
        try {
          localStorage.setItem("cuunhi_dragon_awake_date_v1", getTodayDragonDateKey());
        } catch {}
        setDragonWakeState("awake");
        setIsDragonUnlocked(true);
      }

      setShowPhoneVideoMode(false);
      setPhoneDisplayTab("chat");

      const nowStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      const userMsgObj = {
        id: `usr_${Date.now()}`,
        role: "user" as const,
        content: effectiveUserMsg,
        timestamp: nowStr,
      };

      const updatedHistory = [...phoneChatMessages, userMsgObj];
      setPhoneChatMessages(updatedHistory);
      if (typeof customQuestion !== "string") {
        setPhoneChatInput("");
      }
      setIsPhoneChatLoading(true);
      setPhoneChatAct(1);

      if (phoneChatActTimerRef.current) {
        window.clearTimeout(phoneChatActTimerRef.current);
      }
      phoneChatActTimerRef.current = window.setTimeout(() => {
        setPhoneChatAct(3);
      }, 2800);

      try {
        const aiText = await formatSpreadForAI(
          cards,
          mode,
          isCard2Reversed,
          true,
          userIntentQuestion,
          hexagramPrediction,
          autoHuongAn || userCustomAnswer,
          { isCard2AReversed, isCard2BReversed, menhBranchNumber, nguCheDice, nguCheTimestamp: nguCheCastTimestamp }
        );

        const res = await fetch("/api/dragon_agent/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang,
            user_message: effectiveUserMsg,
            main_question: userIntentQuestion.trim(),
            huong_an_answer: autoHuongAn,
            spread_mode: mode,
            spread_title: isEn ? getSpreadName(mode) : spreadName,
            is_card2_reversed: mode === "thap_tinh" ? isCard2Reversed : false,
            is_ritual_completed: isRitualCompleted,
            cards: activeChatCards.map((c, idx) => ({
              id: c.id,
              hexNumber: c.hexNumber,
              yaoNumber: c.yaoNumber || c.khongMinhLine,
              name: isEn ? getCardDisplay(c).name : c.name,
              sub: isEn ? getCardDisplay(c).sub : c.sub,
              desc: isEn ? getCardDisplay(c).desc : c.desc,
              positionLabel: isEn
                ? getCardDisplay(c).positionLabel || `Card ${idx + 1}`
                : c.positionLabel || `Lá thứ ${idx + 1}`,
            })),
            hexagram_text: aiText,
            messages: updatedHistory.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const data = await res.json();
        const replyText =
          (data && data.reply && String(data.reply).trim()) ||
          (isEn
            ? `Greetings! **Little Dragon Cuu Nhi** has reflected upon your question and the **${getSpreadName(mode)}** spread: hold a centered mind, act with sincerity and preparation, and move in harmony with the timing of the hexagram.`
            : `Kính chào quý bạn! **Tiểu Long Cửu Nhị** đã dựa trên Câu hỏi tại **Hương Án Khởi Niệm** cùng trận pháp **${spreadName}** (${cardNamesList}) để khuyên bảo: quý bạn hãy giữ tâm chính định, lấy chữ Tín và sự chuẩn bị chu đáo làm gốc, thuận thời mà hành động ắt gặt hái cát tường.`);

        const botMsgObj = {
          id: `bot_${Date.now()}`,
          role: "assistant" as const,
          content: replyText,
          timestamp: new Date().toLocaleTimeString(isEn ? "en-US" : "vi-VN", { hour: "2-digit", minute: "2-digit" }),
          poseBadge: data?.pose_badge || (isEn ? "📜 64-Hexagram Companion Guidebook" : "📜 Chiếu Soi Sách Thuyết Minh"),
          hexagramFocus: data?.hexagram_focus || `${isEn ? getSpreadName(mode) : spreadName} · ${cardNamesList}`,
        };

        setPhoneChatMessages((prev) => [...prev, botMsgObj]);
        if (Array.isArray(data?.quick_questions) && data.quick_questions.length > 0) {
          setPhoneQuickQuestions(data.quick_questions);
        }

        if (phoneChatActTimerRef.current) {
          window.clearTimeout(phoneChatActTimerRef.current);
        }
        setPhoneChatAct(5);
        phoneChatActTimerRef.current = window.setTimeout(() => {
          setPhoneChatAct(null);
        }, 3800);
      } catch {
        const fallbackMsg = {
          id: `bot_${Date.now()}`,
          role: "assistant" as const,
          content: `Kính thưa quý bạn! **Tiểu Long Cửu Nhị** vừa đối chiếu Câu hỏi tại **Hương Án Khởi Niệm** của trận pháp **${spreadName}** (${cardNamesList}) cùng **Sách Thuyết Minh 64 Quẻ Đi Kèm Bộ Bài**. Trong thế cục hiện tại, điều cốt yếu nhất là giữ vững nội lực, quan sát kỹ thời thế và tiến từng bước trung chính thì mưu sự ắt hanh thông.`,
          timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
          poseBadge: "📜 Chiếu Soi Sách Thuyết Minh",
          hexagramFocus: `${spreadName} · ${cardNamesList}`,
        };
        setPhoneChatMessages((prev) => [...prev, fallbackMsg]);
        setPhoneChatAct(null);
      } finally {
        setIsPhoneChatLoading(false);
      }
    },
    [
      isPhoneChatLoading,
      mode,
      cards,
      phoneChatInput,
      userIntentQuestion,
      huongAnAnswer,
      getAutoHuongAnAnswer,
      scrollToHuongAnForChat,
      dragonWakeState,
      isDragonUnlocked,
      getTodayDragonDateKey,
      phoneChatMessages,
      isCard2Reversed,
      isCard2AReversed,
      isCard2BReversed,
      menhBranchNumber,
      nguCheDice,
      isRitualCompleted,
      hexagramPrediction,
      userCustomAnswer,
    ]
  );

  const handleResetPhoneChat = useCallback(() => {
    setPhoneChatMessages([]);
    setPhoneChatInput("");
    setPhoneChatAct(null);
    setCopiedToast("✨ Đã làm mới cuộc đàm đạo cùng Tiểu Long Cửu Nhị!");
    setTimeout(() => setCopiedToast(null), 2500);
  }, []);

  const handleCopyPhoneChatMsg = useCallback(async (id: string, content: string) => {
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopiedChatMsgId(id);
      setCopiedToast("📋 Đã sao chép lời luận giải của Tiểu Long Cửu Nhị!");
      setTimeout(() => {
        setCopiedChatMsgId(null);
        setCopiedToast(null);
      }, 2200);
    }
  }, []);

  /* ── Bộ hiển thị Markdown tinh gọn trong màn hình điện thoại Cửu Nhị Tiểu Long ── */
  const renderPhoneChatMarkdown = useCallback((rawText: string) => {
    const renderInline = (lineText: string) => {
      const parts = lineText.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={idx} className="font-bold text-[#F3E5AB]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      });
    };

    const lines = (rawText || "").split(/\r?\n/);
    return (
      <div className="space-y-1.5 text-[11.5px] sm:text-[12px] leading-relaxed text-[#FFF8E7]">
        {lines.map((ln, idx) => {
          const trimmed = ln.trim();
          if (!trimmed) return <div key={idx} className="h-0.5" />;
          if (/^#{1,4}\s+/.test(trimmed)) {
            const headingText = trimmed.replace(/^#{1,4}\s+/, "");
            return (
              <div
                key={idx}
                className="font-serif font-bold text-[#E5C158] text-[12px] sm:text-[12.5px] pt-1 border-b border-[#D4AF37]/25 pb-0.5"
              >
                {renderInline(headingText)}
              </div>
            );
          }
          if (/^[-•*✦]\s+/.test(trimmed)) {
            const bulletText = trimmed.replace(/^[-•*✦]\s+/, "");
            return (
              <div key={idx} className="flex items-start gap-1.5 pl-0.5">
                <span className="text-[#E5C158] font-bold shrink-0 mt-0.5">•</span>
                <div className="flex-1">{renderInline(bulletText)}</div>
              </div>
            );
          }
          if (trimmed.startsWith(">")) {
            const quoteText = trimmed.replace(/^>\s*/, "");
            return (
              <div
                key={idx}
                className="pl-2.5 py-1 border-l-2 border-[#D4AF37] bg-[#281E14]/80 rounded-r-lg italic text-[#F3E5AB]"
              >
                {renderInline(quoteText)}
              </div>
            );
          }
          return (
            <p key={idx} className="leading-relaxed">
              {renderInline(trimmed)}
            </p>
          );
        })}
      </div>
    );
  }, []);

  /* ── Bộ hiển thị Bách Khoa 64 Quẻ Kinh Dịch & 384 Hào trực tiếp trong Màn hình điện thoại Cửu Nhị Tiểu Long ── */
  const renderPhoneBakhKhoaView = useCallback(
    (isExpandedModal = false) => {
      const targetHexNum = selectedPhoneHexNum || cards[0]?.hexNumber || 1;
      const encHex = HEXAGRAMS.find((h) => h.number === targetHexNum) || HEXAGRAMS[0];
      const bookHex = BOOK_HEXAGRAMS.find((b) => b.number === targetHexNum) || BOOK_HEXAGRAMS[0];
      const detailUrl = getHexDetailUrl(targetHexNum, selectedPhoneYaoNum || undefined, lang);

      return (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden p-2 gap-1.5">
          {/* 1. Thanh chọn nhanh các lá đang trải trên trang chủ + Dropdown tra cứu trọn bộ 64 Quẻ */}
          <div className="rounded-xl p-2 bg-[#1A130C] border border-[#D4AF37]/45 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9.5px] font-serif font-bold uppercase tracking-wider text-[#E5C158]">
                {t("📚 Bách Khoa 64 Quẻ & 384 Hào", "📚 64 Hexagrams & 384 Lines")}
              </span>
              <a
                href={getHexagramsUrl(lang)}
                className="text-[9px] font-semibold text-[#F3E5AB] hover:underline"
              >
                {t("Toàn thư 64 Quẻ ↗", "64 Hexagrams ↗")}
              </a>
            </div>

            {/* Các lá bài đang trải trên trang chủ (Quẻ Khổng Minh chỉ hiện duy nhất Lá 3) */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5" style={{ scrollbarWidth: "none" }}>
              {cards.map((c, idx) => {
                if (mode === "khong_minh" && idx < 2) return null;
                const yaoVal = c.khongMinhLine || c.yaoNumber || null;
                const isSelected = c.hexNumber === targetHexNum && yaoVal === selectedPhoneYaoNum;
                return (
                  <button
                    key={c.id + idx}
                    type="button"
                    onClick={() => {
                      setSelectedPhoneHexNum(c.hexNumber);
                      setSelectedPhoneYaoNum(yaoVal);
                    }}
                    className={`whitespace-nowrap px-2 py-0.5 rounded-full text-[9px] font-serif font-bold border transition cursor-pointer shrink-0 ${
                      isSelected
                        ? "bg-gradient-to-r from-[#D4AF37] to-[#B8862D] text-[#1C1610] border-[#FFF8E7]"
                        : "bg-[#110C08] text-[#D8C5A0] border-[#D4AF37]/35 hover:text-[#FFF8E7]"
                    }`}
                  >
                    {mode === "khong_minh"
                      ? `★ Lá 3 (Quẻ Khổng Minh #${c.khongMinhOracleNum || ""}): #${c.hexNumber} (Hào ${yaoVal || 1})`
                      : mode === "ngu_che" && idx === 2
                      ? `★ Lá 3 (Quẻ Chủ Tinh Túy): #${c.hexNumber} (Xí Ngầu #${c.nguCheDice || nguCheDice})`
                      : `Lá ${idx + 1}: #${c.hexNumber} ${c.yaoNumber ? `(Hào ${c.yaoNumber})` : ""}`}
                  </button>
                );
              })}
            </div>

            {/* Dropdown tra cứu bất kỳ quẻ nào trong 64 Quẻ Kinh Dịch */}
            <div className="flex items-center gap-1.5">
              <select
                value={targetHexNum}
                onChange={(e) => {
                  setSelectedPhoneHexNum(Number(e.target.value));
                  setSelectedPhoneYaoNum(null);
                }}
                aria-label="Chọn quẻ trong Bách Khoa 64 Quẻ Kinh Dịch"
                className="flex-1 min-w-0 h-7 px-2 rounded-lg text-[10px] font-serif font-semibold bg-[#0F0B07] text-[#F3E5AB] border border-[#D4AF37]/50 focus:outline-none focus:border-[#F3E5AB]"
              >
                {BOOK_HEXAGRAMS.map((b) => (
                  <option key={b.number} value={b.number} className="bg-[#140F0A] text-[#FFF8E7]">
                    Quẻ #{b.number}: {b.name} ({b.hanzi}) — {b.redHeadline}
                  </option>
                ))}
              </select>
              <a
                href={detailUrl}
                className="h-7 px-2.5 rounded-lg text-[9.5px] font-serif font-bold bg-[#2A1F14] hover:bg-[#3A2B1C] text-[#F3E5AB] border border-[#D4AF37]/45 flex items-center justify-center shrink-0"
                title="Mở trang Bách Khoa chi tiết của quẻ này"
              >
                Chi tiết ↗
              </a>
            </div>
          </div>

          {/* 2. Nội dung Bách Khoa chi tiết của Quẻ đang chọn */}
          <div
            className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#D4AF37]/35 bg-[#110C08]/95 p-2.5 space-y-2.5 shadow-inner text-[#FFF8E7]"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(212,175,55,0.4) transparent",
            }}
          >
            {/* Header Quẻ & Dòng chữ đỏ Sách Thuyết Minh */}
            <div className="rounded-xl p-2.5 border border-[#D4AF37]/50 bg-gradient-to-b from-[#231910] to-[#150F0A] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[12px] sm:text-[13px] font-serif font-bold text-[#F3E5AB]">
                    Quẻ #{bookHex.number}: {bookHex.name} ({bookHex.hanzi})
                  </div>
                  <div className="text-[9.5px] text-[#C4A66A]">
                    {bookHex.structure} · {encHex.vietnameseName} (Hành {encHex.element})
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[8.5px] font-bold bg-[#8B1E22] text-[#FFF8E7] border border-[#D4AF37]/60 shrink-0">
                  Quẻ #{bookHex.number}/64
                </span>
              </div>

              <div className="px-2.5 py-1.5 rounded-lg bg-[#6E1418]/90 border border-[#D4AF37]/60 text-[10.5px] font-serif font-bold text-[#FFF8E7] tracking-wide">
                📕 Dòng chữ đỏ: “{bookHex.redHeadline}”
              </div>

              <div className="text-[10.5px] leading-relaxed text-[#E5D3B3]">
                <strong className="text-[#E5C158]">• Thoán Từ (Bách Khoa):</strong> “{encHex.judgment}”
              </div>
              <div className="text-[10.5px] leading-relaxed text-[#E5D3B3]">
                <strong className="text-[#E5C158]">• Đại Tượng Truyện:</strong> “{encHex.image}”
              </div>
            </div>

            {/* Tổng quan Bách Khoa & Đại Tượng Sách Thuyết Minh */}
            <div className="rounded-xl p-2.5 border border-[#D4AF37]/30 bg-[#18120C] space-y-1.5 text-[10.5px] leading-relaxed">
              <div className="font-serif font-bold text-[#E5C158] text-[11px] border-b border-[#D4AF37]/20 pb-0.5">
                ✦ Tổng Quan Bách Khoa & Đại Tượng
              </div>
              <p className="text-[#F5E6C4]">{encHex.overview}</p>
              <p className="text-[#D8C5A0] italic">
                <strong className="text-[#F3E5AB] not-italic">Sách Thuyết Minh bàn:</strong> {bookHex.bigImage}
              </p>
              <div className="p-2 rounded-lg bg-[#110C08] border border-[#D4AF37]/25 text-[10px] text-[#E5C158]">
                <div className="font-semibold">{bookHex.poemHan.replace(/\n/g, " / ")}</div>
                <div className="text-[#D8C5A0] mt-0.5">→ {bookHex.poemMeaning}</div>
              </div>
            </div>

            {/* Luận giải 4 phương diện Bách Khoa */}
            <div className="rounded-xl p-2.5 border border-[#D4AF37]/30 bg-[#18120C] space-y-1.5 text-[10.5px] leading-relaxed">
              <div className="font-serif font-bold text-[#E5C158] text-[11px] border-b border-[#D4AF37]/20 pb-0.5">
                ✦ Chiêm Đoán 4 Phương Diện (Bách Khoa & Sách Thuyết Minh)
              </div>
              <div>
                <strong className="text-[#F3E5AB]">💼 Sự nghiệp & Vận thế:</strong> {encHex.career} ({bookHex.destiny})
              </div>
              <div>
                <strong className="text-[#F3E5AB]">💰 Tài lộc & Mưu sự:</strong> {encHex.wealth}
              </div>
              <div>
                <strong className="text-[#F3E5AB]">❤️ Tình cảm & Gia đạo:</strong> {encHex.love} ({bookHex.love})
              </div>
              <div>
                <strong className="text-[#F3E5AB]">🌿 Sức khỏe:</strong> {encHex.health}
              </div>
              <div className="p-2 rounded-lg bg-[#241A10] border border-[#D4AF37]/40 text-[#F3E5AB]">
                <strong>💡 Lời khuyên cốt tủy:</strong> {encHex.advice}
              </div>
            </div>

            {/* 384 Hào Từ: Tra cứu chi tiết 6 Hào của Quẻ */}
            <div className="rounded-xl p-2.5 border border-[#D4AF37]/35 bg-[#18120C] space-y-2 text-[10.5px] leading-relaxed">
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-1">
                <span className="font-serif font-bold text-[#E5C158] text-[11px]">
                  ✦ Tinh Hoa 6 Hào Từ ({bookHex.name})
                </span>
                {selectedPhoneYaoNum && (
                  <button
                    type="button"
                    onClick={() => setSelectedPhoneYaoNum(null)}
                    className="text-[9px] text-[#E5C158] underline cursor-pointer"
                  >
                    Xem cả 6 hào
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                {[1, 2, 3, 4, 5, 6].map((yn) => (
                  <button
                    key={yn}
                    type="button"
                    onClick={() => setSelectedPhoneYaoNum((prev) => (prev === yn ? null : yn))}
                    className={`px-2 py-0.5 rounded-md text-[9px] font-serif font-bold border transition cursor-pointer ${
                      selectedPhoneYaoNum === yn
                        ? "bg-[#D4AF37] text-[#1C1610] border-[#FFF8E7]"
                        : "bg-[#110C08] text-[#D8C5A0] border-[#D4AF37]/35 hover:text-[#FFF8E7]"
                    }`}
                  >
                    Hào {yn}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                {(encHex.lineMeanings || [])
                  .slice(0, 6)
                  .filter((lm) => !selectedPhoneYaoNum || lm.line === selectedPhoneYaoNum)
                  .map((lm) => (
                    <div
                      key={lm.line}
                      className={`p-2 rounded-lg border ${
                        selectedPhoneYaoNum === lm.line
                          ? "bg-[#261B11] border-[#D4AF37]/70"
                          : "bg-[#120D09] border-[#D4AF37]/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif font-bold text-[#F3E5AB] text-[10.5px]">
                          Hào {lm.line}: {lm.text}
                        </span>
                        <a
                          href={getHexDetailUrl(bookHex.number, lm.line, lang)}
                          className="text-[8.5px] text-[#E5C158] hover:underline shrink-0"
                        >
                          {t(`Bách khoa Hào ${lm.line} ↗`, `Line ${lm.line} Guide ↗`)}
                        </a>
                      </div>
                      <div className="text-[#E5D3B3] mt-0.5">{lm.meaning}</div>
                      {lm.detailedExplanation && (
                        <div className="text-[9.5px] text-[#BFA882] mt-0.5 italic">{lm.detailedExplanation}</div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* 3. Nút 1 chạm hỏi trực tiếp Tiểu Long Cửu Nhị về Quẻ Bách Khoa này */}
          <button
            type="button"
            disabled={isPhoneChatLoading}
            onClick={() =>
              handleSendPhoneChatMessage(
                `Xin Tiểu Long luận giải chuyên sâu Quẻ #${bookHex.number} ${bookHex.name}${
                  selectedPhoneYaoNum ? ` (Hào ${selectedPhoneYaoNum})` : ""
                } theo Bách Khoa 64 Quẻ Kinh Dịch & Sách Thuyết Minh ("${bookHex.redHeadline}") ứng với hoàn cảnh của tôi?`
              )
            }
            className={`${
              isExpandedModal ? "py-2.5 text-xs" : "py-1.5 text-[10px]"
            } w-full px-3 rounded-xl font-serif font-bold text-[#1C1610] border border-[#FFF8E7] cursor-pointer transition hover:brightness-105 shadow-sm shrink-0 flex items-center justify-center gap-1.5`}
            style={{
              background: "linear-gradient(135deg, #FFF3B0 0%, #E5C158 50%, #C4963E 100%)",
            }}
          >
            <span>🐉</span>
            <span>
              Hỏi Tiểu Long Về Quẻ #{bookHex.number} {bookHex.name}
              {selectedPhoneYaoNum ? ` · Hào ${selectedPhoneYaoNum}` : ""}
            </span>
          </button>
        </div>
      );
    },
    [selectedPhoneHexNum, selectedPhoneYaoNum, cards, isPhoneChatLoading, handleSendPhoneChatMessage]
  );

  /* ── Bộ hiển thị 6 Chuyên Khảo Blog Dịch Học & Tâm Lý Học Ứng Dụng trực tiếp trong Màn hình điện thoại ── */
  const renderPhoneBlogView = useCallback(
    (isExpandedModal = false) => {
      return (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden p-2 gap-1.5">
          {/* Header Blog */}
          <div className="rounded-xl px-2.5 py-2 bg-[#1A130C] border border-[#D4AF37]/45 flex items-center justify-between shrink-0">
            <div>
              <div className="text-[10px] font-serif font-bold uppercase tracking-wider text-[#E5C158]">
                📰 Chuyên Khảo Blog Dịch Học & Tâm Lý Học
              </div>
              <div className="text-[9px] text-[#C4A66A]">
                6 chuyên khảo ứng dụng Chu Dịch vào đời sống hiện đại
              </div>
            </div>
            <a
              href={getBlogUrl(lang)}
              className="px-2 py-1 rounded-lg text-[9px] font-serif font-bold bg-[#2A1F14] hover:bg-[#3A2B1C] text-[#F3E5AB] border border-[#D4AF37]/45 shrink-0"
            >
              {t("Trang Blog ↗", "Journal ↗")}
            </a>
          </div>

          {/* Danh sách 6 chuyên khảo Blog */}
          <div
            className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#D4AF37]/35 bg-[#110C08]/95 p-2.5 space-y-2.5 shadow-inner"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(212,175,55,0.4) transparent",
            }}
          >
            {HOME_BLOG_ITEMS.map((blog) => (
              <div
                key={blog.slug}
                className="rounded-xl p-2.5 border border-[#D4AF37]/40 bg-gradient-to-b from-[#1E160E] to-[#140E09] space-y-2 shadow-sm"
              >
                <div className="flex items-start gap-2.5">
                  <img
                    src={blog.cover}
                    alt={blog.shortTitle}
                    loading="lazy"
                    className="w-16 h-16 rounded-lg object-cover border border-[#D4AF37]/45 shrink-0 bg-[#0D0A07]"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="inline-block px-1.5 py-0.2 rounded text-[8px] font-bold uppercase tracking-wider bg-[#8B1E22]/85 text-[#F3E5AB] border border-[#D4AF37]/40">
                      {blog.category}
                    </span>
                    <a
                      href={blog.url}
                      className="block font-serif font-bold text-[11px] sm:text-[12px] text-[#F3E5AB] hover:underline leading-snug mt-0.5"
                    >
                      {blog.title}
                    </a>
                  </div>
                </div>

                <p className="text-[10.5px] leading-relaxed text-[#E5D3B3]">{blog.summary}</p>

                {/* Các quẻ Bách Khoa liên quan trong bài Blog */}
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[8.5px] text-[#C4A66A] font-semibold">Quẻ liên hệ:</span>
                  {blog.relatedHexagrams.map((rh) => (
                    <button
                      key={rh.num}
                      type="button"
                      onClick={() => {
                        setSelectedPhoneHexNum(rh.num);
                        setSelectedPhoneYaoNum(null);
                        setPhoneDisplayTab("bakh_khoa");
                      }}
                      className="px-2 py-0.5 rounded-full text-[8.5px] font-serif font-semibold bg-[#241A10] hover:bg-[#332517] text-[#E5C158] border border-[#D4AF37]/35 cursor-pointer"
                      title="Xem quẻ này trong thẻ Bách Khoa 64 Quẻ"
                    >
                      📚 {rh.label}
                    </button>
                  ))}
                </div>

                {/* Nút Đàm đạo cùng Tiểu Long & Đọc toàn văn */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    disabled={isPhoneChatLoading}
                    onClick={() => handleSendPhoneChatMessage(blog.promptQuestion)}
                    className="flex-1 py-1.5 px-2.5 rounded-lg text-[9.5px] font-serif font-bold text-[#1C1610] bg-gradient-to-r from-[#F3E5AB] via-[#E5C158] to-[#C4963E] border border-[#FFF8E7]/80 cursor-pointer hover:brightness-105 truncate"
                  >
                    🐉 Đàm Đạo Cùng Tiểu Long
                  </button>
                  <a
                    href={blog.url}
                    className="py-1.5 px-2.5 rounded-lg text-[9.5px] font-serif font-bold text-[#F3E5AB] bg-[#261C12] hover:bg-[#36281A] border border-[#D4AF37]/45 shrink-0"
                  >
                    Đọc bài ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    },
    [isPhoneChatLoading, handleSendPhoneChatMessage]
  );

  useEffect(() => {
    if (dragonVideoRef.current) {
      dragonVideoRef.current.play().catch(() => {});
    }
  }, [activeDragonAct, dragonWakeState]);

  const DRAGON_VIDEO_MAP: Record<
    0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9,
    { src: string; badge: string; shortLabel: string; fileLabel: string; sub: string; quote: string }
  > = {
    0: {
      src: "/videos/canh_ngu_1_lien_tiep.mp4",
      badge: "💤 Cảnh Đang Ngủ: Cửu Nhị Tiểu Long Đang Ngủ",
      shortLabel: "💤 Cảnh Đang Ngủ",
      fileLabel: "cảnh ngủ 1 liên tiếp.mp4 (10s)",
      sub: "💤 Cửu Nhị Tiểu Long đang ngủ say (Lần đầu mở trong ngày)...",
      quote: "Khò khò... Cửu Nhị Tiểu Long còn đang ngủ say bên thư án. Hãy bấm nút “Gọi Cửu Nhị Tiểu Long Dậy” để đánh thức Rồng con và mở khóa 2 nút Chép Toàn Bộ Cho AI & Tự Động Hóa!",
    },
    1: {
      src: "/videos/canh_1.mp4",
      badge: "📖 Cảnh 1/7: Mò Đọc Sách",
      shortLabel: "1.📖 Cảnh 1",
      fileLabel: "cảnh 1.mp4 (10s)",
      sub: "Tiểu Long cầm kính lúp vàng mò đọc từng dòng sách cổ Chu Dịch...",
      quote: "Tiểu Long Cửu Nhị đang cầm kính lúp mò đọc từng dòng sách cổ Kinh Dịch. Bấm Tự Động Hóa Toàn Bộ để bắt đầu!",
    },
    2: {
      src: "/videos/canh_2.mp4",
      badge: "✍️ Cảnh 2/7: Ghi Chép Sớ",
      shortLabel: "2.✍️ Cảnh 2",
      fileLabel: "cảnh 2.mp4 (10s)",
      sub: "Tiểu Long cầm bút lông chấm mực hí hoáy ghi chép Thoán Từ...",
      quote: "Đọc sách xong, Tiểu Long cầm bút lông hí hoáy ghi chép Thoán Từ và lời bàn thiên cơ lên trang giấy...",
    },
    3: {
      src: "/videos/canh_3.mp4",
      badge: "🔍 Cảnh 3/7: Soi Quẻ & Luận",
      shortLabel: "3.🔍 Cảnh 3",
      fileLabel: "cảnh 3.mp4 (20s)",
      sub: "Tiểu Long đeo kính tròn soi quẻ Bát Quái phát sáng rực rỡ...",
      quote: "Tiểu Long đeo kính tròn học giả, reo vui khi tìm ra thông điệp huyền cơ từ các quái tượng Bát Quái!",
    },
    4: {
      src: "/videos/canh_4.mp4",
      badge: "💻 Cảnh 4/7: Chép & Đánh Máy",
      shortLabel: "4.💻 Cảnh 4",
      fileLabel: "cảnh 4.mp4 (30s)",
      sub: "Tiểu Long hoàn tất bản chép & gõ máy tính dựng Video 9:16...",
      quote: "Tiểu Long chuyển từ bàn viết sang chiếc Laptop Bát Quái, hai tay gõ phím lạch cạch để dựng Video 9:16...",
    },
    5: {
      src: "/videos/canh_cuoi.mp4",
      badge: "✉️ Cảnh Cuối: Rút Thư Gửi!",
      shortLabel: "5.✉️ Cuối",
      fileLabel: "cảnh cuối.mp4 (10s)",
      sub: "Ở máy tính cuối cùng, Tiểu Long rút lá thư Ấn Chu Sa đưa đi gửi!",
      quote: "Ở máy tính cuối cùng, phong thư vàng kim đóng Ấn Chu Sa bay ra từ laptop để Tiểu Long gửi tới tay bạn!",
    },
    6: {
      src: "/videos/full.mp4",
      badge: "🎬 Full 1: Trọn Bộ (40s)",
      shortLabel: "6.🎬 Full 1",
      fileLabel: "full.mp4 (40s)",
      sub: "Phát trọn bộ hoạt ảnh Tiểu Long Cửu Nhị (Bản Full 1 · 40s)...",
      quote: "Trọn bộ hành trình Tiểu Long Cửu Nhị (Full 1): Đọc sách cổ → Ghi chép Thoán Từ → Gõ máy tính → Gửi thư!",
    },
    7: {
      src: "/videos/full_2.mp4",
      badge: "🌟 Full 2: Trọn Bộ 2 (40s)",
      shortLabel: "7.🌟 Full 2",
      fileLabel: "full 2.mp4 (40s)",
      sub: "Phát trọn bộ hoạt ảnh Tiểu Long Cửu Nhị (Bản Full 2 · 40s)...",
      quote: "Trọn bộ hành trình Tiểu Long Cửu Nhị (Full 2): Mở Laptop Bát Quái → Soi cổ thư → Chép sớ → Gõ máy & Gửi thư!",
    },
    8: {
      src: "/videos/canh_thuc.mp4",
      badge: "🌅 Cảnh Thức: Cửu Nhị Tiểu Long Đang Thức Dậy",
      shortLabel: "🌅 Cảnh Thức",
      fileLabel: "Cảnh thức.mp4 (20s)",
      sub: "🌅 Cửu Nhị Tiểu Long đang thức giấc (Chạy Cảnh Thức ➔ Cảnh Ngồi Không)...",
      quote: "Oáp... Cửu Nhị Tiểu Long đã nghe tiếng gọi của bạn và đang vươn vai thức dậy chuẩn bị bút nghiên luận giải quẻ Dịch!",
    },
    9: {
      src: "/videos/canh_ngoi_khong.mp4",
      badge: "🐉 Cảnh Ngồi Không: Cửu Nhị Tiểu Long Đã Thức",
      shortLabel: "🐉 Cảnh Ngồi Không",
      fileLabel: "cảnh ngồi không.mp4 (10s)",
      sub: "🐉 Cửu Nhị Tiểu Long đang ở trạng thái Cảnh Ngồi Không, sẵn sàng làm việc...",
      quote: "Cửu Nhị Tiểu Long đang ngồi tĩnh tọa bên thư án (Cảnh Ngồi Không). Hai nút Chép Toàn Bộ Cho AI và Tự Động Hóa đã mở khóa sẵn sàng!",
    },
  };

  /* ── Hàm Xuất & Chiếu Video Thủy Mặc (Phiên bản ngắn gọn súc tích · Trả lời trực tiếp câu hỏi dựa vào quẻ · Chạy hoạt ảnh Cửu Long làm việc khi đang dựng clip) ── */
  const handleExportDragonInkWashVideo = useCallback(async () => {
    if (isExportingInkWashClip) {
      setShowPhoneVideoMode(false);
      setPhoneDisplayTab("thuy_mac");
      return;
    }

    // BẮT BUỘC PHẢI CÓ CÂU HỎI CHIÊM BỐC TRƯỚC KHI NHẤN XUẤT & CHIẾU VIDEO THỦY MẶC
    if (!userIntentQuestion.trim()) {
      setShowPhoneVideoMode(false);
      setPhoneDisplayTab("thuy_mac");
      setCopiedToast(
        "🕯️ Vui lòng nhập Câu hỏi tại 「Hương Án Khởi Niệm · Câu Hỏi Chiêm Bốc」 trước khi xuất & chiếu Video Thủy Mặc trả lời trực tiếp câu hỏi!"
      );
      window.setTimeout(() => setCopiedToast(null), 4000);
      scrollToHuongAnForChat();
      return;
    }

    // Tự động đánh thức Tiểu Long Cửu Nhị nếu đang ngủ
    if (dragonWakeState === "sleeping" || !isDragonUnlocked) {
      try {
        localStorage.setItem("cuunhi_dragon_awake_date_v1", getTodayDragonDateKey());
      } catch {}
      setDragonWakeState("awake");
      setIsDragonUnlocked(true);
    }

    setShowPhoneVideoMode(false);
    setPhoneDisplayTab("thuy_mac");
    setIsExportingInkWashClip(true);
    setInkWashWorkingAct(1);
    setInkWashExportPercent(12);
    setInkWashExportStage(
      "📖 Bước 1/4: Tiểu Long Cửu Nhị đang đọc Sách Thuyết Minh & bóc tách nét mực Tuyên Thành..."
    );

    const spreadName = SPREAD_MODE_NAMES[mode] || "Trận Pháp Kinh Dịch";
    const effectiveQuestion = userIntentQuestion.trim();

    try {
      // BƯỚC 1: Bóc tách các lá bài thành 3 lớp mực Thủy Mặc (Ướt - Khô - Chu Sa) trong lúc Cửu Long chạy Cảnh 1 (Mò Đọc Sách)
      const orderedCards =
        mode === "khong_minh" && cards[2]
          ? [cards[2]]
          : mode === "thap_la" && cards.length > 2
          ? [cards[0], ...cards.slice(2), cards[1]]
          : [...cards];

      const decomposedMap = new Map<string, DecomposedCardInk>();
      await Promise.all([
        new Promise((r) => setTimeout(r, 950)),
        ...orderedCards.map(async (c) => {
          if (!c.img) return;
          const decomp = await decomposeCardToInkLayers(c.img);
          if (decomp) {
            decomposedMap.set(c.img, decomp);
          }
        }),
      ]);

      // BƯỚC 2: Cửu Long chuyển sang Cảnh 3 (Soi Kính Lúp Bát Quái) — Gọi AI đúc kết lời giải ngắn gọn súc tích trả lời trực tiếp câu hỏi
      setInkWashWorkingAct(3);
      setInkWashExportPercent(36);
      setInkWashExportStage(
        "🔍 Bước 2/4: Tiểu Long đang soi quẻ đúc kết lời đáp ngắn gọn, trả lời trực tiếp câu hỏi..."
      );

      const firstCard = orderedCards[0];
      const lastCard = orderedCards[orderedCards.length - 1] || firstCard;
      const bookFirst = BOOK_HEXAGRAMS.find((b) => b.number === firstCard?.hexNumber) || BOOK_HEXAGRAMS[0];
      const bookLast = BOOK_HEXAGRAMS.find((b) => b.number === lastCard?.hexNumber) || bookFirst;
      const encFirst = HEXAGRAMS.find((h) => h.number === firstCard?.hexNumber) || HEXAGRAMS[0];
      const encLast = HEXAGRAMS.find((h) => h.number === lastCard?.hexNumber) || encFirst;

      let hexTitle =
        orderedCards.length > 1
          ? `Quẻ #${bookFirst.number} ${bookFirst.name} · Đủ ${orderedCards.length} Lá Bài`
          : `Quẻ #${bookFirst.number} ${bookFirst.name}`;
      let directAnswer = stripHanziAndCleanVi(
        `Trả lời trực tiếp câu hỏi của bạn: Quẻ ${bookFirst.name} báo "${bookFirst.redHeadline}", ${bookFirst.destiny}`
      );
      let cardAnalyses: Array<{
        card_number: number;
        card_title: string;
        position_label: string;
        concise_analysis: string;
      }> = orderedCards.map((c, idx) => {
        const b = BOOK_HEXAGRAMS.find((x) => x.number === c.hexNumber) || bookFirst;
        const e = HEXAGRAMS.find((x) => x.number === c.hexNumber) || encFirst;
        const posLabel = c.positionLabel || `Lá ${idx + 1}`;
        const cTitle = stripHanziAndCleanVi(c.name || b.name);
        const yaoInfo =
          c.type === "yao" && c.yaoNumber
            ? e.lineMeanings?.find((l) => l.line === c.yaoNumber)
            : undefined;
        const detail = yaoInfo
          ? `${yaoInfo.name} (${yaoInfo.text}): ${yaoInfo.meaning}`
          : `${b.redHeadline}, ${b.destiny}`;
        return {
          card_number: idx + 1,
          card_title: cTitle,
          position_label: posLabel,
          concise_analysis: stripHanziAndCleanVi(
            `Lá ${idx + 1} (${posLabel} - ${cTitle}): ${detail}`
          ),
        };
      });
      let keyTurningPoint = stripHanziAndCleanVi(
        orderedCards.length > 1
          ? `Mạch biến thiên qua đủ ${orderedCards.length} lá bài chuyển về Quẻ ${bookLast.name}: ${encLast.advice || bookLast.destiny}`
          : `Điểm mấu chốt cần nắm giữ: ${encFirst.advice || bookFirst.bigImage}`
      );
      let finalVerdict = stripHanziAndCleanVi(
        huongAnAnswer.trim()
          ? `Châu Ấn Cửu Nhị quyết đoán: Hãy thuận theo lời đáp Hương Án, giữ tâm trung chính và hành động đúng thời cơ ắt thành công.`
          : `Châu Ấn Cửu Nhị quyết đoán: Giữ chữ Tín, làm chắc từng bước theo đạo lý Quẻ ${bookFirst.name} thì mưu sự ắt viên mãn.`
      );
      let sealChars = isEn
        ? bookLast.redHeadline.includes("Cát")
          ? "LUCKY"
          : bookLast.redHeadline.includes("Hung")
          ? "PAUSE"
          : "CUU NHI"
        : bookLast.redHeadline.includes("Cát")
        ? "大吉"
        : bookLast.redHeadline.includes("Hung")
        ? "慎行"
        : "玖貳";

      try {
        const aiRes = await fetch("/api/ink_wash/ai_interpret", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang,
            concise_direct: true,
            question: effectiveQuestion,
            huong_an_answer: huongAnAnswer.trim(),
            spread_title: spreadName,
            cards: orderedCards.map((c, idx) => ({
              id: c.id,
              hexNumber: c.hexNumber,
              yaoNumber: c.yaoNumber,
              name: c.name,
              positionLabel: c.positionLabel || `Lá ${idx + 1}`,
            })),
          }),
        });
        if (aiRes.ok) {
          const aiJson = await aiRes.json();
          if (aiJson && aiJson.success) {
            if (aiJson.hexagram_title) hexTitle = stripHanziAndCleanVi(aiJson.hexagram_title);
            if (aiJson.direct_answer) directAnswer = stripHanziAndCleanVi(aiJson.direct_answer);
            if (Array.isArray(aiJson.card_analyses) && aiJson.card_analyses.length > 0) {
              cardAnalyses = cardAnalyses.map((fb, idx) => {
                const matched =
                  aiJson.card_analyses.find((item: any) => Number(item?.card_number) === idx + 1) ||
                  aiJson.card_analyses[idx];
                const aiText = matched?.concise_analysis
                  ? stripHanziAndCleanVi(String(matched.concise_analysis))
                  : "";
                return {
                  card_number: idx + 1,
                  card_title: matched?.card_title
                    ? stripHanziAndCleanVi(String(matched.card_title))
                    : fb.card_title,
                  position_label: matched?.position_label
                    ? stripHanziAndCleanVi(String(matched.position_label))
                    : fb.position_label,
                  concise_analysis: aiText || fb.concise_analysis,
                };
              });
            }
            if (aiJson.key_turning_point) keyTurningPoint = stripHanziAndCleanVi(aiJson.key_turning_point);
            if (aiJson.final_verdict) finalVerdict = stripHanziAndCleanVi(aiJson.final_verdict);
            if (aiJson.seal_chars) sealChars = String(aiJson.seal_chars).slice(0, 4);
          }
        }
      } catch {}

      // BƯỚC 3: Cửu Long chuyển sang Cảnh 2 (Cầm Bút Lông Chấm Mực Tàu Ghi Chép Sớ) — Thu âm giọng đọc tiếng Việt ngắn gọn súc tích phân tích đủ tất cả lá bài
      setInkWashWorkingAct(2);
      setInkWashExportPercent(58);
      setInkWashExportStage(
        `✍️ Bước 3/4: Tiểu Long cầm bút lông họa cảnh Thủy Mặc cho đủ ${orderedCards.length} lá bài & thu âm lời đáp...`
      );

      // Mỗi phân cảnh lá bài đọc lời phân tích của lá bài đó (Lá 1 mở đầu kèm câu trả lời trực tiếp), phân cảnh cuối đọc Châu Ấn quyết đoán
      const shotSegmentsText: string[] = orderedCards.map((_, idx) => {
        const cardLine = cardAnalyses[idx]?.concise_analysis || "";
        return idx === 0 ? `${directAnswer} ${cardLine}`.trim() : cardLine.trim();
      });
      const finalSegmentText = `${keyTurningPoint ? keyTurningPoint + " " : ""}${finalVerdict}`.trim();
      const allSegmentsText = [...shotSegmentsText, finalSegmentText];

      const conciseSpokenScript = allSegmentsText
        .map((s) => s.trim())
        .filter(Boolean)
        .join(" ");

      let ttsAudioBlob: Blob | null = null;
      try {
        const ttsRes = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: conciseSpokenScript, voice: directHomeVoice, lang }),
        });
        if (ttsRes.ok) {
          const ab = await ttsRes.arrayBuffer();
          if (ab.byteLength > 200) {
            ttsAudioBlob = new Blob([ab], { type: "audio/mpeg" });
          }
        }
      } catch {}

      // BƯỚC 4: Cửu Long chuyển sang Cảnh 4 (Gõ Máy Tính Dựng Video) ➔ Cảnh 5 (Đóng Ấn Chu Sa Xuất Bản)
      setInkWashWorkingAct(4);
      setInkWashExportPercent(74);
      setInkWashExportStage(
        `💻 Bước 4/4: Tiểu Long đang dựng Video Thủy Mặc 9:16 phân tích đủ ${orderedCards.length} lá bài & đóng Ấn Chu Sa...`
      );

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const dest = audioCtx.createMediaStreamDestination();

      let decodedVoice: AudioBuffer | null = null;
      if (ttsAudioBlob) {
        try {
          const arrBuf = await ttsAudioBlob.arrayBuffer();
          decodedVoice = await audioCtx.decodeAudioData(arrBuf.slice(0));
        } catch {}
      }

      // Đảm bảo thời lượng đủ cho TẤT CẢ các lá bài (kể cả trận 7 lá, 10 lá) — tuyệt đối không cắt ở 38s hay kẹp cứng khiến chỉ hiện 1-2 lá đầu
      const minRequiredDuration = Math.max(12, orderedCards.length * 3.8 + 4.5);
      const rawTotalDuration =
        decodedVoice && decodedVoice.duration >= orderedCards.length * 2.2
          ? Math.max(minRequiredDuration, Math.min(130, decodedVoice.duration + 1.8))
          : Math.max(
              minRequiredDuration,
              decodedVoice && decodedVoice.duration > 2 ? decodedVoice.duration + 2.0 : minRequiredDuration
            );

      // Xây dựng Kịch bản Thủy Mặc Ngắn Gọn Nhưng Hiển Thị & Phân Tích ĐẦY ĐỦ TẤT CẢ CÁC LÁ BÀI (Lá 1 ... Lá N) + Cảnh Cuối Châu Ấn Cửu Nhị
      const cardWeights = shotSegmentsText.map((txt) => Math.max(28, txt.length));
      const cardsTotalWeight = cardWeights.reduce((acc, w) => acc + w, 0) || 1;
      const finalWeight = Math.max(28, finalSegmentText.length);
      const totalAllWeight = cardsTotalWeight + finalWeight;

      const finalShotDuration = Math.max(
        2.8,
        Math.min(5.2, Number((rawTotalDuration * (finalWeight / totalAllWeight)).toFixed(2)))
      );
      const targetCardsBudget = Math.max(orderedCards.length * 3.0, rawTotalDuration - finalShotDuration);
      const perCardDurations = cardWeights.map((w) =>
        Number(Math.max(2.6, (targetCardsBudget * w) / cardsTotalWeight).toFixed(2))
      );

      const dynamicShots: InkWashFilmPlan["shots"] = [];
      const dynamicCues: InkWashFilmPlan["narrationCues"] = [];
      let cursorSec = 0;

      orderedCards.forEach((c, idx) => {
        const b = BOOK_HEXAGRAMS.find((x) => x.number === c.hexNumber) || bookFirst;
        const dur = perCardDurations[idx];
        const startSec = Number(cursorSec.toFixed(2));
        const endSec = Number((startSec + dur).toFixed(2));
        cursorSec = endSec;

        const posLabel = c.positionLabel || `Lá ${idx + 1}`;
        const cueText = shotSegmentsText[idx] || cardAnalyses[idx]?.concise_analysis || directAnswer;

        dynamicShots.push({
          index: idx,
          title: `Lá ${idx + 1}/${orderedCards.length} (${posLabel}) · ${c.name || b.name}`,
          subtitle: `${b.redHeadline} · Phân Tích Trực Tiếp`,
          startSec,
          endSec,
          cardIndex: idx,
        });

        dynamicCues.push({
          id: `concise_card_${idx + 1}`,
          shotIndex: idx,
          startSec: Number((startSec + 0.08).toFixed(2)),
          endSec: Number(Math.max(startSec + 0.5, endSec - 0.06).toFixed(2)),
          text: cueText,
          speakText: cueText,
        });
      });

      const finalShotIdx = orderedCards.length;
      const finalStartSec = Number(cursorSec.toFixed(2));
      const finalEndSec = Number((finalStartSec + finalShotDuration).toFixed(2));
      const totalDuration = finalEndSec;
      dynamicShots.push({
        index: finalShotIdx,
        title: `Châu Ấn Cửu Nhị Quyết Đoán`,
        subtitle: `Tổng Kết Đủ ${orderedCards.length} Lá Bài & Chốt Hướng Hành Động`,
        startSec: finalStartSec,
        endSec: finalEndSec,
      });
      dynamicCues.push({
        id: `concise_final`,
        shotIndex: finalShotIdx,
        startSec: Number((finalStartSec + 0.08).toFixed(2)),
        endSec: Number((finalEndSec - 0.1).toFixed(2)),
        text: finalSegmentText,
        speakText: finalSegmentText,
      });

      const changingYaoList = orderedCards
        .filter((c) => c.type === "yao" && c.yaoNumber)
        .map((c) => c.yaoNumber!);

      const concisePlan: InkWashFilmPlan = {
        totalDurationSec: totalDuration,
        shots: dynamicShots,
        narrationCues: dynamicCues,
        sealTimeSec: Number((finalStartSec + 0.4).toFixed(2)),
        sealChars,
        orderedCards: orderedCards.map((c) => ({
          id: c.id,
          type: c.type,
          hexNumber: c.hexNumber,
          yaoNumber: c.yaoNumber,
          symbol: c.symbol,
          hanzi: c.hanzi,
          name: c.name,
          sub: c.sub,
          desc: c.desc,
          img: c.img,
          positionLabel: c.positionLabel,
        })),
        primaryLines: [...(encFirst.lines || [1, 1, 1, 1, 1, 1])],
        transformedLines: [...(encLast.lines || [1, 1, 1, 1, 1, 1])],
        changingLines: changingYaoList,
        question: effectiveQuestion,
        conclusionText: finalVerdict,
      };

      const offCanvas = document.createElement("canvas");
      offCanvas.width = 540;
      offCanvas.height = 960;
      const inkRenderer = new InkWashRenderer(offCanvas);
      inkRenderer.resize(540, 960);
      const outCtx = offCanvas.getContext("2d");

      let recordedVideoUrl = "";
      let recordedExt = "webm";

      if (typeof MediaRecorder !== "undefined" && typeof (offCanvas as any).captureStream === "function") {
        const stream: MediaStream = (offCanvas as any).captureStream(24);
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));

        let chosenMime = "";
        for (const mt of [
          "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
          "video/mp4",
          "video/webm;codecs=vp9,opus",
          "video/webm;codecs=vp8,opus",
          "video/webm",
        ]) {
          try {
            if (MediaRecorder.isTypeSupported(mt)) {
              chosenMime = mt;
              break;
            }
          } catch {}
        }
        if (chosenMime.includes("mp4")) recordedExt = "mp4";

        const recorder = chosenMime
          ? new MediaRecorder(stream, { mimeType: chosenMime, videoBitsPerSecond: 3200000 })
          : new MediaRecorder(stream);

        const chunks: BlobPart[] = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };

        const renderCustomInkFrame = (sec: number) => {
          inkRenderer.renderFrame(sec, concisePlan, decomposedMap);
          if (!outCtx) return;

          // Vẽ thêm khung câu hỏi & dấu hiệu Thủy Mặc Cửu Nhị ngắn gọn trực tiếp trên giấy Tuyên Thành
          outCtx.save();
          outCtx.fillStyle = "rgba(26, 20, 14, 0.88)";
          outCtx.fillRect(24, 14, 492, 34);
          outCtx.strokeStyle = "rgba(176, 46, 34, 0.75)";
          outCtx.lineWidth = 1.2;
          outCtx.strokeRect(24, 14, 492, 34);

          outCtx.fillStyle = "#F3E5AB";
          outCtx.font = '700 12px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
          outCtx.textAlign = "center";
          outCtx.textBaseline = "middle";
          const qShort =
            effectiveQuestion.length > 52
              ? `Câu hỏi: “${effectiveQuestion.slice(0, 50)}...”`
              : `Câu hỏi: “${effectiveQuestion}”`;
          outCtx.fillText(qShort, 270, 31);
          outCtx.restore();
        };

        await new Promise<void>((resolve) => {
          recorder.onstop = () => {
            const finalMime = recorder.mimeType || chosenMime || "video/webm";
            const vBlob = new Blob(chunks, { type: finalMime });
            if (vBlob.size > 400) {
              recordedVideoUrl = URL.createObjectURL(vBlob);
            }
            try {
              audioCtx.close();
            } catch {}
            resolve();
          };

          renderCustomInkFrame(0);
          recorder.start(200);

          // Phát giọng đọc tiếng Việt + tiếng đàn Cổ Cầm (Guqin) ngũ cung dịu nhẹ vào luồng thu video
          if (decodedVoice) {
            const vNode = audioCtx.createBufferSource();
            vNode.buffer = decodedVoice;
            const vGain = audioCtx.createGain();
            vGain.gain.value = 1.1;
            vNode.connect(vGain);
            vGain.connect(dest);
            vNode.start(0);
          }

          // Âm hưởng Cổ Cầm ngũ cung nền nhẹ trong video Thủy Mặc
          [146.83, 220.0, 293.66, 432.0].forEach((freq, idx) => {
            try {
              const osc = audioCtx.createOscillator();
              const g = audioCtx.createGain();
              osc.type = "sine";
              osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 2.2);
              g.gain.setValueAtTime(0.001, audioCtx.currentTime + idx * 2.2);
              g.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + idx * 2.2 + 0.3);
              g.gain.exponentialRampToValueAtTime(0.0005, audioCtx.currentTime + totalDuration);
              osc.connect(g);
              g.connect(dest);
              osc.start(audioCtx.currentTime + idx * 2.2);
              osc.stop(audioCtx.currentTime + totalDuration);
            } catch {}
          });

          const startMs = Date.now();
          const totalMs = totalDuration * 1000;
          let switchedToAct5 = false;

          const timer = window.setInterval(() => {
            const elapsedMs = Date.now() - startMs;
            const prog = Math.min(1, elapsedMs / totalMs);
            const curSec = Math.min(totalDuration, elapsedMs / 1000);

            renderCustomInkFrame(curSec);
            const pct = Math.min(99, Math.round(74 + prog * 25));
            setInkWashExportPercent(pct);

            if (prog >= 0.72 && !switchedToAct5) {
              switchedToAct5 = true;
              setInkWashWorkingAct(5);
              setInkWashExportStage(
                "✉️ Bước cuối: Tiểu Long đóng Châu Ấn Cửu Nhị & xuất bản Video Thủy Mặc..."
              );
            }

            if (elapsedMs >= totalMs) {
              window.clearInterval(timer);
              try {
                if (recorder.state !== "inactive") recorder.stop();
              } catch {
                resolve();
              }
            }
          }, 42);
        });
      }

      const audioUrl = ttsAudioBlob ? URL.createObjectURL(ttsAudioBlob) : undefined;
      playGoldenChime432Hz();
      setInkWashExportPercent(100);
      setInkWashExportStage(
        `✓ Đã xuất xong Video Thủy Mặc ngắn gọn phân tích đủ ${orderedCards.length} lá bài!`
      );
      setConciseInkWashResult({
        question: effectiveQuestion,
        hexagram_title: hexTitle,
        direct_answer: directAnswer,
        card_analyses: cardAnalyses,
        key_turning_point: keyTurningPoint,
        final_verdict: finalVerdict,
        seal_chars: sealChars,
        video_url: recordedVideoUrl,
        video_ext: recordedExt,
        audio_url: audioUrl,
        duration: Math.round(totalDuration),
      });
      setIsExportingInkWashClip(false);
      setCopiedToast(
        `🎬 Tiểu Long Cửu Nhị đã xuất xong Video Thủy Mặc phân tích đầy đủ ${orderedCards.length} lá bài hiện ra!`
      );
      window.setTimeout(() => setCopiedToast(null), 4200);
    } catch (err: any) {
      console.error("InkWashExport Error:", err);
      setIsExportingInkWashClip(false);
      setCopiedToast("⚠️ Không thể xuất Video Thủy Mặc lúc này, vui lòng thử lại!");
      window.setTimeout(() => setCopiedToast(null), 3500);
    }
  }, [
    isExportingInkWashClip,
    dragonWakeState,
    isDragonUnlocked,
    getTodayDragonDateKey,
    mode,
    cards,
    userIntentQuestion,
    huongAnAnswer,
    directHomeVoice,
    playGoldenChime432Hz,
    scrollToHuongAnForChat,
  ]);

  /* ── Bộ hiển thị Màn Chiếu Video Thủy Mặc (Ngắn gọn súc tích · Phân tích đủ mọi lá bài · Trả lời trực tiếp câu hỏi · Hoạt ảnh Cửu Long làm việc) ── */
  const renderPhoneThuyMacView = useCallback(
    (isExpandedModal = false) => {
      const hasDivinationQuestion = Boolean(userIntentQuestion.trim());
      return (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden p-2 gap-1.5">
          {/* Header Thủy Mặc */}
          <div className="rounded-xl px-2.5 py-1.5 bg-[#1A130C] border border-[#D4AF37]/45 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="text-[10px] font-serif font-bold uppercase tracking-wider text-[#E5C158] truncate">
                墨 Video Thủy Mặc · Phân Tích Đủ {cards.length} Lá Bài
              </div>
              <div className="text-[8.5px] text-[#C4A66A] truncate">
                {hasDivinationQuestion
                  ? `✓ Câu hỏi: “${userIntentQuestion.trim()}”`
                  : "🔒 Cần có Câu hỏi chiêm bốc để xuất & chiếu Video Thủy Mặc"}
              </div>
            </div>
            {!isExportingInkWashClip && (
              <button
                type="button"
                onClick={handleExportDragonInkWashVideo}
                className={`px-2.5 py-1 rounded-lg text-[9px] font-serif font-bold cursor-pointer transition shrink-0 ${
                  hasDivinationQuestion
                    ? "text-[#1C1610] bg-gradient-to-r from-[#FFF3B0] via-[#E5C158] to-[#C4963E] border border-[#FFF8E7] hover:brightness-105"
                    : "text-[#F3E5AB] bg-[#2D2115] hover:bg-[#3B2B1C] border border-[#D4AF37]/65"
                }`}
              >
                {!hasDivinationQuestion
                  ? "🔒 Nhập Câu Hỏi ↑"
                  : conciseInkWashResult
                  ? "↻ Xuất Lại Clip"
                  : "🎬 Xuất Video Ngay"}
              </button>
            )}
          </div>

          {!hasDivinationQuestion ? (
            /* KHI CHƯA CÓ CÂU HỎI CHIÊM BỐC: YÊU CẦU NHẬP CÂU HỎI TẠI HƯƠNG ÁN KHỞI NIỆM TRƯỚC KHI XUẤT CHIẾU THỦY MẶC */
            <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#231910] via-[#18110B] to-[#120D08] p-3 text-[#FFF8E7] space-y-2.5 shadow-md">
              <div className="flex items-center justify-between text-[9.5px] text-[#E5C158] font-bold border-b border-[#D4AF37]/25 pb-1.5">
                <span className="flex items-center gap-1">
                  <span>🔒</span>
                  <span>Cần Câu Hỏi Chiêm Bốc Để Xuất Video Thủy Mặc</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#3A2818] text-[#F3E5AB] text-[8px] border border-[#D4AF37]/45">
                  Bắt buộc
                </span>
              </div>

              <p className="text-[10.5px] leading-relaxed text-[#F5E6C4]">
                Kính thưa quý bạn! Để nhấn xuất & chiếu{" "}
                <strong className="text-[#E5C158]">
                  Video Thủy Mặc (Phiên bản ngắn gọn · Phân tích đầy đủ tất cả {cards.length} lá bài hiện ra)
                </strong>
                , quý bạn cần nhập <strong className="text-[#FFF3B0]">Câu hỏi chiêm bốc</strong> tại mục{" "}
                <strong className="text-[#F3E5AB]">「印 Hương Án Khởi Niệm · Câu Hỏi Chiêm Bốc」</strong> trước. Khi có câu hỏi,{" "}
                <strong className="text-[#F3E5AB]">Tiểu Long Cửu Nhị</strong> mới chạy hoạt ảnh làm việc và dựng clip Thủy Mặc trả lời thẳng vào vấn đề của quý bạn!
              </p>

              {/* Ô nhập nhanh câu hỏi chiêm bốc 4 bước đồng bộ trực tiếp với Hương Án Tâm Niệm */}
              <div className="rounded-xl p-2.5 bg-[#140E09] border border-[#D4AF37]/40 space-y-1.5">
                <div className="text-[9.5px] font-serif font-bold text-[#E5C158]">
                  🕯️ Nhập nhanh 4 bước Hương Án Tâm Niệm (Đồng bộ Hương Án Khởi Niệm):
                </div>
                <StructuredQuestionFields
                  value={userIntentQuestion}
                  onChange={handleQuestionChange}
                  isEn={isEn}
                  variant="dark-compact"
                  showSamples={false}
                  showHeaderBadge={false}
                  onActiveFieldChange={(f) => {
                    activeQuestionFieldRef.current = f;
                  }}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isExpandedModal) setIsPhoneChatModalExpanded(false);
                  scrollToHuongAnForChat();
                }}
                className="w-full py-2 px-3 rounded-xl text-[10px] font-serif font-bold text-[#FFF8E7] border border-[#D4AF37]/80 cursor-pointer transition hover:brightness-110 flex items-center justify-center gap-1.5 shadow-sm"
                style={{
                  background: "linear-gradient(135deg, #8B1E22 0%, #5A1215 100%)",
                }}
              >
                <span>印</span>
                <span>Đi Tới Hương Án Khởi Niệm · Nhập Câu Hỏi Chiêm Bốc ↑</span>
              </button>
            </div>
          ) : isExportingInkWashClip ? (
            /* KHI ĐANG LÀM CLIP: CHẠY HOẠT ẢNH CỬU LONG LÀM VIỆC (ĐỌC SÁCH -> SOI QUẺ -> CHẤM MỰC HỌA THỦY MẶC -> GÕ MÁY -> ĐÓNG ẤN) */
            <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/55 bg-gradient-to-b from-[#1E160E] via-[#130E09] to-[#0B0805] p-2.5 overflow-hidden shadow-inner">
              <div className="flex items-center justify-between text-[9.5px] font-serif font-bold text-[#F3E5AB] border-b border-[#D4AF37]/25 pb-1.5 shrink-0">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block animate-spin">⏳</span>
                  <span>Tiểu Long Cửu Nhị Đang Làm Clip Thủy Mặc ({cards.length} lá bài)...</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#8B1E22] text-[#FFF8E7] border border-[#D4AF37]/60 text-[8.5px]">
                  {inkWashExportPercent}%
                </span>
              </div>

              {/* Khung video hoạt ảnh Cửu Long đang làm việc */}
              <div className="my-1.5 flex-1 min-h-[210px] rounded-xl overflow-hidden border-2 border-[#D4AF37]/65 bg-[#090705] relative shadow-lg flex items-center justify-center">
                <video
                  key={DRAGON_VIDEO_MAP[inkWashWorkingAct].src}
                  src={DRAGON_VIDEO_MAP[inkWashWorkingAct].src}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 border border-[#D4AF37]/55 text-[8.5px] font-serif font-bold text-[#F3E5AB]">
                  {DRAGON_VIDEO_MAP[inkWashWorkingAct].badge}
                </div>
                <div className="absolute bottom-2 inset-x-2 px-2.5 py-1.5 rounded-xl bg-black/80 backdrop-blur-xs border border-[#D4AF37]/45 text-[9.5px] text-[#FFF8E7] font-serif">
                  {inkWashExportStage}
                </div>
              </div>

              {/* Thanh tiến độ 4 bước làm việc của Tiểu Long Cửu Nhị */}
              <div className="space-y-1.5 shrink-0">
                <div className="w-full h-2 rounded-full bg-[#241A10] border border-[#D4AF37]/35 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#8B1E22] via-[#D4AF37] to-[#FFF3B0] transition-all duration-300"
                    style={{ width: `${inkWashExportPercent}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-1 text-[8px] font-serif text-center">
                  <span
                    className={`py-0.5 rounded border ${
                      inkWashExportPercent >= 10
                        ? "bg-[#2C2014] text-[#F3E5AB] border-[#D4AF37]/60 font-bold"
                        : "bg-[#140E09] text-[#8E7B60] border-[#D4AF37]/20"
                    }`}
                  >
                    1.📖 Đọc Sách
                  </span>
                  <span
                    className={`py-0.5 rounded border ${
                      inkWashExportPercent >= 34
                        ? "bg-[#2C2014] text-[#F3E5AB] border-[#D4AF37]/60 font-bold"
                        : "bg-[#140E09] text-[#8E7B60] border-[#D4AF37]/20"
                    }`}
                  >
                    2.🔍 Soi Quẻ
                  </span>
                  <span
                    className={`py-0.5 rounded border ${
                      inkWashExportPercent >= 56
                        ? "bg-[#2C2014] text-[#F3E5AB] border-[#D4AF37]/60 font-bold"
                        : "bg-[#140E09] text-[#8E7B60] border-[#D4AF37]/20"
                    }`}
                  >
                    3.✍️ Họa Mực
                  </span>
                  <span
                    className={`py-0.5 rounded border ${
                      inkWashExportPercent >= 74
                        ? "bg-[#2C2014] text-[#F3E5AB] border-[#D4AF37]/60 font-bold"
                        : "bg-[#140E09] text-[#8E7B60] border-[#D4AF37]/20"
                    }`}
                  >
                    4.💻 Xuất Clip
                  </span>
                </div>
              </div>
            </div>
          ) : conciseInkWashResult ? (
            /* KHI ĐÃ LÀM XONG CLIP: CHIẾU VIDEO THỦY MẶC NGẮN GỌN SÚC TÍCH NHƯNG PHÂN TÍCH ĐẦY ĐỦ TẤT CẢ LÁ BÀI HIỆN RA */
            <div
              className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[#D4AF37]/45 bg-[#110C08]/95 p-2 space-y-2 shadow-inner"
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: "rgba(212,175,55,0.4) transparent",
              }}
            >
              {/* Màn chiếu Video Thủy Mặc 9:16 */}
              {conciseInkWashResult.video_url && (
                <div className="relative w-full rounded-xl overflow-hidden border-2 border-[#D4AF37]/75 bg-[#EAE3D2] shadow-lg">
                  <video
                    key={conciseInkWashResult.video_url}
                    src={conciseInkWashResult.video_url}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className={`w-full ${isExpandedModal ? "max-h-[420px]" : "max-h-[285px]"} object-contain bg-[#EAE3D2]`}
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#1C1610]/85 border border-[#D4AF37]/70 text-[8.5px] font-serif font-bold text-[#F3E5AB] pointer-events-none">
                    墨 Thủy Mặc · Đủ {conciseInkWashResult.card_analyses?.length || cards.length} Lá · {conciseInkWashResult.duration}s
                  </span>
                </div>
              )}

              {/* Nút Tải Video Thủy Mặc & Xuất Lại */}
              <div className="flex items-center gap-1.5">
                {conciseInkWashResult.video_url && (
                  <a
                    href={conciseInkWashResult.video_url}
                    download={`video-thuy-mac-cuu-nhi-${Date.now()}.${conciseInkWashResult.video_ext}`}
                    className="flex-1 py-1.5 px-3 rounded-xl text-[10px] font-serif font-bold text-[#1C1610] bg-gradient-to-r from-[#FFF3B0] via-[#E5C158] to-[#C4963E] border border-[#FFF8E7] shadow-sm text-center cursor-pointer hover:brightness-105"
                  >
                    ⬇ Tải Video Thủy Mặc (.{conciseInkWashResult.video_ext})
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleExportDragonInkWashVideo}
                  className="py-1.5 px-2.5 rounded-xl text-[9.5px] font-serif font-bold text-[#FFF8E7] bg-[#261C12] hover:bg-[#36281A] border border-[#D4AF37]/50 cursor-pointer shrink-0"
                >
                  🎬 Dựng Lại
                </button>
              </div>

              {/* Thẻ tóm tắt Lời Đáp Trực Tiếp & Phân Tích Đầy Đủ Tất Cả Lá Bài Hiện Ra */}
              <div className="rounded-xl p-2.5 border border-[#D4AF37]/40 bg-gradient-to-b from-[#1E160E] to-[#140E09] space-y-1.5 text-[10px] leading-relaxed">
                <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-1">
                  <span className="font-serif font-bold text-[#E5C158] text-[10.5px]">
                    ✦ {conciseInkWashResult.hexagram_title}
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-[#8B1E22] text-[#FFF8E7] font-serif font-bold text-[8.5px] border border-[#D4AF37]/50">
                    Ấn: {conciseInkWashResult.seal_chars}
                  </span>
                </div>
                <div className="text-[#F3E5AB]">
                  <strong className="text-[#E5C158]">• Câu hỏi:</strong> “{conciseInkWashResult.question}”
                </div>
                <div className="text-[#FFF8E7]">
                  <strong className="text-emerald-300">1. Trả lời trực tiếp:</strong> {conciseInkWashResult.direct_answer}
                </div>

                {/* Danh sách phân tích ngắn gọn đầy đủ tất cả các lá bài hiện ra */}
                {Array.isArray(conciseInkWashResult.card_analyses) &&
                  conciseInkWashResult.card_analyses.length > 0 && (
                    <div className="space-y-1 pt-0.5">
                      <div className="font-bold text-[#E5C158]">
                        2. Phân tích đầy đủ {conciseInkWashResult.card_analyses.length} lá bài hiện ra:
                      </div>
                      <div className="space-y-1 pl-1">
                        {conciseInkWashResult.card_analyses.map((ca) => (
                          <div
                            key={ca.card_number}
                            className="p-1.5 rounded-lg bg-[#18110B] border border-[#D4AF37]/25 text-[#E5D3B3]"
                          >
                            <span className="font-serif font-bold text-[#FFF3B0]">
                              • Lá {ca.card_number} ({ca.position_label} · {ca.card_title}):
                            </span>{" "}
                            <span>{ca.concise_analysis}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                <div className="p-2 rounded-lg bg-[#241A10] border border-[#D4AF37]/45 text-[#FFF3B0]">
                  <strong>3. Châu Ấn quyết đoán:</strong> {conciseInkWashResult.final_verdict}
                </div>
              </div>
            </div>
          ) : (
            /* MÀN HÌNH CHỜ KHI ĐÃ CÓ CÂU HỎI CHIÊM BỐC NHƯNG CHƯA NHẤN NÚT XUẤT VIDEO THỦY MẶC */
            <div className="flex-1 min-h-0 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/40 bg-[#130E09] p-3 text-[#FFF8E7]">
              <div className="space-y-2">
                <div className="text-[11px] font-serif font-bold text-[#E5C158]">
                  🎬 Xuất Video Thủy Mặc Ngắn Gọn · Phân Tích Đủ {cards.length} Lá Bài
                </div>
                <div className="rounded-lg p-2 bg-[#1B140C] border border-emerald-500/40 text-[9.5px] text-[#F3E5AB]">
                  <span className="text-emerald-300 font-bold">✓ Câu hỏi chiêm bốc:</span> “{userIntentQuestion.trim()}”
                </div>
                <p className="text-[10.5px] leading-relaxed text-[#E5D3B3]">
                  Khi nhấn nút bên dưới, <strong className="text-[#F3E5AB]">Tiểu Long Cửu Nhị</strong> sẽ chạy hoạt ảnh làm việc (Đọc sách cổ ➔ Soi kính lúp ➔ Chấm mực họa Thủy Mặc ➔ Gõ máy dựng clip ➔ Đóng Ấn Chu Sa) và chiếu ngay{" "}
                  <strong className="text-[#E5C158]">Video Thủy Mặc (水墨周易)</strong> phiên bản ngắn gọn súc tích nhưng phân tích đầy đủ tất cả{" "}
                  <strong className="text-[#FFF3B0]">{cards.length} lá bài</strong> đang hiện ra!
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportDragonInkWashVideo}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-serif font-bold text-[#1C1610] bg-gradient-to-r from-[#FFF3B0] via-[#E5C158] to-[#C4963E] border border-[#FFF8E7] shadow-md cursor-pointer hover:brightness-105 flex items-center justify-center gap-2"
              >
                <span>🎬</span>
                <span>Xuất & Chiếu Video Thủy Mặc Ngay</span>
              </button>
            </div>
          )}
        </div>
      );
    },
    [
      userIntentQuestion,
      isExportingInkWashClip,
      inkWashWorkingAct,
      inkWashExportPercent,
      inkWashExportStage,
      conciseInkWashResult,
      handleExportDragonInkWashVideo,
      scrollToHuongAnForChat,
    ]
  );

  const startDirectHomeBackgroundPolling = useCallback(() => {
    stopDirectHomePolling();

    const pollOnce = async () => {
      try {
        const stRes = await fetchDirectHomeApi("/api/direct_home/status").catch(() => null);
        if (!stRes || !stRes.ok) return;
        const stData = await stRes.json();

        if (stData.status === "running") {
          setIsDirectHomeRunning(true);
          if (typeof stData.percent === "number" && stData.percent > 0) {
            setDirectHomePercent((prev) => Math.max(prev > 40 ? 40 : prev, stData.percent));
          }
          if (typeof stData.elapsed_seconds === "number") {
            setDirectHomeElapsed(stData.elapsed_seconds);
          }
          if (typeof stData.eta_remaining_seconds === "number") {
            setDirectHomeEtaRemaining(stData.eta_remaining_seconds);
          }
          if (stData.eta_text) {
            setDirectHomeEtaText(stData.eta_text);
          }
          if (typeof stData.estimated_total_seconds === "number") {
            setDirectHomeEstimatedTotal(stData.estimated_total_seconds);
          }
          if (stData.message) {
            setDirectHomeStage(stData.message);
            setDirectHomeMessage(stData.message);
          }
          if (typeof document !== "undefined") {
            const remLabel = stData.eta_text || `~${stData.eta_remaining_seconds || 30}s`;
            document.title = `⏳ ${stData.percent || 50}% (${remLabel}) · Đang tạo Video Kinh Dịch...`;
          }
        } else if (stData.status === "completed" && stData.result) {
          stopDirectHomePolling();
          const cacheBuster = Date.now();
          const syncedResult = {
            ...stData.result,
            video_url: stData.result.video_url ? `${stData.result.video_url}?t=${cacheBuster}` : undefined,
            audio_url: stData.result.audio_url ? `${stData.result.audio_url}?t=${cacheBuster}` : undefined,
            image_url: stData.result.image_url ? `${stData.result.image_url}?t=${cacheBuster}` : undefined,
          };
          setDirectHomePercent(100);
          setDirectHomeEtaRemaining(0);
          setDirectHomeEtaText("Đã hoàn tất");
          if (typeof stData.elapsed_seconds === "number") {
            setDirectHomeElapsed(stData.elapsed_seconds);
          }

          const jobId = stData.job_id || `${stData.result.video_url || ""}`;
          const isNewCompletion = !jobId || jobId !== lastNotifiedJobIdRef.current;

          if (isNewCompletion) {
            if (jobId) {
              lastNotifiedJobIdRef.current = jobId;
              try {
                localStorage.setItem("cuunhi_home_notified_job_id", jobId);
              } catch {}
            }
            playGoldenChime432Hz();
            const hexTitle = stData.result.hexagram_title || "Quẻ Kinh Dịch";
            const dur = stData.result.duration;
            setDirectHomeReadyBanner({
              hexagramTitle: hexTitle,
              duration: dur,
              videoUrl: syncedResult.video_url,
              totalTime: stData.elapsed_seconds || stData.result.total_time,
            });

            if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
              try {
                const notif = new Notification("🎬 Video Kinh Dịch 9:16 đã hoàn tất!", {
                  body: `${hexTitle} (${dur ? `${dur}s` : "Full HD"}) đã dựng xong. Bấm để xem & tải ngay!`,
                  tag: "cuunhi-home-video-done",
                });
                notif.onclick = () => {
                  window.focus();
                  notif.close();
                  const el = document.getElementById("direct-home-phone-mockup");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                };
              } catch {}
            }

            const defaultTitle = isEn
              ? "Cuu Nhi · I Ching Tarot, Divination & Eastern Wisdom"
              : "Cửu Nhị · Mệnh Lý, Phong Thủy & Kinh Dịch";
            if (typeof document !== "undefined" && document.hidden) {
              if (titleBlinkRef.current) window.clearInterval(titleBlinkRef.current);
              let toggle = false;
              titleBlinkRef.current = window.setInterval(() => {
                document.title = toggle
                  ? `🔔 (1) ${isEn ? "VIDEO READY!" : "VIDEO ĐÃ XONG!"} · ${hexTitle}`
                  : defaultTitle;
                toggle = !toggle;
              }, 1000);
            } else if (typeof document !== "undefined") {
              document.title = defaultTitle;
            }

            setIsDragonSendingFinale(false);
            setIsDirectHomeRunning(false);
            setDirectHomeResult(syncedResult);
            setDirectHomeStage("Hoàn tất 100%! Video 9:16 đã đồng bộ chuẩn xác với từng lá bài trong quẻ.");
            setDirectHomeMessage("Hoàn tất 100%! Video 9:16 đã đồng bộ chuẩn xác với từng lá bài trong quẻ.");
            setShowPhoneVideoMode(true);
            setCopiedToast("✨ Tự động hóa hoàn tất! Video 9:16 đã sẵn sàng phát & tải xuống!");
            window.setTimeout(() => setCopiedToast(null), 5000);
          } else {
            setIsDirectHomeRunning(false);
            setDirectHomeResult(syncedResult);
            setShowPhoneVideoMode(true);
          }
        } else if (stData.status === "error") {
          stopDirectHomePolling();
          if (typeof document !== "undefined") {
            document.title = isEn
              ? "Cuu Nhi · I Ching Tarot, Divination & Eastern Wisdom"
              : "Cửu Nhị · Mệnh Lý, Phong Thủy & Kinh Dịch";
          }
          setIsDirectHomeRunning(false);
          setDirectHomeStage(stData.error || "Lỗi khi xử lý tự động hóa.");
          setCopiedToast("⚠️ " + (stData.error || "Có lỗi khi xử lý tự động hóa"));
          setTimeout(() => setCopiedToast(null), 4000);
        }
      } catch {}
    };

    pollOnce();
    try {
      const blob = new Blob(["setInterval(function(){ postMessage('tick'); }, 1000);"], {
        type: "application/javascript",
      });
      const worker = new Worker(URL.createObjectURL(blob));
      worker.onmessage = () => {
        pollOnce();
      };
      worker.onerror = () => {
        if (!directHomePollRef.current) {
          directHomePollRef.current = window.setInterval(pollOnce, 1200);
        }
      };
      directHomeWorkerRef.current = worker;
      // Dự phòng bổ sung thêm timer 2s cho trình duyệt di động khi worker bị hạn chế
      if (!directHomePollRef.current) {
        directHomePollRef.current = window.setInterval(pollOnce, 2000);
      }
    } catch {
      directHomePollRef.current = window.setInterval(pollOnce, 1000);
    }
  }, [stopDirectHomePolling, playGoldenChime432Hz]);

  useEffect(() => {
    return () => {
      stopDirectHomePolling();
    };
  }, [stopDirectHomePolling]);

  // Khi người dùng bốc quẻ mới hoặc đổi trận pháp trên trang chủ, tự động đồng bộ lại màn hình điện thoại theo quẻ mới
  const cardsSignature =
    cards.map((c) => `${c.id}:${c.hexNumber}:${c.yaoNumber || 0}:${c.positionLabel || ""}`).join("|") +
    `|${mode}|${isCard2Reversed}|${isCard2AReversed}|${isCard2BReversed}|${menhBranchNumber}`;
  const prevCardsSigRef = useRef<string>(cardsSignature);
  useEffect(() => {
    if (prevCardsSigRef.current !== cardsSignature) {
      prevCardsSigRef.current = cardsSignature;
      if (!isDirectHomeRunning) {
        setDirectHomeCapturedImg("");
        setDirectHomeResult(null);
        setShowPhoneVideoMode(false);
        setDirectHomePercent(0);
        setDirectHomeMessage("Đã cập nhật quẻ mới trên Trang Chủ · Nhấn Tự Động Hóa Toàn Bộ để luận giải & dựng Video 9:16");
      }
    }
  }, [cardsSignature, isDirectHomeRunning]);

  const stopVoiceQuestionRecording = useCallback(() => {
    setIsRecordingVoiceQ(false);
    if (voiceTimerRef.current) {
      window.clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (speechRecRef.current) {
      const rec = speechRecRef.current;
      speechRecRef.current = null;
      try {
        rec.stop();
      } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    } else if (voiceStreamRef.current) {
      try {
        voiceStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch {}
      voiceStreamRef.current = null;
    }
  }, []);

  const handleToggleVoiceQuestion = useCallback(async () => {
    if (typeof window === "undefined" || isTranscribingVoiceQ) return;

    if (isRecordingVoiceQ) {
      stopVoiceQuestionRecording();
      return;
    }

    const baseText = userIntentQuestion.trim() ? userIntentQuestion.trim() + " " : "";
    voiceBaseTextRef.current = baseText;
    voiceBasePartsRef.current = parseStructuredQuestion(userIntentQuestion);
    liveSpeechTextRef.current = "";
    setVoiceRecordSec(0);

    const applySpokenToActiveField = (spoken: string) => {
      const cleanSpoken = spoken.trim();
      if (!cleanSpoken) return;
      const targetKey = activeQuestionFieldRef.current || "initialQuestion";
      const prevFieldVal = voiceBasePartsRef.current[targetKey].trim();
      const nextParts: StructuredQuestionParts = {
        ...voiceBasePartsRef.current,
        [targetKey]: prevFieldVal ? `${prevFieldVal} ${cleanSpoken}` : cleanSpoken,
      };
      handleQuestionChange(composeStructuredQuestion(nextParts, isEn));
    };

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCopiedToast("⚠️ Trình duyệt không hỗ trợ truy cập Microphone.");
      setTimeout(() => setCopiedToast(null), 3500);
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      voiceStreamRef.current = stream;
    } catch {
      setCopiedToast("⚠️ Không thể truy cập Microphone. Vui lòng cấp quyền micro cho trình duyệt.");
      setTimeout(() => setCopiedToast(null), 3500);
      return;
    }

    try {
      audioChunksRef.current = [];
      let chosenMime = "";
      if (typeof MediaRecorder !== "undefined") {
        for (const mt of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"]) {
          try {
            if (MediaRecorder.isTypeSupported(mt)) {
              chosenMime = mt;
              break;
            }
          } catch {}
        }
      }

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.onstart = () => {
        setIsRecordingVoiceQ(true);
        setVoiceRecordSec(0);
        setCopiedToast("🎙️ Đang thu âm câu hỏi tiếng Việt... Nói xong hãy bấm lại nút mic");
        if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
        voiceTimerRef.current = window.setInterval(() => {
          setVoiceRecordSec((prev) => {
            if (prev + 1 >= 60) {
              stopVoiceQuestionRecording();
            }
            return prev + 1;
          });
        }, 1000);
      };

      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        if (voiceTimerRef.current) {
          window.clearInterval(voiceTimerRef.current);
          voiceTimerRef.current = null;
        }
        if (voiceStreamRef.current) {
          try {
            voiceStreamRef.current.getTracks().forEach((t) => t.stop());
          } catch {}
          voiceStreamRef.current = null;
        }

        const blobType = recorder.mimeType || chosenMime || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        if (audioBlob.size < 300) {
          setIsRecordingVoiceQ(false);
          setIsTranscribingVoiceQ(false);
          return;
        }

        setIsRecordingVoiceQ(false);
        setIsTranscribingVoiceQ(true);
        setCopiedToast("⚡ Đang nhận diện giọng nói thành văn bản tiếng Việt...");

        try {
          const res = await fetchDirectHomeApi("/api/transcribe", {
            method: "POST",
            headers: { "Content-Type": blobType },
            body: audioBlob,
          });

          const data = await res.json();
          if (data && data.success && data.text && data.text.trim()) {
            applySpokenToActiveField(data.text);
            setCopiedToast("✓ Đã điền câu hỏi bằng giọng nói!");
            setTimeout(() => setCopiedToast(null), 2500);
          } else if (liveSpeechTextRef.current.trim()) {
            applySpokenToActiveField(liveSpeechTextRef.current);
            setCopiedToast("✓ Đã điền câu hỏi bằng giọng nói!");
            setTimeout(() => setCopiedToast(null), 2500);
          } else {
            setCopiedToast("⚠️ " + (data?.error || "Không nghe rõ câu hỏi. Vui lòng nói to, rõ hơn vào micro."));
            setTimeout(() => setCopiedToast(null), 3800);
          }
        } catch {
          if (liveSpeechTextRef.current.trim()) {
            applySpokenToActiveField(liveSpeechTextRef.current);
            setCopiedToast("✓ Đã điền câu hỏi bằng giọng nói!");
            setTimeout(() => setCopiedToast(null), 2500);
          } else {
            setCopiedToast("⚠️ Lỗi kết nối dịch vụ nhận diện giọng nói.");
            setTimeout(() => setCopiedToast(null), 3500);
          }
        } finally {
          setIsTranscribingVoiceQ(false);
        }
      };

      recorder.start(250);
    } catch {
      try {
        stream.getTracks().forEach((t) => t.stop());
      } catch {}
      voiceStreamRef.current = null;
      setIsRecordingVoiceQ(false);
      return;
    }

    // Optional live interim preview via Web Speech API (isolated so its errors never interrupt MediaRecorder)
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec && !webSpeechBrokenRef.current) {
      try {
        const rec = new SpeechRec();
        rec.lang = isEn ? "en-US" : "vi-VN";
        rec.continuous = true;
        rec.interimResults = true;
        let finalTranscript = "";

        rec.onresult = (ev: any) => {
          let interimTranscript = "";
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const r = ev.results[i];
            if (r.isFinal) {
              finalTranscript += r[0].transcript + " ";
            } else {
              interimTranscript += r[0].transcript;
            }
          }
          const combined = (finalTranscript + interimTranscript).trim();
          liveSpeechTextRef.current = combined;
          if (combined) {
            applySpokenToActiveField(combined);
          }
        };

        rec.onerror = (ev: any) => {
          if (ev?.error === "network" || ev?.error === "service-not-allowed" || ev?.error === "not-allowed") {
            webSpeechBrokenRef.current = true;
          }
          try {
            rec.stop();
          } catch {}
          if (speechRecRef.current === rec) {
            speechRecRef.current = null;
          }
        };

        rec.onend = () => {
          if (speechRecRef.current === rec) {
            speechRecRef.current = null;
          }
        };

        speechRecRef.current = rec;
        rec.start();
      } catch {
        speechRecRef.current = null;
      }
    }
  }, [isRecordingVoiceQ, isTranscribingVoiceQ, userIntentQuestion, handleQuestionChange, stopVoiceQuestionRecording]);

  // Helper kiểm tra IP nội bộ LAN (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
  const isPrivateLanIp = useCallback((host: string) => {
    return /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host);
  }, []);

  // Helper kết nối an toàn cho cả PC, điện thoại di động (qua LAN IP) và tên miền thật (ichingtarot.com)
  const fetchDirectHomeApi = useCallback(async (endpoint: string, options?: RequestInit): Promise<Response> => {
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const candidates: string[] = [];

    if (typeof window !== "undefined" && window.location) {
      const { protocol, hostname, port } = window.location;
      const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
      const isLan = isPrivateLanIp(hostname);

      if (isLocalhost || isLan) {
        // Đang chạy nội bộ (localhost hoặc LAN Wi-Fi): ưu tiên đường dẫn tương đối
        candidates.push(cleanEndpoint);
        if (isLan && port !== "8000") {
          candidates.push(`${protocol}//${hostname}:8000${cleanEndpoint}`);
        }
        candidates.push(`http://localhost:8000${cleanEndpoint}`);
        candidates.push(`http://127.0.0.1:8000${cleanEndpoint}`);
      } else {
        // Đang mở trên tên miền công khai (ví dụ ichingtarot.com):
        // Chỉ gọi đường dẫn tương đối trên cùng tên miền để tránh lỗi CORS / Private Network Access
        candidates.push(cleanEndpoint);
      }
    } else {
      candidates.push(cleanEndpoint);
    }

    const uniqueCandidates = Array.from(new Set(candidates));
    let lastError: any = null;
    let lastResponse: Response | null = null;

    for (let i = 0; i < uniqueCandidates.length; i++) {
      const url = uniqueCandidates[i];
      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 3200);
        const res = await fetch(url, { ...options, signal: controller.signal });
        window.clearTimeout(timeoutId);
        lastResponse = res;
        const contentType = (res.headers.get("content-type") || "").toLowerCase();

        // Nếu máy chủ tĩnh (Cloudflare SPA / Vite) trả về text/html cho API endpoint, bỏ qua để thử ứng viên tiếp theo
        if (contentType.includes("text/html")) {
          continue;
        }

        if (res.ok) {
          return res;
        }

        // Nếu gặp lỗi định tuyến / proxy (404, 405, 502, 503, 504) thì thử tiếp ứng viên sau
        if ([404, 405, 502, 503, 504].includes(res.status) && i < uniqueCandidates.length - 1) {
          continue;
        }

        return res;
      } catch (err) {
        lastError = err;
      }
    }

    if (lastResponse && !(lastResponse.headers.get("content-type") || "").toLowerCase().includes("text/html")) {
      return lastResponse;
    }
    throw lastError || new Error(`Không thể kết nối dịch vụ Luận Giải & Tạo Video Thủy Mặc.`);
  }, [isPrivateLanIp]);

  // Tự động kiểm tra trạng thái chạy ngầm khi vừa mở hoặc tải lại trang
  useEffect(() => {
    let mounted = true;
    fetchDirectHomeApi("/api/direct_home/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted || !data) return;
        if (data.status === "running") {
          setIsDirectHomeRunning(true);
          setDirectHomePercent(data.percent || 15);
          setDirectHomeStage(data.stage || "Đang xử lý ngầm...");
          setDirectHomeMessage(data.message || "Đang luận giải & tạo video 9:16...");
          if (typeof data.elapsed_seconds === "number") setDirectHomeElapsed(data.elapsed_seconds);
          if (typeof data.estimated_total_seconds === "number") setDirectHomeEstimatedTotal(data.estimated_total_seconds);
          if (typeof data.eta_remaining_seconds === "number") setDirectHomeEtaRemaining(data.eta_remaining_seconds);
          if (data.eta_text) setDirectHomeEtaText(data.eta_text);
          startDirectHomeBackgroundPolling();
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [fetchDirectHomeApi, startDirectHomeBackgroundPolling]);

  const resolveMediaUrl = useCallback((relOrAbs?: string) => {
    if (!relOrAbs) return "";
    if (
      relOrAbs.startsWith("http://") ||
      relOrAbs.startsWith("https://") ||
      relOrAbs.startsWith("data:") ||
      relOrAbs.startsWith("blob:")
    ) {
      if (typeof window !== "undefined" && window.location && isPrivateLanIp(window.location.hostname)) {
        if (relOrAbs.includes("localhost:8000") || relOrAbs.includes("127.0.0.1:8000")) {
          return relOrAbs.replace(/(?:localhost|127\.0\.0\.1):8000/, `${window.location.hostname}:8000`);
        }
      }
      return relOrAbs;
    }
    const clean = relOrAbs.startsWith("/") ? relOrAbs : `/${relOrAbs}`;
    if (typeof window !== "undefined" && window.location) {
      const { protocol, hostname, port } = window.location;
      if (port === "5168" || port === "5173" || port === "8000") {
        return clean;
      }
      if (isPrivateLanIp(hostname)) {
        return `${protocol}//${hostname}:8000${clean}`;
      }
      return `http://localhost:8000${clean}`;
    }
    return clean;
  }, [isPrivateLanIp]);

  // Engine Luận Trực Tiếp & Dựng Video 9:16 ngay trên trình duyệt (chạy tự động trên ichingtarot.com / điện thoại khi không qua port 8000)
  const runBrowserDirectHomeEngine = useCallback(
    async (
      effectiveQuestion: string,
      capturedPng: string,
      cardImgsBase64: string[],
      aiText: string
    ) => {
      const startedAt = Date.now();
      const spreadTitle = SPREAD_MODE_NAMES[mode] || "Trải Bài Kinh Dịch";
      const orderedCards =
        mode === "khong_minh" && cards[2]
          ? [cards[2]]
          : mode === "thap_la" && cards.length > 2
          ? [cards[0], ...cards.slice(2), cards[1]]
          : [...cards];

      const cleanCardNames = orderedCards.map((c) =>
        c.name.replace(/^Quẻ (Chủ|Biến):\s*/i, "").trim()
      );
      const hexagramTitle = `${spreadTitle} · ${cleanCardNames.slice(0, 3).join(" • ")}`;

      setDirectHomePercent(42);
      setDirectHomeStage("Đại Sư Cửu Nhị đang luận giải chi tiết từng lá bài trong quẻ...");
      setDirectHomeMessage("Bước 3/4: Đang tổng hợp lời bàn Kinh Dịch & biên soạn kịch bản thuyết minh 9:16...");

      const cardNarrations = orderedCards.map((c, idx) => {
        const posName =
          c.positionLabel ||
          (mode === "thap_la"
            ? idx === 0
              ? "Quẻ Chủ"
              : idx === orderedCards.length - 1
              ? "Quẻ Biến"
              : `Hào Động ${idx}`
            : `Lá thứ ${idx + 1}`);
        const shortDesc = (c.desc || "")
          .replace(/【[^】]*】/g, "").replace(/[\u2E80-\u2EFF\u3000-\u303F\u3400-\u4DBF\u4DC0-\u4DFF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+/g, " ").replace(/\(\s*[-·•,;:]*\s*\)/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 130);
        return `${posName} ứng vào ${c.name}: ${shortDesc}.`;
      });

      const hookText = userIntentQuestion.trim()
        ? `Ứng với tâm niệm “${userIntentQuestion.trim()}”, quẻ ${cleanCardNames[0] || "Kinh Dịch"} đã hiển lộ thông điệp quan trọng.`
        : `Trải bài ${spreadTitle} vừa khởi phát với chủ quẻ ${cleanCardNames[0] || "Cát Tường"}, soi sáng vận trình hiện tại của bạn.`;

      const summaryAdvice =
        userCustomAnswer.trim() ||
        hexagramPrediction.trim() ||
        `Giữ tâm chính định, thuận theo đạo lý của ${cleanCardNames[0] || "quẻ Dịch"}, làm chắc từng bước trước mắt và trọng chữ Tín thì mưu sự ắt hanh thông.`;

      const videoScript = [
        hookText,
        ...cardNarrations,
        `Lời khuyên cốt lõi từ Cửu Nhị Đại Sư: ${summaryAdvice}`,
      ]
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      const fullInterpretation = [
        `## ☯ ${hexagramTitle}`,
        `**Câu hỏi / Tâm niệm:** ${effectiveQuestion}`,
        "",
        `### 1. Điểm Nhấn Thiên Cơ (Hook)`,
        `> ${hookText}`,
        "",
        `### 2. Luận Giải Chi Tiết Từng Lá Bài Trong Trận Pháp`,
        ...orderedCards.map((c, idx) => {
          const posLabel = c.positionLabel || `Vị trí ${idx + 1}`;
          return `- **Lá ${idx + 1} (${posLabel}) — ${c.name} (${c.sub || ""}):**\n  ${c.desc || ""}`;
        }),
        "",
        `### 3. Lời Khuyên & Định Hướng Hành Động Từ Cửu Nhị Đại Sư`,
        `${summaryAdvice}`,
        "",
        `---`,
        `### 4. Kịch Bản Thuyết Minh Video 9:16`,
        `_${videoScript}_`,
      ].join("\n");

      // Bước thu âm giọng đọc tiếng Việt (/api/tts)
      setDirectHomePercent(58);
      setDirectHomeStage("Đang tổng hợp giọng đọc thuyết minh tiếng Việt...");
      setDirectHomeMessage("Đang thu âm giọng đọc thuyết minh cho từng lá bài trong quẻ...");

      let audioBlob: Blob | null = null;
      try {
        const ttsRes = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: videoScript, voice: directHomeVoice, lang }),
        });
        if (ttsRes.ok) {
          const ab = await ttsRes.arrayBuffer();
          if (ab.byteLength > 200) {
            audioBlob = new Blob([ab], { type: "audio/mpeg" });
          }
        }
      } catch {}

      // Dự phòng tạo file WAV âm thanh thiền định 432Hz nếu đang ngoại tuyến
      const createFallbackWavBlob = (durationSec = 14): Blob => {
        const sampleRate = 22050;
        const numSamples = sampleRate * durationSec;
        const buffer = new ArrayBuffer(44 + numSamples * 2);
        const view = new DataView(buffer);
        const writeStr = (offset: number, str: string) => {
          for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
        };
        writeStr(0, "RIFF");
        view.setUint32(4, 36 + numSamples * 2, true);
        writeStr(8, "WAVE");
        writeStr(12, "fmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, "data");
        view.setUint32(40, numSamples * 2, true);
        for (let i = 0; i < numSamples; i++) {
          const t = i / sampleRate;
          const env = Math.min(1, t / 0.8) * Math.min(1, (durationSec - t) / 1.2);
          const bell = Math.exp(-(t % 3.5) * 1.6) * Math.sin(2 * Math.PI * 432 * t);
          const harmonic = 0.4 * Math.sin(2 * Math.PI * 216 * t) + 0.25 * Math.sin(2 * Math.PI * 648 * t);
          const sample = Math.max(-1, Math.min(1, (bell * 0.55 + harmonic * 0.35) * env * 0.35));
          view.setInt16(44 + i * 2, sample * 32767, true);
        }
        return new Blob([buffer], { type: "audio/wav" });
      };

      if (!audioBlob) {
        audioBlob = createFallbackWavBlob(Math.max(12, orderedCards.length * 4));
      }

      const audioUrl = URL.createObjectURL(audioBlob);

      // Bước dựng Video MP4/WebM 9:16 trực tiếp trên Canvas 540x960
      setDirectHomePercent(74);
      setDirectHomeStage("Đang dựng Video dọc 9:16 đồng bộ từng lá bài & phụ đề...");
      setDirectHomeMessage("Bước 4/4: Đang xuất bản Video 9:16 HD đồng bộ lá bài & giọng đọc...");

      const loadImg = (src: string): Promise<HTMLImageElement | null> =>
        new Promise((resolve) => {
          if (!src) return resolve(null);
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });

      const cardImages: (HTMLImageElement | null)[] = [];
      for (let i = 0; i < orderedCards.length; i++) {
        const srcCandidate = cardImgsBase64[i] || orderedCards[i].img || capturedPng;
        cardImages.push(await loadImg(srcCandidate));
      }
      const fallbackBoardImg = capturedPng ? await loadImg(capturedPng) : null;

      let videoUrl = "";
      let finalDuration = Math.max(12, orderedCards.length * 4.5);

      try {
        const canvas = document.createElement("canvas");
        canvas.width = 540;
        canvas.height = 960;
        const ctx = canvas.getContext("2d");

        if (ctx && typeof MediaRecorder !== "undefined" && typeof (canvas as any).captureStream === "function") {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          const audioCtx = new AudioCtx();
          const dest = audioCtx.createMediaStreamDestination();

          let decodedBuffer: AudioBuffer | null = null;
          try {
            const arrBuf = await audioBlob.arrayBuffer();
            decodedBuffer = await audioCtx.decodeAudioData(arrBuf.slice(0));
          } catch {}

          const minBrowserDur = Math.max(16, orderedCards.length * 4.2);
          if (decodedBuffer && decodedBuffer.duration > 1) {
            finalDuration = Math.max(minBrowserDur, decodedBuffer.duration + 3.0);
          } else {
            finalDuration = Math.max(minBrowserDur, orderedCards.length * 6.5);
          }

          const stream: MediaStream = (canvas as any).captureStream(24);
          dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));

          let chosenMime = "";
          for (const mt of [
            "video/mp4;codecs=avc1,mp4a.40.2",
            "video/mp4",
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm",
          ]) {
            try {
              if (MediaRecorder.isTypeSupported(mt)) {
                chosenMime = mt;
                break;
              }
            } catch {}
          }

          const recorder = chosenMime
            ? new MediaRecorder(stream, { mimeType: chosenMime, videoBitsPerSecond: 2200000 })
            : new MediaRecorder(stream);

          const chunks: BlobPart[] = [];
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };

          const sentences = [hookText, ...cardNarrations, `Lời khuyên: ${summaryAdvice}`];

          const drawFrame = (progress: number, secElapsed: number) => {
            // Nền cổ phong huyền kim
            const grad = ctx.createLinearGradient(0, 0, 0, 960);
            grad.addColorStop(0, "#1A130C");
            grad.addColorStop(0.5, "#110C08");
            grad.addColorStop(1, "#090604");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 540, 960);

            // Khung viền hoàng kim
            ctx.strokeStyle = "rgba(212, 175, 55, 0.75)";
            ctx.lineWidth = 3;
            ctx.strokeRect(16, 16, 508, 928);
            ctx.strokeStyle = "rgba(212, 175, 55, 0.28)";
            ctx.lineWidth = 1;
            ctx.strokeRect(22, 22, 496, 916);

            // Tiêu đề trên cùng
            ctx.fillStyle = "#E5C158";
            ctx.font = '700 16px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
            ctx.textAlign = "center";
            ctx.fillText("☯ CỬU NHỊ · LUẬN GIẢI KINH DỊCH 9:16", 270, 56);

            ctx.fillStyle = "#FFF8E7";
            ctx.font = '700 19px "Lora", "Be Vietnam Pro", "Segoe UI", serif';
            const titleShort = hexagramTitle.length > 36 ? hexagramTitle.slice(0, 34) + "..." : hexagramTitle;
            ctx.fillText(titleShort, 270, 88);

            // Xác định lá bài hiện tại theo tiến trình đọc
            const cardIdx = Math.min(
              orderedCards.length - 1,
              Math.floor(progress * orderedCards.length)
            );
            const activeCard = orderedCards[cardIdx];
            const activeImg = cardImages[cardIdx] || fallbackBoardImg;

            // Nhãn vị trí lá bài
            ctx.fillStyle = "rgba(212, 175, 55, 0.18)";
            ctx.fillRect(48, 108, 444, 38);
            ctx.strokeStyle = "rgba(212, 175, 55, 0.65)";
            ctx.strokeRect(48, 108, 444, 38);
            ctx.fillStyle = "#F3E5AB";
            ctx.font = '700 15px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
            const badgeText = `Lá ${cardIdx + 1}/${orderedCards.length}: ${activeCard?.name || "Quẻ Kinh Dịch"}`;
            ctx.fillText(badgeText.slice(0, 42), 270, 133);

            // Vẽ hình lá bài ở trung tâm với hiệu ứng Ken Burns nhẹ
            if (activeImg) {
              const zoom = 1 + 0.04 * Math.sin(progress * Math.PI);
              const boxW = 340 * zoom;
              const boxH = 470 * zoom;
              const imgRatio = activeImg.width / Math.max(1, activeImg.height);
              let drawW = boxW;
              let drawH = boxW / imgRatio;
              if (drawH > boxH) {
                drawH = boxH;
                drawW = boxH * imgRatio;
              }
              const dx = 270 - drawW / 2;
              const dy = 398 - drawH / 2;

              ctx.save();
              ctx.shadowColor = "rgba(212, 175, 55, 0.35)";
              ctx.shadowBlur = 24;
              ctx.drawImage(activeImg, dx, dy, drawW, drawH);
              ctx.strokeStyle = "#D4AF37";
              ctx.lineWidth = 2;
              ctx.strokeRect(dx, dy, drawW, drawH);
              ctx.restore();
            }

            // Sóng âm hoàng kim
            const barCount = 24;
            const barWidth = 8;
            const barGap = 6;
            const totalWaveW = barCount * (barWidth + barGap);
            const startX = 270 - totalWaveW / 2;
            for (let b = 0; b < barCount; b++) {
              const wave =
                0.35 +
                0.65 *
                  Math.abs(
                    Math.sin(secElapsed * 6.5 + b * 0.45) *
                      Math.cos(secElapsed * 3.2 - b * 0.25)
                  );
              const bh = Math.max(6, Math.round(wave * 34));
              ctx.fillStyle = b % 2 === 0 ? "#E5C158" : "#D4AF37";
              ctx.fillRect(startX + b * (barWidth + barGap), 678 - bh / 2, barWidth, bh);
            }

            // Hộp phụ đề vàng kim ở phần dưới
            ctx.fillStyle = "rgba(24, 18, 12, 0.92)";
            ctx.fillRect(34, 712, 472, 198);
            ctx.strokeStyle = "rgba(212, 175, 55, 0.7)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(34, 712, 472, 198);

            ctx.fillStyle = "#E5C158";
            ctx.font = '700 14px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
            ctx.fillText("✦ LỜI BÀN CỬU NHỊ ĐẠI SƯ ✦", 270, 740);

            const sentIdx = Math.min(
              sentences.length - 1,
              Math.floor(progress * sentences.length)
            );
            const currentSentence = sentences[sentIdx] || videoScript;

            // Wrap text
            ctx.fillStyle = "#FFF8E7";
            ctx.font = '500 16px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
            const words = currentSentence.split(/\s+/);
            const lines: string[] = [];
            let curLine = "";
            for (const w of words) {
              const test = (curLine + " " + w).trim();
              if (ctx.measureText(test).width > 432) {
                if (curLine) lines.push(curLine);
                curLine = w;
              } else {
                curLine = test;
              }
            }
            if (curLine) lines.push(curLine);

            lines.slice(0, 5).forEach((ln, lIdx) => {
              ctx.fillText(ln, 270, 774 + lIdx * 26);
            });
          };

          await new Promise<void>((resolve) => {
            recorder.onstop = () => {
              const finalMime = recorder.mimeType || chosenMime || "video/webm";
              const vBlob = new Blob(chunks, { type: finalMime });
              if (vBlob.size > 500) {
                videoUrl = URL.createObjectURL(vBlob);
              }
              try {
                audioCtx.close();
              } catch {}
              resolve();
            };

            drawFrame(0, 0);
            recorder.start(250);

            if (decodedBuffer) {
              const srcNode = audioCtx.createBufferSource();
              srcNode.buffer = decodedBuffer;
              srcNode.connect(dest);
              srcNode.start(0);
            } else {
              // Tạo âm nền nhẹ trong stream để đảm bảo có track âm thanh
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.frequency.value = 432;
              gain.gain.value = 0.02;
              osc.connect(gain);
              gain.connect(dest);
              osc.start(0);
            }

            const renderStart = Date.now();
            const totalMs = finalDuration * 1000;
            const timer = window.setInterval(() => {
              const elapsedMs = Date.now() - renderStart;
              const prog = Math.min(1, elapsedMs / totalMs);
              const totalElapsedSec = (Date.now() - startedAt) / 1000;
              const remSec = Math.max(1, Math.ceil((totalMs - elapsedMs) / 1000));

              drawFrame(prog, elapsedMs / 1000);
              setDirectHomeElapsed(totalElapsedSec);
              setDirectHomeEtaRemaining(remSec);
              setDirectHomeEtaText(`~${remSec} giây`);
              setDirectHomePercent(Math.min(98, Math.round(74 + prog * 24)));

              if (elapsedMs >= totalMs) {
                window.clearInterval(timer);
                try {
                  if (recorder.state !== "inactive") recorder.stop();
                } catch {
                  resolve();
                }
              }
            }, 42);
          });
        }
      } catch (vErr) {
        console.warn("Browser 9:16 canvas recorder fallback:", vErr);
      }

      const totalSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const finalResult = {
        question: effectiveQuestion,
        hexagram_title: hexagramTitle,
        hook: hookText,
        summary_advice: summaryAdvice,
        hexagram_raw_ai_text: aiText,
        full_interpretation: fullInterpretation,
        video_script: videoScript,
        video_url: videoUrl || undefined,
        audio_url: audioUrl,
        image_url: capturedPng || orderedCards[0]?.img || "",
        duration: Math.round(finalDuration),
        total_time: totalSec,
      };

      playGoldenChime432Hz();
      setIsDragonSendingFinale(false);
      setIsDirectHomeRunning(false);
      setDirectHomePercent(100);
      setDirectHomeEtaRemaining(0);
      setDirectHomeEtaText("Đã hoàn tất");
      setDirectHomeElapsed(totalSec);
      setDirectHomeResult(finalResult);
      setDirectHomeReadyBanner({
        hexagramTitle,
        duration: Math.round(finalDuration),
        videoUrl: finalResult.video_url,
        totalTime: totalSec,
      });
      setDirectHomeStage("Hoàn tất 100%! Video 9:16 đã đồng bộ chuẩn xác với từng lá bài trong quẻ.");
      setDirectHomeMessage("Hoàn tất 100%! Video 9:16 đã đồng bộ chuẩn xác với từng lá bài trong quẻ.");
      if (finalResult.video_url) {
        setShowPhoneVideoMode(true);
      }
      setCopiedToast("✨ Tự động hóa hoàn tất! Video 9:16 & Bản luận đã sẵn sàng phát & tải xuống!");
      window.setTimeout(() => setCopiedToast(null), 5000);
    },
    [
      mode,
      cards,
      userIntentQuestion,
      userCustomAnswer,
      hexagramPrediction,
      directHomeVoice,
      playGoldenChime432Hz,
    ]
  );

  const handleStartDirectHomeAutomation = useCallback(async () => {
    if (isDirectHomeRunning) return;
    if (isDragonLocked) {
      setCopiedToast("🔒 Cửu Nhị Tiểu Long còn đang ngủ! Hãy bấm nút “Gọi Cửu Nhị Tiểu Long Dậy” và chờ 5 giây để mở khóa.");
      setTimeout(() => setCopiedToast(null), 3500);
      return;
    }

    if (dragonWakeState === "waking") {
      setDragonWakeState("awake");
    }

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      try {
        Notification.requestPermission();
      } catch {}
    }

    const initEstSec = Math.round(1.5 + (14 + 2 * cards.length) + (13 + 2.5 * cards.length) + (22 + 5.5 * cards.length));
    setDragonAutoFullAct(6);
    setIsDirectHomeRunning(true);
    setIsBgPillMinimized(false);
    setDirectHomeReadyBanner(null);
    setDirectHomeResult(null);
    setShowPhoneVideoMode(false);
    setDirectHomePercent(12);
    setDirectHomeElapsed(0);
    setDirectHomeEstimatedTotal(initEstSec);
    setDirectHomeEtaRemaining(initEstSec);
    setDirectHomeEtaText(`~${Math.floor(initEstSec / 60)} phút ${initEstSec % 60} giây`);
    setDirectHomeStage("Đang tự động chụp hình thẻ bài từ Trang Chủ...");
    setDirectHomeMessage("Bước 1/4: Tự động chụp hình trải bài đang hiển thị trên Trang Chủ...");

    try {
      // 1. Tự động lấy hình chụp trực tiếp từ trang chủ đang hiển thị (kèm từng lá bài 1 -> N)
      directHomeCardImgsRef.current = [];
      let capturedPng: string | null = null;
      try {
        capturedPng = await handleCaptureCardsSnapshot({ silent: true });
        if (capturedPng) {
          setDirectHomeCapturedImg(capturedPng);
        }
      } catch (snapErr) {
        console.warn("Snapshot capture warning (mobile fallback):", snapErr);
      }

      // 2. Tự động lấy nội dung "Chép cho AI" trực tiếp từ trang chủ đang hiển thị
      setDirectHomePercent(24);
      setDirectHomeStage("Đang trích xuất 'Chép Cho AI' từ Trang Chủ...");
      setDirectHomeMessage("Bước 2/4: Đã chụp xong thẻ bài! Đang gửi tiến trình xuống chạy ngầm...");

      const aiText = await formatSpreadForAI(
        cards,
        mode,
        isCard2Reversed,
        isRitualCompleted,
        userIntentQuestion,
        hexagramPrediction,
        userCustomAnswer,
        { isCard2AReversed, isCard2BReversed, menhBranchNumber }
      );
      setDirectHomeRawAIText(aiText);
      await copyToClipboard(aiText);
      setCopiedAI(true);
      setTimeout(() => setCopiedAI(false), 2500);

      // 3. Gửi trực tiếp sang Engine Luận Trực Tiếp & Render Video 9:16 chạy ngầm
      setDirectHomePercent(32);
      setDirectHomeStage("Đã kích hoạt chạy ngầm! Tiểu Long Cửu Nhị đang luận giải & thu âm...");
      setDirectHomeMessage("Đang chạy ngầm: Bạn có thể tự do lướt web hoặc chuyển tab, xong sẽ tự báo chuông!");

      const effectiveQuestion =
        userIntentQuestion.trim() ||
        `Luận giải trải bài ${(mode === "khong_minh" && cards[2] ? [cards[2]] : cards).map((c) => c.name).join(" • ")} trên trang chủ`;

      const payload = {
        question: effectiveQuestion,
        voice: directHomeVoice,
        image_base64: capturedPng || snapshotImageUrl || "",
        card_images_base64: directHomeCardImgsRef.current,
        hexagram_text: aiText,
        cards_order_version: 2,
      };

      let res: Response | null = null;
      try {
        res = await fetchDirectHomeApi("/api/direct_home/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        res = null;
      }

      // Nếu máy chủ Python cục bộ (port 8000) không phản hồi hoặc đang truy cập trên tên miền đám mây (ichingtarot.com / điện thoại),
      // tự động chuyển sang Engine Luận Trực Tiếp & Dựng Video 9:16 ngay trên trình duyệt để luôn thành công 100%!
      if (!res || !res.ok) {
        await runBrowserDirectHomeEngine(
          effectiveQuestion,
          capturedPng || snapshotImageUrl || "",
          directHomeCardImgsRef.current,
          aiText
        );
        return;
      }

      const startData = await res.json().catch(() => ({}));
      if (startData.eta_text) {
        setDirectHomeEtaText(startData.eta_text);
      }
      if (typeof startData.estimated_total_seconds === "number") {
        setDirectHomeEstimatedTotal(startData.estimated_total_seconds);
        setDirectHomeEtaRemaining(Math.round(startData.estimated_total_seconds));
      }

      setCopiedToast(
        `🟢 Đã chụp thẻ bài & chuyển sang chạy ngầm! Dự báo hoàn tất: ${startData.eta_text || "~1 phút 15 giây"}`
      );
      window.setTimeout(() => setCopiedToast(null), 4000);

      // 4. Theo dõi tiến trình bằng Web Worker không bị khóa khi chuyển tab
      startDirectHomeBackgroundPolling();
    } catch (err: any) {
      console.error("DirectHomeAutomation Error:", err);
      setIsDirectHomeRunning(false);
      setDirectHomeStage(err?.message || "Lỗi kết nối máy chủ Luận Trực Tiếp.");
      setCopiedToast("⚠️ " + (err?.message || "Lỗi khi chạy Tự Động Hóa Toàn Bộ"));
      setTimeout(() => setCopiedToast(null), 4000);
    }
  }, [
    isDirectHomeRunning,
    isDragonLocked,
    isDragonUnlocked,
    dragonWakeState,
    handleCaptureCardsSnapshot,
    cards,
    mode,
    isCard2Reversed,
    isCard2AReversed,
    isCard2BReversed,
    menhBranchNumber,
    isRitualCompleted,
    userIntentQuestion,
    hexagramPrediction,
    userCustomAnswer,
    directHomeVoice,
    snapshotImageUrl,
    fetchDirectHomeApi,
    runBrowserDirectHomeEngine,
    startDirectHomeBackgroundPolling,
  ]);

  /* ── Helper: Chọn ngẫu nhiên 1 trận pháp trong 12 trận (tránh trùng trận hiện tại) ── */
  const pickRandomSpreadMode = useCallback(
    (excludeMode: SpreadMode | null, deckIdForPool: RitualDeckId | null, questionText: string = ""): SpreadMode => {
      const isBo1Only64 = deckIdForPool === "deck_bo_1";
      const baseModes = isBo1Only64 ? SPREAD_MODES.filter((m) => m !== "thap_la") : SPREAD_MODES;
      const qLower = questionText.toLowerCase();
      let candidatePool: SpreadMode[] = excludeMode ? baseModes.filter((m) => m !== excludeMode) : [...baseModes];
      if (questionText.trim()) {
        if (qLower.includes("12 tháng") || qLower.includes("cả năm") || qLower.includes("năm nay")) {
          const yearlyPool = (["thap_nhi", "cuu_cung", "thap_tinh"] as SpreadMode[]).filter((m) => m !== excludeMode);
          if (yearlyPool.length > 0) candidatePool = yearlyPool;
        } else if (
          (qLower.includes("cách a") && qLower.includes("cách b")) ||
          (qLower.includes("phương án a") && qLower.includes("phương án b"))
        ) {
          const compareBase: SpreadMode[] = isBo1Only64
            ? ["1_to_2", "1_to_3", "khong_minh", "ngu_che", "that_tinh"]
            : ["1_to_2", "1_to_3", "khong_minh", "ngu_che", "that_tinh", "thap_la"];
          const comparePool = compareBase.filter((m) => m !== excludeMode);
          if (comparePool.length > 0) candidatePool = comparePool;
        }
      }
      if (candidatePool.length === 0) candidatePool = baseModes;
      return candidatePool[Math.floor(Math.random() * candidatePool.length)] || baseModes[0];
    },
    []
  );

  /* ── Helper: Đổi sang trận pháp mới & rút bài ngay (mở tự do trọn bộ 12 trận trên trang chủ) ── */
  const applyDrawnSpreadMode = useCallback(
    (
      newMode: SpreadMode,
      opts?: {
        isRitual?: boolean;
        scrollToSpread?: boolean;
        forceRedraw?: boolean;
        isRandomRoll?: boolean;
      }
    ) => {
      const isRitual = Boolean(opts?.isRitual);
      const scrollToSpread = Boolean(opts?.scrollToSpread);
      const forceRedraw = Boolean(opts?.forceRedraw);
      const isRandomRoll = Boolean(opts?.isRandomRoll);

      // Nếu đã khởi trận pháp và đang bật giữ nguyên trên cùng một chế độ quẻ (trừ khi bấm Random ép đổi mới):
      if (hasActiveSpread && isKeepCards && !forceRedraw && newMode === mode) {
        setIsRitualCompleted(isRitual);
        const keepMsg = isRitual
          ? isEn
            ? "✨ Three Bows complete! Empowered while preserving your current cards."
            : "✨ Tam Kính thành công! Đã đắc pháp & giữ nguyên các lá bài hiện tại."
          : isEn
          ? "🔒 Keep Cards is active: uncheck “✓ Keep Cards” to draw a fresh set for this spread."
          : "🔒 Đang bật Giữ nguyên: Tắt ô “✓ Giữ nguyên” nếu muốn rút bộ bài mới cho trận này.";
        setCopiedToast(keepMsg);
        announceSpreadStatus(keepMsg);
        setTimeout(() => setCopiedToast(null), 3500);
        setTimeout(() => {
          if (requestTickRef.current) requestTickRef.current();
        }, 50);
        if (scrollToSpread) {
          const sec = document.getElementById("destiny-cards");
          if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      clearHeroCardPull();
      if (forceRedraw) {
        setIsKeepCards(false);
      }
      setHasActiveSpread(true);
      setRitualStage((prev) => (prev < 2 ? 2 : prev));
      if (isRitual) {
        setIsRitualCompleted(true);
      }
      setMode(newMode);
      let rev: boolean | undefined = undefined;
      let rev2A: boolean | undefined = isCard2AReversed;
      let rev2B: boolean | undefined = isCard2BReversed;
      let nextMenh: number = menhBranchNumber;
      let nextDice: number = nguCheDice;
      if (newMode === "thap_tinh") {
        rev = Math.random() < 0.5;
        setIsCard2Reversed(rev);
      } else if (newMode === "thap_nhat") {
        rev2A = Math.random() < 0.5;
        rev2B = Math.random() < 0.5;
        setIsCard2AReversed(rev2A);
        setIsCard2BReversed(rev2B);
      } else if (newMode === "thap_nhi") {
        nextMenh = rollRandomMenhBranch();
        setMenhBranchNumber(nextMenh);
      } else if (newMode === "ngu_che") {
        nextDice = rollRandomNguCheDice();
        setNguCheDice(nextDice);
        setNguCheCastTimestamp(Date.now());
      }
      const newCards = drawCardsForMode(newMode, nextMenh, selectedDeckId, nextDice);
      setCards(newCards);
      recordDrawnSpreadToTemp(newMode, newCards, rev, isRitual || isRitualCompleted, undefined, undefined, {
        isCard2AReversed: rev2A,
        isCard2BReversed: rev2B,
        menhBranchNumber: nextMenh,
        nguCheDice: nextDice,
      });

      const spreadName = isEn
        ? SPREAD_MODE_EN[newMode]?.name || SPREAD_MODE_NAMES[newMode] || "Spread"
        : SPREAD_MODE_NAMES[newMode] || "Trận Pháp";
      const diceItemToast = NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === nextDice) || NGU_CHE_DICE_ITEMS[8];
      const extraSuffix = isEn
        ? newMode === "thap_nhi"
          ? ` · ★ Life Palace: ${TWELVE_BRANCHES_EN[nextMenh]?.name || nextMenh}`
          : newMode === "khong_minh" && newCards[2]
          ? ` · ★ Card 3 Oracle #${newCards[2].khongMinhOracleNum || ""} (Line ${newCards[2].khongMinhLine || 1})`
          : newMode === "ngu_che" && newCards[2]
          ? ` · ★ Card 3 #${newCards[2].hexNumber} · Die #${nextDice}/12 (${NGU_CHE_DICE_EN[nextDice]?.short || ""})`
          : ""
        : newMode === "thap_nhi"
        ? ` · ★ Cung Mệnh tự động tại Địa Chi ${TWELVE_BRANCHES_DATA.find((b) => b.number === nextMenh)?.name || nextMenh}`
        : newMode === "khong_minh" && newCards[2]
        ? ` · ★ Lá 3 Quẻ Khổng Minh #${newCards[2].khongMinhOracleNum || ""} (Động Hào ${newCards[2].khongMinhLine || 1}${newCards[2].khongMinhFromMain64 ? " · Random từ 64 Lá Chính" : ""})`
        : newMode === "ngu_che" && newCards[2]
        ? ` · ★ Lá 3 Quẻ Chủ #${newCards[2].hexNumber} ${newCards[2].name} · Xí Ngầu #${nextDice}/12 (${diceItemToast.shortLabel})`
        : "";

      const toastMsg = isRandomRoll
        ? isEn
          ? `🎲 Random Spread: ${spreadName} (${newCards.length} cards${extraSuffix})`
          : `🎲 Random Trận Pháp: ${spreadName} (${newCards.length} lá${extraSuffix})`
        : isRitual
        ? isEn
          ? `✨ Three Bows Complete: ${spreadName}${extraSuffix}!`
          : `✨ Đắc Pháp Tam Kính: ${spreadName}${extraSuffix}!`
        : isEn
        ? `🔮 Drawn: ${spreadName} (${newCards.length} cards${extraSuffix})`
        : `🔮 Đã chuyển & trải bài: ${spreadName} (${newCards.length} lá${extraSuffix})`;

      setCopiedToast(toastMsg);
      announceSpreadStatus(toastMsg);
      setTimeout(() => setCopiedToast(null), 3500);
      setTimeout(() => {
        if (requestTickRef.current) requestTickRef.current();
      }, 50);
      if (scrollToSpread) {
        const sec = document.getElementById("destiny-cards");
        if (sec) {
          sec.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    },
    [
      hasActiveSpread,
      isKeepCards,
      mode,
      isEn,
      clearHeroCardPull,
      isCard2AReversed,
      isCard2BReversed,
      menhBranchNumber,
      nguCheDice,
      selectedDeckId,
      isRitualCompleted,
      recordDrawnSpreadToTemp,
      announceSpreadStatus,
    ]
  );

  /* ── Chuyển chế độ và cuộn mượt xuống khu vực trải bài ── */
  const handleSwitchModeAndScroll = useCallback(
    (requestedMode: SpreadMode, isRitual: boolean = false) => {
      setSpreadChoice(requestedMode);
      applyDrawnSpreadMode(requestedMode, { isRitual, scrollToSpread: true });
    },
    [applyDrawnSpreadMode]
  );

  /* ── Khi bấm chọn 1 trong 12 trận pháp từ Hero hoặc Command Dock:
     - Chưa trải bài (!hasActiveSpread): chọn trước trận đó để Lần 2 (Kính Địa) mở đúng trận này
     - Đã trải bài (hasActiveSpread): chuyển ngay sang trận đó và rút bộ bài mới ── */
  const handleSelectSpreadOption = useCallback(
    (requestedMode: SpreadMode, scrollToSpread: boolean = false) => {
      setSpreadChoice(requestedMode);
      if (!hasActiveSpread) {
        const spreadName = isEn
          ? SPREAD_MODE_EN[requestedMode]?.name || SPREAD_MODE_NAMES[requestedMode] || requestedMode
          : SPREAD_MODE_NAMES[requestedMode] || "Trận Pháp";
        const msg =
          ritualStage === 1
            ? isEn
              ? `✦ Pre-selected "${spreadName}" — Tap Step 2 (Earth) to unveil this spread now!`
              : `✦ Đã chọn trước "${spreadName}" — Nhấn Lần 2 (Kính Địa) để mở ngay trận pháp này!`
            : isEn
            ? `✦ Pre-selected "${spreadName}" — Tap Step 1 (Heaven) → Step 2 (Earth) to unveil!`
            : `✦ Đã chọn trước "${spreadName}" — Nhấn Lần 1 (Kính Thiên) → Lần 2 (Kính Địa) để trải quẻ!`;
        setCopiedToast(msg);
        announceSpreadStatus(msg);
        setTimeout(() => setCopiedToast(null), 3500);
        return;
      }
      applyDrawnSpreadMode(requestedMode, { scrollToSpread });
    },
    [hasActiveSpread, ritualStage, isEn, announceSpreadStatus, applyDrawnSpreadMode]
  );

  /* ── Khi bấm nút 🎲 Random từ Hero hoặc Command Dock:
     - Chưa trải bài (!hasActiveSpread): kích hoạt chế độ mặc định Random cho Lần 2 (Kính Địa)
     - Đã trải bài (hasActiveSpread): chọn ngẫu nhiên 1 trận khác trong 12 trận và rút bài mới ngay ── */
  const handleSelectRandomOption = useCallback(
    (scrollToSpread: boolean = false) => {
      setSpreadChoice("random");
      setIsRandomRolling(true);
      if (randomRollTimerRef.current) window.clearTimeout(randomRollTimerRef.current);
      randomRollTimerRef.current = window.setTimeout(() => {
        setIsRandomRolling(false);
        randomRollTimerRef.current = null;
      }, 450);

      if (!hasActiveSpread) {
        const msg = isEn
          ? "🎲 Random mode selected — Tap Step 2 (Earth) will automatically pick 1 of the 12 spreads!"
          : "🎲 Đã chọn chế độ Random — Lần 2 (Kính Địa) sẽ tự động định ngẫu nhiên 1 trong 12 Trận Pháp!";
        setCopiedToast(msg);
        announceSpreadStatus(msg);
        setTimeout(() => setCopiedToast(null), 3500);
        return;
      }

      const nextRandomMode = pickRandomSpreadMode(mode, selectedDeckId, "");
      applyDrawnSpreadMode(nextRandomMode, {
        scrollToSpread,
        forceRedraw: true,
        isRandomRoll: true,
      });
    },
    [hasActiveSpread, isEn, announceSpreadStatus, pickRandomSpreadMode, mode, selectedDeckId, applyDrawnSpreadMode]
  );

  /* Tự động mở khóa và trải đúng trận pháp vừa bấm ngay khi thành viên hoàn tất đăng ký / đăng nhập */
  useEffect(() => {
    if (isRegisteredMember && pendingLockedModeRef.current) {
      const targetMode = pendingLockedModeRef.current;
      pendingLockedModeRef.current = null;
      handleSwitchModeAndScroll(targetMode, false);
    }
  }, [isRegisteredMember, handleSwitchModeAndScroll]);

  /* ── Bật/Tắt giữ nguyên các lá bài hiện tại (Khóa quẻ khi Tam Kính) ── */
  const handleToggleKeepCards = useCallback((isRitual: boolean = false) => {
    if (isRitual) {
      // Nếu hoàn thành Tam Kính (Kính Thiên -> Kính Địa -> Kính Nhân) ngay trên nút Giữ nguyên:
      // Tự động bật giữ nguyên và kích hoạt Đắc Pháp trực tiếp cho bộ quẻ hiện tại
      setIsKeepCards(true);
      setIsRitualCompleted(true);
      setCopiedToast("✨ Tam Kính thành công! Đã đắc pháp & giữ nguyên các lá bài hiện tại.");
      setTimeout(() => setCopiedToast(null), 3500);
      setTimeout(() => {
        if (requestTickRef.current) requestTickRef.current();
      }, 50);
      const sec = document.getElementById("destiny-cards");
      if (sec) {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    // Nhấn nhanh: Chuyển đổi trạng thái giữ nguyên (Bật/Tắt)
    setIsKeepCards((prev) => {
      const next = !prev;
      if (next) {
        setCopiedToast("🔒 Đã bật giữ nguyên: Bạn có thể Tam Kính mà không bị đổi các lá bài!");
      } else {
        setCopiedToast("🔓 Đã tắt giữ nguyên: Khi bốc quẻ sẽ rút lá bài mới.");
      }
      setTimeout(() => setCopiedToast(null), 3000);
      return next;
    });
  }, []);

  /* ── Nghi thức Bắt Đầu Bốc Quẻ 3 Lần Nhấn:
     - Lần 1 (Kính Thiên): Chọn 1 trong 2 Bộ Bài Kinh Dịch
     - Lần 2 (Kính Địa): Mở đúng Trận Pháp người dùng chọn trước (hoặc Random 1 trong 12 trận nếu đang ở chế độ Random)
     - Lần 3 (Kính Nhân): Khai mở nút "Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI" ── */
  const handleResetThreeStepRitual = useCallback(() => {
    clearHeroCardPull();
    setRitualStage(0);
    setSelectedDeckId(null);
    setSpreadChoice("random");
    setHasActiveSpread(false);
    setIsRitualCompleted(false);
    setIsKeepCards(false);
    setCopiedAI(false);
    setCopiedToast(
      isEn
        ? "☯ Returned to the revolving deck — Tap Step 1 (Heaven) to begin a new draw."
        : "☯ Đã quay về vòng xoay bộ bài — Nhấn Lần 1 (Kính Thiên) để khởi quẻ mới."
    );
    setTimeout(() => setCopiedToast(null), 3000);
  }, [clearHeroCardPull, isEn]);

  const handleStartDivinationOrShuffle = useCallback((_isRitual: boolean = false) => {
    // LẦN NHẤN 1: KÍNH THIÊN — CHỌN 1 TRONG 2 BỘ BÀI (NẾU ĐÃ CHỌN TRƯỚC THÁP LA DỊCH THÌ DÙNG BỘ CỬU NHỊ 448 LÁ ĐỂ ĐỦ HÀO ĐỘNG)
    if (ritualStage === 0) {
      const pickedDeck =
        spreadChoice === "thap_la"
          ? RITUAL_DECK_CATALOG[0]
          : RITUAL_DECK_CATALOG[Math.floor(Math.random() * RITUAL_DECK_CATALOG.length)] || RITUAL_DECK_CATALOG[0];
      setSelectedDeckId(pickedDeck.id);
      setHasActiveSpread(false);
      setIsRitualCompleted(false);
      setRitualStage(1);
      const nextSpreadHintVi =
        spreadChoice !== "random"
          ? `mở ${SPREAD_MODE_NAMES[spreadChoice] || "Trận Pháp đã chọn"}`
          : "định ngẫu nhiên 1 trong 12 Trận Pháp";
      const nextSpreadHintEn =
        spreadChoice !== "random"
          ? `unveil ${SPREAD_MODE_EN[spreadChoice]?.name || spreadChoice}`
          : "randomly pick 1 of the 12 Spreads";
      setCopiedToast(
        isEn
          ? `✦ Step 1/3 · HEAVEN BOW: Selected "${pickedDeck.nameEn}"! Tap Step 2 (Earth) to ${nextSpreadHintEn}.`
          : `✦ Lần 1/3 · KÍNH THIÊN: Đã chọn "${pickedDeck.nameVi}"! Nhấn tiếp Lần 2 (Kính Địa) để ${nextSpreadHintVi}.`
      );
      setTimeout(() => setCopiedToast(null), 4000);
      return;
    }

    // LẦN NHẤN 2: KÍNH ĐỊA — MỞ ĐÚNG TRẬN PHÁP ĐÃ CHỌN HOẶC RANDOM 1 TRONG 12 TRẬN PHÁP & RÚT BÀI
    if (ritualStage === 1) {
      const chosenMode: SpreadMode =
        spreadChoice !== "random"
          ? spreadChoice
          : pickRandomSpreadMode(mode, selectedDeckId, userIntentQuestion);

      setMode(chosenMode);
      let rev: boolean | undefined = undefined;
      let rev2A: boolean | undefined = isCard2AReversed;
      let rev2B: boolean | undefined = isCard2BReversed;
      let nextMenh: number = menhBranchNumber;
      let nextDice: number = nguCheDice;
      if (chosenMode === "thap_tinh") {
        rev = Math.random() < 0.5;
        setIsCard2Reversed(rev);
      } else if (chosenMode === "thap_nhat") {
        rev2A = Math.random() < 0.5;
        rev2B = Math.random() < 0.5;
        setIsCard2AReversed(rev2A);
        setIsCard2BReversed(rev2B);
      } else if (chosenMode === "thap_nhi") {
        nextMenh = rollRandomMenhBranch();
        setMenhBranchNumber(nextMenh);
      } else if (chosenMode === "ngu_che") {
        nextDice = rollRandomNguCheDice();
        setNguCheDice(nextDice);
        setNguCheCastTimestamp(Date.now());
      }
      const newDrawnCards = drawCardsForMode(chosenMode, nextMenh, selectedDeckId, nextDice);
      setCards(newDrawnCards);
      setHasActiveSpread(true);
      setIsKeepCards(false);
      setRitualStage(2);
      recordDrawnSpreadToTemp(chosenMode, newDrawnCards, rev, false, undefined, undefined, {
        isCard2AReversed: rev2A,
        isCard2BReversed: rev2B,
        menhBranchNumber: nextMenh,
        nguCheDice: nextDice,
      });
      setTimeout(() => {
        if (requestTickRef.current) requestTickRef.current();
      }, 50);

      const spreadName = isEn ? SPREAD_MODE_EN[chosenMode]?.name || chosenMode : SPREAD_MODE_NAMES[chosenMode] || "Trận Pháp";
      const diceExtra =
        chosenMode === "ngu_che"
          ? isEn
            ? ` · Die #${nextDice}/12 (${NGU_CHE_DICE_EN[nextDice]?.short || ""})`
            : ` · Xí Ngầu #${nextDice}/12 (${NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === nextDice)?.shortLabel || ""})`
          : "";
      const modeVerbVi = spreadChoice !== "random" ? "Đã trải đúng trận đã chọn" : "Đã định ngẫu nhiên";
      const modeVerbEn = spreadChoice !== "random" ? "Unveiled your chosen" : "Randomly drew";
      const step2Msg = isEn
        ? `✦ Step 2/3 · EARTH BOW: ${modeVerbEn} "${spreadName}" (${newDrawnCards.length} cards${diceExtra})! Tap Step 3 (Human) to unlock Copy Reading.`
        : `✦ Lần 2/3 · KÍNH ĐỊA: ${modeVerbVi} "${spreadName}" (${newDrawnCards.length} lá${diceExtra})! Nhấn tiếp Lần 3 (Kính Nhân) để mở Chép Quẻ & Câu Hỏi.`;
      setCopiedToast(step2Msg);
      announceSpreadStatus(step2Msg);
      setTimeout(() => setCopiedToast(null), 4200);
      return;
    }

    // LẦN NHẤN 3: KÍNH NHÂN — KHAI MỞ NÚT "CHÉP TOÀN BỘ QUẺ BÀI & CÂU HỎI CHO AI"
    if (ritualStage === 2) {
      setRitualStage(3);
      setIsRitualCompleted(true);
      try {
        localStorage.setItem("cuunhi_dragon_awake_date_v1", getTodayDragonDateKey());
      } catch {}
      setDragonWakeState("awake");
      setIsDragonUnlocked(true);
      setCopiedToast(
        isEn
          ? "✨ Step 3/3 · HUMAN BOW COMPLETE: Unlocked “Copy Full Reading & Question for AI”!"
          : "✨ Lần 3/3 · KÍNH NHÂN ĐẮC PHÁP: Đã mở “Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI”!"
      );
      setTimeout(() => setCopiedToast(null), 4200);
      return;
    }

    // Nếu đã ở bước 3 mà bấm lại hàm này thì khởi lại chu trình Tam Kính mới từ bước 1 (Kính Thiên)
    const freshDeck =
      spreadChoice === "thap_la"
        ? RITUAL_DECK_CATALOG[0]
        : RITUAL_DECK_CATALOG[Math.floor(Math.random() * RITUAL_DECK_CATALOG.length)] || RITUAL_DECK_CATALOG[0];
    clearHeroCardPull();
    setSelectedDeckId(freshDeck.id);
    setHasActiveSpread(false);
    setIsRitualCompleted(false);
    setCopiedAI(false);
    setRitualStage(1);
    setCopiedToast(
      isEn
        ? `✦ New Draw · Step 1/3 (Heaven): Selected "${freshDeck.nameEn}"! Tap Step 2 (Earth) next.`
        : `✦ Lượt mới · Lần 1/3 (Kính Thiên): Đã chọn "${freshDeck.nameVi}"! Nhấn Lần 2 (Kính Địa) để mở Trận Pháp.`
    );
    setTimeout(() => setCopiedToast(null), 4000);
  }, [
    ritualStage,
    selectedDeckId,
    spreadChoice,
    pickRandomSpreadMode,
    userIntentQuestion,
    mode,
    isCard2AReversed,
    isCard2BReversed,
    menhBranchNumber,
    nguCheDice,
    recordDrawnSpreadToTemp,
    getTodayDragonDateKey,
    clearHeroCardPull,
    announceSpreadStatus,
    isEn,
  ]);

  /* ── Nút trên đầu Thiên Bàn: Nếu chưa đủ 3 bước thì tiến 1 bước Tam Kính; nếu đã mở trận thì đổi quẻ nhanh trong trận ── */
  const handleQuickShuffleInPlace = useCallback(() => {
    if (ritualStage < 3) {
      handleStartDivinationOrShuffle(false);
      return;
    }
    clearHeroCardPull();
    setHasActiveSpread(true);
    setIsQuickShuffling(true);
    setIsKeepCards(false);
    const nextMenh = mode === "thap_nhi" ? rollRandomMenhBranch() : menhBranchNumber;
    const nextDice = mode === "ngu_che" ? rollRandomNguCheDice() : nguCheDice;
    if (mode === "thap_nhi") {
      setMenhBranchNumber(nextMenh);
    } else if (mode === "ngu_che") {
      setNguCheDice(nextDice);
      setNguCheCastTimestamp(Date.now());
    }
    const freshCards = drawCardsForMode(mode, nextMenh, selectedDeckId, nextDice);
    setCards(freshCards);
    recordDrawnSpreadToTemp(mode, freshCards, isCard2Reversed, isRitualCompleted, undefined, undefined, {
      isCard2AReversed,
      isCard2BReversed,
      menhBranchNumber: nextMenh,
      nguCheDice: nextDice,
    });
    window.setTimeout(() => {
      requestTickRef.current?.();
    }, 40);
    window.setTimeout(() => {
      setIsQuickShuffling(false);
    }, 450);
  }, [ritualStage, handleStartDivinationOrShuffle, mode, selectedDeckId, menhBranchNumber, nguCheDice, isCard2Reversed, isRitualCompleted, isCard2AReversed, isCard2BReversed, recordDrawnSpreadToTemp, clearHeroCardPull]);

  /* ── Coin Toss Handler ── */
  const handleTossCoin = () => {
    if (coinsTossStep >= 6) return;
    setIsFlipping(true);
    setTimeout(() => {
      const c1 = Math.random() > 0.5 ? 1 : 0;
      const c2 = Math.random() > 0.5 ? 1 : 0;
      const c3 = Math.random() > 0.5 ? 1 : 0;
      const sum = c1 + c2 + c3;
      const isYang = sum >= 2 ? 1 : 0;

      const newLines = [...lines, isYang];
      setLines(newLines);
      const nextStep = coinsTossStep + 1;
      setCoinsTossStep(nextStep);
      setIsFlipping(false);

      if (nextStep === 6) {
        setOracleResult({
          name: "Thuần Càn (乾為天)",
          symbol: "☰☰",
          text: "Nguyên hanh lợi trinh. Thiên hành kiện, quân tử dĩ tự cường bất tức.",
          ai: "Thời cơ đại cát đang mở ra thuận lợi. Hãy chủ động tiến bước, hành động chính trực, kiên trì theo đuổi mục tiêu lớn lao và tuyệt đối không được tự mãn.",
        });
      }
    }, 750);
  };

  const handleResetOracle = () => {
    setCoinsTossStep(0);
    setLines([]);
    setOracleResult(null);
  };

  /* ── Hướng Dẫn Ban Đầu Khi Mới Vào Web (Driver.js 4 Bước · Tự Động Mở Lần Đầu Truy Cập) ── */
  const activeDriverRef = useRef<ReturnType<typeof driver> | null>(null);
  const isTourUnmountingRef = useRef<boolean>(false);

  const handleStartUserGuideTour = useCallback(() => {
    const FIRST_VISIT_GUIDE_KEY = "cuunhi_onboarding_first_visit_v5";

    if (activeDriverRef.current?.isActive()) {
      isTourUnmountingRef.current = true;
      activeDriverRef.current.destroy();
      isTourUnmountingRef.current = false;
    }

    const isDesktopView = typeof window !== "undefined" && window.innerWidth >= 1024;
    let didUserInteractWithTour = false;

    const getStartDivinationElement = (): Element => {
      const primaryId = isDesktopView ? "btn-hero-start-divination" : "btn-hero-mobile-start-divination";
      return (
        document.getElementById(primaryId) ||
        document.getElementById("btn-hero-start-divination") ||
        document.getElementById("btn-hero-mobile-start-divination") ||
        document.body
      );
    };

    const markGuideSeen = () => {
      try {
        localStorage.setItem(FIRST_VISIT_GUIDE_KEY, "1");
      } catch {}
    };

    const driverObj = driver({
      showProgress: true,
      animate: true,
      smoothScroll: true,
      allowClose: true,
      disableActiveInteraction: false,
      overlayColor: "#080604",
      overlayOpacity: 0.42,
      stagePadding: 8,
      stageRadius: 16,
      popoverOffset: 14,
      popoverClass: "cuunhi-driver-popover",
      progressText: "{{current}} / {{total}}",
      nextBtnText: isEn ? "Next →" : "Tiếp →",
      prevBtnText: isEn ? "← Back" : "← Trước",
      doneBtnText: isEn ? "Begin ✦" : "Bắt đầu ngay ✦",
      onNextClick: () => {
        didUserInteractWithTour = true;
        if (driverObj.isLastStep()) {
          markGuideSeen();
        }
        driverObj.moveNext();
      },
      onPrevClick: () => {
        didUserInteractWithTour = true;
        driverObj.movePrevious();
      },
      onCloseClick: () => {
        didUserInteractWithTour = true;
        markGuideSeen();
        driverObj.destroy();
      },
      onDestroyStarted: () => {
        if (!isTourUnmountingRef.current) {
          didUserInteractWithTour = true;
          markGuideSeen();
        }
        driverObj.destroy();
      },
      onDestroyed: () => {
        document.body.classList.remove("cuunhi-tour-step-cards", "cuunhi-tour-step-1");
        activeDriverRef.current = null;
        if (didUserInteractWithTour && !isTourUnmountingRef.current) {
          const firstQuestionEl = document.getElementById("user-intent-question-input") as HTMLElement | null;
          firstQuestionEl?.focus({ preventScroll: true });
        }
      },
      steps: [
        {
          element: "#huong-an-khoi-niem",
          onHighlightStarted: () => {
            document.body.classList.remove("cuunhi-tour-step-cards", "cuunhi-tour-step-1");
            if (typeof window !== "undefined" && window.scrollY > 40) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          },
          popover: {
            title: isEn
              ? "✦ Step 1 · Enter Your 4-Step Inquiry"
              : "印 Bước 1 · Nhập Tâm Niệm Theo 4 Ý Dễ Hiểu",
            description: isEn
              ? `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">1 → 4</span>
                    <span>Jot down <strong>1. Initial question</strong> · <strong>2. Current position</strong> (occupation / family or romantic tie) · <strong>3. Specific options</strong> · <strong>4. Constraints &amp; timeframe</strong>.</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill">🎙️ Fast Fill</span>
                    <span>Tap any <strong>Everyday Sample</strong> chip below to see how to phrase it, or tap <strong>🎙️ Speak</strong> to dictate directly into the active box.</span>
                  </div>
                </div>
              </div>
            `
              : `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">4 Ý Thực Tế</span>
                    <span>Ghi ngắn gọn: <strong>1. Câu hỏi ban đầu</strong> · <strong>2. Vị thế hiện tại</strong> (nghề nghiệp / quan hệ cha con, họ hàng, người yêu) · <strong>3. Phương án cân nhắc</strong> · <strong>4. Ràng buộc &amp; thời gian</strong>.</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill">🎙️ Điền nhanh</span>
                    <span>Bấm các thẻ <strong>Ví dụ mẫu dễ hiểu</strong> để tham khảo sẵn, hoặc bấm <strong>🎙️ Nói vào ô đang chọn</strong> để đọc bằng giọng nói.</span>
                  </div>
                </div>
              </div>
            `,
            side: isDesktopView ? "right" : "bottom",
            align: "start",
          },
        },
        {
          element: "#thien-ban-huyen-dan",
          onHighlightStarted: () => {
            document.body.classList.remove("cuunhi-tour-step-cards", "cuunhi-tour-step-1");
            if (typeof window !== "undefined" && window.scrollY > 40) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          },
          popover: {
            title: isEn
              ? "☯ Step 2 · Revolving Celestial Wheel"
              : "☯ Bước 2 · Thiên Bàn & Vòng Xoay Lá Bài",
            description: isEn
              ? `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">2 Decks</span>
                    <span>Cards revolve one by one across the stage — combining the <strong>Cuu Nhi Deck</strong> (full 448 Hexagram &amp; Line cards) and <strong>Deck 1</strong> (64 root hexagrams).</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill">🔍 Inspect</span>
                    <span>Tap <strong>Pause</strong> or click any spinning card directly to inspect both Front &amp; Back art before drawing.</span>
                  </div>
                </div>
              </div>
            `
              : `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">2 Bộ Bài</span>
                    <span>Khi mới vào trang, vòng tròn lớn xoay từng lá bài qua màn hình từ <strong>Bộ Cửu Nhị</strong> (trọn 448 lá Quẻ &amp; Hào) và <strong>Bộ 1</strong> (64 lá quẻ gốc).</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill">🔍 Soi thẻ</span>
                    <span>Bấm <strong>Tạm dừng</strong> hoặc <strong>nhấp trực tiếp vào bất kỳ lá bài nào</strong> đang xoay để chiêm ngưỡng 2 mặt trước khi bốc quẻ.</span>
                  </div>
                </div>
              </div>
            `,
            side: isDesktopView ? "left" : "bottom",
            align: "center",
          },
        },
        {
          element: getStartDivinationElement,
          onHighlightStarted: () => {
            document.body.classList.remove("cuunhi-tour-step-cards");
            document.body.classList.add("cuunhi-tour-step-1");
            if (typeof window !== "undefined" && window.scrollY > 40) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
            window.setTimeout(() => {
              driverObj.refresh();
            }, 90);
          },
          onDeselected: () => {
            document.body.classList.remove("cuunhi-tour-step-1");
          },
          popover: {
            title: isEn
              ? "✦ Step 3 · Tap 3 Times to Draw & Copy"
              : "✦ Bước 3 · Nhấn 3 Lần Để Khởi Quẻ Tam Tài",
            description: isEn
              ? `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">① Heaven</span>
                    <span><strong>Tap 1:</strong> Selects 1 of the 2 sacred decks (<strong>Cuu Nhi 448-card</strong> or <strong>Deck 1 64-card</strong>).</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">② Earth</span>
                    <span><strong>Tap 2:</strong> Unveils your chosen spread (or randomly picks from all 12 spreads if <strong>Random</strong> is active).</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">③ Human</span>
                    <span><strong>Tap 3:</strong> Unlocks <strong>“⚡ Copy Full Reading &amp; Question for AI”</strong> for deep consultation with <strong>Little Dragon Cuu Nhi</strong>.</span>
                  </div>
                </div>
              </div>
            `
              : `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">Lần 1 · Kính Thiên</span>
                    <span>Trí Tuệ Cửu Nhị chọn ngẫu nhiên 1 trong 2 bộ bài (<strong>Bộ Cửu Nhị</strong> hoặc <strong>Bộ 1</strong>).</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">Lần 2 · Kính Địa</span>
                    <span>Mở đúng <strong>Trận Pháp</strong> bạn đã chọn trước (hoặc tự động <strong>Random</strong> 1 trong 12 trận) và trải các lá bài ra bàn chiêm nghiệm.</span>
                  </div>
                  <div class="cuunhi-guide-divider"></div>
                  <div class="cuunhi-guide-row">
                    <span class="cuunhi-guide-pill cuunhi-guide-pill-gold">Lần 3 · Kính Nhân</span>
                    <span>Mở nút <strong>“⚡ Chép Toàn Bộ Quẻ Bài &amp; Câu Hỏi Cho AI”</strong> để luận giải chuyên sâu cùng <strong>Tiểu Long Cửu Nhị</strong>.</span>
                  </div>
                </div>
              </div>
            `,
            side: "top",
            align: "start",
          },
        },
        {
          element: "#btn-capture-cards-snapshot",
          onHighlightStarted: () => {
            document.body.classList.remove("cuunhi-tour-step-cards", "cuunhi-tour-step-1");
          },
          popover: {
            title: isEn
              ? "📸 Step 4 · Capture Snapshot & Save Readings"
              : "📸 Bước 4 · Chụp Hình & Lưu Trải Bài",
            description: isEn
              ? `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-card-desc">
                    • After laying out your spread, tap <strong>Capture Spread</strong> in the top bar to download a crisp PNG image, or scroll down to <strong>Save / Reopen</strong> readings anytime.<br/>
                    • Tap <strong>🧭 Guide</strong> in the header whenever you wish to replay this walkthrough.
                  </div>
                </div>
              </div>
            `
              : `
              <div class="cuunhi-guide-body">
                <div class="cuunhi-guide-card">
                  <div class="cuunhi-guide-card-desc">
                    • Sau khi trải bài ở Lần 2, bấm <strong>Chụp hình thẻ bài</strong> trên thanh đầu trang để tải ảnh PNG sắc nét, hoặc cuộn xuống dưới để <strong>Lưu Quẻ / Xem Quẻ Tạm</strong>.<br/>
                    • Bạn có thể bấm nút <strong>🧭 Hướng dẫn</strong> trên đầu trang bất cứ lúc nào để xem lại.
                  </div>
                </div>
              </div>
            `,
            side: "bottom",
            align: "end",
          },
        },
      ],
    });

    activeDriverRef.current = driverObj;
    driverObj.drive();
  }, [isEn]);

  const startTourRef = useRef(handleStartUserGuideTour);
  startTourRef.current = handleStartUserGuideTour;

  /* Tự động mở Hướng Dẫn Ban Đầu khi người dùng mới vào web */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const FIRST_VISIT_GUIDE_KEY = "cuunhi_onboarding_first_visit_v5";
    let hasSeenGuide = false;
    try {
      hasSeenGuide = Boolean(localStorage.getItem(FIRST_VISIT_GUIDE_KEY));
    } catch {
      hasSeenGuide = false;
    }
    if (hasSeenGuide) return;

    const launchFirstVisitGuide = () => {
      try {
        if (localStorage.getItem(FIRST_VISIT_GUIDE_KEY)) return;
      } catch {}
      if (document.querySelector(".driver-active")) return;
      startTourRef.current();
    };

    let timerId: number | undefined;
    const scheduleLaunch = () => {
      timerId = window.setTimeout(launchFirstVisitGuide, 550);
    };

    if (document.readyState === "complete") {
      scheduleLaunch();
    } else {
      window.addEventListener("load", scheduleLaunch, { once: true });
    }

    return () => {
      window.removeEventListener("load", scheduleLaunch);
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      if (activeDriverRef.current?.isActive()) {
        isTourUnmountingRef.current = true;
        activeDriverRef.current.destroy();
        isTourUnmountingRef.current = false;
      }
      document.body.classList.remove("cuunhi-tour-step-cards", "cuunhi-tour-step-1");
    };
  }, []);

  return (
    <div className="font-serif min-h-full flex flex-col bg-white text-zinc-900" style={{ fontFamily: "'IM Fell English','Lora',Georgia,'Times New Roman','Noto Serif TC',serif" }}>
      {/* ── CSS Animations & Hover Rules identical to Yilore ── */}
      <style>{`
        @keyframes particle-drift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.55; }
          33% { transform: translate(10px, -15px) scale(1.1); opacity: 0.85; }
          66% { transform: translate(-8px, 10px) scale(0.9); opacity: 0.6; }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
        }
        @keyframes coin-flip {
          0% { transform: translateY(0) rotateY(0); }
          50% { transform: translateY(-70px) rotateY(900deg) scale(1.15); }
          100% { transform: translateY(0) rotateY(1800deg); }
        }
        .flipping {
          animation: coin-flip 0.75s ease-out forwards;
        }
        .destiny-card-item {
          will-change: transform, opacity;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .destiny-card-pull-shell {
          position: relative;
          width: 100%;
          height: 100%;
          /* Mandatory base identity individual transforms to prevent stacking-context shift on hover/press */
          translate: 0px 0px;
          rotate: 0deg;
          scale: 1;
          transform: perspective(900px) rotateX(0deg) rotateY(0deg);
          transform-origin: center 78%;
          will-change: translate, rotate, scale, transform;
          transition:
            translate 360ms cubic-bezier(0.22, 1, 0.36, 1),
            rotate 360ms cubic-bezier(0.22, 1, 0.36, 1),
            scale 360ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 220ms ease-out;
          transition-timing-function:
            linear(0, 0.012 1%, 0.048 2.2%, 0.195 5%, 0.562 11.4%, 0.858 18.2%, 1.012 24.8%, 1.064 31%, 1.055 37.5%, 1.019 46.5%, 0.996 57%, 0.994 68%, 1.001 82%, 1),
            linear(0, 0.012 1%, 0.048 2.2%, 0.195 5%, 0.562 11.4%, 0.858 18.2%, 1.012 24.8%, 1.064 31%, 1.055 37.5%, 1.019 46.5%, 0.996 57%, 0.994 68%, 1.001 82%, 1),
            linear(0, 0.012 1%, 0.048 2.2%, 0.195 5%, 0.562 11.4%, 0.858 18.2%, 1.012 24.8%, 1.064 31%, 1.055 37.5%, 1.019 46.5%, 0.996 57%, 0.994 68%, 1.001 82%, 1),
            ease-out;
        }
        .destiny-card-pull-shell[data-dragging="true"] {
          transition-duration: 0ms, 180ms, 180ms, 120ms;
        }
        .destiny-card-inner {
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
          transform-origin: center center;
          box-shadow: 0 26px 65px rgba(0,0,0,0.28), 0 10px 24px rgba(0,0,0,0.22), 0 0 0 1px rgba(255,255,255,0.12), 0 0 28px rgba(196,150,62,0.16);
        }
        .destiny-card-pull-halo {
          box-shadow:
            0 36px 84px rgba(0,0,0,0.58),
            0 16px 36px rgba(0,0,0,0.38),
            0 0 0 1.5px rgba(243,229,171,0.58),
            0 0 44px rgba(212,175,55,0.48);
          opacity: 0;
          transition: opacity 260ms ease-out;
          will-change: opacity;
        }
        .destiny-card-pull-sheen {
          background:
            radial-gradient(
              220px circle at var(--sheen-x, 50%) var(--sheen-y, 24%),
              rgba(255, 248, 222, 0.28) 0%,
              rgba(230, 211, 163, 0.11) 36%,
              transparent 70%
            ),
            linear-gradient(
              135deg,
              rgba(255, 248, 222, 0.18) 0%,
              transparent 42%,
              rgba(201, 165, 90, 0.12) 100%
            );
          opacity: 0;
          transition: opacity 260ms ease-out;
          mix-blend-mode: screen;
          will-change: opacity;
        }
        .destiny-card-gold-rim {
          transition: border-color 240ms ease-out;
        }
        /* Thiên Bàn Huyền Đàn: hiệu ứng kéo lá bài ra khỏi quạt bài khi lia chuột / nhấn tay / focus */
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pulled"] .destiny-card-pull-shell {
          translate: var(--drag-x, 0px) calc(var(--pull-y, -48px) + var(--drag-y, 0px));
          rotate: var(--fan-counter-rot, 0deg);
          scale: var(--pull-scale, 1.09);
          transform: perspective(900px) rotateX(var(--tilt-x, 2.5deg)) rotateY(var(--tilt-y, 0deg));
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-pull-shell {
          translate: var(--drag-x, 0px) calc(var(--pull-y, -48px) - 10px + var(--drag-y, 0px));
          rotate: var(--fan-counter-rot-press, 0deg);
          scale: var(--press-scale, 1.12);
          transform: perspective(900px) rotateX(var(--tilt-x, 4deg)) rotateY(var(--tilt-y, 0deg));
          transition-duration: 180ms, 220ms, 180ms, 140ms;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-pull-shell[data-dragging="true"] {
          transition-duration: 0ms, 180ms, 160ms, 120ms;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="neighbor"] .destiny-card-pull-shell {
          translate: var(--neighbor-shift-x, 0px) 6px;
          rotate: var(--neighbor-tilt, 0deg);
          scale: 0.97;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="neighbor"] .destiny-card-inner {
          opacity: 0.86;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pulled"] .destiny-card-pull-halo,
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-pull-halo,
        #cards-stage[data-hero-fan="false"] .destiny-card-item:hover .destiny-card-pull-halo {
          opacity: 1;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pulled"] .destiny-card-pull-sheen {
          opacity: 0.85;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-pull-sheen {
          opacity: 1;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pulled"] .destiny-card-gold-rim,
        #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-gold-rim {
          border-color: rgba(243, 229, 171, 0.86) !important;
        }
        /* Bàn Trải Bài Giấy Tuyên Thành (khi cuộn xuống): giữ hiệu ứng nhấc nhẹ gọn gàng */
        #cards-stage[data-hero-fan="false"] .destiny-card-item:hover .destiny-card-pull-shell {
          translate: 0px -12px;
          scale: 1.04;
        }
        #cards-stage[data-hero-fan="false"] .destiny-card-item:active .destiny-card-pull-shell {
          translate: 0px -6px;
          scale: 1.02;
          transition-duration: 110ms;
        }
        /* Vòng chỉ báo focus bàn phím độ tương phản cao (WCAG) */
        .destiny-card-item:focus-visible .destiny-card-inner {
          outline: 2.5px solid #9E2A2B;
          outline-offset: 4px;
        }
        #cards-stage[data-hero-fan="true"] .destiny-card-item:focus-visible .destiny-card-inner {
          outline-color: #F3E5AB;
        }
        @supports not (translate: 0px) {
          #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pulled"] .destiny-card-pull-shell {
            transform: translate3d(0, var(--pull-y, -48px), 0) scale(var(--pull-scale, 1.09));
          }
          #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-pull-shell {
            transform: translate3d(0, calc(var(--pull-y, -48px) - 10px), 0) scale(var(--press-scale, 1.12));
          }
          #cards-stage[data-hero-fan="false"] .destiny-card-item:hover .destiny-card-pull-shell {
            transform: translate3d(0, -12px, 0) scale(1.04);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .destiny-card-pull-shell {
            transition: opacity 150ms ease-out;
          }
          #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pulled"] .destiny-card-pull-shell,
          #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="pressed"] .destiny-card-pull-shell {
            translate: 0px -12px;
            rotate: 0deg;
            scale: 1.02;
            transform: none;
          }
          #cards-stage[data-hero-fan="true"] .destiny-card-item[data-hero-state="neighbor"] .destiny-card-pull-shell {
            translate: 0px 0px;
            rotate: 0deg;
            scale: 1;
          }
        }
        @keyframes ritual-wiggle {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-ritual-wiggle {
          animation: ritual-wiggle 0.3s ease-in-out;
        }
        /* ── Cửu Nhị Driver.js Custom Theme (Kính Mờ Thủy Tinh Hoàng Kim · Đồng Bộ Trang Chủ) ── */
        body.cuunhi-tour-step-cards #cards-stack-layer {
          z-index: 10001 !important;
        }
        body.cuunhi-tour-step-cards .driver-popover.cuunhi-driver-popover {
          top: auto !important;
          bottom: 18px !important;
          right: 18px !important;
          left: auto !important;
          transform: none !important;
        }
        body.cuunhi-tour-step-cards .driver-popover.cuunhi-driver-popover .driver-popover-arrow {
          display: none !important;
        }
        @media (max-width: 640px) {
          body.cuunhi-tour-step-cards .driver-popover.cuunhi-driver-popover {
            left: 50% !important;
            right: auto !important;
            bottom: 14px !important;
            transform: translateX(-50%) !important;
          }
        }
        @keyframes cuunhi-target-pulse {
          0%, 100% {
            box-shadow: 0 0 0 1.5px rgba(243, 229, 171, 0.85), 0 0 18px rgba(212, 175, 55, 0.55), inset 0 0 10px rgba(212, 175, 55, 0.25);
          }
          50% {
            box-shadow: 0 0 0 3px #FFF4CC, 0 0 28px rgba(243, 229, 171, 0.85), inset 0 0 14px rgba(212, 175, 55, 0.42);
          }
        }
        body.cuunhi-tour-step-1 #btn-hero-start-divination,
        body.cuunhi-tour-step-1 #btn-hero-mobile-start-divination {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0%, rgba(212, 175, 55, 0.28) 100%) !important;
          border: 1.5px solid #F3E5AB !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
          animation: cuunhi-target-pulse 1.8s ease-in-out infinite !important;
        }
        body.cuunhi-tour-step-1 #btn-hero-start-divination::after,
        body.cuunhi-tour-step-1 #btn-hero-mobile-start-divination::after {
          content: "${isEn ? "👆 Start Divination Here" : "👆 Nút Bốc Quẻ ở đây"}";
          position: absolute;
          top: -28px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(22, 18, 13, 0.72);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(243, 229, 171, 0.65);
          color: #FFF4CC;
          font-family: ui-sans-serif, system-ui, sans-serif;
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 999px;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
          pointer-events: none;
          z-index: 60;
        }
        .driver-popover.cuunhi-driver-popover {
          background: linear-gradient(150deg, rgba(22, 17, 11, 0.94) 0%, rgba(12, 10, 7, 0.97) 100%) !important;
          backdrop-filter: blur(20px) saturate(165%) !important;
          -webkit-backdrop-filter: blur(20px) saturate(165%) !important;
          color: #FAF6EE !important;
          border: 1px solid rgba(230, 211, 163, 0.65) !important;
          border-radius: 18px !important;
          padding: 13px 15px !important;
          max-width: min(358px, 90vw) !important;
          max-height: min(78vh, 480px) !important;
          overflow-y: auto !important;
          box-shadow: 0 20px 44px rgba(0, 0, 0, 0.65), 0 0 26px rgba(212, 175, 55, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
        }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .driver-popover.cuunhi-driver-popover {
            background: rgba(20, 17, 13, 0.88) !important;
          }
        }
        @media (prefers-reduced-transparency: reduce) {
          .driver-popover.cuunhi-driver-popover {
            background: rgba(20, 17, 13, 0.92) !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
          }
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-title {
          font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif !important;
          font-size: 14px !important;
          font-weight: 700 !important;
          line-height: 1.3 !important;
          color: #F3E5AB !important;
          padding-right: 22px !important;
          margin-bottom: 8px !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.14) !important;
          padding-bottom: 6px !important;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35) !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-description {
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
          font-size: 12px !important;
          line-height: 1.48 !important;
          color: #F5EFE3 !important;
          margin-bottom: 2px !important;
        }
        .cuunhi-guide-body {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .cuunhi-guide-loc {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 5px 8px;
          border-radius: 9px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(243, 229, 171, 0.32);
          font-size: 11.5px;
          line-height: 1.38;
          color: #FFF8E6;
        }
        .cuunhi-guide-loc-badge {
          flex-shrink: 0;
          background: rgba(212, 175, 55, 0.28);
          border: 1px solid rgba(243, 229, 171, 0.6);
          color: #FFF4CC;
          font-size: 9.5px;
          font-weight: 800;
          padding: 1.5px 5.5px;
          border-radius: 999px;
          letter-spacing: 0.04em;
        }
        .cuunhi-guide-card {
          background: rgba(255, 255, 255, 0.065);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 11px;
          padding: 7px 9px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .cuunhi-guide-row {
          display: flex;
          align-items: flex-start;
          gap: 6px;
          font-size: 11.6px;
          line-height: 1.42;
          color: #F4EDE0;
        }
        .cuunhi-guide-pill {
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          padding: 1.5px 6.5px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.28);
          color: #FFFFFF;
          font-size: 10.5px;
          font-weight: 700;
          white-space: nowrap;
          margin-top: 1px;
        }
        .cuunhi-guide-pill-gold {
          background: rgba(212, 175, 55, 0.22);
          border-color: rgba(243, 229, 171, 0.55);
          color: #FFF2C2;
        }
        .cuunhi-guide-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.12);
          margin: 1px 0;
        }
        .cuunhi-guide-card-desc {
          font-size: 11.8px;
          line-height: 1.46;
          color: #F4EDE0;
        }
        .cuunhi-gold-tag {
          display: inline-block;
          padding: 0px 5px;
          border-radius: 999px;
          background: rgba(212, 175, 55, 0.22);
          border: 1px solid rgba(243, 229, 171, 0.5);
          color: #FFF2C2;
          font-weight: 700;
          font-size: 10.5px;
        }
        .cuunhi-guide-action-btn {
          margin-top: 1px;
          width: 100%;
          padding: 6.5px 10px;
          border-radius: 10px;
          background: linear-gradient(135deg, rgba(243, 229, 171, 0.92) 0%, rgba(212, 175, 55, 0.92) 100%);
          color: #16110B;
          font-weight: 800;
          font-size: 11.8px;
          border: 1px solid rgba(255, 255, 255, 0.65);
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(212, 175, 55, 0.25);
          transition: all 0.15s ease;
          text-align: center;
        }
        .cuunhi-guide-action-btn:hover {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-progress-text {
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 0.04em !important;
          color: #F3E5AB !important;
          opacity: 0.85 !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-close-btn {
          color: rgba(243, 229, 171, 0.75) !important;
          font-size: 18px !important;
          top: 9px !important;
          right: 10px !important;
          transition: color 0.15s ease !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-close-btn:hover {
          color: #FFFFFF !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-footer {
          margin-top: 9px !important;
          padding-top: 7px !important;
          border-top: 1px solid rgba(255, 255, 255, 0.14) !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-prev-btn {
          background: rgba(255, 255, 255, 0.1) !important;
          backdrop-filter: blur(8px) !important;
          color: #F5EFE3 !important;
          border: 1px solid rgba(255, 255, 255, 0.28) !important;
          border-radius: 999px !important;
          padding: 4.5px 11px !important;
          font-size: 11.5px !important;
          font-weight: 600 !important;
          text-shadow: none !important;
          transition: all 0.15s ease !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-prev-btn:hover {
          background: rgba(255, 255, 255, 0.18) !important;
          color: #FFFFFF !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-next-btn {
          background: linear-gradient(135deg, rgba(212, 175, 55, 0.88) 0%, rgba(170, 124, 17, 0.92) 100%) !important;
          color: #16110B !important;
          border: 1px solid #F3E5AB !important;
          border-radius: 999px !important;
          padding: 4.5px 13px !important;
          font-size: 11.5px !important;
          font-weight: 700 !important;
          text-shadow: none !important;
          box-shadow: 0 3px 10px rgba(212, 175, 55, 0.28) !important;
          transition: all 0.15s ease !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-next-btn:hover {
          filter: brightness(1.08) !important;
          transform: translateY(-1px) !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-arrow-side-left.driver-popover-arrow {
          border-left-color: rgba(22, 17, 11, 0.95) !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-arrow-side-right.driver-popover-arrow {
          border-right-color: rgba(22, 17, 11, 0.95) !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-arrow-side-top.driver-popover-arrow {
          border-top-color: rgba(22, 17, 11, 0.95) !important;
        }
        .driver-popover.cuunhi-driver-popover .driver-popover-arrow-side-bottom.driver-popover-arrow {
          border-bottom-color: rgba(22, 17, 11, 0.95) !important;
        }
      `}</style>

      {/* ══════════════════════════════════════════════════════════════════
          1. ADAPTIVE LIQUID-GLASS STICKY HEADER (Sơn Mài Kính Lỏng ⇄ Giấy Tuyên Thành)
          ══════════════════════════════════════════════════════════════════ */}
      <header
        className={`sticky top-0 z-[110] flex h-16 shrink-0 items-center justify-between gap-2 border-b px-3 backdrop-blur-xl transition-colors duration-500 sm:px-6 ${
          isHeaderOverDarkHero
            ? "border-[#C9A55A]/22 bg-[#0B0A08]/68 text-[#F2EBDD] shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
            : "border-[#C4963E]/35 bg-[#FAF7F0]/94 text-[#1C1813] shadow-[0_4px_18px_rgba(28,22,14,0.06)]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <a
            className={`flex min-w-0 items-center gap-2 font-semibold sm:gap-3 cursor-pointer no-underline transition-colors ${
              isHeaderOverDarkHero ? "text-[#F2EBDD]" : "text-[#1C1813]"
            }`}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            {/* Logo Cửu Nhị */}
            <span className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-xl sm:rounded-2xl bg-zinc-950 flex items-center justify-center border border-[#C9A55A]/55 shadow-sm">
              <BrandMark size={30} title={t("Cửu Nhị", "Cuu Nhi")} />
            </span>
            <span
              className={`min-w-0 truncate font-serif text-[13px] font-bold sm:text-base lg:text-lg ${
                isHeaderOverDarkHero ? "text-[#F2EBDD]" : "text-[#1C1813]"
              }`}
            >
              <span className="hidden xs:inline sm:inline">{t("I Ching Tarot · Cửu Nhị", "I Ching Tarot · Cuu Nhi")}</span>
              <span className="xs:hidden sm:hidden">{t("Cửu Nhị", "Cuu Nhi")}</span>
            </span>
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Nút chuyển đổi nhanh VI / EN ngay trên Sticky Header */}
          <div
            role="group"
            aria-label={t("Chọn ngôn ngữ", "Select language")}
            className={`inline-flex items-center rounded-full border p-0.5 transition-colors ${
              isHeaderOverDarkHero
                ? "border-[#C9A55A]/35 bg-[#16120D]/80"
                : "border-[#C4963E]/55 bg-[#FDFBF7] shadow-xs"
            }`}
          >
            <button
              type="button"
              id="btn-landing-lang-vi"
              onClick={() => setLang("vi")}
              aria-pressed={lang === "vi"}
              className={`min-h-[26px] min-w-[28px] sm:min-h-[28px] sm:min-w-[32px] px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] font-serif font-bold transition cursor-pointer ${
                lang === "vi"
                  ? isHeaderOverDarkHero
                    ? "bg-[#E6D3A3] text-[#0B0A08] shadow-2xs"
                    : "bg-[#1C1610] text-[#F3E5AB] shadow-2xs"
                  : isHeaderOverDarkHero
                  ? "text-[#CFC4B0] hover:text-[#F2EBDD]"
                  : "text-[#5C4A32] hover:text-[#1C1610]"
              }`}
              title="Tiếng Việt"
            >
              VI
            </button>
            <button
              type="button"
              id="btn-landing-lang-en"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`min-h-[26px] min-w-[28px] sm:min-h-[28px] sm:min-w-[32px] px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] font-serif font-bold transition cursor-pointer ${
                lang === "en"
                  ? isHeaderOverDarkHero
                    ? "bg-[#E6D3A3] text-[#0B0A08] shadow-2xs"
                    : "bg-[#1C1610] text-[#F3E5AB] shadow-2xs"
                  : isHeaderOverDarkHero
                  ? "text-[#CFC4B0] hover:text-[#F2EBDD]"
                  : "text-[#5C4A32] hover:text-[#1C1610]"
              }`}
              title="English"
            >
              EN
            </button>
          </div>

          {/* Nút mở lại Hướng dẫn ban đầu ngay trên thanh đầu trang */}
          <button
            type="button"
            id="btn-header-guide-tour"
            onClick={handleStartUserGuideTour}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition px-2.5 sm:px-3 py-1.5 rounded-full border cursor-pointer active:scale-95 ${
              isHeaderOverDarkHero
                ? "text-[#EFE2C0] hover:text-white bg-[#16120D]/75 hover:bg-[#241F19] border-[#C9A55A]/35 hover:border-[#D6B97A]/75"
                : "text-[#1C1813] hover:text-amber-950 bg-[#FDFBF7] hover:bg-amber-50 border-[#C4963E]/55 hover:border-amber-500 shadow-xs"
            }`}
            title={t("Xem hướng dẫn ban đầu 4 bước sử dụng trang web", "Replay the 4-step initial onboarding guide")}
          >
            <Compass className={`w-3.5 h-3.5 ${isHeaderOverDarkHero ? "text-[#D6B97A]" : "text-amber-700"}`} aria-hidden="true" />
            <span className="hidden md:inline">{t("Hướng dẫn", "Guide")}</span>
          </button>

          {/* Nút chụp hình thẻ bài */}
          <button
            type="button"
            id="btn-capture-cards-snapshot"
            onClick={handleCaptureCardsSnapshot}
            disabled={isCapturingSnapshot}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition px-2.5 sm:px-3 py-1.5 rounded-full border cursor-pointer active:scale-95 disabled:opacity-60 ${
              isHeaderOverDarkHero
                ? "text-[#EFE2C0] hover:text-white bg-[#16120D]/75 hover:bg-[#241F19] border-[#C9A55A]/35 hover:border-[#D6B97A]/75"
                : "text-[#1C1813] hover:text-amber-950 bg-[#FDFBF7] hover:bg-amber-50 border-[#C4963E]/55 hover:border-amber-500 shadow-xs"
            }`}
            title={t("Tự động căn chụp đầy đủ toàn bộ thẻ bài đang trải", "Capture a crisp PNG snapshot of the entire spread")}
          >
            {isCapturingSnapshot ? (
              <>
                <span className="inline-block animate-spin text-sm">⏳</span>
                <span className="hidden sm:inline">{t("Đang chụp...", "Capturing...")}</span>
              </>
            ) : (
              <>
                <Camera className={`w-3.5 h-3.5 ${isHeaderOverDarkHero ? "text-[#D6B97A]" : "text-amber-700"}`} />
                <span className="hidden sm:inline">{t("Chụp hình thẻ bài", "Capture Spread")}</span>
                <span className="sm:hidden">{t("Chụp", "Snap")}</span>
              </>
            )}
          </button>

          {/* Nút Đăng ký / Đăng nhập mở khóa Full Quẻ Trận */}
          {currentUser ? (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEnterApp("yilore")}
                className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-[#F3E5AB] px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-b from-[#2A2118] to-[#1C1610] border border-[#D4AF37]/80 hover:brightness-110 transition cursor-pointer shadow-xs"
                title={t("Thành viên đã mở khóa Full Quẻ Trận · Bấm để mở Sổ Tay Cửu Nhị", "Open your Cuu Nhi Workspace")}
              >
                <User aria-hidden="true" className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="max-w-[72px] sm:max-w-[96px] truncate">{currentUser.name}</span>
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className={`inline-flex items-center justify-center text-[11px] font-semibold px-2 py-1.5 rounded-full transition cursor-pointer ${
                    isHeaderOverDarkHero
                      ? "text-[#CFC4B0] hover:text-[#F2EBDD] hover:bg-white/10"
                      : "text-[#6E5D47] hover:text-[#9E2A2B] hover:bg-[#EFE6D5]"
                  }`}
                  title={t("Đăng xuất tài khoản", "Sign out")}
                >
                  {t("Thoát", "Sign Out")}
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              id="btn-header-auth-unlock"
              onClick={() => onOpenAuthModal?.("register")}
              className={`inline-flex items-center gap-1.5 text-xs font-serif font-bold px-2.5 sm:px-3.5 py-1.5 rounded-full border transition cursor-pointer active:scale-95 ${
                isHeaderOverDarkHero
                  ? "text-[#0B0A08] bg-gradient-to-b from-[#EFE2C0] to-[#C9A55A] border-[#F3E5AB]/70 hover:brightness-110 shadow-[0_4px_16px_rgba(201,165,90,0.28)]"
                  : "text-[#F3E5AB] bg-gradient-to-b from-[#2A2118] to-[#1C1610] border-[#D4AF37]/80 hover:brightness-110 shadow-xs"
              }`}
              title={t("Đăng ký hoặc đăng nhập thành viên để mở khóa Full Quẻ Trận", "Sign in or register for full access")}
            >
              <User aria-hidden="true" className={`w-3.5 h-3.5 ${isHeaderOverDarkHero ? "text-[#0B0A08]" : "text-[#D4AF37]"}`} />
              <span className="hidden sm:inline">{t("Đăng ký / Đăng nhập", "Sign In / Join")}</span>
              <span className="sm:hidden">{t("Đăng nhập", "Sign In")}</span>
            </button>
          )}
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════════
          2. HERO SECTION – THIÊN BÀN HUYỀN ĐÀN & KHỞI NIỆM NHANH (IMPERIAL LIQUID GLASS)
          ══════════════════════════════════════════════════════════════════ */}
      <div id="landing-scroll" className="relative isolate z-10 -mt-16 w-full">
        {(() => {
          const defaultFeaturedCard =
            cards[(mode === "khong_minh" || mode === "ngu_che") && cards[2] ? 2 : cards.length - 1] || cards[0];
          const isPreviewingPulledCard = isHeroFanActive && heroPulledIdx !== null && Boolean(cards[heroPulledIdx]);
          const featuredCard = isPreviewingPulledCard ? cards[heroPulledIdx!] : defaultFeaturedCard;
          const featuredDisp = featuredCard ? getCardDisplay(featuredCard) : null;
          return (
        <section
          ref={heroSectionRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          aria-label={t("Màn Hình Chính", "Hero Sanctuary")}
          className="relative isolate z-20 flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden pt-16"
        >
          {/* Lớp 0: Nền ảnh hero-frame (LCP priority) */}
          <div className="pointer-events-none absolute inset-0 z-0">
            <img
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover scale-[1.02]"
              src="/assets/hero-frame.webp"
            />
          </div>

          {/* Lớp 1: Scrim sơn mài đen đa hướng (oklab interpolation) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                "linear-gradient(112deg var(--in-oklab), rgba(11,10,8,0.94) 0%, rgba(18,15,11,0.78) 48%, rgba(11,10,8,0.88) 100%)",
            }}
          />

          {/* Lớp 2: Khí vân 2800K thở chậm (GPU transform/opacity) */}
          <div aria-hidden="true" className="cuunhi-hero-aurora pointer-events-none absolute -inset-12 z-[2]" />

          {/* Lớp 3: Ánh vàng phản chiếu theo con trỏ chuột */}
          <div aria-hidden="true" className="cuunhi-hero-spotlight pointer-events-none absolute inset-0 z-[3]" />

          {/* Lớp 4: Hạt nhiễu giấy lụa chống banding */}
          <div aria-hidden="true" className="cuunhi-hero-grain pointer-events-none absolute inset-0 z-[4]" />

          {/* Lớp 5: Tia bụi trầm vàng lơ lửng */}
          <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden opacity-65">
            {PARTICLES.slice(0, 12).map((p, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-[#EFE2C0] motion-reduce:animate-none"
                style={{
                  left: p.left,
                  top: p.top,
                  width: `${Math.max(1.5, p.size * 0.78)}px`,
                  height: `${Math.max(1.5, p.size * 0.78)}px`,
                  filter: "blur(0.4px)",
                  animation: `particle-drift ${p.dur}s ${p.delay}s ease-in-out infinite`,
                }}
              />
            ))}
          </div>

          {/* Nội dung chính 2 cột: Trái (Biên Tập & Hương Án Khởi Niệm) · Phải (Thiên Bàn Huyền Đàn) */}
          <div className="relative z-[50] mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-12 lg:px-12 lg:py-8">
            {/* ── CỘT TRÁI: MASTHEAD HOÀNG KIM + ẤN TRIỆN CHU SA + HƯƠNG ÁN KHỞI NIỆM ── */}
            <div className="flex flex-col items-start text-left">
              {/* Eyebrow tinh tế */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C9A55A]/35 bg-[#16120D]/80 px-3.5 py-1.5 text-[11px] font-sans font-medium uppercase tracking-[0.18em] text-[#E6D3A3] shadow-[inset_0_1px_0_rgba(239,226,192,0.18)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D6B97A]" aria-hidden="true" />
                <span>
                  {t(
                    "64 Quẻ Chu Dịch · 12 Trận Pháp · Khổng Minh · Đoán Dịch Tinh Túy",
                    "64 Hexagrams · 12 Spreads · Zhuge Liang · Essence of Changes"
                  )}
                </span>
              </div>

              {/* Tiêu đề chữ nhũ vàng + Ấn triện son chu sa 玖貳 */}
              <div className="flex items-start gap-3.5 sm:gap-4">
                <h1 className="cuunhi-gilded-title font-display text-[2.85rem] font-semibold leading-[1.02] tracking-[-0.01em] text-balance sm:text-6xl lg:text-[4.5rem]">
                  I Ching Tarot
                </h1>
                <span
                  aria-hidden="true"
                  className="cuunhi-cinnabar-seal mt-1.5 inline-flex h-10 w-10 shrink-0 -rotate-3 flex-col items-center justify-center rounded-[5px] font-serif text-[13px] font-bold leading-[1.05] text-[#FFF4DC] select-none sm:mt-2.5 sm:h-11 sm:w-11 sm:text-sm"
                  title="Ấn Cửu Nhị"
                >
                  <span>玖</span>
                  <span>貳</span>
                </span>
              </div>

              {/* Đường chỉ vàng mảnh ngăn cách biên tập */}
              <div className="mt-3.5 mb-3 flex items-center gap-2.5" aria-hidden="true">
                <span className="h-px w-12 bg-gradient-to-r from-[#C9A55A] to-transparent" />
                <span className="text-[10px] text-[#D6B97A]">✦</span>
                <span className="h-px w-24 bg-gradient-to-r from-[#C9A55A]/60 to-transparent" />
              </div>

              <p className="max-w-xl font-serif text-lg italic leading-relaxed text-[#EFE2C0] text-balance sm:text-[1.6rem]">
                {t("Bốc bài Kinh Dịch, Tinh hoa Phương Đông", "I Ching Card Divination, Timeless Eastern Wisdom")}
              </p>

              <p className="mt-2.5 max-w-xl font-sans text-sm leading-relaxed text-[#CFC4B0]/90 text-pretty sm:text-[15px]">
                {t(
                  "Gửi gắm câu hỏi đang trăn trở ngay tại đây và khởi quẻ tức thì — Tiểu Long Cửu Nhị sẽ soi chiếu thời thế từ 64 Quẻ và 384 Hào Chu Dịch.",
                  "Enter the crossroads on your mind here and draw immediately — Little Dragon Cuu Nhi illuminates your timing through 64 Hexagrams and 384 Moving Lines."
                )}
              </p>

              {/* Thanh Hương Án Tâm Niệm 4 Bước — Kính Lỏng Sơn Mài + Nút Vàng Ròng */}
              <div
                id="huong-an-khoi-niem"
                className={`cuunhi-obsidian-glass mt-5 w-full max-w-xl scroll-mt-24 rounded-2xl p-3.5 sm:p-4 transition-all duration-300 focus-within:-translate-y-0.5 ${
                  isHuongAnHighlighted
                    ? "ring-2 ring-[#E6D3A3] shadow-[0_0_36px_rgba(212,175,55,0.5)]"
                    : ""
                }`}
              >
                <div className="relative z-10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-serif font-bold tracking-wide text-[#EFE2C0]">
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] font-serif text-[11px] font-bold transition-colors ${
                          userIntentQuestion.trim().length > 0
                            ? "bg-[#A33A2A] text-[#FFF4DC] border border-[#E6D3A3]/60 shadow-[0_0_12px_rgba(163,58,42,0.55)]"
                            : "bg-[#241F19] text-[#C9A55A] border border-[#C9A55A]/35"
                        }`}
                      >
                        {isEn ? "✦" : "印"}
                      </span>
                      <span>
                        {t(
                          "Hương Án Tâm Niệm · Câu Hỏi Khởi Niệm",
                          "Incense Altar of Intent · Your Divination Question"
                        )}
                      </span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleToggleVoiceQuestion}
                        disabled={isTranscribingVoiceQ}
                        className={`inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-sans font-medium transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3] ${
                          isTranscribingVoiceQ
                            ? "border-amber-400/70 bg-amber-950/70 text-amber-200 cursor-wait"
                            : isRecordingVoiceQ
                            ? "border-[#E6D3A3] bg-[#9E2A2B] text-[#FFF8E7] animate-pulse"
                            : "border-[#C9A55A]/35 bg-[#1B1610] text-[#EFE2C0] hover:border-[#E6D3A3]/70 hover:text-white"
                        }`}
                        title={t(
                          "Bấm vào ô số 1, 2, 3 hoặc 4 rồi nhấn nút này để đọc bằng giọng nói tiếng Việt",
                          "Select field 1, 2, 3, or 4 then tap to dictate by voice"
                        )}
                      >
                        <span aria-hidden="true">
                          {isTranscribingVoiceQ ? "⏳" : isRecordingVoiceQ ? "🔴" : "🎙️"}
                        </span>
                        <span>
                          {isTranscribingVoiceQ
                            ? t("Đang dịch...", "Transcribing...")
                            : isRecordingVoiceQ
                            ? t(
                                `Đang nghe (${formatSecondsMMSS(voiceRecordSec)})`,
                                `Listening (${formatSecondsMMSS(voiceRecordSec)})`
                              )
                            : t("Nói vào ô đang chọn", "Speak")}
                        </span>
                      </button>

                      {userIntentQuestion.trim().length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleQuestionChange("")}
                          aria-label={t("Xóa tất cả", "Clear all")}
                          className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border border-[#C9A55A]/30 bg-[#1B1610] px-2.5 py-1 text-[11px] font-sans text-[#CFC4B0] transition hover:border-[#E6D3A3]/60 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                          <span>{t("Xóa tất cả", "Clear")}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <StructuredQuestionFields
                    value={userIntentQuestion}
                    onChange={handleQuestionChange}
                    isEn={isEn}
                    variant="obsidian-hero"
                    firstInputId="user-intent-question-input"
                    showSamples={true}
                    showHeaderBadge={true}
                    onActiveFieldChange={(f) => {
                      activeQuestionFieldRef.current = f;
                    }}
                    onEnterSubmit={() => handleStartDivinationOrShuffle(false)}
                  />

                  {/* CỤM CHỌN 12 TRẬN PHÁP & NÚT RANDOM NGAY TẠI HƯƠNG ÁN HERO */}
                  <SpreadSelectorToolbar
                    idPrefix="hero-spread-mode"
                    containerId="hero-spread-selector-toolbar"
                    variant="obsidian-hero"
                    isEn={isEn}
                    hasActiveSpread={hasActiveSpread}
                    activeMode={mode}
                    spreadChoice={spreadChoice}
                    ritualStage={ritualStage}
                    isRandomRolling={isRandomRolling}
                    ariaControls="destiny-cards"
                    onSelectSpread={(spMode) => handleSelectSpreadOption(spMode, false)}
                    onSelectRandom={() => handleSelectRandomOption(false)}
                  />
                  <p role="status" className="sr-only">
                    {spreadLiveStatus}
                  </p>

                  {/* NGHI THỨC 3 LẦN NHẤN: LẦN 1 KÍNH THIÊN -> LẦN 2 KÍNH ĐỊA -> LẦN 3 KÍNH NHÂN */}
                  <div className="border-t border-[#C9A55A]/22 pt-3">
                    {ritualStage < 3 ? (
                      <button
                        type="button"
                        id="btn-hero-start-divination"
                        onClick={() => handleStartDivinationOrShuffle(false)}
                        className="cuunhi-gold-ingot-cta inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 font-serif text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#E6D3A3] sm:text-[15px]"
                      >
                        <span className="relative z-10 text-base leading-none" aria-hidden="true">
                          ☯
                        </span>
                        <span className="relative z-10">
                          {ritualStage === 0
                            ? t("Bắt Đầu Bốc Quẻ (Lần 1 · Kính Thiên)", "Start Divination (Tap 1 · Heaven)")
                            : ritualStage === 1
                            ? t("Bắt Đầu Bốc Quẻ (Lần 2 · Kính Địa)", "Start Divination (Tap 2 · Earth)")
                            : t("Bắt Đầu Bốc Quẻ (Lần 3 · Kính Nhân)", "Start Divination (Tap 3 · Human)")}
                        </span>
                      </button>
                    ) : (
                      /* SAU LẦN NHẤN 3 (KÍNH NHÂN): MỞ RA NÚT CHÉP TOÀN BỘ QUẺ BÀI & CÂU HỎI CHO AI */
                      <div className="space-y-2">
                        <button
                          type="button"
                          id="btn-hero-start-divination"
                          onClick={handleCopyCardsForAI}
                          className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 font-serif text-sm font-bold transition active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3] sm:text-[15px] ${
                            copiedAI
                              ? "border border-emerald-300 bg-emerald-700 text-white shadow-lg"
                              : "cuunhi-gold-ingot-cta"
                          }`}
                        >
                          <span className="relative z-10 text-base leading-none" aria-hidden="true">
                            {copiedAI ? "✓" : "⚡"}
                          </span>
                          <span className="relative z-10">
                            {copiedAI
                              ? t("Đã Sao Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI!", "Copied Full Spread & Question for AI!")
                              : t("Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI", "Copy Full Reading & Question for AI")}
                          </span>
                        </button>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              const sec = document.getElementById("destiny-cards");
                              if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-serif font-semibold text-[#E6D3A3] hover:text-[#FFF4DC] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                          >
                            <span>↓ {t("Xem Bàn Trải Bài Rộng Bên Dưới", "View Full Spread Below")}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleResetThreeStepRitual}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C9A55A]/35 bg-[#19140E] px-2.5 py-1 text-[11px] font-sans font-medium text-[#CFC4B0] hover:border-[#E6D3A3]/70 hover:text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                          >
                            <RefreshCw className="h-3 w-3 text-[#D6B97A]" aria-hidden="true" />
                            <span>{t("Bốc Quẻ Khác", "New Draw")}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Dải liên kết phụ tinh gọn */}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-[#C9A55A]/15 pt-5 text-xs font-sans font-medium text-[#CFC4B0]">
                <span className="sr-only" role="status">
                  {contactCopyLiveMsg}
                </span>

                <button
                  type="button"
                  onClick={handleStartUserGuideTour}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md py-1 text-[#EFE2C0] transition hover:text-[#E6D3A3] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#E6D3A3]"
                  title={t(
                    "Khởi chạy hướng dẫn sử dụng ban đầu 4 bước",
                    "Launch the 4-step initial onboarding walkthrough"
                  )}
                >
                  <Compass className="h-4 w-4 text-[#C9A55A]" aria-hidden="true" />
                  <span>{t("Hướng Dẫn Sử Dụng", "Interactive Guide")}</span>
                </button>

                <a
                  href={CONTACT_LINKS.zaloLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md py-1 text-[#EFE2C0] no-underline transition hover:text-[#E6D3A3] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#E6D3A3]"
                  title={t("Liên hệ Zalo tư vấn trực tiếp: 090 285 3305", "Direct consultation via Zalo: +84 90 285 3305")}
                >
                  <MessageCircle className="h-4 w-4 text-[#C9A55A]" aria-hidden="true" />
                  <span>{t("Liên Hệ Zalo", "Zalo Consultation")}</span>
                </a>

                <a
                  href={CONTACT_LINKS.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md py-1 text-[#EFE2C0] no-underline transition hover:text-emerald-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#E6D3A3]"
                  title={t(
                    "Nhắn tin trực tiếp qua WhatsApp: +84 386890390",
                    "Chat directly on WhatsApp: +84 386890390"
                  )}
                >
                  <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
                  <span>{`WhatsApp: ${CONTACT_LINKS.whatsappPhone}`}</span>
                </a>

                <a
                  href={CONTACT_LINKS.paypalSendLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handlePayPalLinkClick("hero-paypal")}
                  className="inline-flex items-center gap-1.5 rounded-md py-1 text-[#EFE2C0] no-underline transition hover:text-sky-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#E6D3A3]"
                  title={t(
                    "Mở PayPal & sao chép tài khoản thedat.hk@gmail.com",
                    "Open PayPal & copy thedat.hk@gmail.com"
                  )}
                >
                  {getContactCopyStatus("hero-paypal") === "copied" ? (
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <PayPalIcon className="h-3.5 w-3.5 text-sky-400" />
                  )}
                  <span>
                    {getContactCopyStatus("hero-paypal") === "copied"
                      ? t("Đã chép PayPal!", "PayPal Copied!")
                      : `PayPal: ${CONTACT_LINKS.paypalEmail}`}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    if (onOpenDonateModal) onOpenDonateModal();
                    else window.dispatchEvent(new CustomEvent("open-donate-modal"));
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md py-1 text-[#EFE2C0] transition hover:text-[#E6D3A3] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#E6D3A3]"
                  title={t("Quét mã QR / PayPal donate ủng hộ dự án Cửu Nhị", "Support the Cuu Nhi I Ching project via QR or PayPal")}
                >
                  <Heart className="h-4 w-4 text-[#C25A44]" aria-hidden="true" />
                  <span>{t("Donate Ủng Hộ Dự Án", "Support Project")}</span>
                  <QrCode className="h-3.5 w-3.5 text-[#C9A55A]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ── CỘT PHẢI: THIÊN BÀN HUYỀN ĐÀN (CELESTIAL ASTROLABE SHRINE) ── */}
            <div
              id="thien-ban-huyen-dan"
              ref={altarCardRef}
              className="cuunhi-obsidian-glass relative flex min-h-[470px] w-full flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6 lg:min-h-[560px]"
            >
              {/* Lớp ánh sáng phản chiếu con trỏ trên mặt kính đền thờ */}
              <div aria-hidden="true" className="cuunhi-altar-sheen pointer-events-none absolute inset-0 z-0" />

              {/* 4 Góc đồng cổ (Ming Brass Corner Joinery) */}
              <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 z-10 h-4 w-4 border-t-[1.5px] border-l-[1.5px] border-[#D6B97A]/70" />
              <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 z-10 h-4 w-4 border-t-[1.5px] border-r-[1.5px] border-[#D6B97A]/70" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-10 h-4 w-4 border-b-[1.5px] border-l-[1.5px] border-[#D6B97A]/70" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-10 h-4 w-4 border-b-[1.5px] border-r-[1.5px] border-[#D6B97A]/70" />

              {/* Thanh đầu Thiên Bàn + nút Tạm dừng / Khởi Quẻ / Đổi Quẻ */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A55A]/18 pb-3">
                <span className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#E6D3A3]">
                  <BrandMark size={20} title={t("Cửu Nhị", "Cuu Nhi")} />
                  <span>{t("Thiên Bàn Huyền Đàn", "Celestial Oracle Stage")}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  {!hasActiveSpread ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsOrbitPaused((p) => !p)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C9A55A]/30 bg-[#1A1612]/80 px-2.5 py-1 text-[11px] font-sans font-medium text-[#CFC4B0] transition hover:border-[#E6D3A3]/75 hover:text-[#FFF4DC] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                        title={
                          isOrbitPaused
                            ? t("Tiếp tục xoay vòng 64 lá bài trên Thiên Bàn", "Resume revolving 64-card wheel")
                            : t("Tạm dừng vòng xoay 64 lá bài để soi từng lá", "Pause revolving 64-card wheel")
                        }
                      >
                        {isOrbitPaused ? (
                          <Play className="h-3 w-3 text-[#D6B97A]" aria-hidden="true" />
                        ) : (
                          <Pause className="h-3 w-3 text-[#D6B97A]" aria-hidden="true" />
                        )}
                        <span>
                          {isOrbitPaused
                            ? t("Xoay tiếp", "Spin")
                            : t("Tạm dừng", "Pause")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartDivinationOrShuffle(false)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6D3A3]/60 bg-[#241C13]/90 px-3 py-1 text-[11px] font-sans font-semibold text-[#FFF4DC] transition hover:border-[#FFF4DC] hover:bg-[#2F2418] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                        title={t("Thực hiện từng bước Kính Thiên -> Kính Địa -> Kính Nhân", "Advance 3-step ritual: Heaven -> Earth -> Human")}
                      >
                        <Sparkles className="h-3 w-3 text-[#E6D3A3]" aria-hidden="true" />
                        <span>
                          {ritualStage === 0
                            ? t("Lần 1 · Kính Thiên", "Tap 1 · Heaven")
                            : t("Lần 2 · Kính Địa", "Tap 2 · Earth")}
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleResetThreeStepRitual}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C9A55A]/30 bg-[#1A1612]/80 px-2.5 py-1 text-[11px] font-sans font-medium text-[#CFC4B0] transition hover:border-[#E6D3A3]/75 hover:text-[#FFF4DC] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                        title={t("Đưa các bộ bài trở lại xoay vòng và làm lại từ Lần 1 (Kính Thiên)", "Return to revolving decks and restart from Step 1")}
                      >
                        <span aria-hidden="true" className="text-[11px] text-[#D6B97A]">☯</span>
                        <span>{t("Vòng Bộ Bài", "Deck Wheel")}</span>
                      </button>

                      {ritualStage === 2 ? (
                        <button
                          type="button"
                          onClick={() => handleStartDivinationOrShuffle(false)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E6D3A3] bg-[#8B231E] px-3 py-1 text-[11px] font-sans font-bold text-[#FFF8E7] shadow-[0_0_14px_rgba(214,185,122,0.35)] transition hover:brightness-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                        >
                          <Sparkles className="h-3 w-3 text-[#FDE68A]" aria-hidden="true" />
                          <span>{t("Lần 3 · Kính Nhân", "Tap 3 · Human")}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleQuickShuffleInPlace}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C9A55A]/35 bg-[#1A1612]/80 px-2.5 py-1 text-[11px] font-sans font-medium text-[#EFE2C0] transition hover:border-[#E6D3A3]/75 hover:bg-[#241F19] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                          title={t("Rút thử một quẻ mới ngay trên Thiên Bàn", "Draw another hexagram right here")}
                        >
                          <RefreshCw
                            className={`h-3 w-3 text-[#D6B97A] transition-transform duration-500 ${isQuickShuffling ? "rotate-180" : ""}`}
                            aria-hidden="true"
                          />
                          <span>{t("Đổi Quẻ", "Redraw")}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Tâm điểm Thiên Bàn: Vòng Bát Quái kép ngược chiều + Vòng 64 Lá Bài Xoay Tròn (khi chưa khởi trận) hoặc Điểm neo lá bài */}
              <div className="relative z-10 flex min-h-[312px] flex-1 items-center justify-center py-4 sm:min-h-[356px]">
                {/* Hào quang 2800K ấm áp phía sau lá bài */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[290px] w-[290px] rounded-full sm:h-[340px] sm:w-[340px]"
                  style={{
                    background:
                      "radial-gradient(circle var(--in-oklab), rgba(214,185,122,0.22) 0%, rgba(163,58,42,0.06) 44%, transparent 72%)",
                  }}
                />

                {/* Vòng Bát Quái Tiên Thiên ngoài cùng xoay chậm theo chiều kim đồng hồ */}
                <svg
                  viewBox="0 0 420 420"
                  aria-hidden="true"
                  className="cuunhi-spin-cw pointer-events-none absolute h-[320px] w-[320px] opacity-[0.26] sm:h-[370px] sm:w-[370px]"
                >
                  <circle cx="210" cy="210" r="202" fill="none" stroke="#C9A55A" strokeWidth="0.7" strokeDasharray="3 6" />
                  <circle cx="210" cy="210" r="184" fill="none" stroke="#C9A55A" strokeWidth="0.5" />
                  <g fill="#E6D3A3" fontSize="13" fontFamily="serif" textAnchor="middle" dominantBaseline="central">
                    <text x="210" y="20">☰ 乾</text>
                    <text x="344" y="76">☱ 兌</text>
                    <text x="400" y="210">☲ 離</text>
                    <text x="344" y="344">☳ 震</text>
                    <text x="210" y="400">☷ 坤</text>
                    <text x="76" y="344">☶ 艮</text>
                    <text x="20" y="210">☵ 坎</text>
                    <text x="76" y="76">☴ 巽</text>
                  </g>
                </svg>

                {/* Vòng La Bàn chia độ bên trong xoay ngược chiều */}
                <LuopanRing className="cuunhi-spin-ccw pointer-events-none absolute h-[250px] w-[250px] opacity-[0.22] sm:h-[290px] sm:w-[290px]" />

                {/* 1 Vòng tròn lớn xoay từng lá bài một qua màn hình (khi mới vào trang chưa khởi trận pháp) */}
                {!hasActiveSpread && (
                  <div className="relative z-20 flex w-full flex-col items-center justify-center">
                    <CelestialOrbitDeck
                      isEn={isEn}
                      isPaused={isOrbitPaused}
                      deckId={selectedDeckId}
                      onSelectHexagram={handleInspectOrbitHexagram}
                      onHoverHexagram={setHoveredOrbitCard}
                      onFrontCardChange={setFrontOrbitCard}
                      onTriggerDraw={() => handleStartDivinationOrShuffle(false)}
                    />
                  </div>
                )}

                {/* Điểm neo vật lý cho lớp bài 3D bay theo cuộn */}
                <div
                  ref={heroAnchorRef}
                  id="hero-card-anchor"
                  className="pointer-events-none absolute h-56 w-40 shrink-0 rounded-2xl opacity-0 sm:h-64 sm:w-44 md:h-[264px] md:w-48"
                  aria-hidden="true"
                />
              </div>

              {/* Thẻ định danh trạng thái Thiên Bàn hoặc Quẻ Đang Hiển Thị */}
              {!hasActiveSpread ? (
                <div className="relative z-20 mb-3 flex justify-center">
                  {(() => {
                    const activeOrbitInfo = hoveredOrbitCard || frontOrbitCard;
                    return (
                      <button
                        type="button"
                        onClick={() =>
                          activeOrbitInfo
                            ? handleInspectOrbitHexagram(
                                activeOrbitInfo.hexNumber,
                                activeOrbitInfo.yaoNumber ?? null,
                                activeOrbitInfo.deckId
                              )
                            : handleStartDivinationOrShuffle(false)
                        }
                        className="group inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border border-[#C9A55A]/45 bg-[#18140F]/92 px-3.5 py-1.5 text-xs shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition hover:border-[#E6D3A3]/85 hover:bg-[#221C14] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[#E6D3A3] shadow-[0_0_10px_rgba(230,211,163,0.9)] animate-pulse"
                          aria-hidden="true"
                        />
                        {activeOrbitInfo ? (
                          <>
                            <span className="font-serif text-sm leading-none text-[#E6D3A3]" aria-hidden="true">
                              {activeOrbitInfo.symbol}
                            </span>
                            <span className="truncate font-serif font-semibold text-[#F2EBDD]">
                              {isEn ? activeOrbitInfo.nameEn : activeOrbitInfo.nameVi}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-sans text-[#EFE2C0]">
                              <span>{t("Soi thẻ", "Inspect")}</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-serif text-sm leading-none text-[#E6D3A3]" aria-hidden="true">
                              ☯
                            </span>
                            <span className="truncate font-serif font-semibold text-[#F2EBDD]">
                              {t(
                                "Bộ 64 Lá Bài Đang Xoay Vòng · Chưa Mở Trận Pháp",
                                "64-Card Deck Revolving · No Spread Drawn Yet"
                              )}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })()}
                </div>
              ) : (
                featuredCard &&
                featuredDisp && (
                  <div className="relative z-20 mb-3 flex justify-center">
                    <button
                      type="button"
                      data-hero-card-pill="true"
                      onClick={() => {
                        setModalCardView("both");
                        setSelectedCard(mode === "khong_minh" && cards[2] ? cards[2] : featuredCard);
                      }}
                      className={`group inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition hover:border-[#E6D3A3]/80 hover:bg-[#221C14] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3] ${
                        isPreviewingPulledCard
                          ? "border-[#E6D3A3]/80 bg-[#231C13]/95 shadow-[0_8px_24px_rgba(212,175,55,0.24)]"
                          : "border-[#C9A55A]/38 bg-[#18140F]/92"
                      }`}
                      title={t("Nhấp để mở chi tiết 2 mặt thẻ bài & Hào Từ", "Inspect both sides and line text")}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                          isPreviewingPulledCard
                            ? "bg-[#E6D3A3] shadow-[0_0_10px_rgba(230,211,163,0.9)]"
                            : "bg-[#C25A44] shadow-[0_0_8px_rgba(194,90,68,0.85)]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-serif text-sm leading-none text-[#E6D3A3]" aria-hidden="true">
                        {featuredCard.symbol}
                      </span>
                      <span className="truncate font-serif font-semibold text-[#F2EBDD]">
                        {featuredDisp.name}
                      </span>
                      <span
                        className={`items-center gap-0.5 text-[11px] font-sans text-[#C9A55A] group-hover:text-[#EFE2C0] ${
                          isPreviewingPulledCard ? "inline-flex text-[#EFE2C0]" : "hidden sm:inline-flex"
                        }`}
                      >
                        <span>{t("Soi quẻ", "Inspect")}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                )
              )}

              {/* Dải số liệu kiến trúc dưới chân Thiên Bàn */}
              <dl className="relative z-10 grid grid-cols-4 divide-x divide-[#C9A55A]/20 border-t border-[#C9A55A]/18 pt-3.5 text-center">
                <div className="px-2">
                  <dd className="font-display text-2xl font-semibold [font-variant-numeric:lining-nums_tabular-nums] text-[#E6D3A3] sm:text-3xl">
                    64
                  </dd>
                  <dt className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.12em] text-[#9C907C]">
                    {t("Quẻ Chu Dịch", "Hexagrams")}
                  </dt>
                </div>
                <div className="px-2">
                  <dd className="font-display text-2xl font-semibold [font-variant-numeric:lining-nums_tabular-nums] text-[#E6D3A3] sm:text-3xl">
                    384
                  </dd>
                  <dt className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.12em] text-[#9C907C]">
                    {t("Hào Tượng", "Moving Lines")}
                  </dt>
                </div>
                <div className="px-2">
                  <dd className="font-display text-2xl font-semibold [font-variant-numeric:lining-nums_tabular-nums] text-[#E6D3A3] sm:text-3xl">
                    12
                  </dd>
                  <dt className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.12em] text-[#9C907C]">
                    {t("Trận Pháp", "Spreads")}
                  </dt>
                </div>
                <div className="px-2">
                  <dd className="font-display text-2xl font-semibold [font-variant-numeric:lining-nums_tabular-nums] text-[#E6D3A3] sm:text-3xl">
                    384
                  </dd>
                  <dt className="mt-0.5 font-sans text-[10px] uppercase tracking-[0.12em] text-[#9C907C]">
                    {t("Quẻ Khổng Minh", "Zhuge Oracles")}
                  </dt>
                </div>
              </dl>
            </div>
          </div>

          {/* Dải mời cuộn xuống bàn bài Giấy Tuyên Thành */}
          <div className="relative z-[45] hidden flex-col items-center gap-1.5 pb-4 lg:flex pointer-events-none select-none">
            <span className="font-sans text-[10px] uppercase tracking-[0.26em] text-[#CFC4B0]/65">
              {t("Cuộn xuống mở bàn bài Giấy Tuyên Thành", "Scroll to unveil the Xuan Paper Altar")}
            </span>
            <span className="relative h-6 w-px overflow-hidden bg-[#C9A55A]/25">
              <span className="cuunhi-scroll-drop absolute inset-x-0 top-0 h-2.5 bg-gradient-to-b from-transparent via-[#EFE2C0] to-[#C9A55A]" />
            </span>
          </div>
        </section>
          );
        })()}

        {/* ══════════════════════════════════════════════════════════════════
            2.5. CẦU CHUYỂN SẮC THỦY MẶC (INK-WASH TRANSITION BRIDGE)
            Chuyển cảnh mượt mà từ Bầu Trời Đêm Huyền Mặc sang Giấy Tuyên Thành
            ══════════════════════════════════════════════════════════════════ */}
        <div
          ref={bridgeRef}
          aria-hidden="true"
          className="relative w-full h-28 sm:h-36 overflow-hidden pointer-events-none select-none flex items-center justify-center"
          style={{
            background: "linear-gradient(180deg, #07080D 0%, #171410 36%, #DDD4C3 82%, #F6F3EB 100%)",
          }}
        >
          {/* Hào quang 2800K lan tỏa ở đường chân trời */}
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-24 opacity-60"
            style={{
              background: "radial-gradient(ellipse 55% 60% at 50% 50%, rgba(212, 175, 55, 0.24) 0%, transparent 75%)",
            }}
          />
          {/* Đường chỉ vàng lưỡng nghi & Ấn Cửu Nhị ở trung tâm cầu chuyển */}
          <div className="relative z-10 flex items-center gap-3 px-5 py-1.5 rounded-full bg-[#120F0B]/90 border border-[#C4963E]/60 shadow-[0_6px_24px_rgba(196,150,62,0.28)] backdrop-blur-md">
            <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#D4AF37]" />
            <span className="text-[#D4AF37] text-sm leading-none">☯</span>
            <span className="font-serif text-[10px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#F3E5AB]">
              {t("Cửu Nhị Huyền Đàn · 64 Quẻ Chu Dịch", "Cuu Nhi I Ching Sanctuary · 64 Hexagrams")}
            </span>
            <span className="text-[#D4AF37] text-sm leading-none">✦</span>
            <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#D4AF37]" />
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            3. SECTION 2: DESTINY CARDS – BÀN TRẢI BÀI GIẤY TUYÊN THÀNH & LA BÀN BÁT QUÁI
            ══════════════════════════════════════════════════════════════════ */}
        <section
          id="destiny-cards"
          aria-label={t("Bàn Trải Bài Kinh Dịch", "I Ching Tarot Spread")}
          className="relative w-full bg-[#F6F3EB] px-5 pt-10 pb-36 sm:px-8 sm:pt-16 sm:pb-52 min-h-[95vh] sm:min-h-[110vh] overflow-hidden flex flex-col justify-between"
          style={{
            backgroundImage: "radial-gradient(ellipse 85% 75% at 50% 50%, #FAF8F2 0%, #F4EFE4 65%, #EAE2D3 100%)",
          }}
        >
          {/* Lưới tọa độ Tơ Đồng Cổ 48x48px với mặt nạ tỏa tròn (Radial Vignette) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(rgba(180,145,70,0.13) 1px,transparent 1px),
                                linear-gradient(90deg,rgba(180,145,70,0.13) 1px,transparent 1px)`,
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse 80% 75% at 50% 52%, black 45%, transparent 95%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 52%, black 45%, transparent 95%)",
            }}
          />

          {/* La Bàn Bát Quái Chìm (Celestial Bagua Astrolabe SVG Watermark) xoay chậm dưới tâm bàn bài */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 z-[1] flex items-center justify-center"
          >
            <svg
              viewBox="0 0 600 600"
              className="w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] md:w-[740px] md:h-[740px] opacity-[0.16] animate-[spin_180s_linear_infinite]"
            >
              <defs>
                <radialGradient id="baguaGoldGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.25" />
                  <stop offset="65%" stopColor="#C4963E" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#C4963E" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="300" cy="300" r="285" fill="url(#baguaGoldGlow)" />
              <circle cx="300" cy="300" r="280" fill="none" stroke="#B8892E" strokeWidth="1.5" strokeDasharray="6 6" />
              <circle cx="300" cy="300" r="256" fill="none" stroke="#B8892E" strokeWidth="1.2" />
              <circle cx="300" cy="300" r="215" fill="none" stroke="#B8892E" strokeWidth="1" strokeDasharray="3 5" />
              <circle cx="300" cy="300" r="168" fill="none" stroke="#B8892E" strokeWidth="1.2" />
              <circle cx="300" cy="300" r="108" fill="none" stroke="#B8892E" strokeWidth="1" />
              <polygon
                points="300,32 490,110 568,300 490,490 300,568 110,490 32,300 110,110"
                fill="none"
                stroke="#B8892E"
                strokeWidth="1.2"
              />
              {/* 8 Đường trục Bát Quái */}
              <line x1="300" y1="20" x2="300" y2="580" stroke="#B8892E" strokeWidth="0.9" strokeOpacity="0.6" />
              <line x1="20" y1="300" x2="580" y2="300" stroke="#B8892E" strokeWidth="0.9" strokeOpacity="0.6" />
              <line x1="102" y1="102" x2="498" y2="498" stroke="#B8892E" strokeWidth="0.9" strokeOpacity="0.6" />
              <line x1="498" y1="102" x2="102" y2="498" stroke="#B8892E" strokeWidth="0.9" strokeOpacity="0.6" />
              {/* Bát Quái Tiên Thiên Ký Hiệu */}
              <g fill="#9A6F1A" fontSize={isEn ? "18" : "24"} fontFamily="serif" textAnchor="middle" dominantBaseline="central">
                <text x="300" y="64">{isEn ? "☰ Qian" : "☰ 乾"}</text>
                <text x="466" y="134">{isEn ? "☱ Dui" : "☱ 兌"}</text>
                <text x="536" y="300">{isEn ? "☲ Li" : "☲ 離"}</text>
                <text x="466" y="466">{isEn ? "☳ Zhen" : "☳ 震"}</text>
                <text x="300" y="536">{isEn ? "☷ Kun" : "☷ 坤"}</text>
                <text x="134" y="466">{isEn ? "☶ Gen" : "☶ 艮"}</text>
                <text x="64" y="300">{isEn ? "☵ Kan" : "☵ 坎"}</text>
                <text x="134" y="134">{isEn ? "☴ Xun" : "☴ 巽"}</text>
              </g>
            </svg>
          </div>

          {/* Tiêu đề thanh nhã, giữ vị trí tự nhiên phía trên các lá bài để không bao giờ bị lá bài che khuất */}
          <div ref={destinyTitleRef} className="relative z-[38] mx-auto max-w-4xl px-4 pt-2 pb-4 text-center sm:px-0 sm:pt-4 sm:pb-6">
            {!hasActiveSpread ? (
              <div className="relative mx-auto max-w-2xl py-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#16130F] border border-[#C4963E]/70 text-[#F3E5AB] text-xs font-semibold mb-3.5 tracking-widest uppercase shadow-[0_4px_18px_rgba(20,16,10,0.16)]">
                  <span className="text-[#D4AF37]">✦</span>
                  <span>
                    {t(
                      "Thiên Bàn Đang Vận Chuyển Bộ 64 Quẻ Chu Dịch",
                      "64 Hexagram Deck Revolving on the Celestial Stage"
                    )}
                  </span>
                  <span className="text-[#D4AF37]">✦</span>
                </div>
                <h2 className="mb-3 text-3xl font-bold text-[#1C1813] sm:text-5xl tracking-tight font-serif drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                  {t("Bàn Bài Chờ Khởi Trận Pháp", "Altar Ready for Your Spread")}
                </h2>
                <p className="mx-auto max-w-xl text-base leading-relaxed text-[#5C5346] sm:text-lg font-serif">
                  {t(
                    "Khi mới vào trang, toàn bộ 64 lá bài đang hiện dần và xoay tròn tụ khí trên Thiên Bàn Huyền Đàn. Hãy điền câu hỏi tâm niệm ở đầu trang rồi bấm nút dưới đây (hoặc chọn một Trận Pháp ở Cửu Nhị Command Dock) để trải quẻ!",
                    "All 64 cards are gradually emerging and revolving in orbit on the Celestial Stage above. Enter your 4-step question at the top, then click below or choose a Spread in the Command Dock to lay out your reading!"
                  )}
                </p>
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => handleStartDivinationOrShuffle(false)}
                    className="cuunhi-gold-ingot-cta inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 font-serif text-sm sm:text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
                  >
                    <span className="relative z-10 text-base leading-none" aria-hidden="true">☯</span>
                    <span className="relative z-10">
                      {t("Bắt Đầu Bốc Quẻ & Mở Trận Pháp", "Draw & Unveil Spread Now")}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#16130F] border border-[#C4963E]/70 text-[#F3E5AB] text-xs font-semibold mb-3.5 tracking-widest uppercase shadow-[0_4px_18px_rgba(20,16,10,0.16)]">
                <span className="text-[#D4AF37]">✦</span>
                <span>
                  {isEn
                    ? SPREAD_MODE_EN[mode]?.name || "64 Hexagrams & 384 Lines of the I Ching"
                    : mode === "that_tinh"
                    ? "Trận Pháp Thất Tinh Bắc Đẩu (7 Lá Chu Dịch)"
                    : mode === "cuu_cung"
                    ? "Trận Pháp Cửu Cung Phi Tinh (9 Lá · Lạc Thư Bát Quái)"
                    : mode === "thap_tinh"
                    ? "Trận Pháp Thập Tinh Celtic Cross (10 Lá Chu Dịch)"
                    : mode === "thap_nhat"
                    ? "Trận Pháp Thập Tinh Mở Rộng (11 Lá · Tách Đôi 2A & 2B)"
                    : mode === "thap_nhi"
                    ? "Trận Pháp Thập Nhị Cung Tử Vi (12 Lá · 12 Địa Chi)"
                    : mode === "thap_la"
                    ? "Tháp La Kinh Dịch (Bản Quái • Hào Động • Biến Quái)"
                    : mode === "1_single"
                    ? "Trận Pháp Đơn Quẻ (1 Lá - Nhất Tiễn Định Tâm)"
                    : mode === "1_to_2"
                    ? "Trận Pháp Âm Dương (2 Lá - Thể Dụng Tương Tác)"
                    : mode === "1_to_3"
                    ? "Trận Pháp Tam Tài (3 Lá - Thiên Địa Nhân)"
                    : mode === "khong_minh"
                    ? "Quẻ Khổng Minh Thần Toán (3 Lá · Lấy Lá Cuối Làm Quẻ)"
                    : mode === "ngu_che"
                    ? "Ngự Chế Đoán Dịch Tinh Túy (3 Lá Tam Tài · Xí Ngầu 12 Mặt & Ca Đoán Ngày)"
                    : mode === "3_to_5"
                    ? "Trận Pháp Ngũ Hành (5 Lá - Kim Mộc Thủy Hỏa Thổ)"
                    : "Hệ Thống 64 Quẻ & 384 Hào Chu Dịch"}
                </span>
                {isRitualCompleted && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-[#C4963E]/25 text-[#F3E5AB] text-[10px] font-bold border border-[#D4AF37]">
                    {t("✦ Đắc Pháp Tam Kính", "✦ Three Bows Complete")}
                  </span>
                )}
                {isKeepCards && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-950 text-amber-200 text-[10px] font-bold border border-[#C4963E]/80 shadow-xs">
                    {t("🔒 Giữ nguyên", "🔒 Locked")}
                  </span>
                )}
                <span className="text-[#D4AF37]">✦</span>
              </div>
              <h2 className="mb-3 text-3xl font-bold text-[#1C1813] sm:text-5xl lg:text-6xl tracking-tight font-serif drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                {isEn
                  ? SPREAD_MODE_EN[mode]?.name || "Eastern I Ching Tarot Deck"
                  : mode === "that_tinh"
                  ? "Trận Pháp Thất Tinh"
                  : mode === "cuu_cung"
                  ? "Trận Pháp Cửu Cung"
                  : mode === "thap_tinh"
                  ? "Trận Pháp Thập Tinh"
                  : mode === "thap_nhat"
                  ? "Trận Pháp Thập Tinh Mở Rộng"
                  : mode === "thap_nhi"
                  ? "Trận Pháp Thập Nhị Cung"
                  : mode === "thap_la"
                  ? "Tháp La Kinh Dịch"
                  : mode === "1_single"
                  ? "Trận Pháp Đơn Quẻ"
                  : mode === "1_to_2"
                  ? "Trận Pháp Âm Dương"
                  : mode === "1_to_3"
                  ? "Trận Pháp Tam Tài"
                  : mode === "khong_minh"
                  ? "Quẻ Khổng Minh Thần Toán"
                  : mode === "ngu_che"
                  ? "Đoán Dịch Tinh Túy"
                  : mode === "3_to_5"
                  ? "Trận Pháp Ngũ Hành"
                  : "Bộ Bài I Ching Tarot Phong Cách Đông Phương"}
              </h2>
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#5C5346] sm:text-lg font-serif">
                {isEn ? (
                  mode === "khong_minh" ? (
                    <>
                      Draw 3 cards (Heaven · Earth · Human) — the 3rd card reveals{" "}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                        ★ Card 3: Zhuge Liang Oracle #{cards[2]?.khongMinhOracleNum || 1} · {getHexagramEn(cards[2]?.hexNumber || 1)?.name || "The Creative"} (Line {cards[2]?.khongMinhLine || 1})
                      </span>{" "}
                      {cards[2]?.khongMinhFromMain64 && (
                        <button
                          type="button"
                          onClick={handleRerollKhongMinhLine}
                          className="inline-flex items-center gap-1 ml-1 px-2.5 py-0.5 rounded-full bg-[#FAF0D7] hover:bg-[#F3E5AB] text-[#6E4E16] text-xs font-bold border border-[#C4963E]/70 transition cursor-pointer active:scale-95"
                          title="Randomize another moving line (1–6)"
                        >
                          🎲 Reroll Moving Line
                        </button>
                      )}
                    </>
                  ) : mode === "ngu_che" ? (
                    <>
                      Draw 3 Three-Powers cards (Heaven · Earth · Human) — the 3rd card locks{" "}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                        ★ Card 3 (Primary): #{cards[2]?.hexNumber || 1} {getHexagramEn(cards[2]?.hexNumber || 1)?.name || "The Creative"} · Auto-Rolled Die #{nguCheDice}/12 ({NGU_CHE_DICE_EN[nguCheDice]?.short || "Yang Judgment"})
                      </span>{" "}
                      <span className="text-xs sm:text-sm font-semibold text-amber-900">
                        [{NGU_CHE_DAY_STEMS_EN[getTodayNguCheDayMeta(nguCheCastTimestamp).activeCanIdx]?.stem || "Jia Day"}]
                      </span>
                    </>
                  ) : mode === "thap_nhi" ? (
                    <>
                      Twelve dedicated decks arrayed across the 12 Earthly Branches (Rat → Pig), placing{" "}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                        ★ Life Palace at {TWELVE_BRANCHES_EN[menhBranchNumber]?.name || "Tiger (Yin)"} ({TWELVE_BRANCHES_EN[menhBranchNumber]?.lunarMonth || "Lunar Month 1"})
                      </span>{" "}
                      <button
                        type="button"
                        onClick={handleRerollMenhBranch}
                        className="inline-flex items-center gap-1 ml-1 px-2.5 py-0.5 rounded-full bg-[#FAF0D7] hover:bg-[#F3E5AB] text-[#6E4E16] text-xs font-bold border border-[#C4963E]/70 transition cursor-pointer active:scale-95"
                      >
                        🎲 Reroll Life Palace
                      </button>
                    </>
                  ) : (
                    <>{SPREAD_MODE_EN[mode]?.subtitle || "Five millennia of I Ching wisdom reimagined through timeless visual symbolism."}</>
                  )
                ) : mode === "that_tinh" ? (
                  <>
                    Khảo sát toàn diện 7 phương diện: Quá khứ, Bản thân hiện tại, Diễn biến, Gợi ý chiến lược, Kết quả, Ngoại cảnh và Điểm mù bản thân.
                  </>
                ) : mode === "cuu_cung" ? (
                  <>
                    Ma trận Lạc Thư Cửu Cung Phi Tinh 3×3: lấy{" "}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                      ★ Lá 1: Trung Cung (Cung 5 · Ngũ Hoàng Thổ)
                    </span>{" "}
                    làm trục tâm bản thể, thống lĩnh 8 phương vị Hậu Thiên Bát Quái (Càn 6 · Đoài 7 · Cấn 8 · Ly 9 · Khảm 1 · Khôn 2 · Chấn 3 · Tốn 4).
                  </>
                ) : mode === "khong_minh" ? (
                  <>
                    Bốc 3 lá Tam Tài (Thiên · Địa · Nhân), lấy{" "}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                      ★ Lá 3 (Cuối): Quẻ Khổng Minh #{cards[2]?.khongMinhOracleNum || 1} · {cards[2]?.name || "Thuần Càn"} (Động Hào {cards[2]?.khongMinhLine || 1})
                    </span>{" "}
                    {cards[2]?.khongMinhFromMain64 ? (
                      <>
                        <span className="text-xs sm:text-sm font-semibold text-amber-900">
                          [Bốc trúng 64 Lá Chính ➔ Random động Hào {cards[2]?.khongMinhLine || 1}]
                        </span>{" "}
                        <button
                          type="button"
                          onClick={handleRerollKhongMinhLine}
                          className="inline-flex items-center gap-1 ml-1 px-2.5 py-0.5 rounded-full bg-[#FAF0D7] hover:bg-[#F3E5AB] text-[#6E4E16] text-xs font-bold border border-[#C4963E]/70 transition cursor-pointer active:scale-95"
                          title="Gieo ngẫu nhiên lại 1 hào động khác (1–6) cho lá Quẻ Chính thứ 3"
                        >
                          🎲 Random Hào Động
                        </button>
                      </>
                    ) : (
                      <span className="text-xs sm:text-sm font-semibold text-emerald-900">
                        [Bốc trúng Bộ 384 Hào ➔ Động ngay Hào {cards[2]?.khongMinhLine || 1}]
                      </span>
                    )}
                  </>
                ) : mode === "ngu_che" ? (
                  <>
                    Bốc 3 lá Tam Tài (Thiên · Địa · Nhân), lấy{" "}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                      ★ Lá 3 (Quẻ Chủ): #{cards[2]?.hexNumber || 1} {cards[2]?.name || "Thuần Càn"} · Xí Ngầu Tự Gieo #{nguCheDice}/12 (
                      {NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === nguCheDice)?.titleVi || "Thoán Dương"})
                    </span>{" "}
                    <span className="text-xs sm:text-sm font-semibold text-amber-900">
                      [Ứng Ngày {getTodayNguCheDayMeta(nguCheCastTimestamp).dayStem.canVi} ({getTodayNguCheDayMeta(nguCheCastTimestamp).dayStem.canHan}日)]
                    </span>
                  </>
                ) : mode === "thap_tinh" ? (
                  <>
                    Tâm điểm thập tự kết hợp 10 vị thế thời vận.
                    <span className="font-semibold text-amber-800"> Lá thứ 2: {isCard2Reversed ? "Chiều Ngược (Trở Ngại)" : "Chiều Xuôi (Hỗ Trợ)"}</span> (bấm vào lá hoặc nút để đổi chiều).
                  </>
                ) : mode === "thap_nhat" ? (
                  <>
                    Mở rộng Thập Tinh thành 11 lá độc lập: tách rõ hai nguồn lực song hành{" "}
                    <span className="font-semibold text-emerald-800">
                      Lá 2A ({isCard2AReversed ? "Ngược: Bổ Trợ Suy" : "Xuôi: Bổ Trợ"})
                    </span>{" "}
                    &amp;{" "}
                    <span className="font-semibold text-rose-800">
                      Lá 2B ({isCard2BReversed ? "Ngược: Áp Lực Giảm" : "Xuôi: Thách Thức"})
                    </span>
                    .
                  </>
                ) : mode === "thap_nhi" ? (
                  <>
                    Bày 12 bộ bài riêng biệt trên Thiên Bàn 12 Địa Chi (Tý → Hợi), tự động an ngẫu nhiên{" "}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-[#FDE68A] text-xs sm:text-sm font-bold border border-amber-500/80 shadow-xs">
                      ★ Cung Mệnh tại Địa Chi {TWELVE_BRANCHES_DATA.find((b) => b.number === menhBranchNumber)?.name || "Dần"} (
                      {TWELVE_BRANCHES_DATA.find((b) => b.number === menhBranchNumber)?.lunarMonth || "Tháng Giêng"})
                    </span>{" "}
                    <button
                      type="button"
                      onClick={handleRerollMenhBranch}
                      className="inline-flex items-center gap-1 ml-1 px-2.5 py-0.5 rounded-full bg-[#FAF0D7] hover:bg-[#F3E5AB] text-[#6E4E16] text-xs font-bold border border-[#C4963E]/70 transition cursor-pointer active:scale-95"
                      title="Gieo ngẫu nhiên lại vị trí ★ Cung Mệnh sang Địa Chi khác"
                    >
                      🎲 Đổi Cung Mệnh
                    </button>
                  </>
                ) : mode === "thap_la" ? (
                  <>
                    Bản Quái nhìn nhận cục diện, dải Hào Động nhận diện bước ngoặt và Biến Quái thấu suốt tương lai.
                  </>
                ) : mode === "1_single" ? (
                  <>
                    Tập trung năng lượng vào một vấn đề cốt lõi duy nhất. Một quẻ duy nhất chỉ ra phương hướng hành động trực tiếp và minh bạch.
                  </>
                ) : mode === "1_to_2" ? (
                  <>
                    Khảo sát cặp lưỡng nghi Âm - Dương: Thể (bản chất nội tại) và Dụng (tác động bên ngoài), Trong và Ngoài, Tiến và Thoái.
                  </>
                ) : mode === "1_to_3" ? (
                  <>
                    Khảo sát toàn diện ba cõi Tam Tài: Thiên thời (thời thế cơ hội) - Địa lợi (hoàn cảnh môi trường) - Nhân hòa (nội lực con người).
                  </>
                ) : mode === "3_to_5" ? (
                  <>
                    Khảo sát 5 vị trí theo Ngũ Hành tương sinh tương khắc: Kim - Mộc - Thủy - Hỏa - Thổ, cân bằng tổng thể vận trình đời sống.
                  </>
                ) : (
                  <>
                    Ngàn năm tinh hoa Kinh Dịch, tái hiện qua ngôn ngữ trực quan hiện đại<br />
                    Khám phá con đường vận mệnh và định hướng cuộc đời với sự sáng suốt
                  </>
                )}
              </p>
            </div>
            )}
          </div>

          {/* Điểm neo cho các lá bài xòe ra ở giữa phần Giấy Tuyên Thành */}
          <div
            id="destiny-tour-frame"
            className={`relative z-10 flex items-center justify-center pt-4 pb-4 ${
              !hasActiveSpread
                ? "min-h-[40px]"
                : mode === "thap_nhat" || mode === "thap_nhi"
                ? "min-h-[760px] sm:min-h-[840px] md:min-h-[910px]"
                : mode === "that_tinh" || mode === "cuu_cung" || mode === "thap_tinh" || mode === "thap_la"
                ? "min-h-[680px] sm:min-h-[760px] md:min-h-[820px]"
                : "min-h-[540px] sm:min-h-[580px]"
            }`}
          >
            <div
              ref={destinyAnchorRef}
              id="destiny-card-anchor"
              className="pointer-events-none h-56 w-36 shrink-0 rounded-2xl sm:h-[272px] sm:w-44 md:h-72 md:w-48 opacity-0"
              aria-hidden="true"
            />
          </div>

          {/* Chú thích gợi ý tương tác đặt riêng biệt phía dưới xa, hoàn toàn không chạm hay che vào đáy lá bài */}
          {hasActiveSpread && (
            <div ref={captionRef} className="relative z-10 mt-6 mb-10 text-center pointer-events-auto">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFE9DA]/90 border border-[#C4963E]/35 text-xs sm:text-sm text-[#6E5626] font-serif tracking-wide shadow-2xs">
                <span className="text-[#C4963E]">✦</span>
                <span>
                  {t(
                    "Nhấp vào từng lá bài để soi Mặt Trước & Mặt Sau, tra cứu Hào Từ & Luận Giải Cửu Nhị",
                    "Click any card to view Front & Back art, Moving Line text & Cuu Nhi's full interpretation"
                  )}
                </span>
                <span className="text-[#C4963E]">✦</span>
              </span>
            </div>
          )}

          {/* ── KHỐI HỌA CẢNH & THƠ ĐOÁN CỐ CUNG (1482) KHI ĐANG Ở CHẾ ĐỘ ĐOÁN DỊCH TINH TÚY (XÍ NGẦU TỰ GIEO & CAN NGÀY XEM TỰ ĐỘNG) ── */}
          {hasActiveSpread && mode === "ngu_che" && cards[2] && (() => {
            const primaryCard = cards[2];
            const activeDiceNum = primaryCard.nguCheDice || nguCheDice || 9;
            const diceMetaVi = NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === activeDiceNum) || NGU_CHE_DICE_ITEMS[8];
            const diceMetaEn = NGU_CHE_DICE_EN[activeDiceNum] || NGU_CHE_DICE_EN[9];
            const todayMeta = getTodayNguCheDayMeta(nguCheCastTimestamp);
            const dayMetaEn = NGU_CHE_DAY_STEMS_EN[todayMeta.activeCanIdx] || NGU_CHE_DAY_STEMS_EN[0];
            const isMatchingHex = nguCheHexData && nguCheHexData.hexNumber === primaryCard.hexNumber;
            const diceSec = isMatchingHex ? nguCheHexData.sections[diceMetaVi.mucIdx] || null : null;
            const daySec = isMatchingHex ? nguCheHexData.sections[todayMeta.dayStem.mucIdx] || null : null;
            const diceParsed = extractNguCheSectionPoem(diceSec);
            const dayParsed = extractNguCheSectionPoem(daySec);

            return (
              <div
                id="ngu-che-home-palace-showcase"
                className="relative z-30 mx-auto mt-4 w-full max-w-6xl rounded-3xl border-2 border-[#C4963E]/65 bg-gradient-to-b from-[#1A130D] via-[#130E09] to-[#0E0A07] p-5 sm:p-7 text-[#F5EAD4] shadow-[0_22px_55px_rgba(20,14,8,0.32)] pointer-events-auto"
              >
                {/* Header Cố Cung — Chỉ hiển thị kết quả Xí Ngầu Tự Gieo & Thiên Can Ngày Xem (ẩn toàn bộ nút chọn thủ công) */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#C4963E]/30 pb-4">
                  <div className="space-y-1.5 text-left">
                    <div className="inline-flex flex-wrap items-center gap-2">
                      <span className="px-3 py-0.5 rounded-full bg-[#8B1E14] border border-[#E6B86A]/65 text-[#FCE6B4] text-[10.5px] font-serif font-bold uppercase tracking-wider">
                        {t("御製新集斷易精粹 · Cố Cung Bản (1482)", "Imperial Essence of Changes · 1482 Palace Edition")}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#261B11] border border-[#C4963E]/45 text-[#E6D3A3] text-[11px] font-serif font-semibold">
                        {isEn
                          ? `★ Card 3 Primary: #${primaryCard.hexNumber} ${getHexagramEn(primaryCard.hexNumber)?.name || primaryCard.name}`
                          : `★ Lá 3 Quẻ Chủ: Quyển ${primaryCard.hexNumber}/64 · ${nguCheHexData?.quyen.tenQue || primaryCard.name}`}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#FCE6B4]">
                      {t(
                        "Tranh Lụa Cố Cung & Thơ Đoán Của Quẻ · Ca Đoán Thiên Can Ngày",
                        "Imperial Silk Paintings & Classical Verses (Auto-Rolled Die & Cast-Day Stem)"
                      )}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#291B0E] border border-[#F3D787]/55 px-3 py-1 text-xs font-serif font-semibold text-[#FFF2C6]">
                        <Dices className="w-3.5 h-3.5 text-[#F3D787] shrink-0" aria-hidden="true" />
                        <span>
                          {isEn
                            ? `Auto-Rolled Die: Face #${activeDiceNum}/12 · ${diceMetaEn.title}`
                            : `Xí Ngầu Tự Gieo: Mặt #${activeDiceNum}/12 · ${diceMetaVi.titleVi} (${diceMetaVi.titleHan})`}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E1512] border border-rose-400/45 px-3 py-1 text-xs font-serif font-semibold text-rose-100">
                        <span>☀️</span>
                        <span>
                          {isEn
                            ? `Cast Date ${String(todayMeta.dd).padStart(2, "0")}/${String(todayMeta.mm).padStart(2, "0")}/${todayMeta.yy} · ${dayMetaEn.stem} (${todayMeta.dayStem.titleHan})`
                            : `Ngày xem ${String(todayMeta.dd).padStart(2, "0")}/${String(todayMeta.mm).padStart(2, "0")}/${todayMeta.yy} (Âm ${todayMeta.lunar.day}/${todayMeta.lunar.month} · Ngày ${todayMeta.dayCC.fullName}) · ${todayMeta.dayStem.titleVi}`}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hai Khung Họa Cảnh & Thơ Đoán Song Hành (Chuẩn semantic <article> card) */}
                {nguCheLoading && !isMatchingHex ? (
                  <div className="mt-5 rounded-2xl border border-[#C4963E]/25 bg-[#120D09] py-10 text-center font-serif text-sm text-[#E6D3A3]">
                    {t(
                      "📜 Đang khai mở quyển họa cảnh lụa màu Cố Cung & thơ đoán của Quẻ Chủ...",
                      "📜 Loading Imperial Palace silk paintings & classical verses..."
                    )}
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5 text-left">
                    {/* Card 1: Họa Cảnh & Thơ Đoán Của Quẻ Theo Xí Ngầu 12 Mặt */}
                    <article className="[container-type:inline-size] flex flex-col overflow-hidden rounded-2xl border border-[#C4963E]/45 bg-[#150F0A] shadow-lg">
                      {diceSec?.painting && (
                        <img
                          src={diceSec.painting}
                          alt={`${primaryCard.name} — ${diceMetaVi.titleVi}`}
                          loading="lazy"
                          className="w-full aspect-[4/3] object-cover border-b border-[#C4963E]/30 bg-[#0B0806]"
                        />
                      )}
                      <header className="px-4 pt-4 pb-2 space-y-1">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-950/90 border border-amber-500/50 text-[10.5px] font-serif font-bold text-[#FDE68A]">
                          {isEn
                            ? `🎲 12-Sided Die #${activeDiceNum}/12 · ${diceMetaEn.title}`
                            : `🎲 Xí Ngầu Mặt #${activeDiceNum}/12 · ${diceMetaVi.titleVi} (${diceMetaVi.titleHan})`}
                        </span>
                        <h4 className="text-base sm:text-lg font-serif font-bold text-[#FCE6B4]">
                          {diceParsed.headerVi || diceMetaVi.titleVi}
                        </h4>
                      </header>
                      <div className="px-4 py-2 space-y-3 flex-1 font-serif text-xs sm:text-[13px] leading-relaxed text-[#E6D7B8]">
                        {diceParsed.dichTho && (
                          <blockquote className="rounded-xl bg-[#21160D] border-l-2 border-[#D4AF37] p-3 italic text-[#FFF2C6] whitespace-pre-line">
                            {diceParsed.dichTho}
                          </blockquote>
                        )}
                        {diceParsed.poemSegs.length > 0 && (
                          <div className="space-y-1.5 rounded-xl bg-[#0E0A07] border border-[#C4963E]/20 p-3">
                            {diceParsed.poemSegs.map((seg, sIdx) => (
                              <div key={sIdx} className="border-b border-white/5 last:border-b-0 pb-1.5 last:pb-0">
                                <div className="text-[#F3D787] font-semibold">
                                  {seg.han} {seg.hv ? <span className="text-[#C9A55A] font-normal">({seg.hv})</span> : null}
                                </div>
                                {seg.vi && <div className="text-[#D8C8AE] text-xs mt-0.5">➔ {seg.vi}</div>}
                              </div>
                            ))}
                          </div>
                        )}
                        {diceSec?.moTaTranh && (
                          <p className="text-xs text-[#C8B69E] bg-[#1B130C] rounded-xl p-3 border border-[#C4963E]/20">
                            <strong className="text-[#E6D3A3]">{t("🎨 Họa cảnh Cố Cung:", "🎨 Palace Painting:")}</strong>{" "}
                            {diceSec.moTaTranh}
                          </p>
                        )}
                      </div>
                      {diceSec?.painting && (
                        <footer className="px-4 pt-2 pb-4 mt-auto flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setNguCheLightbox({
                                src: diceSec.painting,
                                title: `${primaryCard.name} · ${diceMetaVi.titleVi}`,
                                subtitle: `Xí Ngầu Mặt #${activeDiceNum}/12 (${diceMetaVi.titleHan})`,
                                moTa: diceSec.moTaTranh || "",
                                poem: diceParsed.dichTho || diceParsed.poemSegs.map((s) => s.hv).join(" / "),
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#261B11] hover:bg-[#342517] border border-[#C4963E]/50 px-3 py-1.5 text-xs font-serif font-semibold text-[#FCE6B4] transition cursor-pointer"
                          >
                            <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                            <span>{t("Phóng to Tranh Quẻ", "Zoom Hexagram Painting")}</span>
                          </button>
                        </footer>
                      )}
                    </article>

                    {/* Card 2: Họa Cảnh & Ca Đoán Theo Thiên Can Ngày Xem Quẻ */}
                    <article className="[container-type:inline-size] flex flex-col overflow-hidden rounded-2xl border border-[#C4963E]/45 bg-[#150F0A] shadow-lg">
                      {daySec?.painting && (
                        <img
                          src={daySec.painting}
                          alt={`${primaryCard.name} — ${todayMeta.dayStem.titleVi}`}
                          loading="lazy"
                          className="w-full aspect-[4/3] object-cover border-b border-[#C4963E]/30 bg-[#0B0806]"
                        />
                      )}
                      <header className="px-4 pt-4 pb-2 space-y-1">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-400/50 text-[10.5px] font-serif font-bold text-rose-100">
                          {isEn
                            ? `☀️ Day-Stem Reading · ${dayMetaEn.stem} (${todayMeta.dayStem.titleHan})`
                            : `☀️ Ca Đoán Thiên Can Ngày · ${todayMeta.dayStem.titleVi} (${todayMeta.dayStem.titleHan})`}
                        </span>
                        <h4 className="text-base sm:text-lg font-serif font-bold text-[#FCE6B4]">
                          {dayParsed.headerVi || todayMeta.dayStem.titleVi}
                        </h4>
                      </header>
                      <div className="px-4 py-2 space-y-3 flex-1 font-serif text-xs sm:text-[13px] leading-relaxed text-[#E6D7B8]">
                        {dayParsed.dichTho && (
                          <blockquote className="rounded-xl bg-[#241410] border-l-2 border-rose-400/80 p-3 italic text-[#FFF2C6] whitespace-pre-line">
                            {dayParsed.dichTho}
                          </blockquote>
                        )}
                        {dayParsed.poemSegs.length > 0 && (
                          <div className="space-y-1.5 rounded-xl bg-[#0E0A07] border border-[#C4963E]/20 p-3">
                            {dayParsed.poemSegs.map((seg, sIdx) => (
                              <div key={sIdx} className="border-b border-white/5 last:border-b-0 pb-1.5 last:pb-0">
                                <div className="text-[#F3D787] font-semibold">
                                  {seg.han} {seg.hv ? <span className="text-[#C9A55A] font-normal">({seg.hv})</span> : null}
                                </div>
                                {seg.vi && <div className="text-[#D8C8AE] text-xs mt-0.5">➔ {seg.vi}</div>}
                              </div>
                            ))}
                          </div>
                        )}
                        {daySec?.moTaTranh && (
                          <p className="text-xs text-[#C8B69E] bg-[#1B130C] rounded-xl p-3 border border-[#C4963E]/20">
                            <strong className="text-[#E6D3A3]">{t("🎨 Họa cảnh Ngày xem:", "🎨 Day-Stem Painting:")}</strong>{" "}
                            {daySec.moTaTranh}
                          </p>
                        )}
                      </div>
                      {daySec?.painting && (
                        <footer className="px-4 pt-2 pb-4 mt-auto flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setNguCheLightbox({
                                src: daySec.painting,
                                title: `${primaryCard.name} · ${todayMeta.dayStem.titleVi}`,
                                subtitle: `Ca Đoán Ngày ${todayMeta.dayStem.canVi} (${todayMeta.dayStem.titleHan})`,
                                moTa: daySec.moTaTranh || "",
                                poem: dayParsed.dichTho || dayParsed.poemSegs.map((s) => s.hv).join(" / "),
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#261B11] hover:bg-[#342517] border border-[#C4963E]/50 px-3 py-1.5 text-xs font-serif font-semibold text-[#FCE6B4] transition cursor-pointer"
                          >
                            <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                            <span>{t("Phóng to Tranh Ngày", "Zoom Day Painting")}</span>
                          </button>
                        </footer>
                      )}
                    </article>
                  </div>
                )}
              </div>
            );
          })()}
        </section>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          4. CARDS STACK LAYER (Lớp cố định chứa các lá bài bay theo cuộn)
          ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={layerRef}
        id="cards-stack-layer"
        className={`pointer-events-none fixed inset-0 z-[42] flex items-center justify-center overflow-visible ${
          !hasActiveSpread ? "invisible opacity-0" : ""
        }`}
        style={{ opacity: hasActiveSpread ? 1 : 0, visibility: hasActiveSpread ? "visible" : "hidden", pointerEvents: "none" }}
      >
        <div
          ref={stageRef}
          id="cards-stage"
          data-hero-fan={isHeroFanActive ? "true" : "false"}
          className={`relative w-full max-w-[min(1240px,96vw)] overflow-visible will-change-transform ${
            mode === "thap_nhat" || mode === "thap_nhi"
              ? "h-[min(85vh,880px)]"
              : mode === "that_tinh" || mode === "cuu_cung" || mode === "thap_tinh" || mode === "thap_la"
              ? "h-[min(76vh,780px)]"
              : "h-[min(56vh,500px)]"
          }`}
          style={{ pointerEvents: "none" }}
        >
          {cards.map((card, idx) => {
            const cardDisp = getCardDisplay(card);
            const totalCards = cards.length;
            const isHeroPressed = isHeroFanActive && heroPressedIdx === idx;
            const isHeroPulled = isHeroFanActive && heroPulledIdx === idx;
            const isHeroNeighbor = isHeroFanActive && heroPulledIdx !== null && heroPulledIdx !== idx;
            const heroState = isHeroPressed
              ? "pressed"
              : isHeroPulled
              ? "pulled"
              : isHeroNeighbor
              ? "neighbor"
              : "idle";

            let neighborShiftX = "0px";
            let neighborTilt = "0deg";
            if (isHeroNeighbor && heroPulledIdx !== null) {
              const dist = idx - heroPulledIdx;
              const dir = dist < 0 ? -1 : 1;
              const absDist = Math.abs(dist);
              const shiftMag =
                totalCards >= 6
                  ? absDist === 1
                    ? 26
                    : absDist === 2
                    ? 16
                    : 9
                  : absDist === 1
                  ? 18
                  : absDist === 2
                  ? 11
                  : 6;
              const tiltMag =
                totalCards >= 6
                  ? absDist === 1
                    ? 3.2
                    : absDist === 2
                    ? 1.8
                    : 0.9
                  : absDist === 1
                  ? 2.6
                  : absDist === 2
                  ? 1.4
                  : 0.7;
              neighborShiftX = `${dir * shiftMag}px`;
              neighborTilt = `${(dir * tiltMag).toFixed(1)}deg`;
            }

            const pullY = totalCards <= 1 ? "-34px" : totalCards >= 6 ? "-68px" : "-48px";
            const pullScale = totalCards <= 1 ? "1.07" : totalCards >= 6 ? "1.22" : "1.09";
            const pressScale = totalCards <= 1 ? "1.10" : totalCards >= 6 ? "1.26" : "1.12";

            return (
            <div
              key={card.id + "-" + idx}
              ref={(el) => { slotRefs.current[idx] = el; }}
              data-card-idx={idx}
              data-hero-state={heroState}
              role="button"
              aria-label={t(`Lá bài ${cardDisp.name} — nhấn để soi quẻ`, `${cardDisp.name} card — inspect hexagram`)}
              className={`destiny-card-item touch-pan-y absolute left-1/2 top-1/2 ${
                card.type === "yao"
                  ? "w-44 h-52 sm:w-52 sm:h-60 md:w-56 md:h-66"
                  : "w-36 h-56 sm:w-44 sm:h-[272px] md:w-48 md:h-72"
              } -translate-x-1/2 -translate-y-1/2 will-change-transform`}
              style={
                {
                  "--pull-y": pullY,
                  "--pull-scale": pullScale,
                  "--press-scale": pressScale,
                  "--neighbor-shift-x": neighborShiftX,
                  "--neighbor-tilt": neighborTilt,
                } as React.CSSProperties
              }
              onPointerEnter={(e) => handleHeroCardPointerEnter(idx, e)}
              onPointerLeave={(e) => handleHeroCardPointerLeave(idx, e)}
              onPointerDown={(e) => handleHeroCardPointerDown(idx, e)}
              onPointerMove={(e) => handleHeroCardPointerMove(idx, e)}
              onPointerUp={(e) => handleHeroCardPointerEnd(idx, e, false)}
              onPointerCancel={(e) => handleHeroCardPointerEnd(idx, e, true)}
              onFocus={() => {
                if (isHeroAltarRef.current) {
                  setHeroPulledCard(idx);
                }
              }}
              onBlur={() => {
                if (heroPulledIdxRef.current === idx && heroPressedIdxRef.current === null) {
                  setHeroPulledCard(null);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setModalCardView("both");
                  setSelectedCard(mode === "khong_minh" && cards[2] ? cards[2] : card);
                } else if (e.key === "Escape" && isHeroAltarRef.current) {
                  e.preventDefault();
                  clearHeroCardPull();
                }
              }}
              onClick={() => {
                if (suppressNextCardClickRef.current) {
                  suppressNextCardClickRef.current = false;
                  return;
                }
                setModalCardView("both");
                setSelectedCard(mode === "khong_minh" && cards[2] ? cards[2] : card);
              }}
            >
              {/* Nhãn vị trí trận pháp phía trên lá bài: chỉ hiện khi mở rộng xuống Bàn Trải Bài Giấy Tuyên Thành, giữ Thiên Bàn Hero tinh khiết không đè chữ */}
              {(mode === "khong_minh" || mode === "ngu_che" || mode === "that_tinh" || mode === "cuu_cung" || mode === "thap_tinh" || mode === "thap_nhat" || mode === "thap_nhi") &&
                card.positionLabel && (
                  <div
                    className={`absolute -top-7 sm:-top-8 md:-top-9 left-1/2 -translate-x-1/2 whitespace-nowrap text-center z-40 select-none transition-opacity duration-300 ${
                      isHeaderOverDarkHero ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"
                    }`}
                  >
                    {mode === "khong_minh" && idx === 2 ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-amber-950 text-[#FEF08A] border-2 border-[#F59E0B] shadow-[0_0_18px_rgba(245,158,11,0.55)] backdrop-blur-sm">
                        <span>{cardDisp.shortBadgeLabel || t("★ 3. Quẻ Khổng Minh", "★ 3. Zhuge Liang Oracle")}</span>
                      </span>
                    ) : mode === "ngu_che" && idx === 2 ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-amber-950 text-[#FEF08A] border-2 border-[#F59E0B] shadow-[0_0_18px_rgba(245,158,11,0.55)] backdrop-blur-sm">
                        <span>{cardDisp.shortBadgeLabel || t("★ 3. Đoán Dịch Tinh Túy", "★ 3. Essence of Changes")}</span>
                      </span>
                    ) : mode === "cuu_cung" && idx === 0 ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-amber-950 text-[#FEF08A] border-2 border-[#F59E0B] shadow-[0_0_18px_rgba(245,158,11,0.55)] backdrop-blur-sm">
                        <span>{cardDisp.shortBadgeLabel || t("★ Lá 1: Trung Cung (5)", "★ Card 1: Center Palace (5)")}</span>
                      </span>
                    ) : mode === "thap_tinh" && idx === 1 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleCard2Reversed();
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold shadow-xl transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                          isCard2Reversed
                            ? "bg-rose-950 text-rose-200 border-2 border-rose-500 shadow-rose-950/60"
                            : "bg-emerald-950 text-emerald-200 border-2 border-emerald-500 shadow-emerald-950/60"
                        }`}
                        title={t("Bấm vào đây để đổi chiều Lá 2: Xuôi (Hỗ Trợ) ↔ Ngược (Trở Ngại)", "Click to flip Card 2: Upright (Support) ↔ Reversed (Obstacle)")}
                      >
                        <span>
                          {isCard2Reversed
                            ? t("2. Ngược: Trở Ngại", "2. Reversed: Obstacle")
                            : t("2. Xuôi: Hỗ Trợ", "2. Upright: Support")}
                        </span>
                        <span className="text-[10px] text-amber-300">🔄</span>
                      </button>
                    ) : mode === "thap_tinh" && idx === 0 ? (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-zinc-900/95 text-amber-200 border border-amber-600/60 shadow-lg backdrop-blur-sm">
                        {t("1. Tình Huống Hiện Tại", "1. Present Situation")}
                      </span>
                    ) : mode === "thap_tinh" && idx === 9 ? (
                      <span className="inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-amber-950/95 text-amber-200 border border-amber-500/80 shadow-lg backdrop-blur-sm">
                        {t("10. Lá Bài Khuyên Bảo", "10. Guiding Counsel")}
                      </span>
                    ) : mode === "thap_nhat" && idx === 0 ? (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-zinc-900/95 text-amber-200 border border-amber-600/60 shadow-lg backdrop-blur-sm">
                        {t("1. Tình Huống Hiện Tại", "1. Present Situation")}
                      </span>
                    ) : mode === "thap_nhat" && idx === 1 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleCard2AReversed();
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold shadow-xl transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                          isCard2AReversed
                            ? "bg-rose-950 text-rose-200 border-2 border-rose-500 shadow-rose-950/60"
                            : "bg-emerald-950 text-emerald-200 border-2 border-emerald-500 shadow-emerald-950/60"
                        }`}
                        title={t("Bấm để đổi chiều Lá 2A: Xuôi (Bổ Trợ Tích Cực) ↔ Ngược (Bổ Trợ Suy Yếu)", "Flip Card 2A: Upright (Support) ↔ Reversed (Weakened)")}
                      >
                        <span>{isCard2AReversed ? t("2A. Ngược: Bổ Trợ Suy", "2A. Rev: Weak Support") : t("2A. Xuôi: Bổ Trợ", "2A. Up: Support")}</span>
                        <span className="text-[10px] text-amber-300">🔄</span>
                      </button>
                    ) : mode === "thap_nhat" && idx === 2 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleCard2BReversed();
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold shadow-xl transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                          isCard2BReversed
                            ? "bg-emerald-950 text-emerald-200 border-2 border-emerald-500 shadow-emerald-950/60"
                            : "bg-rose-950 text-rose-200 border-2 border-rose-500 shadow-rose-950/60"
                        }`}
                        title={t("Bấm để đổi chiều Lá 2B: Xuôi (Thách Thức Trở Ngại) ↔ Ngược (Áp Lực Giảm Nhẹ)", "Flip Card 2B: Upright (Challenge) ↔ Reversed (Easing)")}
                      >
                        <span>{isCard2BReversed ? t("2B. Ngược: Áp Lực Giảm", "2B. Rev: Easing") : t("2B. Xuôi: Thách Thức", "2B. Up: Challenge")}</span>
                        <span className="text-[10px] text-amber-300">🔄</span>
                      </button>
                    ) : mode === "thap_nhat" && idx === 10 ? (
                      <span className="inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-amber-950/95 text-amber-200 border border-amber-500/80 shadow-lg backdrop-blur-sm">
                        {t("10. Lá Bài Khuyên Bảo", "10. Guiding Counsel")}
                      </span>
                    ) : mode === "thap_nhi" && card.isMenhCung ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] sm:text-xs font-serif font-bold bg-amber-950 text-[#FEF08A] border-2 border-[#F59E0B] shadow-[0_0_18px_rgba(245,158,11,0.55)] backdrop-blur-sm">
                        <span>{cardDisp.shortBadgeLabel || `★ ${t("Cung Mệnh", "Life Palace")} · ${card.branchName || ""}`}</span>
                      </span>
                    ) : (
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-xs font-serif font-bold bg-zinc-900/90 text-stone-100 border border-stone-600/60 shadow-lg backdrop-blur-sm">
                        {cardDisp.shortBadgeLabel || cardDisp.positionLabel}
                      </span>
                    )}
                  </div>
                )}

              <div
                ref={(el) => { pullShellRefs.current[idx] = el; }}
                className="destiny-card-pull-shell"
              >
                {/* Hào quang & bóng đổ hoàng kim compositor-only khi kéo lá bài ra */}
                <div
                  aria-hidden="true"
                  className="destiny-card-pull-halo pointer-events-none absolute inset-0 -z-10 rounded-2xl"
                />

                <div
                  className={`destiny-card-inner relative w-full h-full rounded-2xl overflow-hidden cursor-pointer bg-zinc-950/90 shadow-2xl ${
                    (mode === "thap_tinh" && idx === 1 && isCard2Reversed) ||
                    (mode === "thap_nhat" && ((idx === 1 && isCard2AReversed) || (idx === 2 && isCard2BReversed)))
                      ? "rotate-180"
                      : ""
                  } ${
                    (mode === "thap_nhi" && card.isMenhCung) ||
                    (mode === "cuu_cung" && idx === 0) ||
                    ((mode === "khong_minh" || mode === "ngu_che") && idx === 2)
                      ? "ring-2 ring-[#F59E0B] shadow-[0_0_28px_rgba(245,158,11,0.45)]"
                      : ""
                  }`}
                  style={{ transformStyle: "preserve-3d", transformOrigin: "center center" }}
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    {/* Nền tối dự phòng */}
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3 text-center"
                      style={{ background: "linear-gradient(160deg,#2D2820 0%,#1C1A15 100%)" }}
                    >
                      <span className="card-symbol text-3xl sm:text-4xl opacity-65 z-10">{card.symbol}</span>
                      <div className="z-10 text-center">
                        <span className="card-name text-white font-semibold text-xs sm:text-sm tracking-wider block">
                          {cardDisp.name}
                        </span>
                        <span className="text-[10px] text-[#C4963E] block mt-0.5 opacity-80">
                          {card.type === "yao" ? t("Hào Từ Chu Dịch", "I Ching Moving Line") : t("64 Quẻ Chu Dịch", "64 I Ching Hexagrams")}
                        </span>
                      </div>
                    </div>

                    {/* Ảnh thẻ bài (VI: assets/oss · EN: yilore-cards/en & assets/oss_en) */}
                    <img
                      alt={cardDisp.name}
                      loading={idx === Math.floor(cards.length / 2) ? "eager" : "lazy"}
                      decoding="async"
                      draggable={false}
                      className={`relative z-10 w-full h-full pointer-events-none select-none rounded-2xl ${
                        card.type === "yao" ? "object-contain bg-zinc-950/90 drop-shadow-md" : "object-cover"
                      }`}
                      src={cardDisp.front}
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        const fallback = isEn
                          ? `/yilore-cards/en/${card.hexNumber}a-en.webp`
                          : card.type === "yao"
                          ? `/assets/oss/${card.hexNumber}/${card.hexNumber}-${card.yaoNumber}a.webp`
                          : `/assets/oss/${card.hexNumber}/${card.hexNumber}a.webp`;
                        if (target.src !== fallback && !target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                    />

                    {/* Tia ánh sáng phản chiếu hoàng kim khi kéo lá bài ra */}
                    <div
                      aria-hidden="true"
                      className="destiny-card-pull-sheen pointer-events-none absolute inset-0 z-[18] rounded-2xl"
                    />

                    {/* Viền chỉ vàng */}
                    <div
                      className="destiny-card-gold-rim absolute inset-0 pointer-events-none rounded-2xl z-20"
                      style={{ border: "1px solid rgba(196,150,62,0.32)" }}
                    />
                  </div>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          5. SECTION 3: FEATURES SECTION – HƯƠNG ÁN KHỞI NIỆM & CỬU NHỊ COMMAND DOCK
          ══════════════════════════════════════════════════════════════════ */}
      <section
        ref={featuresSecRef}
        id="features-section"
        className="relative py-20 sm:py-32 px-5 sm:px-8 bg-gradient-to-b from-[#F6F3EB] via-[#FAF7F0] to-[#EFE8D8] border-t border-[#C4963E]/25 overflow-hidden"
      >
        {/* Họa tiết núi vẽ mountain.svg ở góc trái dưới */}
        <div className="pointer-events-none absolute left-0 bottom-20 z-[1] opacity-90">
          <img
            alt="mountain decoration"
            loading="lazy"
            width={1200}
            height={720}
            decoding="async"
            className="w-96 sm:w-[34rem] md:w-[46rem] h-auto"
            src="/assets/mountain.svg"
          />
        </div>

        <div className="relative z-10 max-w-2xl mx-auto">
          <div>
            {/* Văn bản tính năng, Hương Án Khởi Niệm & Cửu Nhị Command Dock */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16130F]/90 border border-[#C4963E]/50 mb-5 shadow-xs">
                <span className="text-[#D4AF37] text-xs">☯</span>
                <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F3E5AB]">
                  {t("AI × KINH DỊCH × HUYỀN HỌC PHƯƠNG ĐÔNG", "CUU NHI × I CHING × EASTERN WISDOM")}
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1813] font-serif leading-tight mb-5">
                {t("Mang trí tuệ cổ nhân vào", "Bringing ancient wisdom into")}
                <br />
                <span className="text-[#B8862D]">{t("cuộc sống hôm nay", "everyday decisions")}</span>
              </h2>
              <p className="text-base sm:text-lg leading-relaxed mb-7 text-[#5A5043] font-serif">
                {t(
                  "Khi bạn cảm thấy bế tắc trong sự nghiệp, tình cảm hay những ngã rẽ cuộc đời, I Ching Tarot kết hợp phương pháp chiêm bốc cổ truyền và trí tuệ Cửu Nhị để chuyển hóa sự phức tạp thành hướng dẫn rõ ràng, có thể hành động.",
                  "Whenever you stand at a crossroads in career, relationships, or life direction, I Ching Tarot unites timeless classical divination with Little Dragon Cuu Nhi's insight—turning uncertainty into clear, actionable guidance."
                )}
              </p>

              <div className="space-y-3.5 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[rgba(196,150,62,0.18)] border border-[#C4963E]/40">
                    <div className="w-2 h-2 rounded-full bg-[#C4963E]" />
                  </div>
                  <span className="text-sm sm:text-base text-[#3D352B]">
                    {t(
                      "Luận giải Tiểu Long Cửu Nhị: hướng dẫn tập trung, sắc sảo cho từng câu hỏi cụ thể của bạn",
                      "Little Dragon Cuu Nhi Readings: focused, nuanced counsel tailored to your specific question"
                    )}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[rgba(196,150,62,0.18)] border border-[#C4963E]/40">
                    <div className="w-2 h-2 rounded-full bg-[#C4963E]" />
                  </div>
                  <span className="text-sm sm:text-base text-[#3D352B]">
                    {TEMPORARILY_HIDE_OTHER_SPREADS
                      ? t(
                          "Quẻ Khổng Minh & Đoán Dịch Tinh Túy: Bốc 3 lá Tam Tài (lấy lá cuối làm Quẻ Chủ), 384 quẻ xăm Gia Cát & Xí ngầu 12 mặt Cố Cung",
                          "Zhuge Liang Oracle & Imperial Essence of Changes: Draw 3 cards (3rd card as Primary), 384 classical oracles & 12-sided Palace die"
                        )
                      : t(
                          "Đa dạng phương pháp: Bốc bài, Xăm Khổng Minh, Đoán Dịch Tinh Túy, Cỏ Thi, 3 Đồng Xu, Mai Hoa, Lục Nhâm",
                          "Multiple classical methods: Card Draw, Zhuge Liang Oracle, Essence of Changes, Yarrow Stalks, Three Coins, Plum Blossom & Six Ren"
                        )}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[rgba(196,150,62,0.18)] border border-[#C4963E]/40">
                    <div className="w-2 h-2 rounded-full bg-[#C4963E]" />
                  </div>
                  <span className="text-sm sm:text-base text-[#3D352B]">
                    {t(
                      "12 trận pháp trải bài từ đơn giản đến chuyên sâu (Đơn Quẻ, Khổng Minh, Tinh Túy, Thất Tinh, Cửu Cung, Thập Nhị Cung) kèm chế độ Random linh hoạt",
                      "12 sacred spread layouts from single-card focus to Zhuge Liang, Essence of Changes, Seven Stars, Nine Palaces, and Twelve Houses with instant Random mode"
                    )}
                  </span>
                </div>
              </div>

              {/* MODULE: CỬU NHỊ COMMAND DOCK */}
              <div
                id="cuunhi-command-dock"
                className="mt-6 w-full scroll-mt-24 rounded-2xl border border-[#C4963E]/45 p-4 sm:p-5 backdrop-blur-xl flex flex-col gap-3.5"
                style={{
                  background: "linear-gradient(180deg, rgba(253, 251, 247, 0.92) 0%, rgba(243, 236, 224, 0.88) 100%)",
                  boxShadow:
                    "0 16px 38px -10px rgba(92, 74, 44, 0.14), 0 2px 8px rgba(92, 74, 44, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
                }}
              >
                {/* Header Thanh Pháp Khí */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C4963E]/25 pb-2.5">
                  <span className="text-[11px] font-serif font-bold uppercase tracking-[0.18em] text-[#6E4E16] flex items-center gap-1.5">
                    <span className="text-[#B8862D] text-xs" aria-hidden="true">☯</span>
                    <span>
                      {t("Cửu Nhị Command Dock · Chọn Trận Pháp", "Cuu Nhi Command Dock · Select Spread")}
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {hasActiveSpread && isRitualCompleted && (
                      <span className="text-[10px] font-bold text-[#F3E5AB] bg-[#1C1610] border border-[#D4AF37] px-2.5 py-0.5 rounded-full shadow-2xs">
                        {t("✦ Đắc Pháp", "✦ Empowered")}
                      </span>
                    )}
                    {hasActiveSpread && isKeepCards && (
                      <span className="text-[10px] font-semibold text-[#7A5518] bg-[#FAF0D7] border border-[#C4963E]/55 px-2.5 py-0.5 rounded-full">
                        {t("🔒 Đang khóa bài", "🔒 Cards Locked")}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleStartUserGuideTour}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-serif font-bold text-[#6E4E16] hover:text-[#1C1610] bg-[#FAF0D7]/90 hover:bg-[#F3E5AB] border border-[#C4963E]/60 transition cursor-pointer shadow-2xs active:scale-95"
                      title={t(
                        "Mở hướng dẫn sử dụng tương tác 4 bước",
                        "Open 4-step interactive guide"
                      )}
                    >
                      <Compass className="w-3 h-3 text-[#B8862D]" aria-hidden="true" />
                      <span>{t("Hướng dẫn", "Guide")}</span>
                    </button>
                  </div>
                </div>

                {/* CỤM 1: BẢNG CHỌN 12 TRẬN PHÁP & NÚT RANDOM (MỞ TỰ DO TRÊN TRANG CHỦ) */}
                <SpreadSelectorToolbar
                  idPrefix="cmd-dock-mode"
                  containerId="cuunhi-spread-selector-grid"
                  variant="xuan-dock"
                  isEn={isEn}
                  hasActiveSpread={hasActiveSpread}
                  activeMode={mode}
                  spreadChoice={spreadChoice}
                  ritualStage={ritualStage}
                  isRandomRolling={isRandomRolling}
                  ariaControls="destiny-cards"
                  onSelectSpread={(spMode) => handleSelectSpreadOption(spMode, true)}
                  onSelectRandom={() => handleSelectRandomOption(true)}
                />

                {/* Nút Đổi Chiều Lá 2 khi đang ở Thập Tinh Trận (10 Lá) */}
                {hasActiveSpread && mode === "thap_tinh" && (
                  <button
                    type="button"
                    onClick={handleToggleCard2Reversed}
                    className={`inline-flex items-center justify-center gap-1.5 w-full px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95 ${
                      isCard2Reversed
                        ? "bg-rose-50/95 text-rose-900 border border-rose-400/70"
                        : "bg-emerald-50/95 text-emerald-900 border border-emerald-400/70"
                    }`}
                    title={t(
                      "Bấm để đổi thế Lá thứ 2: Chiều Xuôi (Hỗ Trợ) ↔ Chiều Ngược (Trở Ngại)",
                      "Click to flip Card 2: Upright (Support) ↔ Reversed (Obstacle)"
                    )}
                  >
                    <span>🔄</span>
                    <span>
                      {isCard2Reversed
                        ? t("Thế Lá Thứ 2: Chiều Ngược (Trở Ngại)", "Card 2 Orientation: Reversed (Obstacle)")
                        : t("Thế Lá Thứ 2: Chiều Xuôi (Hỗ Trợ)", "Card 2 Orientation: Upright (Support)")}
                    </span>
                  </button>
                )}

                {/* Cụm Đổi Chiều Lá 2A & 2B khi đang ở Thập Tinh Mở Rộng (11 Lá) */}
                {hasActiveSpread && mode === "thap_nhat" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleCard2AReversed}
                      className={`inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95 ${
                        isCard2AReversed
                          ? "bg-rose-50/95 text-rose-900 border border-rose-400/70"
                          : "bg-emerald-50/95 text-emerald-900 border border-emerald-400/70"
                      }`}
                      title={t(
                        "Đổi chiều Lá 2A: Chiều Xuôi (Bổ Trợ Tích Cực) ↔ Chiều Ngược (Bổ Trợ Suy Yếu)",
                        "Flip Card 2A: Upright (Strong Support) ↔ Reversed (Weakened Support)"
                      )}
                    >
                      <span>🔄</span>
                      <span>
                        {isCard2AReversed
                          ? t("Lá 2A: Ngược (Bổ Trợ Suy)", "Card 2A: Reversed (Weak Support)")
                          : t("Lá 2A: Xuôi (Bổ Trợ)", "Card 2A: Upright (Support)")}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleCard2BReversed}
                      className={`inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95 ${
                        isCard2BReversed
                          ? "bg-emerald-50/95 text-emerald-900 border border-emerald-400/70"
                          : "bg-rose-50/95 text-rose-900 border border-rose-400/70"
                      }`}
                      title={t(
                        "Đổi chiều Lá 2B: Chiều Xuôi (Thách Thức Trở Ngại) ↔ Chiều Ngược (Áp Lực Giảm Nhẹ)",
                        "Flip Card 2B: Upright (Challenge) ↔ Reversed (Easing Pressure)"
                      )}
                    >
                      <span>🔄</span>
                      <span>
                        {isCard2BReversed
                          ? t("Lá 2B: Ngược (Áp Lực Giảm)", "Card 2B: Reversed (Easing)")
                          : t("Lá 2B: Xuôi (Thách Thức)", "Card 2B: Upright (Challenge)")}
                      </span>
                    </button>
                  </div>
                )}

                {/* Thanh hiển thị ★ Lá 3 Quẻ Khổng Minh & Gieo lại Hào Động khi đang ở Quẻ Khổng Minh (3 Lá) */}
                {hasActiveSpread && mode === "khong_minh" && cards[2] && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#FAF0D7]/95 border border-[#C4963E]/70 text-xs font-serif text-[#5C3D0E] shadow-2xs">
                    <span className="font-bold flex flex-wrap items-center gap-1.5">
                      <span className="text-[#B8862D]">★</span>
                      <span>
                        {isEn ? (
                          <>
                            Card 3 (Zhuge Liang Oracle #{cards[2].khongMinhOracleNum || 1}):{" "}
                            {getHexagramEn(cards[2].hexNumber)?.name || cards[2].name} · Moving Line{" "}
                            {cards[2].khongMinhLine || 1}{" "}
                            <span className="font-normal text-[#7A5518]">
                              ({cards[2].khongMinhFromMain64 ? "64 Main Cards ➔ Random Line" : "384 Moving-Line Deck"})
                            </span>
                          </>
                        ) : (
                          <>
                            Lá 3 (Quẻ Khổng Minh #{cards[2].khongMinhOracleNum || 1}): {cards[2].name} · Động Hào {cards[2].khongMinhLine || 1}{" "}
                            <span className="font-normal text-[#7A5518]">
                              ({cards[2].khongMinhFromMain64 ? "64 Lá Chính ➔ Random Hào" : "Bộ 384 Hào"})
                            </span>
                          </>
                        )}
                      </span>
                    </span>
                    {cards[2].khongMinhFromMain64 && (
                      <button
                        type="button"
                        onClick={handleRerollKhongMinhLine}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1C1610] hover:brightness-125 text-[#F3E5AB] text-[11px] font-bold border border-[#D4AF37]/80 transition cursor-pointer active:scale-95"
                        title={t("Random sang 1 hào động khác (1–6) cho lá Quẻ Chính thứ 3", "Randomize another moving line (1–6) for Card 3")}
                      >
                        <span>🎲</span>
                        <span>{t("Random Hào Động", "Reroll Line")}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Thanh hiển thị ★ Lá 3 Đoán Dịch Tinh Túy (Xí Ngầu Tự Gieo & Can Ngày Xem Tự Động) */}
                {hasActiveSpread && mode === "ngu_che" && cards[2] && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#FAF0D7]/95 border border-[#C4963E]/70 text-xs font-serif text-[#5C3D0E] shadow-2xs">
                    <span className="font-bold flex flex-wrap items-center gap-1.5">
                      <span className="text-[#B8862D]">★</span>
                      <span>
                        {isEn ? (
                          <>
                            Card 3 (Imperial Essence of Changes): #{cards[2].hexNumber}{" "}
                            {getHexagramEn(cards[2].hexNumber)?.name || cards[2].name} · Auto-Rolled Die #{nguCheDice}/12 (
                            {NGU_CHE_DICE_EN[nguCheDice]?.short || "Yang Judgment"}) ·{" "}
                            {NGU_CHE_DAY_STEMS_EN[getTodayNguCheDayMeta(nguCheCastTimestamp).activeCanIdx]?.stem || "Jia Day"}
                          </>
                        ) : (
                          <>
                            Lá 3 (Quẻ Chủ Đoán Dịch Tinh Túy): #{cards[2].hexNumber} {cards[2].name} · Xí Ngầu Tự Gieo #{nguCheDice}/12 (
                            {NGU_CHE_DICE_ITEMS.find((d) => d.diceNumber === nguCheDice)?.shortLabel || "Thoán Dương"}) · Ngày{" "}
                            {getTodayNguCheDayMeta(nguCheCastTimestamp).dayStem.canVi}
                          </>
                        )}
                      </span>
                    </span>
                  </div>
                )}

                {/* Thanh hiển thị & Gieo lại ★ Cung Mệnh ngẫu nhiên khi đang ở Thập Nhị Cung (12 Lá) */}
                {hasActiveSpread && mode === "thap_nhi" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#FAF0D7]/95 border border-[#C4963E]/70 text-xs font-serif text-[#5C3D0E] shadow-2xs">
                    <span className="font-bold flex items-center gap-1.5">
                      <span className="text-[#B8862D]">★</span>
                      <span>
                        {isEn ? (
                          <>
                            Auto Life Palace: {TWELVE_BRANCHES_EN[menhBranchNumber]?.name || "Tiger (Yin)"} (
                            {TWELVE_BRANCHES_EN[menhBranchNumber]?.lunarMonth || "Lunar Month 1"})
                          </>
                        ) : (
                          <>
                            Cung Mệnh tự động: Địa Chi{" "}
                            {TWELVE_BRANCHES_DATA.find((b) => b.number === menhBranchNumber)?.name || "Dần"} (
                            {TWELVE_BRANCHES_DATA.find((b) => b.number === menhBranchNumber)?.lunarMonth || "Tháng Giêng"})
                          </>
                        )}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRerollMenhBranch}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1C1610] hover:brightness-125 text-[#F3E5AB] text-[11px] font-bold border border-[#D4AF37]/80 transition cursor-pointer active:scale-95"
                      title={t("Random sang vị trí Địa Chi khác làm ★ Cung Mệnh", "Reroll the ★ Life Palace branch")}
                    >
                      <span>🎲</span>
                      <span>{t("Random Cung Mệnh", "Reroll Life Palace")}</span>
                    </button>
                  </div>
                )}

                {/* CỤM 2 & 3: QUẢN TRỊ BÀN QUẺ & NÚT CHÉP TOÀN THƯ AI */}
                <div className="flex flex-col gap-2.5">
                  <div id="cuunhi-command-dock-controls" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                    {/* Nút Khóa / Giữ nguyên */}
                    <RitualHoldButton
                      id="hero-action-keep-cards"
                      active={isKeepCards}
                      onClick={(isRitual) => handleToggleKeepCards(isRitual)}
                      className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer select-none ${
                        isKeepCards
                          ? "bg-[#F5E8C7] text-[#5C3D0E] border border-[#C4963E] font-bold shadow-2xs"
                          : "bg-[#FAF6EE]/90 hover:bg-[#EFE6D5] text-[#4A3B28] border border-[#C4963E]/30"
                      }`}
                      title={t(
                        "Ô giữ nguyên: Bật/Tắt giữ nguyên các lá bài hiện tại khi đổi trận pháp",
                        "Toggle Keep Cards to preserve or redraw cards"
                      )}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          isKeepCards
                            ? "bg-[#B8862D] text-white"
                            : "border border-[#9E8A68] bg-white/80 text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span className="truncate">{t("Giữ nguyên", "Keep Cards")}</span>
                    </RitualHoldButton>

                    {/* Nút Lưu Quẻ */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!hasActiveSpread) {
                          setCopiedToast(
                            isEn
                              ? "🕯️ Please draw a spread first before saving!"
                              : "🕯️ Bạn chưa khởi trận pháp! Hãy bấm “☯ Bắt Đầu Bốc Quẻ” hoặc chọn một Trận Pháp để rút bài trước."
                          );
                          setTimeout(() => setCopiedToast(null), 3500);
                          return;
                        }
                        setIsSaveDialogOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF6EE]/90 hover:bg-[#EFE6D5] text-[#4A3B28] hover:text-[#1C1610] border border-[#C4963E]/35 transition cursor-pointer active:scale-95 select-none shadow-2xs"
                      title={t("Lưu trải bài hiện tại kèm Câu hỏi AI và Đáp án tự điền", "Save this reading with your question and notes")}
                    >
                      <Bookmark className="w-3.5 h-3.5 text-[#B8862D]" />
                      <span>{t("Lưu Quẻ", "Save")}</span>
                    </button>

                    {/* Nút Mở Quẻ */}
                    <button
                      type="button"
                      onClick={() => {
                        reloadSavedSpreads();
                        setIsSavedSpreadsModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF6EE]/90 hover:bg-[#EFE6D5] text-[#4A3B28] hover:text-[#1C1610] border border-[#C4963E]/35 transition cursor-pointer active:scale-95 select-none shadow-2xs"
                      title={t("Mở danh sách các quẻ đã lưu", "Open your saved readings")}
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-[#B8862D]" />
                      <span>{t("Mở Quẻ", "Saved")}</span>
                      {savedSpreads.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#1C1610] text-[#F3E5AB]">
                          {savedSpreads.length}
                        </span>
                      )}
                    </button>

                    {/* Nút Quẻ Tạm Thời */}
                    <button
                      type="button"
                      onClick={() => {
                        reloadTempSpreads();
                        setIsTempSpreadsModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF6EE]/90 hover:bg-[#EFE6D5] text-[#4A3B28] hover:text-[#1C1610] border border-[#C4963E]/35 transition cursor-pointer active:scale-95 select-none shadow-2xs"
                      title={t("Mở danh sách các quẻ tạm thời mới mở hôm nay chưa nhấn lưu", "View today's unsaved draws")}
                    >
                      <Clock className="w-3.5 h-3.5 text-[#B8862D]" />
                      <span className="truncate">{t("Quẻ Tạm", "Recent")}</span>
                      {tempSpreads.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#F3E5AB] text-[#5C3D0E] border border-[#C4963E]/60">
                          {tempSpreads.length}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* CỤM 3: HERO CTA - MỞ RA SAU LẦN NHẤN 3 (KÍNH NHÂN) */}
                  <div className="relative w-full">
                    {ritualStage < 3 ? (
                      <button
                        type="button"
                        onClick={() => handleStartDivinationOrShuffle(false)}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B8862D]/70 bg-[#FAF2DF] px-4 py-3 text-xs sm:text-sm font-serif font-bold text-[#5C3D0E] transition hover:border-[#9E2A2B] hover:bg-[#F5E6C4] active:scale-[0.99]"
                      >
                        <span aria-hidden="true">☯</span>
                        <span>
                          {ritualStage === 0
                            ? t("Bắt Đầu Bốc Quẻ (Lần 1 · Kính Thiên)", "Start Divination (Tap 1 · Heaven)")
                            : ritualStage === 1
                            ? t("Bắt Đầu Bốc Quẻ (Lần 2 · Kính Địa)", "Start Divination (Tap 2 · Earth)")
                            : t("Bắt Đầu Bốc Quẻ (Lần 3 · Kính Nhân)", "Start Divination (Tap 3 · Human)")}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        id="btn-copy-all-for-ai"
                        onClick={handleCopyCardsForAI}
                        data-copied={copiedAI ? "" : undefined}
                        data-failed={copyAiFailed ? "" : undefined}
                        className={`min-w-[24px] min-h-[24px] inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-serif font-bold transition shadow-md select-none ${
                          copiedAI
                            ? "bg-emerald-700 text-white border border-emerald-400 cursor-pointer active:scale-[0.99]"
                            : copyAiFailed
                            ? "bg-rose-700 text-white border border-rose-400 cursor-pointer active:scale-[0.99]"
                            : "text-[#F5E6C4] border border-[#D4AF37]/85 hover:brightness-110 cursor-pointer active:scale-[0.99]"
                        }`}
                        style={
                          copiedAI || copyAiFailed
                            ? undefined
                            : {
                                background: "linear-gradient(135deg, #2A2118 0%, #1C1610 55%, #261D14 100%)",
                                boxShadow: "0 10px 24px -4px rgba(28, 22, 16, 0.28), inset 0 1px 0 rgba(212, 175, 55, 0.35)",
                              }
                        }
                        title={t(
                          "Sao chép toàn bộ quẻ bài & câu hỏi cho AI luận giải",
                          "Copy the full spread, moving lines & your question for deep reading"
                        )}
                      >
                        <span className="text-base text-[#E5C158] shrink-0" aria-hidden="true">
                          {copiedAI ? "✓" : copyAiFailed ? "!" : "⚡"}
                        </span>
                        <span>
                          {copiedAI
                            ? t("Đã Sao Chép Toàn Bộ Quẻ Cho AI!", "Copied Full Spread to Clipboard!")
                            : copyAiFailed
                            ? t("Sao Chép Lỗi — Bấm Để Thử Lại", "Copy Failed — Click to Retry")
                            : t("Chép Toàn Bộ Quẻ Bài & Câu Hỏi Cho AI", "Copy Full Reading & Question for AI")}
                        </span>
                        {(userIntentQuestion.trim() || userCustomAnswer.trim()) && !copiedAI && !copyAiFailed && (
                          <span className="text-[10px] font-sans font-bold text-[#1C1610] bg-[#F3E5AB] px-2 py-0.5 rounded-full border border-[#D4AF37]">
                            {t("+Kèm Tâm Niệm", "+With Question")}
                          </span>
                        )}
                      </button>
                    )}
                    <span
                      role="status"
                      className={`sr-only transition-opacity duration-150 ${
                        copyAiLiveStatus ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      {copyAiLiveStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* KHỐI 3: CỤM NÚT DONATE & NGÔN NGỮ / ĐĂNG NHẬP */}
              <div className="mt-5 w-full flex flex-wrap items-center justify-between gap-3">
                {/* Nút Donate Ủng Hộ Dự Án */}
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenDonateModal) onOpenDonateModal();
                    else window.dispatchEvent(new CustomEvent("open-donate-modal"));
                  }}
                  className="group inline-flex h-11 items-center gap-2 px-4 rounded-full text-amber-900 font-serif text-xs sm:text-sm font-bold cursor-pointer transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                  style={{
                    background: "linear-gradient(180deg, #FFFDF8 0%, #F9F0DF 100%)",
                    border: "1px solid rgba(212, 175, 55, 0.75)",
                    boxShadow: "0 6px 18px rgba(184, 134, 45, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
                  }}
                  title={t("Quét mã QR donate ủng hộ dự án Cửu Nhị", "Support the Cuu Nhi I Ching project")}
                >
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500/20 group-hover:scale-110 transition-transform" />
                  <span>{t("Donate Ủng Hộ", "Support Project")}</span>
                  <QrCode className="w-3.5 h-3.5 text-amber-600" />
                </button>

                {/* Ngôn ngữ & Đăng nhập / Tài khoản Cửu Nhị */}
                <div
                  className="inline-flex h-11 items-center gap-2 rounded-full px-1.5 pl-3 backdrop-blur-md"
                  style={{
                    background: "linear-gradient(180deg, #FDFBF7 0%, #F2EAE0 100%)",
                    border: "1px solid rgba(196, 150, 62, 0.55)",
                    boxShadow: "0 6px 18px rgba(110, 90, 55, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
                  }}
                >
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                      aria-expanded={isLangMenuOpen}
                      aria-haspopup="true"
                      className="flex h-8 min-w-[44px] cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-serif font-bold text-[#4A3B28] transition hover:text-[#1C1610] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
                      aria-label={t("Chuyển đổi ngôn ngữ", "Switch language")}
                      title={t("Chuyển đổi ngôn ngữ", "Switch language")}
                    >
                      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-[#996515]">
                        <path d="M12 22a10 10 0 100-20 10 10 0 000 20zM2 12h20" stroke="currentColor" strokeWidth="1.6" />
                        <path d="M12 2a15 15 0 000 20M12 2a15 15 0 010 20" stroke="currentColor" strokeWidth="1.6" />
                      </svg>
                      <span className="uppercase tracking-wider text-[11px]">{lang.toUpperCase()}</span>
                    </button>
                    {isLangMenuOpen && (
                      <div
                        className="absolute bottom-full left-0 z-[120] mb-2 min-w-[11rem] rounded-xl border border-[#C4963E]/45 bg-[#FDFBF7] py-1 shadow-xl text-left"
                        onKeyDown={(e) => {
                          if (e.key === "Escape") setIsLangMenuOpen(false);
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setLang("vi");
                            setIsLangMenuOpen(false);
                          }}
                          aria-current={lang === "vi" ? "true" : undefined}
                          className={`w-full text-left flex items-center justify-between px-3 py-2 text-sm transition cursor-pointer ${
                            lang === "vi"
                              ? "bg-[#F5E8C7]/80 text-[#5C3D0E] font-bold"
                              : "text-[#4A3B28] hover:bg-[#FAF3E3]"
                          }`}
                        >
                          <span>🇻🇳 Tiếng Việt</span>
                          {lang === "vi" && <span aria-hidden="true">✓</span>}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLang("en");
                            setIsLangMenuOpen(false);
                          }}
                          aria-current={lang === "en" ? "true" : undefined}
                          className={`w-full text-left flex items-center justify-between px-3 py-2 text-sm transition cursor-pointer ${
                            lang === "en"
                              ? "bg-[#F5E8C7]/80 text-[#5C3D0E] font-bold"
                              : "text-[#4A3B28] hover:bg-[#FAF3E3]"
                          }`}
                        >
                          <span>🇬🇧 English</span>
                          {lang === "en" && <span aria-hidden="true">✓</span>}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Vạch ngăn cách Chỉ Vàng 2800K */}
                  <span className="h-4 w-[1px] bg-[#C4963E]/35" />

                  {currentUser ? (
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        id="btn-user-cuunhi-badge"
                        onClick={() => onEnterApp("yilore")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-b from-[#2A2118] to-[#1C1610] border border-[#D4AF37]/75 px-3.5 text-xs font-serif font-bold text-[#F3E5AB] transition hover:brightness-110 shadow-2xs cursor-pointer"
                        title={t("Nhấn để vào ứng dụng Cửu Nhị", "Open the Cuu Nhi App Suite")}
                      >
                        <span className="text-[#D4AF37]">☯</span>
                        <span className="max-w-[100px] truncate">{currentUser.name}</span>
                        {currentUser.isAdmin && (
                          <span className="text-[10px] bg-[#D4AF37] text-[#1C1610] font-bold px-1.5 py-0.5 rounded-full">Admin</span>
                        )}
                      </button>
                      {onLogout && (
                        <button
                          type="button"
                          onClick={onLogout}
                          className="inline-flex h-8 items-center justify-center rounded-full px-2.5 text-xs font-semibold text-[#6E5D47] hover:text-[#9E2A2B] hover:bg-[#EFE6D5] transition cursor-pointer"
                          title={t("Đăng xuất tài khoản Cửu Nhị", "Sign out of your account")}
                        >
                          {t("Thoát", "Sign Out")}
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      id="btn-web-signin"
                      onClick={() => onOpenAuthModal?.("login")}
                      className="inline-flex h-8 min-w-[5rem] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 text-xs font-serif font-bold text-[#F3E5AB] transition hover:brightness-110 cursor-pointer"
                      style={{
                        background: "linear-gradient(135deg, #2A2118 0%, #1C1610 100%)",
                        border: "1px solid rgba(212, 175, 55, 0.72)",
                        boxShadow: "0 4px 10px rgba(28, 22, 16, 0.22)",
                      }}
                    >
                      {t("Đăng nhập", "Sign In")}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Giữ nguyên neo vật lý ẩn để không ảnh hưởng engine cuộn bài */}
            <div
              ref={featuresAnchorRef}
              id="features-card-anchor"
              className="hidden pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* MODAL XEM CHI TIẾT KẾT QUẢ LUẬN GIẢI TRỰC TIẾP TỪ TRANG CHỦ */}
        {isDirectResultModalOpen && (
          <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="relative w-full max-w-3xl max-h-[88vh] rounded-2xl border-2 border-[#D4AF37] bg-[#FDFBF7] text-[#231C14] shadow-2xl flex flex-col overflow-hidden">
              <div
                className="px-5 py-3.5 flex items-center justify-between border-b border-[#C4963E]/40"
                style={{
                  background: "linear-gradient(135deg, #2A2118 0%, #1C1610 100%)",
                }}
              >
                <div className="flex items-center gap-2 text-[#F3E5AB] font-serif font-bold text-sm sm:text-base">
                  <span>☯</span>
                  <span>Bản Luận Giải Trực Tiếp Từ Trang Chủ · Cửu Nhị Đại Sư</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDirectResultModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#F3E5AB] flex items-center justify-center font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-2 px-5 pt-3 pb-2 bg-[#F6EFE2] border-b border-[#C4963E]/30 text-xs font-serif font-bold">
                <button
                  type="button"
                  onClick={() => setDirectResultActiveTab("interp")}
                  className={`px-3.5 py-1.5 rounded-lg cursor-pointer transition ${
                    directResultActiveTab === "interp"
                      ? "bg-[#8B1E22] text-[#FFF8E7] shadow-xs"
                      : "bg-white/80 text-[#5C3D0E] hover:bg-white"
                  }`}
                >
                  📜 Luận Giải Chi Tiết (4 Phần)
                </button>
                <button
                  type="button"
                  onClick={() => setDirectResultActiveTab("script")}
                  className={`px-3.5 py-1.5 rounded-lg cursor-pointer transition ${
                    directResultActiveTab === "script"
                      ? "bg-[#8B1E22] text-[#FFF8E7] shadow-xs"
                      : "bg-white/80 text-[#5C3D0E] hover:bg-white"
                  }`}
                >
                  🎙️ Kịch Bản Thuyết Minh Video 9:16
                </button>
                <button
                  type="button"
                  onClick={() => setDirectResultActiveTab("raw")}
                  className={`px-3.5 py-1.5 rounded-lg cursor-pointer transition ${
                    directResultActiveTab === "raw"
                      ? "bg-[#8B1E22] text-[#FFF8E7] shadow-xs"
                      : "bg-white/80 text-[#5C3D0E] hover:bg-white"
                  }`}
                >
                  ⚡ Nội Dung “Chép Cho AI” Từ Trang Chủ
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto flex-1 font-serif text-sm leading-relaxed whitespace-pre-wrap text-[#231C14]">
                {directResultActiveTab === "interp" &&
                  (directHomeResult?.full_interpretation ||
                    "Chưa có bản luận giải. Hãy nhấn nút “🚀 BẮT ĐẦU TỰ ĐỘNG HÓA TOÀN BỘ” để hệ thống tự chụp hình thẻ bài và luận giải trực tiếp từ trang chủ.")}
                {directResultActiveTab === "script" &&
                  (directHomeResult?.video_script ||
                    "Chưa có kịch bản giọng đọc. Hãy nhấn nút “🚀 BẮT ĐẦU TỰ ĐỘNG HÓA TOÀN BỘ” để tạo kịch bản và video 9:16.")}
                {directResultActiveTab === "raw" &&
                  (directHomeRawAIText ||
                    "Nhấn “🚀 BẮT ĐẦU TỰ ĐỘNG HÓA TOÀN BỘ” để tự động trích xuất toàn bộ nội dung Chép cho AI từ trang chủ.")}
              </div>

              <div className="px-5 py-3 bg-[#F6EFE2] border-t border-[#C4963E]/30 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#6E5D47]">
                  {directHomeResult?.hexagram_title
                    ? `Quẻ đã luận: ${directHomeResult.hexagram_title}`
                    : "Nguồn dữ liệu: Trực tiếp từ bàn bài đang hiển thị trên Trang Chủ"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStartDirectHomeAutomation}
                    disabled={isDirectHomeRunning}
                    className="px-4 py-1.5 rounded-lg bg-[#8B1E22] text-[#FFF8E7] text-xs font-serif font-bold hover:brightness-110 cursor-pointer"
                  >
                    {isDirectHomeRunning ? `Đang chạy (${directHomePercent}%)...` : "🚀 Luận Giải & Dựng Video Mới"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDirectResultModalOpen(false)}
                    className="px-4 py-1.5 rounded-lg bg-[#2A2118] text-[#F3E5AB] text-xs font-serif font-bold hover:brightness-110 cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          6. FOOTER
          ══════════════════════════════════════════════════════════════════ */}
      <footer className="bg-[#080810] py-10 px-6 text-center border-t border-white/10 text-stone-300">
        <div className="flex items-center justify-center gap-2.5 mb-4">
          <span className="h-8 w-8 rounded-xl bg-zinc-900 border border-[#C4963E]/40 flex items-center justify-center overflow-hidden">
            <BrandMark size={24} title={t("Cửu Nhị", "Cuu Nhi")} />
          </span>
          <span className="font-serif text-lg font-bold text-white tracking-wide">
            {t("I Ching Tarot · Cửu Nhị", "I Ching Tarot · Cuu Nhi")}
          </span>
        </div>

        <div className="flex items-center justify-center gap-6 mb-6 flex-wrap text-xs text-stone-400">
          <button type="button" onClick={() => onEnterApp("divination")} className="hover:text-white transition cursor-pointer">
            {t("☯ Bốc Quẻ", "☯ Divination")}
          </button>
          <button
            type="button"
            onClick={() => window.open(isEn ? "/en/hexagram/" : getHexagramsUrl(), "_blank", "noopener,noreferrer")}
            className="text-[#C4963E] hover:underline font-semibold cursor-pointer"
          >
            {t("📖 Bách Khoa 64 Quẻ Kinh Dịch ↗", "📖 64 Hexagrams Encyclopedia ↗")}
          </button>
          <button
            type="button"
            onClick={() => window.open(isEn ? "/en/blog/" : getBlogUrl(), "_blank", "noopener,noreferrer")}
            className="text-[#C4963E] hover:underline font-semibold cursor-pointer"
          >
            {t("📝 Blog Dịch Học ↗", "📝 I Ching Blog ↗")}
          </button>
          <button type="button" onClick={() => onEnterApp("pricing")} className="hover:text-white transition cursor-pointer">
            {t("Báo Giá", "Pricing")}
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenDonateModal) onOpenDonateModal();
              else window.dispatchEvent(new CustomEvent("open-donate-modal"));
            }}
            className="hover:text-amber-300 text-amber-400/90 font-semibold transition cursor-pointer flex items-center gap-1.5"
            title={t("Quét mã QR / PayPal donate ủng hộ dự án Cửu Nhị", "Support the Cuu Nhi project via QR or PayPal")}
          >
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500/30" aria-hidden="true" />
            <span>{t("Donate Ủng Hộ", "Support Project")}</span>
            <QrCode className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-x-5 gap-y-2 mb-5 flex-wrap text-xs text-stone-400">
          <a
            href={CONTACT_LINKS.zaloLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#E6D3A3] transition"
            title={t("Liên hệ Zalo tư vấn: 090 285 3305", "Contact via Zalo: +84 90 285 3305")}
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#C4963E]" aria-hidden="true" />
            <span>Zalo: {CONTACT_LINKS.zaloPhone}</span>
          </a>
          <a
            href={CONTACT_LINKS.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-emerald-400/90 hover:text-emerald-300 transition font-medium"
            title={t("Nhắn tin trực tiếp qua WhatsApp +84 386890390", "Chat directly on WhatsApp +84 386890390")}
          >
            <WhatsAppIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>{`WhatsApp: ${CONTACT_LINKS.whatsappPhone} ↗`}</span>
          </a>
          <a
            href={CONTACT_LINKS.paypalSendLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handlePayPalLinkClick("footer-paypal")}
            className="inline-flex items-center gap-1.5 text-sky-400/90 hover:text-sky-300 transition font-medium"
            title={t("Mở PayPal & sao chép thedat.hk@gmail.com", "Open PayPal & copy thedat.hk@gmail.com")}
          >
            {getContactCopyStatus("footer-paypal") === "copied" ? (
              <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            ) : (
              <PayPalIcon className="w-3.5 h-3.5 text-sky-400" />
            )}
            <span>
              {getContactCopyStatus("footer-paypal") === "copied"
                ? t("Đã chép PayPal: thedat.hk@gmail.com", "Copied PayPal: thedat.hk@gmail.com")
                : `PayPal: ${CONTACT_LINKS.paypalEmail}`}
            </span>
          </a>
        </div>

        <p className="text-[11px] text-stone-500 m-0">
          {t(
            "Kinh Dịch Chiêm Bốc · 周易塔羅 · Trí Tuệ Cổ Nhân 5.000 Năm",
            "I Ching Tarot Divination · Book of Changes · 5,000 Years of Eastern Wisdom"
          )}
        </p>
      </footer>

      {/* ══════════════════════════════════════════════════════════════════
          7. MODAL: CHI TIẾT THẺ BÀI (HỘP GẤM BẢO VẬT 2 MẶT)
          ══════════════════════════════════════════════════════════════════ */}
      {selectedCard && (() => {
        const selDisp = getCardDisplay(selectedCard);
        return (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4 bg-black/88 backdrop-blur-md overflow-y-auto"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="relative w-full max-w-lg sm:max-w-xl my-auto rounded-3xl bg-gradient-to-b from-[#1A1612] via-[#13100C] to-[#0E0B08] border-2 border-[#C4963E]/60 shadow-[0_0_70px_rgba(196,150,62,0.22)] p-5 sm:p-6 text-center text-stone-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Hào quang 2800K rọi từ đỉnh hộp gấm */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-56 opacity-45"
              style={{
                background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.35) 0%, transparent 70%)",
              }}
            />

            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-[#C4963E]/30 border border-[#C4963E]/30 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer z-10"
              title={t("Đóng bảng chi tiết", "Close card viewer")}
              aria-label={t("Đóng", "Close")}
            >
              ✕
            </button>

            {/* Bộ chuyển đổi góc nhìn: Cả 2 mặt / Mặt trước / Mặt sau */}
            <div className="relative z-10 inline-flex items-center justify-center gap-1 p-1 rounded-full bg-[#0B0907]/90 border border-[#C4963E]/40 mb-4">
              <button
                type="button"
                onClick={() => setModalCardView("both")}
                className={`px-3.5 py-1 rounded-full text-xs font-serif font-semibold transition cursor-pointer ${
                  modalCardView === "both"
                    ? "bg-gradient-to-r from-[#E5C158] to-[#C4963E] text-stone-950 font-bold shadow-md"
                    : "text-[#D8C8A8] hover:text-white"
                }`}
              >
                {t("✦ Cả 2 Mặt", "✦ Both Sides")}
              </button>
              <button
                type="button"
                onClick={() => setModalCardView("front")}
                className={`px-3.5 py-1 rounded-full text-xs font-serif font-semibold transition cursor-pointer ${
                  modalCardView === "front"
                    ? "bg-gradient-to-r from-[#E5C158] to-[#C4963E] text-stone-950 font-bold shadow-md"
                    : "text-[#D8C8A8] hover:text-white"
                }`}
              >
                {t("Mặt Trước", "Front")}
              </button>
              <button
                type="button"
                onClick={() => setModalCardView("back")}
                className={`px-3.5 py-1 rounded-full text-xs font-serif font-semibold transition cursor-pointer ${
                  modalCardView === "back"
                    ? "bg-gradient-to-r from-[#E5C158] to-[#C4963E] text-stone-950 font-bold shadow-md"
                    : "text-[#D8C8A8] hover:text-white"
                }`}
              >
                {t("Mặt Sau", "Back")}
              </button>
            </div>

            {/* Khung hiển thị các lá bài (Full hình 100% không bị crop xén) */}
            {modalCardView === "both" ? (
              <div className="relative z-10 flex items-center justify-center gap-3 sm:gap-6 mb-4">
                {/* Khung Mặt Trước */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-serif font-semibold text-[#F3E5AB] mb-1.5 flex items-center gap-1">
                    <span className="text-[#D4AF37]">✦</span> {t("Mặt Trước (Quẻ Tượng)", "Front (Hexagram Art)")}
                  </span>
                  <div
                    className={`relative rounded-2xl overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.65)] border-2 border-[#C4963E]/65 bg-[#0A0806] flex items-center justify-center p-1 group hover:border-[#F3E5AB] transition-transform duration-500 ${
                      (mode === "thap_tinh" && selectedCard.id === cards[1]?.id && isCard2Reversed) ||
                      (mode === "thap_nhat" &&
                        ((selectedCard.id === cards[1]?.id && isCard2AReversed) ||
                          (selectedCard.id === cards[2]?.id && isCard2BReversed)))
                        ? "rotate-180"
                        : ""
                    }`}
                    style={{
                      width: selectedCard.type === "yao" ? "150px" : "140px",
                      height: selectedCard.type === "yao" ? "200px" : "205px",
                      maxWidth: "42vw",
                      maxHeight: "36vh",
                    }}
                  >
                    <img
                      src={selDisp.front}
                      alt={`${selDisp.name} - ${t("Mặt trước", "Front")}`}
                      className="w-full h-full object-contain rounded-xl drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        const fallback = isEn
                          ? `/yilore-cards/en/${selectedCard.hexNumber}a-en.webp`
                          : selectedCard.type === "yao"
                          ? `/assets/oss/${selectedCard.hexNumber}/${selectedCard.hexNumber}-${selectedCard.yaoNumber}a.webp`
                          : `/assets/oss/${selectedCard.hexNumber}/${selectedCard.hexNumber}a.webp`;
                        if (target.src !== fallback && !target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Khung Mặt Sau */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-serif font-semibold text-[#F3E5AB] mb-1.5 flex items-center gap-1">
                    <span className="text-[#D4AF37]">✦</span> {t("Mặt Sau (Thoán Từ)", "Back (Judgment)")}
                  </span>
                  <div
                    className="relative rounded-2xl overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.65)] border-2 border-[#C4963E]/65 bg-[#0A0806] flex items-center justify-center p-1 group hover:border-[#F3E5AB] transition"
                    style={{
                      width: selectedCard.type === "yao" ? "150px" : "140px",
                      height: selectedCard.type === "yao" ? "200px" : "205px",
                      maxWidth: "42vw",
                      maxHeight: "36vh",
                    }}
                  >
                    <img
                      src={selDisp.back}
                      alt={`${selDisp.name} - ${t("Mặt sau", "Back")}`}
                      className="w-full h-full object-contain rounded-xl drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        const fallback = isEn
                          ? `/yilore-cards/en/${selectedCard.hexNumber}b-en.webp`
                          : selectedCard.type === "yao"
                          ? `/assets/oss/${selectedCard.hexNumber}/${selectedCard.hexNumber}-${selectedCard.yaoNumber}b.webp`
                          : `/assets/oss/${selectedCard.hexNumber}/${selectedCard.hexNumber}b.webp`;
                        if (target.src !== fallback && !target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative z-10 mx-auto flex flex-col items-center justify-center mb-4">
                <span className="text-[11px] font-serif font-semibold text-[#F3E5AB] mb-1.5 flex items-center gap-1">
                  <span className="text-[#D4AF37]">✦</span>{" "}
                  {modalCardView === "front" ? t("Mặt Trước (Quẻ Tượng)", "Front (Hexagram Art)") : t("Mặt Sau (Thoán Từ)", "Back (Judgment)")}
                </span>
                <div
                  className={`relative rounded-2xl overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.65)] border-2 border-[#C4963E]/65 bg-[#0A0806] flex items-center justify-center p-1 group hover:border-[#F3E5AB] transition-transform duration-500 ${
                    (mode === "thap_tinh" && selectedCard.id === cards[1]?.id && isCard2Reversed) ||
                    (mode === "thap_nhat" &&
                      ((selectedCard.id === cards[1]?.id && isCard2AReversed) ||
                        (selectedCard.id === cards[2]?.id && isCard2BReversed)))
                      ? "rotate-180"
                      : ""
                  }`}
                  style={{
                    width: selectedCard.type === "yao" ? "220px" : "180px",
                    height: selectedCard.type === "yao" ? "290px" : "265px",
                    maxWidth: "80vw",
                    maxHeight: "40vh",
                  }}
                >
                  <img
                    src={modalCardView === "front" ? selDisp.front : selDisp.back}
                    alt={`${selDisp.name} - ${modalCardView === "front" ? t("Mặt trước", "Front") : t("Mặt sau", "Back")}`}
                    className="w-full h-full object-contain rounded-xl drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      const isBack = modalCardView === "back";
                      const suffix = isBack ? "b.webp" : "a.webp";
                      const fallback = isEn
                        ? `/yilore-cards/en/${selectedCard.hexNumber}${isBack ? "b-en.webp" : "a-en.webp"}`
                        : selectedCard.type === "yao"
                        ? `/assets/oss/${selectedCard.hexNumber}/${selectedCard.hexNumber}-${selectedCard.yaoNumber}${suffix}`
                        : `/assets/oss/${selectedCard.hexNumber}/${selectedCard.hexNumber}${suffix}`;
                      if (target.src !== fallback && !target.src.endsWith(fallback)) {
                        target.src = fallback;
                      }
                    }}
                  />
                </div>
              </div>
            )}

            {selDisp.positionLabel && (
              <div className="relative z-10 mb-3 flex flex-wrap items-center justify-center gap-2">
                <span
                  className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold font-serif tracking-wider ${
                    (mode === "thap_nhi" && selectedCard.isMenhCung) ||
                    (mode === "cuu_cung" && selectedCard.id === cards[0]?.id) ||
                    ((mode === "khong_minh" || mode === "ngu_che") && selectedCard.slotIndex === 2)
                      ? "bg-amber-950 text-[#FEF08A] border-2 border-[#F59E0B] shadow-[0_0_16px_rgba(245,158,11,0.45)]"
                      : "bg-[#C4963E]/20 text-[#F3E5AB] border border-[#C4963E]/55"
                  }`}
                >
                  {t("Vị trí:", "Position:")} {selDisp.positionLabel}
                </span>
                {mode === "khong_minh" && selectedCard.slotIndex === 2 && selectedCard.khongMinhFromMain64 && (
                  <button
                    type="button"
                    onClick={handleRerollKhongMinhLine}
                    className="px-3 py-1 rounded-full text-xs font-bold bg-[#1C1610] hover:bg-[#2A2118] text-[#F3E5AB] border border-[#D4AF37]/80 transition cursor-pointer flex items-center gap-1 shadow-md"
                    title={t("Gieo ngẫu nhiên lại hào động (1–6) cho lá Quẻ Chính thứ 3", "Randomize another moving line (1–6)")}
                  >
                    <span>🎲 {t(`Đổi Hào Động (Hào ${selectedCard.khongMinhLine || 1})`, `Reroll Line (Line ${selectedCard.khongMinhLine || 1})`)}</span>
                  </button>
                )}
                {mode === "ngu_che" && selectedCard.slotIndex === 2 && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1C1610] text-[#F3E5AB] border border-[#D4AF37]/80 flex items-center gap-1 shadow-md">
                    <span>
                      🎲{" "}
                      {t(
                        `Xí Ngầu Tự Gieo #${selectedCard.nguCheDice || nguCheDice}/12 · Ngày ${getTodayNguCheDayMeta(nguCheCastTimestamp).dayStem.canVi}`,
                        `Auto-Rolled Die #${selectedCard.nguCheDice || nguCheDice}/12 · ${NGU_CHE_DAY_STEMS_EN[getTodayNguCheDayMeta(nguCheCastTimestamp).activeCanIdx]?.stem || "Jia Day"}`
                      )}
                    </span>
                  </span>
                )}
                {mode === "thap_tinh" && selectedCard.id === cards[1]?.id && (
                  <button
                    type="button"
                    onClick={() => handleToggleCard2Reversed()}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-md ${
                      isCard2Reversed
                        ? "bg-rose-950 text-rose-200 border border-rose-500 hover:bg-rose-900"
                        : "bg-emerald-950 text-emerald-200 border border-emerald-500 hover:bg-emerald-900"
                    }`}
                  >
                    <span>
                      🔄 {isCard2Reversed ? t("Đổi thế: Ngược (Trở Ngại)", "Flip: Reversed (Obstacle)") : t("Đổi thế: Xuôi (Hỗ Trợ)", "Flip: Upright (Support)")}
                    </span>
                  </button>
                )}
                {mode === "thap_nhat" && selectedCard.id === cards[1]?.id && (
                  <button
                    type="button"
                    onClick={() => handleToggleCard2AReversed()}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-md ${
                      isCard2AReversed
                        ? "bg-rose-950 text-rose-200 border border-rose-500 hover:bg-rose-900"
                        : "bg-emerald-950 text-emerald-200 border border-emerald-500 hover:bg-emerald-900"
                    }`}
                  >
                    <span>🔄 {isCard2AReversed ? t("Đổi thế 2A: Ngược (Bổ Trợ Suy)", "Flip 2A: Reversed") : t("Đổi thế 2A: Xuôi (Bổ Trợ)", "Flip 2A: Upright")}</span>
                  </button>
                )}
                {mode === "thap_nhat" && selectedCard.id === cards[2]?.id && (
                  <button
                    type="button"
                    onClick={() => handleToggleCard2BReversed()}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-md ${
                      isCard2BReversed
                        ? "bg-emerald-950 text-emerald-200 border border-emerald-500 hover:bg-emerald-900"
                        : "bg-rose-950 text-rose-200 border border-rose-500 hover:bg-rose-900"
                    }`}
                  >
                    <span>🔄 {isCard2BReversed ? t("Đổi thế 2B: Ngược (Áp Lực Giảm)", "Flip 2B: Reversed") : t("Đổi thế 2B: Xuôi (Thách Thức)", "Flip 2B: Upright")}</span>
                  </button>
                )}
                {mode === "thap_nhi" && (
                  <button
                    type="button"
                    onClick={handleRerollMenhBranch}
                    className="px-3 py-1 rounded-full text-xs font-bold bg-[#1C1610] hover:bg-[#2A2118] text-[#F3E5AB] border border-[#D4AF37]/80 transition cursor-pointer flex items-center gap-1 shadow-md"
                  >
                    <span>🎲 {t("Đổi Cung Mệnh", "Reroll Life Palace")}</span>
                  </button>
                )}
              </div>
            )}

            <div className="relative z-10 mb-2">
              <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#C4963E]/20 text-[#E5C158] border border-[#C4963E]/40 uppercase tracking-wider">
                {selectedCard.deckNumber ? `${t("Bộ Riêng", "Deck")} #${selectedCard.deckNumber} · ` : ""}
                {selectedCard.type === "yao" ? t("384 Hào Từ Chu Dịch", "384 I Ching Moving Lines") : t("64 Quẻ Chu Dịch", "64 I Ching Hexagrams")}
              </span>
            </div>

            <span className="relative z-10 text-4xl text-[#D4AF37] font-bold block mb-1 drop-shadow">{selectedCard.symbol}</span>
            <h3 className="relative z-10 text-xl font-serif font-bold text-[#FAF0D7] mb-1">{selDisp.name}</h3>
            <p className="relative z-10 text-xs text-[#B8A88A] mb-3 font-serif">{selDisp.sub}</p>
            <p className="relative z-10 text-xs leading-relaxed text-[#E6D7B8] bg-[#0B0907]/85 border border-[#C4963E]/25 rounded-xl p-3.5 text-left font-serif">
              {selDisp.desc}
            </p>

            <div className="relative z-10 mt-5 flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => handleCopySingleCardForAI(selectedCard)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-semibold border transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md active:scale-95 ${
                  copiedSingle
                    ? "bg-emerald-600 text-white border-emerald-500"
                    : isRitualCompleted
                    ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/60 ring-1 ring-amber-400/40"
                    : "bg-[#221D17] hover:bg-[#2C251D] text-[#F3E5AB] border-[#C4963E]/45"
                }`}
              >
                <span>{copiedSingle ? "✓" : isRitualCompleted ? "✨" : "📋"}</span>
                <span>
                  {copiedSingle
                    ? t("Đã chép cho AI!", "Copied!")
                    : isRitualCompleted
                    ? t("Chép Toàn Thư cho AI", "Copy Full Reading")
                    : t("Chép lá này cho AI", "Copy Card")}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetUrl = getLocalizedHexDetailUrl(
                    selectedCard.hexNumber,
                    selectedCard.yaoNumber || selectedCard.khongMinhLine
                  );
                  window.open(targetUrl, "_blank", "noopener,noreferrer");
                }}
                className="flex-1 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B8862D] text-stone-950 font-serif font-bold text-xs hover:brightness-110 transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
                title={t("Mở trang luận giải chi tiết của quẻ này trong Bách Khoa Kinh Dịch", "Open full encyclopedia page for this hexagram")}
              >
                <span>📖</span>
                <span>
                  {isEn
                    ? selectedCard.type === "yao" && selectedCard.yaoNumber
                      ? `Read Line ${selectedCard.yaoNumber} · ${selDisp.name} ↗`
                      : selectedCard.khongMinhLine
                      ? `Read Oracle #${selectedCard.khongMinhOracleNum || ""} (Line ${selectedCard.khongMinhLine}) ↗`
                      : `Read Full Hexagram · ${selDisp.name} ↗`
                    : selectedCard.type === "yao" && selectedCard.yaoNumber
                    ? `Luận Giải Hào ${selectedCard.yaoNumber} Quẻ ${selectedCard.name} ↗`
                    : selectedCard.khongMinhLine
                    ? `Luận Giải Quẻ Khổng Minh #${selectedCard.khongMinhOracleNum || ""} (Hào ${selectedCard.khongMinhLine} ${selectedCard.name}) ↗`
                    : `Luận Giải Toàn Quẻ ${selectedCard.name} ↗`}
                </span>
              </button>
            </div>
          </div>
        </div>
        );
      })()}

      {/* ══════════════════════════════════════════════════════════════════
          7.5. MODAL PHÓNG TO TRANH LỤA CỐ CUNG (ĐOÁN DỊCH TINH TÚY 1482)
          ══════════════════════════════════════════════════════════════════ */}
      {nguCheLightbox && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto"
          onClick={() => setNguCheLightbox(null)}
        >
          <div
            className="relative w-full max-w-3xl my-auto rounded-3xl bg-gradient-to-b from-[#1A130D] to-[#0E0A07] border-2 border-[#C4963E]/65 shadow-[0_0_65px_rgba(212,175,55,0.28)] p-5 sm:p-6 text-[#F5EAD4]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setNguCheLightbox(null)}
              aria-label={t("Đóng tranh phóng to", "Close painting viewer")}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-[#C4963E]/30 border border-[#C4963E]/40 flex items-center justify-center text-stone-200 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>
            <div className="mb-3 pr-10">
              <span className="text-[11px] font-serif font-bold uppercase tracking-wider text-[#D4AF37] block">
                {nguCheLightbox.subtitle}
              </span>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-[#FCE6B4]">{nguCheLightbox.title}</h3>
            </div>
            <img
              src={nguCheLightbox.src}
              alt={nguCheLightbox.title}
              className="w-full max-h-[62vh] object-contain rounded-2xl border border-[#C4963E]/40 bg-[#080604]"
            />
            {nguCheLightbox.poem && (
              <blockquote className="mt-3 rounded-xl bg-[#21160D] border-l-2 border-[#D4AF37] p-3 font-serif text-xs sm:text-sm italic text-[#FFF2C6] whitespace-pre-line">
                {nguCheLightbox.poem}
              </blockquote>
            )}
            {nguCheLightbox.moTa && (
              <p className="mt-2.5 text-xs sm:text-[13px] font-serif leading-relaxed text-[#D8C8AE]">
                {nguCheLightbox.moTa}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          8. MODAL: PHÒNG GIEO QUẺ TUNG 3 ĐỒNG XU (DIVINATION STUDIO)
          ══════════════════════════════════════════════════════════════════ */}
      {isOracleOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
          onClick={() => setIsOracleOpen(false)}
        >
          <div
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#1A1612] to-[#0F0C09] border-2 border-[#C4963E]/55 shadow-[0_0_60px_rgba(196,150,62,0.2)] p-6 text-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOracleOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center mb-5">
              <span className="inline-block px-3.5 py-1 rounded-full text-xs font-serif font-semibold bg-[#C4963E]/20 text-[#F3E5AB] border border-[#C4963E]/40 mb-2 uppercase tracking-widest">
                {t("☯ Cửu Nhị Lục Hào · Càn Long Thông Bảo", "☯ Cuu Nhi Six-Line Oracle · Traditional Three Coins")}
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#FAF0D7] mb-1">
                {t("Phòng Gieo Quẻ Kinh Dịch AI", "I Ching Three-Coin Divination Studio")}
              </h2>
              <p className="text-xs text-[#B8A88A]">
                {t(
                  "Tĩnh tâm nghĩ về câu hỏi và tung 3 đồng xu cổ 6 lần để lập quẻ Lục Hào.",
                  "Still your mind on your question and toss three ancient coins six times to build your hexagram."
                )}
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-serif font-medium text-[#D8C8A8] mb-1.5">
                {t("Câu hỏi trong tâm:", "Question on your mind:")}
              </label>
              <input
                type="text"
                value={oracleQuestion}
                onChange={(e) => setOracleQuestion(e.target.value)}
                placeholder={t(
                  "Ví dụ: Vận thế sự nghiệp tháng tới của tôi ra sao?...",
                  "e.g., How will my career evolve next month?..."
                )}
                className="w-full rounded-xl bg-[#0B0907]/90 border border-[#C4963E]/35 px-4 py-2.5 text-sm text-[#FAF0D7] placeholder-[#7D6F5B] focus:outline-none focus:border-[#E5C158] font-serif"
              />
            </div>

            {/* Sân tung 3 đồng xu */}
            <div className="rounded-2xl bg-[#0B0907]/85 border border-[#C4963E]/30 p-5 mb-5 text-center shadow-inner">
              <div className="flex justify-center items-center gap-6 my-3">
                {(isEn ? ["YIN", "DAO", "YANG"] : ["乾", "通", "寶"]).map((txt, i) => (
                  <div
                    key={i}
                    className={`relative w-16 h-16 rounded-full flex items-center justify-center font-serif font-bold text-[#2B1B06] border-2 border-[#FFF0C2]/80 shadow-[0_6px_20px_rgba(212,175,55,0.35)] ${isEn ? "text-xs tracking-wider" : "text-xl"} select-none ${isFlipping ? "flipping" : ""}`}
                    style={{
                      background: "radial-gradient(circle at 35% 35%, #F8E39B 0%, #D4AF37 55%, #8F6516 100%)",
                    }}
                  >
                    <span className="absolute w-3.5 h-3.5 border border-[#5E400A]/70 bg-[#120E0A]/25 pointer-events-none" />
                    <span className="relative z-10 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">{txt}</span>
                  </div>
                ))}
              </div>

              {/* 6 Hào hiển thị */}
              <div className="space-y-1.5 max-w-xs mx-auto my-4 font-mono text-xs">
                {[6, 5, 4, 3, 2, 1].map((num) => {
                  const lineVal = lines[num - 1];
                  return (
                    <div key={num} className="flex items-center justify-between text-stone-400 py-0.5 border-b border-white/5">
                      <span className="w-12 text-left">{t(`Hào ${num}`, `Line ${num}`)}</span>
                      <div className="flex-1 flex justify-center px-4">
                        {lineVal === undefined ? (
                          <span className="w-full h-2 rounded bg-white/10" />
                        ) : lineVal === 1 ? (
                          <span className="w-full h-2 rounded bg-[#C4963E]" title={t("Hào Dương", "Yang Line")} />
                        ) : (
                          <div className="w-full flex gap-2">
                            <span className="flex-1 h-2 rounded bg-cyan-400" />
                            <span className="flex-1 h-2 rounded bg-cyan-400" />
                          </div>
                        )}
                      </div>
                      <span className="w-16 text-right">
                        {lineVal === undefined ? "--" : lineVal === 1 ? t("Dương ⚊", "Yang ⚊") : t("Âm ⚋", "Yin ⚋")}
                      </span>
                    </div>
                  );
                })}
              </div>

              {coinsTossStep < 6 ? (
                <button
                  type="button"
                  onClick={handleTossCoin}
                  disabled={isFlipping}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full font-serif font-bold text-[#14100B] border border-[#FFF2C6] transition-transform active:scale-95 shadow-[0_8px_26px_rgba(212,175,55,0.35)] cursor-pointer"
                  style={{ background: "linear-gradient(135deg, #F3E5AB 0%, #D4AF37 55%, #B8862D 100%)" }}
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#1C140A] text-[#F3E5AB] text-[10px] font-serif font-bold border border-[#D4AF37] leading-none">
                    {isEn ? "☯" : "寶"}
                  </span>
                  <span>{t(`Tung Đồng Xu (Hào ${coinsTossStep + 1}/6)`, `Toss Coins (Line ${coinsTossStep + 1}/6)`)}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetOracle}
                  className="px-6 py-2.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  {t("↻ Gieo Quẻ Mới", "↻ Cast New Hexagram")}
                </button>
              )}
            </div>

            {/* Kết quả quẻ */}
            {oracleResult && (
              <div className="rounded-2xl bg-white/5 border border-[#C4963E]/40 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div>
                    <span className="text-[10px] text-[#C4963E] font-bold uppercase">{t("Quẻ Thỉnh Được", "Cast Hexagram")}</span>
                    <h3 className="text-lg font-bold text-white">{oracleResult.name}</h3>
                  </div>
                  <div className="text-2xl font-bold text-[#C4963E]">{oracleResult.symbol}</div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-stone-300">{t("Thoán Từ:", "Judgment:")}</h4>
                  <p className="text-xs text-stone-300 italic">{oracleResult.text}</p>
                </div>
                <div className="bg-black/40 rounded-xl p-3 border border-white/5">
                  <h4 className="text-[11px] font-bold text-[#C4963E] uppercase mb-1">
                    {t("Lời Khuyên Tiểu Long Cửu Nhị:", "Little Dragon Cuu Nhi's Counsel:")}
                  </h4>
                  <p className="text-xs leading-relaxed text-stone-200">{oracleResult.ai}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsOracleOpen(false);
                    onEnterApp("divination");
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#C4963E] text-stone-950 font-bold text-xs hover:bg-[#d4a344] transition shadow cursor-pointer"
                >
                  {TEMPORARILY_HIDE_OTHER_SPREADS
                    ? t("Vào Bàn Bốc Quẻ Chuyên Sâu →", "Enter Deep Divination Studio →")
                    : t("Vào Bàn Bốc Quẻ Chuyên Sâu 12 Trận Pháp →", "Enter Full 12-Spread Studio →")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          9. MODAL: PHIẾU KIỂM ĐỊNH NHÂN SINH (SỚ ĐIỆP THIÊN MỆNH & ẤN CHU SA)
          ══════════════════════════════════════════════════════════════════ */}
      {isLifeConfigOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/88 backdrop-blur-md overflow-y-auto"
          onClick={() => setIsLifeConfigOpen(false)}
        >
          <div
            className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#1A1612] to-[#0E0B08] border-2 border-[#C4963E]/55 shadow-[0_0_65px_rgba(196,150,62,0.22)] p-6 text-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsLifeConfigOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-stone-300 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center mb-5">
              <span className="inline-block px-3.5 py-1 rounded-full text-xs font-serif font-semibold bg-[#C4963E]/20 text-[#F3E5AB] border border-[#C4963E]/45 mb-2 uppercase tracking-widest">
                ☯ {t("Cửu Nhị Thiên Mệnh Tạo Hóa Cục", "Cuu Nhi Bureau of Heavenly Destiny")}
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#FAF0D7] mb-1">
                {t("Sớ Điệp Cấu Hình Nhân Sinh", "Destiny Configuration Decree")}
              </h2>
              <p className="text-xs text-[#B8A88A]">
                {t(
                  "Xuất bản phiếu kiểm định bản mệnh nguyên bản theo Tứ Trụ Bát Tự & Chu Dịch.",
                  "Issue an authentic natal blueprint certificate based on Four Pillars (BaZi) & the I Ching."
                )}
              </p>
            </div>

            <div className="space-y-3.5 mb-5 text-xs font-serif">
              <div>
                <label className="block text-[#D8C8A8] mb-1">{t("Ngày Xuất Xưởng (Dương Lịch):", "Date of Birth (Solar Calendar):")}</label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0907]/90 border border-[#C4963E]/35 px-3.5 py-2.5 text-[#FAF0D7] focus:outline-none focus:border-[#E5C158]"
                />
              </div>

              <div>
                <label className="block text-[#D8C8A8] mb-1">{t("Giờ Xuất Xưởng (Thời Thần):", "Hour of Birth (Two-Hour Branch):")}</label>
                <select
                  value={birthHour}
                  onChange={(e) => setBirthHour(e.target.value)}
                  className="w-full rounded-xl bg-[#14100C] border border-[#C4963E]/35 px-3.5 py-2.5 text-[#FAF0D7] focus:outline-none focus:border-[#E5C158]"
                >
                  <option value="23-1">{t("Giờ Tý (23:00 - 00:59)", "Zi / Rat Hour (23:00 - 00:59)")}</option>
                  <option value="1-3">{t("Giờ Sửu (01:00 - 02:59)", "Chou / Ox Hour (01:00 - 02:59)")}</option>
                  <option value="3-5">{t("Giờ Dần (03:00 - 04:59)", "Yin / Tiger Hour (03:00 - 04:59)")}</option>
                  <option value="5-7">{t("Giờ Mão (05:00 - 06:59)", "Mao / Rabbit Hour (05:00 - 06:59)")}</option>
                  <option value="7-9">{t("Giờ Thìn (07:00 - 08:59)", "Chen / Dragon Hour (07:00 - 08:59)")}</option>
                  <option value="9-11">{t("Giờ Tỵ (09:00 - 10:59)", "Si / Snake Hour (09:00 - 10:59)")}</option>
                  <option value="11-13">{t("Giờ Ngọ (11:00 - 12:59)", "Wu / Horse Hour (11:00 - 12:59)")}</option>
                  <option value="13-15">{t("Giờ Mùi (13:00 - 14:59)", "Wei / Goat Hour (13:00 - 14:59)")}</option>
                  <option value="15-17">{t("Giờ Thân (15:00 - 16:59)", "Shen / Monkey Hour (15:00 - 16:59)")}</option>
                  <option value="17-19">{t("Giờ Dậu (17:00 - 18:59)", "You / Rooster Hour (17:00 - 18:59)")}</option>
                  <option value="19-21">{t("Giờ Tuất (19:00 - 20:59)", "Xu / Dog Hour (19:00 - 20:59)")}</option>
                  <option value="21-23">{t("Giờ Hợi (21:00 - 22:59)", "Hai / Pig Hour (21:00 - 22:59)")}</option>
                </select>
              </div>

              <div>
                <label className="block text-[#D8C8A8] mb-1">{t("Mẫu Hình Âm Dương:", "Yin-Yang Polarity:")}</label>
                <div className="flex gap-5">
                  <label className="flex items-center gap-2 cursor-pointer text-[#FAF0D7]">
                    <input
                      type="radio"
                      name="cfg-gender"
                      value="Nam"
                      checked={gender === "Nam"}
                      onChange={() => setGender("Nam")}
                      className="accent-[#D4AF37]"
                    />
                    {t("Nam (Càn Dương ☰)", "Male (Qian Yang ☰)")}
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[#FAF0D7]">
                    <input
                      type="radio"
                      name="cfg-gender"
                      value="Nữ"
                      checked={gender === "Nữ"}
                      onChange={() => setGender("Nữ")}
                      className="accent-[#D4AF37]"
                    />
                    {t("Nữ (Khôn Âm ☷)", "Female (Kun Yin ☷)")}
                  </label>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReceiptGenerated(true)}
              className="w-full py-3 rounded-full font-serif font-bold text-[#14100B] border border-[#FFF2C6] transition-transform active:scale-95 shadow-[0_8px_28px_rgba(212,175,55,0.32)] mb-4 cursor-pointer"
              style={{ background: "linear-gradient(135deg, #F3E5AB 0%, #D4AF37 55%, #B8862D 100%)" }}
            >
              🖨️ {t("Khai Ấn & In Sớ Điệp Kiểm Định Nhân Sinh", "Stamp Seal & Issue Destiny Certificate")}
            </button>

            {receiptGenerated && (
              <div className="relative rounded-2xl bg-[#FAF6EC] text-[#1E1912] p-5 font-serif text-xs shadow-2xl border-2 border-[#C4963E]/65 overflow-hidden">
                {/* Dấu Triện Chu Sa Cửu Nhị đóng nghiêng ở góc phải dưới */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute bottom-3 right-4 w-20 h-20 rounded-xl border-2 border-[#A62626]/75 flex flex-col items-center justify-center text-[#A62626] font-serif font-bold leading-tight rotate-[-12deg] opacity-85 bg-[#A62626]/[0.04]"
                >
                  <span className="text-[10px] tracking-widest">{isEn ? "CUU NHI" : "九二"}</span>
                  <span className="text-xs tracking-wider border-y border-[#A62626]/60 px-1 my-0.5">{isEn ? "SEAL" : "天命印"}</span>
                  <span className="text-[8px] uppercase">{t("Giám Định", "Verified")}</span>
                </div>

                <div className="text-center border-b-2 border-[#C4963E]/45 pb-2.5 mb-3">
                  <p className="font-bold text-xs tracking-[0.22em] uppercase text-[#7C5516]">
                    ☯ {t("CỬU NHỊ THIÊN MỆNH TẠO HÓA CỤC", "CUU NHI BUREAU OF HEAVENLY DESTINY")} ☯
                  </p>
                  <p className="text-[11px] font-semibold text-[#2E251A] mt-0.5">
                    {t("CHỨNG NHẬN KIỂM ĐỊNH CẤU HÌNH NGUYÊN BẢN", "AUTHENTIC NATAL BLUEPRINT CERTIFICATE")}
                  </p>
                  <p className="text-[9.5px] font-mono text-[#7D6E57] mt-0.5">
                    {t("Mã Sớ Điệp: CN-2026-8888 · Chuẩn Văn Vương", "Decree ID: CN-2026-8888 · King Wen Standard")}
                  </p>
                </div>
                <div className="space-y-1.5 mb-3 text-[11.5px]">
                  <div className="flex justify-between border-b border-[#E5DEC9] pb-1">
                    <span>{t("Nguyên Mẫu Bản Thể:", "Archetype Polarity:")}</span>
                    <span className="font-bold text-[#1C1610]">
                      {gender === "Nam"
                        ? t("Nam · Càn Vi Thiên (☰)", "Male · Qian Heaven (☰)")
                        : t("Nữ · Khôn Vi Địa (☷)", "Female · Kun Earth (☷)")}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#E5DEC9] pb-1">
                    <span>{t("Niên Nhật Xuất Xưởng:", "Solar Birth Date:")}</span>
                    <span className="font-mono font-semibold">{birthDate}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#E5DEC9] pb-1">
                    <span>{t("Thời Thần Khởi Khí:", "Birth Hour Branch:")}</span>
                    <span className="font-semibold">{t(`Khung Giờ ${birthHour}`, `Hour Window ${birthHour}`)}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#E5DEC9] pb-1">
                    <span>{t("Bản Mệnh Ngũ Hành:", "Natal Element:")}</span>
                    <span className="font-bold text-[#8C5E14]">{t("Bạch Lạp Kim (Chân Kim Luyện Lửa)", "Candle-Wax Metal (Fire-Tempered Gold)")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("Độ Tương Thích Thiên Đạo:", "Cosmic Alignment:")}</span>
                    <span className="font-bold text-emerald-800">{t("98.5% (Đắc Thời · Tối Ưu)", "98.5% (Timely · Optimal)")}</span>
                  </div>
                </div>
                <div className="border-t border-[#C4963E]/40 pt-2.5 mb-2.5 text-[11px] text-[#3B3123] leading-relaxed pr-16">
                  <p className="font-bold text-[#7C5516] mb-0.5">※ {t("Cẩm Nang Bảo Dưỡng & Vận Hành:", "Cultivation & Guidance Notes:")}</p>
                  <p>
                    {t(
                      "Thiên bẩm có trực giác bén nhạy và tư duy chiến lược sâu sắc. Cần bảo dưỡng định kỳ bằng giấc ngủ sâu, tĩnh tâm quán chiếu và giữ tâm bất động trước biến động ngoại cảnh.",
                      "Endowed with keen intuition and deep strategic clarity. Nurture regularly through restorative rest, quiet contemplation, and inner stillness amidst external shifts."
                    )}
                  </p>
                </div>
                <div className="text-center border-t-2 border-[#C4963E]/45 pt-2 text-[9px] font-semibold tracking-wider text-[#7D6E57]">
                  ✦ {t("NGUYÊN BẢN ĐỘC NHẤT VÔ NHỊ · TÂM TĨNH VẠN SỰ THÔNG", "SINGULAR ORIGINAL EDITION · STILL MIND, CLEAR PATH")} ✦
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dialog xác nhận lưu quẻ */}
      <SaveSpreadDialog
        isOpen={isSaveDialogOpen}
        onClose={() => setIsSaveDialogOpen(false)}
        spreadTitle={getSpreadName(mode)}
        cardsCount={cards.length}
        question={userIntentQuestion}
        prediction={hexagramPrediction}
        initialAnswer={userCustomAnswer}
        onConfirmSave={handleConfirmSaveSpread}
        onGeneratePrediction={(q) =>
          generateHexagramPrediction(cards, mode, isCard2Reversed, q, {
            isCard2AReversed,
            isCard2BReversed,
            menhBranchNumber,
          })
        }
      />

      {/* Modal danh sách quẻ đã lưu */}
      <SavedSpreadsModal
        isOpen={isSavedSpreadsModalOpen}
        onClose={() => setIsSavedSpreadsModalOpen(false)}
        savedSpreads={savedSpreads}
        onReloadList={reloadSavedSpreads}
        onLoadSpread={handleLoadSavedSpread}
        onCopySpreadForAI={handleCopySavedSpreadForAI}
        onOpenTempSpreadsModal={() => {
          reloadTempSpreads();
          setIsTempSpreadsModalOpen(true);
        }}
        tempSpreadsCount={tempSpreads.length}
      />

      {/* Modal danh sách quẻ tạm thời trong ngày */}
      <TempSpreadsModal
        isOpen={isTempSpreadsModalOpen}
        onClose={() => setIsTempSpreadsModalOpen(false)}
        tempSpreads={tempSpreads}
        onReloadList={reloadTempSpreads}
        onLoadSpread={handleLoadTempSpread}
        onSaveSpreadPermanently={handleSaveTempSpreadPermanently}
        onCopySpreadForAI={handleCopyTempSpreadForAI}
        onOpenSavedSpreadsModal={() => {
          reloadSavedSpreads();
          setIsSavedSpreadsModalOpen(true);
        }}
        savedSpreadsCount={savedSpreads.length}
      />

      {/* Modal xem trước & tải ảnh chụp toàn bộ thẻ bài */}
      <ExportImageModal
        isOpen={isSnapshotModalOpen}
        onClose={() => setIsSnapshotModalOpen(false)}
        imageUrl={snapshotImageUrl}
        title={t("Ảnh Toàn Bộ Thẻ Bài Trải Trận", "Full I Ching Tarot Spread Snapshot")}
        filename={`${isEn ? "iching-tarot-spread" : "trai-bai-iching-tarot"}-${new Date().toISOString().slice(0, 10)}.png`}
      />



      {/* Floating Background Video Progress Pill & Completion Notification Card */}
      {isDirectHomeRunning && (
        <div
          className="fixed bottom-5 right-5 z-[295] max-w-xs sm:max-w-sm rounded-2xl border border-[#D4AF37]/70 bg-[#16120D]/95 text-[#F3E5AB] shadow-2xl backdrop-blur-md p-3.5 transition-all"
          style={{
            boxShadow: "0 16px 40px rgba(0,0,0,0.75), 0 0 20px rgba(212, 175, 55, 0.22)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-xs animate-spin">
                ☯
              </span>
              <div className="text-xs font-serif font-bold text-[#F5E3A9]">
                Đang Tạo Video Ngầm ({directHomePercent}%)
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsBgPillMinimized((v) => !v)}
              className="text-[10px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[#E5C158] cursor-pointer"
              title={isBgPillMinimized ? "Mở rộng chi tiết" : "Thu gọn"}
            >
              {isBgPillMinimized ? "Mở rộng ▲" : "Thu gọn ▼"}
            </button>
          </div>

          <div className="mt-2 h-2 w-full rounded-full bg-black/60 overflow-hidden border border-[#D4AF37]/35">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(5, directHomePercent)}%`,
                background: "linear-gradient(90deg, #D4AF37 0%, #34D399 100%)",
              }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px]">
            <span className="text-[#C4A66A]">⏱ Đã chạy: {formatSecondsMMSS(directHomeElapsed)}</span>
            <span className="font-bold text-emerald-400">
              ⏳ Còn: {directHomeEtaText || `~${directHomeEtaRemaining || 40} giây`}
            </span>
          </div>

          {!isBgPillMinimized && (
            <>
              <div className="mt-1.5 text-[10.5px] text-[#E8E2D5]/90 line-clamp-2">
                {directHomeStage || directHomeMessage}
              </div>
              <div className="mt-1.5 pt-1.5 border-t border-[#D4AF37]/20 flex items-center justify-between text-[9.5px] text-[#C4A66A]">
                <span>🔔 Xong sẽ đổ chuông & báo hiệu</span>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("direct-home-phone-mockup");
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  className="text-[#F5E3A9] underline font-semibold hover:text-white cursor-pointer"
                >
                  Tới khung Video ↑
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {!isDirectHomeRunning && directHomeReadyBanner && (
        <div
          className="fixed bottom-5 right-5 z-[295] max-w-xs sm:max-w-sm rounded-2xl border-2 border-[#D4AF37] bg-[#19130D]/95 text-[#FFF8E7] shadow-2xl backdrop-blur-md p-4 transition-all"
          style={{
            boxShadow: "0 18px 45px rgba(0,0,0,0.85), 0 0 28px rgba(212, 175, 55, 0.38)",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">🎬</span>
              <div>
                <div className="text-xs font-serif font-bold text-[#F5E3A9] uppercase tracking-wider">
                  Video 9:16 Đã Hoàn Tất!
                </div>
                <div className="text-[11px] text-emerald-300 font-semibold">
                  {directHomeReadyBanner.hexagramTitle}
                  {directHomeReadyBanner.duration ? ` · ${directHomeReadyBanner.duration}s` : ""}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDirectHomeReadyBanner(null)}
              className="text-xs text-[#C4A66A] hover:text-white px-1.5 py-0.5 cursor-pointer"
              title="Đóng thông báo"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowPhoneVideoMode(true);
                const el = document.getElementById("direct-home-phone-mockup");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                setDirectHomeReadyBanner(null);
              }}
              className="flex-1 py-1.5 px-3 rounded-xl text-xs font-serif font-bold text-[#1C1610] bg-[#D4AF37] hover:brightness-110 transition cursor-pointer text-center"
            >
              ▶ Xem Video Ngay
            </button>
            {directHomeReadyBanner.videoUrl && (
              <a
                href={resolveMediaUrl(directHomeReadyBanner.videoUrl)}
                download="iching_tarot_9_16.mp4"
                className="py-1.5 px-3 rounded-xl text-xs font-serif font-bold text-[#F5E3A9] border border-[#D4AF37]/70 bg-white/5 hover:bg-white/15 transition text-center"
              >
                ⬇ Tải MP4
              </a>
            )}
          </div>
        </div>
      )}

      {/* Toast thông báo đã sao chép cho AI */}
      {copiedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950/95 text-amber-300 border border-[#C4963E]/60 shadow-2xl backdrop-blur-md text-xs sm:text-sm font-sans tracking-wide pointer-events-none transition-all"
        >
          <span className="text-emerald-400 font-bold text-base">✓</span>
          <span>{copiedToast}</span>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
