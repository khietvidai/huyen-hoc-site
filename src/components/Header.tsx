import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Layers,
  History,
  BookOpen,
  Scroll,
  Palette,
  HardDrive,
  FileText,
  Table,
  Mail,
  ChevronDown,
  Compass,
  CalendarDays,
  Sun,
  Home,
  MessageSquare,
  Check,
  Music,
  Flame,
  User,
  Users,
  Crown,
  LogOut,
  ShieldCheck,
  Receipt,
  Lock,
  Type,
  Heart,
  QrCode,
} from "lucide-react";
import { ZenAudioPlayer } from "./ZenAudioPlayer";
import { BrandLockup } from "./BrandMark";
import { AppUser } from "../services/authService";
import { MemberProfileModal } from "./MemberProfileModal";
import { useLanguage } from "../i18n/LanguageContext";
import { CONTACT_LINKS, isMobileDevice } from "../utils/contactLinks";
import { useCopyFeedback } from "../utils/useCopyFeedback";
import { WeChatIcon, PayPalIcon } from "./ContactIcons";

export type NavTab =
  | "home"
  | "yilore"
  | "pricing"
  | "divination"
  | "manual"
  | "jiazi"
  | "calendar"
  | "hannhiet"
  | "detail"
  | "library"
  | "decks"
  | "history";

export type FontSizeId = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

export interface FontSizeOption {
  id: FontSizeId;
  label: string;
  badge: string;
  sizePx: string;
  percent: string;
  desc: string;
}

export const FONT_SIZE_OPTIONS: FontSizeOption[] = [
  { id: "sm", label: "Chữ Nhỏ", badge: "A⁻", sizePx: "14px", percent: "88%", desc: "Gọn gàng, vừa vặn" },
  { id: "md", label: "Tiêu Chuẩn (100%)", badge: "A", sizePx: "16px", percent: "100%", desc: "Mặc định chuẩn ban đầu (100%)" },
  { id: "lg", label: "Chữ Lớn", badge: "A⁺", sizePx: "18px", percent: "113%", desc: "To rõ, dễ đọc kinh văn" },
  { id: "xl", label: "Rất Lớn", badge: "A⁺⁺", sizePx: "20.5px", percent: "128%", desc: "To rõ, thoáng đãng (128%)" },
  { id: "2xl", label: "Cực Đại", badge: "A³⁺", sizePx: "23.5px", percent: "147%", desc: "Chữ to vượt trội, xem từ xa" },
  { id: "3xl", label: "Siêu Lớn", badge: "A⁴⁺", sizePx: "27px", percent: "169%", desc: "Khổng lồ, nhìn rõ từng nét" },
  { id: "4xl", label: "Đại Tự Max", badge: "MAX", sizePx: "31px", percent: "194%", desc: "Cỡ cực đại tối đa, không cần kính" },
];

interface HeaderProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  hasActiveReading: boolean;
  historyCount: number;
  onOpenGooglePicker?: () => void;
  onOpenWorkspace?: (tab?: "docs" | "sheets" | "gmail" | "picker") => void;
  onOpenDailyHexagram?: () => void;
  currentUser?: AppUser | null;
  onOpenAuthModal?: (mode?: "login" | "register" | "upgrade") => void;
  onLogout?: () => void;
  onOpenAdminModal?: () => void;
  onShowToast?: (msg: string) => void;
  onOpenDonateModal?: () => void;
}

