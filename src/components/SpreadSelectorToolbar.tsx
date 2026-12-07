import React, { useEffect, useRef } from "react";
import { Dices } from "lucide-react";
import type { SpreadMode } from "./LandingPage";

export type SpreadSelectionPreference = "random" | SpreadMode;

export interface LandingSpreadOption {
  id: SpreadMode;
  shortVi: string;
  shortEn: string;
  nameVi: string;
  nameEn: string;
}

export const LANDING_SPREAD_OPTIONS: ReadonlyArray<LandingSpreadOption> = [
  {
    id: "1_single",
    shortVi: "1 Lá · Đơn Quẻ",
    shortEn: "1 Card · Single",
    nameVi: "Đơn Quẻ (1 Lá)",
    nameEn: "Single Hexagram (1 Card)",
  },
  {
    id: "1_to_2",
    shortVi: "2 Lá · Âm Dương",
    shortEn: "2 Cards · Yin-Yang",
    nameVi: "Trận Pháp Âm Dương (2 Lá)",
    nameEn: "Yin–Yang Dual Spread (2 Cards)",
  },
  {
    id: "1_to_3",
    shortVi: "3 Lá · Tam Tài",
    shortEn: "3 Cards · 3 Powers",
    nameVi: "Trận Pháp Tam Tài (3 Lá)",
    nameEn: "Three Powers Spread (3 Cards)",
  },
  {
    id: "khong_minh",
    shortVi: "3 Lá · Khổng Minh",
    shortEn: "3 Cards · Zhuge Liang",
    nameVi: "Quẻ Khổng Minh (3 Lá · Gia Cát Thần Toán)",
    nameEn: "Zhuge Liang Divine Oracle (3 Cards)",
  },
  {
    id: "ngu_che",
    shortVi: "3 Lá · Tinh Túy",
    shortEn: "3 Cards · Essence",
    nameVi: "Đoán Dịch Tinh Túy (3 Lá · Xí Ngầu 12 Mặt Cố Cung)",
    nameEn: "Imperial Essence of Changes (3 Cards · 12-Sided Die)",
  },
  {
    id: "3_to_5",
    shortVi: "5 Lá · Ngũ Hành",
    shortEn: "5 Cards · 5 Elements",
    nameVi: "Trận Pháp Ngũ Hành (5 Lá)",
    nameEn: "Five Elements Spread (5 Cards)",
  },
  {
    id: "that_tinh",
    shortVi: "7 Lá · Thất Tinh",
    shortEn: "7 Cards · 7 Stars",
    nameVi: "Trận Pháp Thất Tinh (7 Lá)",
    nameEn: "Seven Stars Spread (7 Cards)",
  },
  {
    id: "cuu_cung",
    shortVi: "9 Lá · Cửu Cung",
    shortEn: "9 Cards · 9 Palaces",
    nameVi: "Trận Pháp Cửu Cung (9 Lá · Phi Tinh Lạc Thư)",
    nameEn: "Nine Palaces Lo Shu Spread (9 Cards)",
  },
  {
    id: "thap_tinh",
    shortVi: "10 Lá · Thập Tinh",
    shortEn: "10 Cards · 10 Stars",
    nameVi: "Trận Pháp Thập Tinh Celtic Cross (10 Lá)",
    nameEn: "Ten Stars Celtic Cross (10 Cards)",
  },
  {
    id: "thap_nhat",
    shortVi: "11 Lá · Mở Rộng",
    shortEn: "11 Cards · Extended",
    nameVi: "Trận Pháp Thập Tinh Mở Rộng (11 Lá)",
    nameEn: "Expanded Ten Stars Spread (11 Cards)",
  },
  {
    id: "thap_nhi",
    shortVi: "12 Lá · 12 Cung",
    shortEn: "12 Cards · 12 Houses",
    nameVi: "Trận Pháp Thập Nhị Cung (12 Lá · 12 Địa Chi)",
    nameEn: "Twelve Earthly Branches Spread (12 Cards)",
  },
  {
    id: "thap_la",
    shortVi: "Tháp La Dịch",
    shortEn: "Moving Lines",
    nameVi: "Tháp La Kinh Dịch (Bản Quái & Biến Quái)",
    nameEn: "I Ching Tarot Moving Lines Array",
  },
];

export interface SpreadSelectorToolbarProps {
  idPrefix: string;
  containerId?: string;
  variant: "obsidian-hero" | "xuan-dock";
  isEn: boolean;
  hasActiveSpread: boolean;
  activeMode: SpreadMode;
  spreadChoice: SpreadSelectionPreference;
  ritualStage: 0 | 1 | 2 | 3;
  isRandomRolling?: boolean;
  ariaControls?: string;
  onSelectSpread: (mode: SpreadMode) => void;
  onSelectRandom: () => void;
}

export const SpreadSelectorToolbar: React.FC<SpreadSelectorToolbarProps> = ({
  idPrefix,
  containerId,
  variant,
  isEn,
  hasActiveSpread,
  activeMode,
  spreadChoice,
  ritualStage,
  isRandomRolling = false,
  ariaControls = "destiny-cards",
  onSelectSpread,
  onSelectRandom,
}) => {
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const isHero = variant === "obsidian-hero";

  // Progressive enhancement: only install roving-tabindex fallback when native `focusgroup` is unsupported
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || typeof HTMLElement === "undefined") return;
    if ("focusGroup" in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button[type="button"]:not([disabled])'));

    const initItems = getItems();
    const initialActiveIdx = Math.max(
      0,
      initItems.findIndex((b) => b.getAttribute("aria-pressed") === "true")
    );
    initItems.forEach((btn, i) => {
      btn.tabIndex = i === initialActiveIdx ? 0 : -1;
    });

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const items = getItems();
      if (!items.includes(target as HTMLButtonElement)) return;
      items.forEach((btn) => {
        btn.tabIndex = btn === target ? 0 : -1;
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const items = getItems();
      if (items.length === 0) return;
      const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
      if (currentIdx === -1) return;

      const rtl = window.getComputedStyle(bar).direction === "rtl";
      const stepMap: Record<string, number> = {
        ArrowRight: rtl ? -1 : 1,
        ArrowLeft: rtl ? 1 : -1,
      };

      let nextIdx: number | null = null;
      if (e.key in stepMap) {
        nextIdx = (currentIdx + stepMap[e.key] + items.length) % items.length;
      } else if (e.key === "Home") {
        nextIdx = 0;
      } else if (e.key === "End") {
        nextIdx = items.length - 1;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        items.forEach((btn, i) => {
          btn.tabIndex = i === nextIdx ? 0 : -1;
        });
        items[nextIdx]?.focus();
      }
    };

    bar.addEventListener("focusin", handleFocusIn);
    bar.addEventListener("keydown", handleKeyDown);
    return () => {
      bar.removeEventListener("focusin", handleFocusIn);
      bar.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const currentOpt =
    LANDING_SPREAD_OPTIONS.find((opt) => opt.id === (hasActiveSpread ? activeMode : spreadChoice)) ||
    null;

  const statusPillText = hasActiveSpread
    ? currentOpt
      ? isEn
        ? `Active: ${currentOpt.shortEn}`
        : `Đang trải: ${currentOpt.shortVi}`
      : ""
    : spreadChoice === "random"
    ? isEn
      ? "Mode: Random (12 spreads)"
      : "Mặc định: Tùy Duyên (12 trận)"
    : currentOpt
    ? isEn
      ? `Queued: ${currentOpt.shortEn}`
      : `Đã chọn: ${currentOpt.shortVi}`
    : "";

  const randomTitle = hasActiveSpread
    ? isEn
      ? "Immediately roll a random spread from all 12 spreads and draw fresh cards"
      : "Tùy duyên gieo ngay 1 trận pháp khác trong 12 trận và rút bộ bài mới"
    : isEn
    ? "Random mode: Tap 2 (Earth) will automatically pick a fitting spread among 12 spreads"
    : "Chế độ Tùy Duyên: Lần 2 (Kính Địa) sẽ tự động định 1 trong 12 Trận Pháp";

  const focusgroupAttrs = { focusgroup: "toolbar wrap" } as Record<string, string>;

  return (
    <div
      className={`cuunhi-spread-selector-scope w-full ${
        isHero ? "border-t border-[#C9A55A]/22 pt-3" : ""
      }`}
      data-variant={variant}
    >
      {/* Dòng tiêu đề trạng thái & nút Random */}
      <div
        ref={toolbarRef}
        id={containerId}
        role="toolbar"
        aria-label={
          isEn
            ? "Choose a divination spread or randomize"
            : "Chọn trận pháp trải bài hoặc gieo ngẫu nhiên"
        }
        aria-controls={ariaControls}
        {...focusgroupAttrs}
        className="flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 font-serif text-[11.5px] font-bold tracking-wide ${
                isHero ? "text-[#EFE2C0]" : "text-[#5C3D0E]"
              }`}
            >
              <span aria-hidden="true" className={isHero ? "text-[#D6B97A]" : "text-[#B8862D]"}>
                ✦
              </span>
              <span>
                {isEn ? "Spread Selection (12)" : "Chọn Trận Pháp (12 trận)"}
              </span>
            </span>

            {statusPillText && (
              <span
                className={`inline-flex max-w-full items-center truncate rounded-full border px-2 py-0.5 font-sans text-[10.5px] font-semibold ${
                  isHero
                    ? "border-[#C9A55A]/38 bg-[#1E170F] text-[#E6D3A3]"
                    : "border-[#C4963E]/55 bg-[#FAF0D7] text-[#6E4E16]"
                }`}
              >
                {statusPillText}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              role="separator"
              aria-orientation="vertical"
              className={`hidden sm:inline-block h-4 border-l ${
                isHero ? "border-[#C9A55A]/30" : "border-[#C4963E]/35"
              }`}
            />
            <div
              role="group"
              aria-label={isEn ? "Random spread mode" : "Chế độ chọn ngẫu nhiên"}
              className="flex items-center"
            >
              <button
                type="button"
                id={`${idPrefix}-random`}
                aria-pressed={!hasActiveSpread ? spreadChoice === "random" : undefined}
                onClick={onSelectRandom}
                title={randomTitle}
                className={`cuunhi-spread-random-btn inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1 font-serif text-[11.5px] font-bold select-none ${
                  isHero ? "cuunhi-spread-random-obsidian" : "cuunhi-spread-random-xuan"
                }`}
              >
                <Dices
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isRandomRolling ? "motion-safe:animate-spin" : ""
                  }`}
                />
                <span>
                  {hasActiveSpread
                    ? isEn
                      ? "Random Spread"
                      : "Trận Tùy Duyên"
                    : isEn
                    ? "Random"
                    : "Tùy Duyên"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Lưới 12 nút chọn Trận Pháp đáp ứng container query */}
        <div
          role="group"
          aria-label={isEn ? "Twelve I Ching spreads" : "Danh sách 12 trận pháp Kinh Dịch"}
          className={`cuunhi-spread-grid grid gap-1.5 ${
            isHero ? "cuunhi-spread-grid-obsidian" : "cuunhi-spread-grid-xuan"
          }`}
        >
          {LANDING_SPREAD_OPTIONS.map((sp) => {
            const isPressed = hasActiveSpread
              ? activeMode === sp.id
              : spreadChoice === sp.id;
            const label = isEn ? sp.shortEn : sp.shortVi;
            const fullName = isEn ? sp.nameEn : sp.nameVi;
            const tooltip = hasActiveSpread
              ? isEn
                ? `Switch & draw ${fullName} immediately`
                : `Chuyển ngay sang ${fullName} và rút bài mới`
              : ritualStage === 1
              ? isEn
                ? `Pre-select ${fullName} for Tap 2 (Earth)`
                : `Chọn sẵn ${fullName} — Nhấn Lần 2 (Kính Địa) để trải ngay`
              : isEn
              ? `Pre-select ${fullName} — Tap 1 (Heaven) → Tap 2 (Earth) to unveil`
              : `Chọn sẵn ${fullName} — Nhấn Lần 1 (Kính Thiên) → Lần 2 (Kính Địa) để trải quẻ`;

            return (
              <button
                key={sp.id}
                type="button"
                id={`${idPrefix}-${sp.id}`}
                aria-pressed={isPressed}
                onClick={() => onSelectSpread(sp.id)}
                title={tooltip}
                className={`cuunhi-spread-btn inline-flex min-w-0 cursor-pointer items-center justify-center rounded-xl border px-2 py-1 text-center font-serif text-[11px] font-semibold leading-tight select-none ${
                  isHero ? "cuunhi-spread-btn-obsidian" : "cuunhi-spread-btn-xuan"
                }`}
              >
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