interface TabConfig {
  id: NavTab;
  label: string;
  chinese: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  showOnlyIf?: boolean;
  vipOnly?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  hasActiveReading,
  historyCount,
  onOpenGooglePicker,
  onOpenWorkspace,
  onOpenDailyHexagram,
  currentUser,
  onOpenAuthModal,
  onLogout,
  onOpenAdminModal,
  onShowToast,
  onOpenDonateModal,
}) => {
  const { lang, setLang, isEn, t } = useLanguage();
  const {
    liveMessage: contactLiveMsg,
    triggerCopy: triggerContactCopy,
    getStatus: getContactCopyStatus,
  } = useCopyFeedback(2400);
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isFontSizeMenuOpen, setIsFontSizeMenuOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const navMenuRef = useRef<HTMLDivElement>(null);
  const fontSizeMenuRef = useRef<HTMLDivElement>(null);

  const [fontSize, setFontSize] = useState<FontSizeId>(() => {
    try {
      const saved = localStorage.getItem("cuunhi_font_size");
      // Giữ nguyên tỷ lệ phóng to nhỏ trước đó người dùng đã chọn
      if (saved && FONT_SIZE_OPTIONS.some((o) => o.id === saved)) {
        return saved as FontSizeId;
      }
    } catch {
      // fallback
    }
    return "md"; // Tỷ lệ mới vào lần đầu là 100% (md = 16px)
  });

  useEffect(() => {
    const opt = FONT_SIZE_OPTIONS.find((o) => o.id === fontSize) || FONT_SIZE_OPTIONS[1];
    try {
      document.documentElement.style.fontSize = opt.sizePx;
      localStorage.setItem("cuunhi_font_size", fontSize);
    } catch {
      // ignore
    }
  }, [fontSize]);

  const currentFontIndex = FONT_SIZE_OPTIONS.findIndex((o) => o.id === fontSize);
  const currentFontOption = FONT_SIZE_OPTIONS[currentFontIndex >= 0 ? currentFontIndex : 1];

  const handleDecreaseFontSize = () => {
    if (currentFontIndex > 0) {
      setFontSize(FONT_SIZE_OPTIONS[currentFontIndex - 1].id);
    }
  };

  const handleIncreaseFontSize = () => {
    if (currentFontIndex < FONT_SIZE_OPTIONS.length - 1) {
      setFontSize(FONT_SIZE_OPTIONS[currentFontIndex + 1].id);
    }
  };

  const handleSelectFontSize = (id: FontSizeId) => {
    setFontSize(id);
    setIsFontSizeMenuOpen(false);
  };

  // Listen to audio playing state to show subtle indicator on hamburger button
  useEffect(() => {
    const handleAudioState = (e: any) => {
      if (e.detail && typeof e.detail.isPlaying === "boolean") {
        setIsAudioPlaying(e.detail.isPlaying);
      }
    };
    window.addEventListener("zen-audio-state", handleAudioState);
    return () => window.removeEventListener("zen-audio-state", handleAudioState);
  }, []);

  // Close menus on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsNavMenuOpen(false);
        setIsWorkspaceMenuOpen(false);
        setIsFontSizeMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleOpenWorkspaceTab = (tab: "docs" | "sheets" | "gmail" | "picker") => {
    setIsWorkspaceMenuOpen(false);
    if (onOpenWorkspace) {
      onOpenWorkspace(tab);
    } else if (onOpenGooglePicker && tab === "picker") {
      onOpenGooglePicker();
    }
  };

  const tabs: TabConfig[] = [
    {
      id: "home",
      label: t("Trang Chủ", "Home"),
      chinese: t("首頁", "HOME"),
      desc: t("Phương pháp bốc bài I Ching Tarot & thông tin liên lạc Cửu Nhị", "I Ching Tarot spreads, Zhuge Liang Oracle & Sanctuary Home"),
      icon: Home,
    },
    {
      id: "yilore",
      label: t("Sổ Tay Cửu Nhị", "Destiny Workspace"),
      chinese: t("易羅系統", "WORKSPACE"),
      desc: t("Hệ thống Sổ Tay Mệnh Lý, Chỉ Dẫn Hàng Ngày, Trò Chuyện, Lịch Sử Quẻ, Bộ Nhớ, Hồ Sơ & Quan Hệ", "Daily Guidance, Almanac, Readings Journal, Memory, Profile & Relationships"),
      icon: Sun,
    },
    {
      id: "pricing",
      label: t("Báo Giá", "Pricing"),
      chinese: t("報價", "SERVICES"),
      desc: t("Bảng giá dịch vụ phong thủy, mệnh lý & đặc quyền hội viên", "Consultation services & membership benefits"),
      icon: Receipt,
    },
    {
      id: "divination",
      label: t("Bốc Quẻ", "Divination"),
      chinese: t("起卦", "ORACLE"),
      desc: t("Bói bài Kinh Dịch, Khổng Minh, Cỏ Thi, Mai Hoa, Tam Thức", "I Ching Tarot, Zhuge Liang Oracle, Yarrow Stalks, Three Coins & More"),
      icon: Layers,
    },
    {
      id: "manual",
      label: t("Thuyết Minh", "Guidebook"),
      chinese: t("說卦", "64 HEXAGRAMS"),
      desc: t("Sách thuyết minh 64 quẻ dịch & thư viện bộ hình", "64 Hexagrams Companion Guidebook & Card Decks"),
      icon: BookOpen,
      vipOnly: false,
    },
    {
      id: "jiazi",
      label: t("Hoa Giáp (60)", "60 Jiazi"),
      chinese: t("六十花甲", "SEXAGENARY"),
      desc: t("Lục Thập Hoa Giáp, nạp ảnh & Bát Tự Lục Nhâm", "60 Sexagenary Pillars, BaZi Chart & Classical Correspondences"),
      icon: Compass,
      vipOnly: false,
    },
    {
      id: "calendar",
      label: t("Lịch Dụng Sự", "Almanac"),
      chinese: t("用事曆", "CALENDAR"),
      desc: t("Can Chi, Trực Nhật Tinh & 12 Giờ Tâm Ấn Phú", "Stem-Branch Calendar, Auspicious Days & 12-Hour Guide"),
      icon: CalendarDays,
      vipOnly: false,
    },
    {
      id: "hannhiet",
      label: t("Hàn Nhiệt Mệnh", "Thermal BaZi"),
      chinese: t("寒熱命", "CLIMATE BAZI"),
      desc: t("Bát Tự Hàn Nhiệt Tô Dân Phong, Cửu Cung Phi Tinh & Vận Trình 2027", "Hot/Cold Constitution BaZi, Flying Stars & Annual Forecast"),
      icon: Flame,
      vipOnly: false,
    },
    {
      id: "detail",
      label: t("Quẻ Đã Bốc", "Active Reading"),
      chinese: t("當前卦", "READING"),
      desc: t("Luận giải chi tiết quẻ dịch bạn vừa thỉnh", "Detailed interpretation of your current cast"),
      icon: Scroll,
      showOnlyIf: hasActiveReading,
    },
    {
      id: "history",
      label: t("Lịch Sử Bói", "History"),
      chinese: t("占卜記錄", "ARCHIVE"),
      desc: t("Nhật ký và hồ sơ các lần gieo quẻ đã lưu", "Your saved divination journal and past readings"),
      icon: History,
    },
  ];

  const currentTabObj = tabs.find((t) => t.id === currentTab) || tabs[0];
  const isVip = true;

  const handleSelectTab = (tabId: NavTab) => {
    const targetTab = tabs.find((t) => t.id === tabId);
    if (targetTab?.vipOnly && !isVip) {
      setIsNavMenuOpen(false);
      if (!currentUser) {
        if (onShowToast) {
          onShowToast(`Phân hệ "${targetTab.label}" chỉ dành riêng cho Hội Viên VIP. Vui lòng đăng nhập!`);
        }
        if (onOpenAuthModal) onOpenAuthModal("login");
      } else {
        if (onShowToast) {
          onShowToast(`Phân hệ "${targetTab.label}" là đặc quyền dành cho Hội Viên VIP. Vui lòng nâng cấp VIP!`);
        }
        if (onOpenAuthModal) onOpenAuthModal("upgrade");
      }
      return;
    }
    onSelectTab(tabId);
    setIsNavMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C4963E]/30 bg-[#0B0A08]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.4)]">
      <div className="max-w-6xl mx-auto px-4 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        {/* Logo: quẻ Càn với hào Cửu Nhị điểm son */}
        <button
          type="button"
          onClick={() => handleSelectTab("home")}
          className="cursor-pointer select-none min-w-0 hover:brightness-110 transition shrink-0"
          title="Về Trang Chủ Cửu Nhị"
        >
          <BrandLockup markSize={38} />
        </button>

        {/* Thanh điều hướng nhanh trên màn hình lớn (Đồng bộ toàn trang) */}
        <nav
          aria-label={t("Điều hướng phân hệ nhanh", "Primary")}
          className="hidden xl:flex items-center gap-1 rounded-full border border-[#C4963E]/30 bg-[#14110D]/90 px-2 py-1 shadow-inner"
        >
          {[
            { id: "home" as NavTab, label: t("Trang Chủ", "Home") },
            { id: "divination" as NavTab, label: t("☯ Bốc Quẻ", "☯ Divination") },
            { id: "manual" as NavTab, label: t("Thuyết Minh", "Guidebook") },
            { id: "jiazi" as NavTab, label: t("Hoa Giáp", "60 Jiazi") },
            { id: "calendar" as NavTab, label: t("Lịch Dụng Sự", "Almanac") },
            { id: "hannhiet" as NavTab, label: t("Hàn Nhiệt", "BaZi") },
            { id: "yilore" as NavTab, label: t("Sổ Tay", "Workspace") },
            { id: "pricing" as NavTab, label: t("Báo Giá", "Pricing") },
          ].map((navItem) => {
            const isActive = currentTab === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => handleSelectTab(navItem.id)}
                className={`cursor-pointer rounded-full px-3 py-1.5 font-serif text-[12px] font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-gradient-to-b from-[#2A2016] to-[#18130E] text-[#F3E5AB] border border-[#D4AF37]/80 shadow-[0_2px_10px_rgba(212,175,55,0.22)]"
                    : "text-[#D8CBB8] hover:text-[#F3E5AB] hover:bg-white/[0.05] border border-transparent"
                }`}
              >
                {navItem.label}
              </button>
            );
          })}
        </nav>

        {/* Hành động bên phải */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 justify-end">
          {/* Nút chuyển ngôn ngữ VI / EN đồng bộ toàn hệ thống */}
          <div
            role="group"
            aria-label={t("Chọn ngôn ngữ", "Select language")}
            className="flex items-center h-8 sm:h-9 rounded-[2px] border border-gold-700/60 bg-lacquer-900/90 p-0.5 shadow-inner"
          >
            <button
              type="button"
              id="btn-header-lang-vi"
              onClick={() => setLang("vi")}
              aria-pressed={lang === "vi"}
              className={`min-w-[28px] h-full px-1.5 text-[11px] font-serif font-bold rounded-[2px] transition cursor-pointer ${
                lang === "vi"
                  ? "bg-gold-500/25 text-gold-200 border border-gold-500/50"
                  : "text-ivory-400 hover:text-gold-200"
              }`}
              title="Tiếng Việt"
            >
              VI
            </button>
            <button
              type="button"
              id="btn-header-lang-en"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`min-w-[28px] h-full px-1.5 text-[11px] font-serif font-bold rounded-[2px] transition cursor-pointer ${
                lang === "en"
                  ? "bg-gold-500/25 text-gold-200 border border-gold-500/50"
                  : "text-ivory-400 hover:text-gold-200"
              }`}
              title="English"
            >
              EN
            </button>
          </div>
          {/* Bộ điều khiển cỡ chữ: Lớn / Nhỏ */}
          <div className="relative" ref={fontSizeMenuRef}>
            <div
              className="flex items-center h-8 sm:h-9 rounded-[2px] border border-gold-700/60 bg-lacquer-900/90 p-0.5 shadow-inner"
              title="Chế độ cỡ chữ: Thu nhỏ / Phóng to chữ toàn trang"
            >
              <button
                type="button"
                onClick={handleDecreaseFontSize}
                disabled={currentFontIndex <= 0}
                aria-label="Thu nhỏ chữ"
                title={
                  currentFontIndex <= 0
                    ? "Đã ở cỡ nhỏ nhất"
                    : `Thu nhỏ chữ (${FONT_SIZE_OPTIONS[currentFontIndex - 1]?.label})`
                }
                className="w-6 sm:w-7 h-full flex items-center justify-center font-serif text-[11px] sm:text-xs font-bold text-gold-300 hover:text-gold-100 hover:bg-gold-500/15 disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed rounded-[2px] transition cursor-pointer select-none"
              >
                A⁻
              </button>
              <button
                type="button"
                onClick={() => setIsFontSizeMenuOpen(!isFontSizeMenuOpen)}
                aria-label="Tùy chọn cỡ chữ"
                aria-expanded={isFontSizeMenuOpen}
                title="Nhấn để chọn cỡ chữ chi tiết (88%, 100%, 113%, 128%)"
                className={`px-1.5 sm:px-2 h-full flex items-center gap-1 text-[11px] font-sans font-medium transition cursor-pointer rounded-[2px] ${
                  isFontSizeMenuOpen
                    ? "bg-gold-500/20 text-gold-200"
                    : "text-gold-300 hover:text-gold-100 hover:bg-gold-500/10"
                }`}
              >
                <Type className="w-3.5 h-3.5 text-gold-400" />
                <span className="text-[10px] sm:text-[11px] font-mono tracking-tight text-gold-300">
                  {currentFontOption.percent}
                </span>
              </button>
              <button
                type="button"
                onClick={handleIncreaseFontSize}
                disabled={currentFontIndex >= FONT_SIZE_OPTIONS.length - 1}
                aria-label="Phóng to chữ"
                title={
                  currentFontIndex >= FONT_SIZE_OPTIONS.length - 1
                    ? "Đã ở cỡ lớn nhất"
                    : `Phóng to chữ (${FONT_SIZE_OPTIONS[currentFontIndex + 1]?.label})`
                }
                className="w-6 sm:w-7 h-full flex items-center justify-center font-serif text-[11px] sm:text-xs font-bold text-gold-300 hover:text-gold-100 hover:bg-gold-500/15 disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed rounded-[2px] transition cursor-pointer select-none"
              >
                A⁺
              </button>
            </div>

            {/* Popover danh mục cỡ chữ chi tiết */}
            {isFontSizeMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]"
                  onClick={() => setIsFontSizeMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-72 royal-frame !outline-offset-[2px] shadow-[0_20px_50px_rgba(0,0,0,0.95)] z-50 p-3 bg-lacquer-950/98 backdrop-blur max-h-[75vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-gold-700/40">
                    <div className="flex items-center gap-1.5 text-xs font-sans uppercase tracking-[0.14em] text-gold-400">
                      <Type className="w-3.5 h-3.5" />
                      <span>Cỡ chữ trang</span>
                    </div>
                    <span className="text-[10px] font-mono text-gold-500">
                      {currentFontOption.percent}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {FONT_SIZE_OPTIONS.map((opt) => {
                      const isSelected = opt.id === fontSize;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectFontSize(opt.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 text-left rounded-[2px] transition cursor-pointer group ${
                            isSelected
                              ? "bg-gold-500/15 border border-gold-500/40 text-gold-200"
                              : "hover:bg-white/[0.04] text-ivory-300 hover:text-ivory-100 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 flex items-center justify-center font-serif font-bold text-xs rounded-[2px] border ${
                                isSelected
                                  ? "bg-gold-600/30 border-gold-500 text-gold-200"
                                  : "bg-lacquer-800 border-gold-800 text-gold-400 group-hover:border-gold-600"
                              }`}
                            >
                              {opt.badge}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xs font-medium">{opt.label}</span>
                                <span className="text-[10px] font-mono text-ivory-500">({opt.percent})</span>
                              </div>
                              <div className="text-[10px] text-ivory-500 truncate">{opt.desc}</div>
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-gold-400 shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>

                  {fontSize !== "xl" && (
                    <button
                      type="button"
                      onClick={() => handleSelectFontSize("xl")}
                      className="w-full mt-2 pt-2 border-t border-gold-700/30 text-center text-[11px] text-gold-500 hover:text-gold-300 transition cursor-pointer"
                    >
                      Đặt lại cỡ mặc định (128%)
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Nút Donate Ủng Hộ */}
          <button
            type="button"
            onClick={() => {
              if (onOpenDonateModal) {
                onOpenDonateModal();
              } else {
                window.dispatchEvent(new CustomEvent("open-donate-modal"));
              }
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 text-xs font-serif font-bold text-amber-300 hover:text-amber-200 bg-amber-950/45 hover:bg-amber-900/65 border border-amber-600/50 hover:border-amber-400 rounded-lg transition-all cursor-pointer shadow-xs active:scale-95 select-none group"
            title="Quét mã QR phát tâm công đức / donate ủng hộ dự án Cửu Nhị"
          >
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500/20 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Donate</span>
            <QrCode className="w-3.5 h-3.5 text-amber-400" />
          </button>

          {currentUser?.isAdmin && (
            <button
              type="button"
              onClick={() => onOpenAdminModal && onOpenAdminModal()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-sans uppercase tracking-[0.14em] text-cinnabar-400 hover:text-[#E7A08F] border border-cinnabar-600/60 hover:border-cinnabar-400 rounded-[2px] transition-colors cursor-pointer"
              title="Mở Bảng Điều Khiển Quản Trị Viên (cuunhi): Quản lý tài khoản & phân quyền hệ thống"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Quản trị</span>
            </button>
          )}

          {currentUser ? (
            <div
              onClick={() => setIsProfileModalOpen(true)}
              className="flex items-center gap-2 pl-1 pr-1.5 py-1 border border-gold-700/60 hover:border-gold-400 bg-black/40 hover:bg-gold-950/40 rounded-xl transition-all cursor-pointer group shadow-xs select-none"
              title="Nhấn để xem thông tin Hội Viên, thời hạn và Đổi Mật Khẩu"
            >
              <span
                className={`w-7 h-7 flex items-center justify-center text-[11px] font-display font-bold rounded-lg ${
                  currentUser.isAdmin
                    ? "bg-cinnabar-600 text-[#F6E7D6] shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                    : currentUser.isMember
                    ? "bg-gradient-to-br from-[#C9A55A] to-[#8C6218] text-black font-bold border border-gold-400 shadow-[0_0_8px_rgba(201,165,90,0.4)]"
                    : "bg-gold-800 text-gold-300 border border-gold-700"
                }`}
              >
                {currentUser.isAdmin ? (
                  "🛡️"
                ) : currentUser.isMember ? (
                  "👑"
                ) : (
                  currentUser.name?.charAt(0).toUpperCase() || "•"
                )}
              </span>
              <span className="hidden xs:flex sm:flex flex-col leading-tight min-w-0">
                <span className="text-xs font-sans font-medium text-ivory-100 group-hover:text-gold-300 max-w-[90px] sm:max-w-[130px] truncate transition-colors">
                  {currentUser.name}
                </span>
                {currentUser.isAdmin ? (
                  <span className="text-[9px] uppercase tracking-[0.16em] text-cinnabar-400 font-bold">
                    Quản trị
                  </span>
                ) : currentUser.isMember ? (
                  <span className="text-[9px] uppercase tracking-[0.16em] text-gold-400 font-bold flex items-center gap-0.5">
                    <span>Hội viên VIP</span>
                  </span>
                ) : (
                  <span className="text-[9px] uppercase tracking-[0.16em] text-[#998772]">
                    Thành viên
                  </span>
                )}
              </span>
              {onLogout && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLogout();
                  }}
                  className="text-ivory-500 hover:text-cinnabar-400 p-1 cursor-pointer transition-colors"
                  title="Đăng xuất tài khoản"
                  aria-label="Đăng xuất"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => onOpenAuthModal && onOpenAuthModal("login")}
                className="px-1.5 sm:px-3 py-2 text-[11px] sm:text-xs font-sans uppercase tracking-[0.08em] sm:tracking-[0.14em] whitespace-nowrap text-ivory-300 hover:text-gold-300 transition-colors cursor-pointer"
                title={t("Đăng nhập tài khoản", "Sign in")}
                aria-label={t("Đăng nhập", "Sign in")}
              >
                <User className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">{t("Đăng nhập", "Sign In")}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal && onOpenAuthModal("register")}
                className="royal-btn whitespace-nowrap !tracking-[0.08em] sm:!tracking-[0.08em] !px-2.5 sm:!px-4 !py-2 !text-[11px] sm:!text-xs"
                title={t("Đăng ký thành viên Cửu Nhị", "Create a Cuu Nhi account")}
              >
                <Crown className="w-3.5 h-3.5 hidden sm:block" />
                <span>{t("Đăng ký", "Sign Up")}</span>
              </button>
            </div>
          )}

          {/* Nút danh mục */}
          <div className="relative" ref={navMenuRef}>
            <button
              type="button"
              onClick={() => setIsNavMenuOpen(!isNavMenuOpen)}
              className={`flex items-center gap-2 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-[2px] border transition-colors cursor-pointer ${
                isNavMenuOpen
                  ? "border-gold-400 text-gold-200 bg-gold-500/10"
                  : "border-gold-700/60 text-gold-300 hover:border-gold-500 hover:text-gold-200"
              }`}
              aria-label="Mở danh mục"
              aria-expanded={isNavMenuOpen}
              title="Danh mục các phân hệ & tiện ích"
            >
              {isNavMenuOpen ? <X className="w-4 h-4 shrink-0" /> : <Menu className="w-4 h-4 shrink-0" />}
              <span className="hidden md:inline text-xs font-sans uppercase tracking-[0.16em] max-w-[140px] truncate">
                {currentTabObj.label}
              </span>
              {isAudioPlaying && (
                <span title="Nhạc thiền đang phát" className="flex items-center">
                  <Music className="w-3.5 h-3.5 text-gold-500 animate-pulse" />
                </span>
              )}
              <ChevronDown
                className={`hidden sm:block w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                  isNavMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isNavMenuOpen && (
              <div
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-[2px]"
                onClick={() => setIsNavMenuOpen(false)}
              />
            )}

            {/* Bảng danh mục (giữ nguyên DOM để ZenAudioPlayer không bị ngắt nhạc khi đóng mở) */}
            <div
              className={`absolute right-0 mt-3 w-[min(22rem,calc(100vw-2rem))] royal-frame !outline-offset-[3px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)] z-50 transition-all duration-200 max-h-[82vh] overflow-y-auto ${
                isNavMenuOpen
                  ? "opacity-100 translate-y-0 pointer-events-auto visible"
                  : "opacity-0 -translate-y-2 pointer-events-none invisible"
              }`}
            >
              <div className="px-5 pt-5 pb-4 flex items-start justify-between">
                <div>
                  <div className="royal-eyebrow !tracking-[0.3em] before:!hidden">{t("Hệ thống Cửu Nhị", "Cuu Nhi System")}</div>
                  <div className="font-display text-lg text-ivory-100 mt-1">{t("玖貳學術 · Các phân hệ", "Cuu Nhi · Sanctuary Modules")}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNavMenuOpen(false)}
                  className="text-ivory-500 hover:text-gold-300 p-1 cursor-pointer"
                  title="Đóng menu"
                  aria-label="Đóng menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {currentUser && (
                <div
                  onClick={() => {
                    setIsNavMenuOpen(false);
                    setIsProfileModalOpen(true);
                  }}
                  className="mx-5 mb-3 p-3 border border-gold-700/60 bg-gold-950/30 hover:bg-gold-950/50 rounded-2xl cursor-pointer hover:border-gold-400 transition-colors flex items-center justify-between shadow-xs select-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow ${
                        currentUser.isAdmin
                          ? "bg-cinnabar-600 text-white"
                          : currentUser.isMember
                          ? "bg-gradient-to-br from-[#C9A55A] to-[#8C6218] text-black"
                          : "bg-gold-800 text-gold-300"
                      }`}
                    >
                      {currentUser.isAdmin ? "🛡️" : currentUser.isMember ? "👑" : "👤"}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-ivory-100 truncate">{currentUser.name}</div>
                      <div className="text-[10px] text-gold-400 flex items-center gap-1">
                        <span>
                          {currentUser.isAdmin
                            ? "Quản Trị Viên"
                            : currentUser.isMember
                            ? "⭐ Hội Viên VIP"
                            : "Thành Viên Thường"}
                        </span>
                        <span>•</span>
                        <span className="underline">Xem hạn & Đổi pass</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-gold-500 text-xs font-mono">→</span>
                </div>
              )}

              {currentUser?.isAdmin && (
                <div className="mx-5 mb-4 p-3 border border-cinnabar-600/50 bg-cinnabar-600/10">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-cinnabar-400">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Quản trị (cuunhi)
                    </span>
                  </div>
                  <p className="text-[11px] text-ivory-300 mt-1">
                    Xem danh sách tài khoản, quản lý quyền hội viên VIP, xóa tài khoản.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNavMenuOpen(false);
                      if (onOpenAdminModal) onOpenAdminModal();
                    }}
                    className="royal-btn w-full mt-2.5 !py-2 !text-[11px]"
                  >
                    Mở bảng điều khiển
                  </button>
                </div>
              )}

              {/* Tùy chỉnh cỡ chữ trong danh mục */}
              <div className="mx-5 mb-3 p-2.5 bg-lacquer-800/60 border border-gold-800/70 rounded-[2px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-gold-400 font-sans flex items-center gap-1.5">
                    <Type className="w-3 h-3" />
                    Cỡ chữ trang
                  </span>
                  <span className="text-[10px] font-mono text-gold-500">{currentFontOption.label} ({currentFontOption.percent})</span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {FONT_SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectFontSize(opt.id)}
                      className={`py-1 text-center rounded-[2px] border text-xs font-serif font-bold transition cursor-pointer ${
                        opt.id === fontSize
                          ? "bg-gold-500/20 border-gold-400 text-gold-200"
                          : "bg-lacquer-900/60 border-gold-800/60 text-ivory-400 hover:text-gold-300 hover:border-gold-700"
                      }`}
                      title={`${opt.label} (${opt.percent})`}
                    >
                      {opt.badge}
                    </button>
                  ))}
                </div>
              </div>

              {/* Danh sách phân hệ */}
              <nav className="px-2 pb-2">
                {tabs
                  .filter((tab) => tab.showOnlyIf === undefined || tab.showOnlyIf)
                  .map((tab) => {
                    const Icon = tab.icon;
                    const isActive = currentTab === tab.id;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectTab(tab.id)}
                        className={`relative w-full flex items-center gap-3.5 px-3 py-2.5 text-left cursor-pointer group transition-colors ${
                          isActive ? "bg-gold-500/[0.08]" : "hover:bg-white/[0.03]"
                        }`}
                      >
                        {isActive && <span className="absolute left-0 top-2 bottom-2 w-px bg-gold-400" />}
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-gold-400" : "text-gold-700 group-hover:text-gold-500"
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2 flex-wrap">
                            <span
                              className={`font-display text-[17px] leading-tight ${
                                isActive ? "text-gold-200" : "text-ivory-100"
                              }`}
                            >
                              {tab.label}
                            </span>
                            <span className="text-[11px] text-ivory-500 font-serif">{tab.chinese}</span>
                            {tab.vipOnly && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40 inline-flex items-center gap-0.5 tracking-tight">
                                <Crown className="w-2.5 h-2.5 text-amber-400" />
                                VIP
                              </span>
                            )}
                          </span>
                          <span className="block text-[11px] text-ivory-500 truncate mt-0.5">{tab.desc}</span>
                        </span>
                        {tab.id === "detail" && hasActiveReading && (
                          <span className="w-1.5 h-1.5 rounded-full bg-gold-400 shrink-0" />
                        )}
                        {tab.id === "history" && historyCount > 0 && (
                          <span className="text-[10px] font-sans text-gold-500 tabular-nums shrink-0">
                            {historyCount}
                          </span>
                        )}
                        {tab.vipOnly && !isVip && (
                          <Lock className="w-3.5 h-3.5 text-amber-500/70 shrink-0" />
                        )}
                        {isActive && <Check className="w-3.5 h-3.5 text-gold-400 shrink-0" />}
                      </button>
                    );
                  })}
              </nav>

              {/* Tiện ích mỗi ngày */}
              <div className="mx-5 royal-rule text-[8px]">◆</div>
              <div className="px-5 py-4 space-y-2.5">
                <div className="text-[10px] font-sans uppercase tracking-[0.28em] text-gold-600">
                  {t("Tiện ích tĩnh tâm", "Daily Mindfulness")}
                </div>
                {onOpenDailyHexagram && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNavMenuOpen(false);
                      onOpenDailyHexagram();
                    }}
                    className="w-full flex items-center gap-3 p-2.5 border border-gold-700/40 hover:border-gold-500/70 transition-colors group cursor-pointer text-left"
                    title={t("Xem Quẻ Ngày Kinh Dịch ngẫu nhiên mỗi ngày theo lịch dương kèm lời bình ngắn gọn", "View today's Daily I Ching Hexagram & guidance")}
                  >
                    <Sun className="w-4 h-4 text-gold-500 shrink-0 group-hover:rotate-45 transition-transform" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-base text-ivory-100 leading-tight">
                        {t("Quẻ Ngày Kinh Dịch", "Daily Hexagram")}{" "}
                        <span className="text-[11px] text-ivory-500 font-serif">{t("今日一卦", "Daily Draw")}</span>
                      </span>
                      <span className="block text-[11px] text-ivory-500 truncate">
                        {t("Bốc quẻ nhật khóa & lời khuyên cát hung", "Draw today's hexagram & practical counsel")}
                      </span>
                    </span>
                  </button>
                )}
                <ZenAudioPlayer variant="menu-card" />
              </div>

              {/* Liên hệ & công cụ */}
              <div className="mx-5 royal-rule text-[8px]">◆</div>
              <div className="px-5 py-4 space-y-1">
                <span className="sr-only" role="status">
                  {contactLiveMsg}
                </span>
                <a
                  href={CONTACT_LINKS.zaloGroupLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2 text-xs text-ivory-300 hover:text-gold-300 transition-colors"
                  title={t("Tham gia nhóm Zalo Cửu Nhị: Giao lưu kinh nghiệm, giải quẻ & học thuật", "Join Cuu Nhi Zalo Community")}
                >
                  <span className="flex items-center gap-2.5">
                    <Users className="w-3.5 h-3.5 text-gold-600" aria-hidden="true" />
                    {t("Nhóm Zalo Cửu Nhị · Giao lưu Dịch Lý", "Cuu Nhi Community · Zalo Group")}
                  </span>
                  <span className="text-gold-600">→</span>
                </a>
                <a
                  href={CONTACT_LINKS.zaloLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2 text-xs text-ivory-300 hover:text-gold-300 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageSquare className="w-3.5 h-3.5 text-gold-600" aria-hidden="true" />
                    {t("Zalo tư vấn ·", "Zalo Consultation ·")} <span className="tabular-nums tracking-wide">{CONTACT_LINKS.zaloPhone}</span>
                  </span>
                  <span className="text-gold-600">→</span>
                </a>
                <a
                  href={CONTACT_LINKS.wechatAppLink}
                  onClick={(e) => {
                    if (!isMobileDevice()) e.preventDefault();
                    void triggerContactCopy(
                      "header-wechat",
                      CONTACT_LINKS.wechatPhone,
                      t("Đã sao chép số WeChat +84 386890390", "WeChat number +84 386890390 copied"),
                      t("Không thể sao chép số WeChat", "Failed to copy WeChat number")
                    ).then((ok) => {
                      if (ok && onShowToast) {
                        onShowToast(t(`Đã sao chép số WeChat: ${CONTACT_LINKS.wechatPhone}`, `Copied WeChat: ${CONTACT_LINKS.wechatPhone}`));
                      }
                    });
                  }}
                  className="flex items-center justify-between py-2 text-xs text-emerald-300/90 hover:text-emerald-200 transition-colors"
                  title={t("Sao chép số WeChat +84 386890390 (tự mở WeChat trên điện thoại)", "Copy WeChat +84 386890390 (opens WeChat on mobile)")}
                >
                  <span className="flex items-center gap-2.5">
                    {getContactCopyStatus("header-wechat") === "copied" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <WeChatIcon className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>
                      {getContactCopyStatus("header-wechat") === "copied"
                        ? t("Đã chép WeChat", "Copied WeChat")
                        : "WeChat"}{" "}
                      · <span className="tabular-nums tracking-wide">{CONTACT_LINKS.wechatPhone}</span>
                    </span>
                  </span>
                  <span className="text-emerald-500">→</span>
                </a>
                <a
                  href={CONTACT_LINKS.paypalSendLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    void triggerContactCopy(
                      "header-paypal",
                      CONTACT_LINKS.paypalEmail,
                      t("Đã sao chép tài khoản PayPal thedat.hk@gmail.com", "PayPal account thedat.hk@gmail.com copied"),
                      t("Không thể sao chép tài khoản PayPal", "Failed to copy PayPal account")
                    ).then((ok) => {
                      if (ok && onShowToast) {
                        onShowToast(t(`Đã sao chép PayPal: ${CONTACT_LINKS.paypalEmail}`, `Copied PayPal: ${CONTACT_LINKS.paypalEmail}`));
                      }
                    });
                  }}
                  className="flex items-center justify-between py-2 text-xs text-sky-300/90 hover:text-sky-200 transition-colors"
                  title={t("Mở PayPal & tự động sao chép thedat.hk@gmail.com", "Open PayPal & copy thedat.hk@gmail.com")}
                >
                  <span className="flex items-center gap-2.5">
                    {getContactCopyStatus("header-paypal") === "copied" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <PayPalIcon className="w-3.5 h-3.5 text-sky-400" />
                    )}
                    <span>
                      {getContactCopyStatus("header-paypal") === "copied"
                        ? t("Đã chép PayPal", "Copied PayPal")
                        : "PayPal"}{" "}
                      · <span className="font-mono tracking-tight">{CONTACT_LINKS.paypalEmail}</span>
                    </span>
                  </span>
                  <span className="text-sky-500">↗</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setIsNavMenuOpen(false);
                    if (onOpenDonateModal) {
                      onOpenDonateModal();
                    } else {
                      window.dispatchEvent(new CustomEvent("open-donate-modal"));
                    }
                  }}
                  className="w-full flex items-center justify-between py-2 text-xs text-amber-300 hover:text-amber-200 transition-colors cursor-pointer text-left group"
                  title={t("Quét mã QR / PayPal donate phát tâm ủng hộ dự án Cửu Nhị", "Support the Cuu Nhi project via QR or PayPal")}
                >
                  <span className="flex items-center gap-2.5">
                    <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-500/20 group-hover:scale-110 transition-transform" aria-hidden="true" />
                    <span>{t("Tùy Hỷ Công Đức · Donate Ủng Hộ", "Support the Project · Donate")}</span>
                  </span>
                  <QrCode className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                </button>
                {onOpenWorkspace && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNavMenuOpen(false);
                      onOpenWorkspace("docs");
                    }}
                    className="w-full flex items-center justify-between py-2 text-xs text-ivory-300 hover:text-gold-300 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText className="w-3.5 h-3.5 text-gold-600" />
                      Google Workspace (Docs/Sheets)
                    </span>
                    <span className="text-gold-600">→</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Đường chỉ vàng dưới header */}
      <div className="h-px bg-gradient-to-r from-transparent via-gold-600/50 to-transparent" />

      {/* Modal Thông Tin Hội Viên & Đổi Mật Khẩu */}
      <MemberProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser || null}
        onShowToast={onShowToast}
        onOpenAdminModal={onOpenAdminModal}
        onOpenAuthModal={onOpenAuthModal}
        onLogout={onLogout}
      />
    </header>
  );
};
