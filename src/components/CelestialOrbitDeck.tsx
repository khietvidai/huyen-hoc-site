import React, { useEffect, useMemo, useRef, useState } from "react";
import { HEXAGRAMS } from "../data/hexagrams";
import { getHexagramEn, getCardImageUrls } from "../data/hexagramsEn";

export type RitualDeckId = "deck_cuu_nhi_vi" | "deck_bo_1";

export interface RitualDeckMeta {
  id: RitualDeckId;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  onlyMain64: boolean;
  totalCards: number;
  getFrontUrl: (hexNumber: number, yaoNumber?: number | null, isEn?: boolean) => string;
  getBackUrl: (hexNumber: number, yaoNumber?: number | null, isEn?: boolean) => string;
}

export const RITUAL_DECK_CATALOG: RitualDeckMeta[] = [
  {
    id: "deck_cuu_nhi_vi",
    nameVi: "Bộ Cửu Nhị Việt Hóa (Trọn Bộ 448 Lá: 64 Quẻ & 384 Hào)",
    nameEn: "Cuu Nhi Deck (Full 448 Cards: 64 Hexagrams & 384 Lines)",
    shortVi: "Bộ Cửu Nhị · 448 Lá",
    shortEn: "Cuu Nhi · 448 Cards",
    onlyMain64: false,
    totalCards: 448,
    getFrontUrl: (n, yao, isEn) => getCardImageUrls(n, yao ?? null, isEn ? "en" : "vi").front,
    getBackUrl: (n, yao, isEn) => getCardImageUrls(n, yao ?? null, isEn ? "en" : "vi").back,
  },
  {
    id: "deck_bo_1",
    nameVi: "Bộ 1 · Nguyên Bản (64 Lá Gốc)",
    nameEn: "Deck 1 · Inscribed (64 Root Hexagrams)",
    shortVi: "Bộ 1 · 64 Lá Gốc",
    shortEn: "Deck 1 · 64 Root Cards",
    onlyMain64: true,
    totalCards: 64,
    getFrontUrl: (n) => `/decks/deck_bo_1/${n}.png`,
    getBackUrl: () => `/decks/deck_bo_1/back.jpg`,
  },
];

export function getRitualDeckMeta(deckId?: RitualDeckId | null): RitualDeckMeta {
  return RITUAL_DECK_CATALOG.find((d) => d.id === deckId) || RITUAL_DECK_CATALOG[0];
}

export interface CelestialOrbitCardInfo {
  hexNumber: number;
  yaoNumber?: number | null;
  deckId?: RitualDeckId;
  drawnIndex?: number;
  symbol: string;
  nameVi: string;
  nameEn: string;
}

export interface CelestialOrbitDrawnCard {
  id: string;
  index: number;
  hexNumber: number;
  yaoNumber?: number | null;
  symbol: string;
  nameVi: string;
  nameEn: string;
  frontUrl: string;
  isYao?: boolean;
  isReversed?: boolean;
}

interface CelestialOrbitDeckProps {
  isEn?: boolean;
  isPaused?: boolean;
  deckId?: RitualDeckId | null;
  drawnCards?: CelestialOrbitDrawnCard[] | null;
  onSelectHexagram?: (hexNumber: number, yaoNumber?: number | null, slotDeckId?: RitualDeckId) => void;
  onSelectDrawnCard?: (drawnIndex: number) => void;
  onHoverHexagram?: (info: CelestialOrbitCardInfo | null) => void;
  onFrontCardChange?: (info: CelestialOrbitCardInfo) => void;
  onTriggerDraw?: () => void;
}

const DEFAULT_SLOT_COUNT = 10; // Khi chưa bốc bài: 10 vị trí cách đều 36° luân phiên toàn bộ bộ bài
const ANGULAR_SPEED_RAD_PER_SEC = 0.44; // ~1.4 giây mỗi lá bài lướt qua chính diện màn hình
const STAGGER_MS_PER_CARD = 150; // Hiện ra từ từ từng lá một quanh vòng tròn lớn
const BLOOM_DURATION_MS = 640;

function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Một vòng tròn lớn 3D duy nhất trên Thiên Bàn Huyền Đàn:
 * - Trước khi bốc quẻ (`!drawnCards`): xoay tròn toàn bộ lá bài của Bộ Cửu Nhị (448 lá) & Bộ 1 (64 lá gốc).
 * - Sau khi bốc xong (`drawnCards` có dữ liệu): luôn xoay vòng y hệt vòng bộ bài nhưng CHỈ hiển thị đúng các lá vừa bốc được!
 */
export const CelestialOrbitDeck: React.FC<CelestialOrbitDeckProps> = ({
  isEn = false,
  isPaused = false,
  deckId = null,
  drawnCards = null,
  onSelectHexagram,
  onSelectDrawnCard,
  onHoverHexagram,
  onFrontCardChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const slotElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const isPausedRef = useRef<boolean>(isPaused);
  isPausedRef.current = isPaused;

  const deckIdRef = useRef<RitualDeckId | null>(deckId);
  deckIdRef.current = deckId;

  const drawnCardsRef = useRef<CelestialOrbitDrawnCard[] | null>(drawnCards);
  drawnCardsRef.current = drawnCards;

  const onFrontCardChangeRef = useRef(onFrontCardChange);
  onFrontCardChangeRef.current = onFrontCardChange;

  const bloomResetTsRef = useRef<number | null>(null);

  const isDrawnMode = Boolean(drawnCards && drawnCards.length > 0);
  const activeSlotCount = isDrawnMode ? drawnCards!.length : DEFAULT_SLOT_COUNT;
  const drawnSignature = isDrawnMode ? drawnCards!.map((c) => c.id).join("|") : "deck-wheel";

  const { main64Cards, full448Cards } = useMemo(() => {
    const hexMap = new Map(HEXAGRAMS.map((h) => [h.number, h]));

    // 1. Tập 64 lá quẻ gốc (dành riêng cho Bộ 1)
    const root64: CelestialOrbitCardInfo[] = [];
    for (let num = 1; num <= 64; num++) {
      const h = hexMap.get(num);
      const hEn = getHexagramEn(num);
      root64.push({
        hexNumber: num,
        yaoNumber: null,
        symbol: h?.symbol || "☯",
        nameVi: h ? `Quẻ #${num} · ${h.name}` : `Quẻ #${num}`,
        nameEn: hEn ? `#${num} · ${hEn.name}` : `Hexagram #${num}`,
      });
    }

    // 2. Tập trọn bộ 448 lá = 64 lá quẻ gốc + 384 lá hào tượng (dành cho Bộ Cửu Nhị)
    const all448: CelestialOrbitCardInfo[] = [];
    for (let k = 0; k < 448; k++) {
      const num = (k % 64) + 1;
      const subIdx = k % 7;
      const h = hexMap.get(num);
      const hEn = getHexagramEn(num);

      if (subIdx === 0) {
        all448.push({
          hexNumber: num,
          yaoNumber: null,
          symbol: h?.symbol || "☯",
          nameVi: h ? `Quẻ #${num} · ${h.name}` : `Quẻ #${num}`,
          nameEn: hEn ? `#${num} · ${hEn.name}` : `Hexagram #${num}`,
        });
      } else {
        const yaoNum = subIdx;
        const lineVi = h?.lineMeanings?.find((m) => m.line === yaoNum);
        const lineEn = hEn?.lines?.find((m) => m.line === yaoNum);
        const yaoLabelVi = lineVi?.name || `Hào ${yaoNum}`;
        const yaoLabelEn = lineEn?.name || `Line ${yaoNum}`;
        all448.push({
          hexNumber: num,
          yaoNumber: yaoNum,
          symbol: h?.symbol || "☯",
          nameVi: h ? `Quẻ #${num} · ${h.name} · ${yaoLabelVi}` : `Quẻ #${num} · ${yaoLabelVi}`,
          nameEn: hEn ? `#${num} · ${hEn.name} · ${yaoLabelEn}` : `Hexagram #${num} · ${yaoLabelEn}`,
        });
      }
    }

    return { main64Cards: root64, full448Cards: all448 };
  }, []);

  const resolveDeckWheelSlot = (
    slotIdx: number,
    lap: number,
    activeDeckId: RitualDeckId | null
  ): { deckMeta: RitualDeckMeta; cardInfo: CelestialOrbitCardInfo } => {
    const deckMeta = activeDeckId
      ? getRitualDeckMeta(activeDeckId)
      : RITUAL_DECK_CATALOG[slotIdx % RITUAL_DECK_CATALOG.length];

    if (deckMeta.onlyMain64) {
      const base = main64Cards[(slotIdx + lap * DEFAULT_SLOT_COUNT) % main64Cards.length] || main64Cards[0];
      return { deckMeta, cardInfo: { ...base, deckId: deckMeta.id } };
    }
    const base = full448Cards[(slotIdx + lap * DEFAULT_SLOT_COUNT) % full448Cards.length] || full448Cards[0];
    return { deckMeta, cardInfo: { ...base, deckId: deckMeta.id } };
  };

  const resolveActiveCardInfo = (slotIdx: number, lap: number): CelestialOrbitCardInfo => {
    const curDrawn = drawnCardsRef.current;
    if (curDrawn && curDrawn.length > 0) {
      const dc = curDrawn[slotIdx % curDrawn.length] || curDrawn[0];
      return {
        hexNumber: dc.hexNumber,
        yaoNumber: dc.yaoNumber ?? null,
        drawnIndex: dc.index,
        symbol: dc.symbol,
        nameVi: dc.nameVi,
        nameEn: dc.nameEn,
      };
    }
    return resolveDeckWheelSlot(slotIdx, lap, deckIdRef.current).cardInfo;
  };

  const [slotLaps, setSlotLaps] = useState<number[]>(() =>
    Array.from({ length: DEFAULT_SLOT_COUNT }, () => 0)
  );
  const slotLapsRef = useRef<number[]>(Array.from({ length: DEFAULT_SLOT_COUNT }, () => 0));
  const frontSlotIdxRef = useRef<number>(-1);

  // Khi mới bốc bài xong hoặc đổi quẻ / đổi bộ bài: khởi tạo hiệu ứng nở nhẹ và cập nhật nhãn thẻ chính diện
  useEffect(() => {
    bloomResetTsRef.current = null;
    frontSlotIdxRef.current = 0;
    const info = resolveActiveCardInfo(0, slotLapsRef.current[0] || 0);
    onFrontCardChangeRef.current?.(info);
  }, [drawnSignature, deckId, main64Cards, full448Cards]);

  useEffect(() => {
    let rafId: number | null = null;
    let lastTs: number | null = null;
    let phaseRad = 0;

    const reducedMotionQuery =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const renderFrame = (ts: number) => {
      if (bloomResetTsRef.current === null) {
        bloomResetTsRef.current = ts;
      }
      if (lastTs === null) lastTs = ts;
      const dtSec = Math.min(0.06, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const isReduced = Boolean(reducedMotionQuery?.matches);
      if (!isPausedRef.current && !isReduced) {
        phaseRad += dtSec * ANGULAR_SPEED_RAD_PER_SEC;
      }

      const curDrawn = drawnCardsRef.current;
      const drawnModeNow = Boolean(curDrawn && curDrawn.length > 0);
      const slotCountNow = drawnModeNow ? curDrawn!.length : DEFAULT_SLOT_COUNT;

      const elapsedMs = ts - bloomResetTsRef.current;
      const containerW = containerRef.current?.clientWidth || 440;
      const isCompact = containerW < 370;

      const radiusX = isCompact ? Math.max(118, containerW * 0.40) : Math.min(198, containerW * 0.43);
      const radiusY = isCompact ? 34 : 44;

      let bestFrontSlot = 0;
      let bestCos = -2;
      let didAdvanceLap = false;
      const nextLaps = [...slotLapsRef.current];

      for (let i = 0; i < slotCountNow; i++) {
        const el = slotElsRef.current[i];
        if (!el) continue;

        const baseSlotAngle = (i * 2 * Math.PI) / slotCountNow;
        const totalAngle = baseSlotAngle - phaseRad;

        if (!drawnModeNow && i < DEFAULT_SLOT_COUNT) {
          const lap = Math.floor((phaseRad - baseSlotAngle + Math.PI) / (2 * Math.PI));
          if (lap > nextLaps[i]) {
            nextLaps[i] = lap;
            didAdvanceLap = true;
          }
        }

        const sinA = Math.sin(totalAngle);
        const cosA = Math.cos(totalAngle);

        if (cosA > bestCos) {
          bestCos = cosA;
          bestFrontSlot = i;
        }

        const depth01 = (cosA + 1) * 0.5;
        const bloomProgress = isReduced
          ? 1
          : easeOutCubic((elapsedMs - i * STAGGER_MS_PER_CARD) / BLOOM_DURATION_MS);

        const x = sinA * radiusX;
        const y = cosA * radiusY - 6 + (1 - bloomProgress) * 22;

        // Nếu chỉ có 1–3 lá được bốc, giữ kích thước & độ rõ ở nửa sau cao hơn để luôn thấy trọn các lá đã bốc xoay quanh vòng tròn
        const depthScale =
          slotCountNow <= 3
            ? 0.60 + 0.48 * Math.pow(depth01, 1.45)
            : 0.42 + 0.66 * Math.pow(depth01, 1.95);
        const scale = depthScale * (0.35 + 0.65 * bloomProgress);
        const rotY = sinA * 26;
        const rotZ = sinA * 3.5;

        const depthOpacity =
          slotCountNow <= 3
            ? 0.48 + 0.52 * Math.pow(depth01, 1.15)
            : 0.24 + 0.76 * Math.pow(depth01, 1.35);
        const finalOpacity = depthOpacity * bloomProgress;
        const zIndex = Math.round(10 + depth01 * 90);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) perspective(900px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = finalOpacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = bloomProgress > 0.25 && (slotCountNow <= 3 || depth01 > 0.2) ? "auto" : "none";
      }

      if (didAdvanceLap) {
        slotLapsRef.current = nextLaps;
        setSlotLaps(nextLaps);
      }

      if (bestFrontSlot !== frontSlotIdxRef.current || didAdvanceLap) {
        frontSlotIdxRef.current = bestFrontSlot;
        const activeLap = nextLaps[bestFrontSlot] || 0;
        const info = resolveActiveCardInfo(bestFrontSlot, activeLap);
        onFrontCardChangeRef.current?.(info);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [main64Cards, full448Cards]);

  return (
    <div
      ref={containerRef}
      className="relative flex h-[300px] sm:h-[344px] w-full items-center justify-center select-none overflow-visible"
    >
      {/* Quỹ đạo 1 vòng tròn lớn bằng chỉ vàng lơ lửng trong không gian 3D */}
      <svg
        viewBox="0 0 460 150"
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-[94%] max-w-[430px] -translate-x-1/2 -translate-y-[42%] opacity-55"
      >
        <defs>
          <linearGradient id="cuunhiGiantOrbitStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A55A" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#FFF4DC" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#C9A55A" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <ellipse
          cx="230"
          cy="76"
          rx="206"
          ry="52"
          fill="none"
          stroke="url(#cuunhiGiantOrbitStroke)"
          strokeWidth="1.25"
          strokeDasharray="4 6"
        />
        <ellipse
          cx="230"
          cy="76"
          rx="194"
          ry="46"
          fill="none"
          stroke="#C9A55A"
          strokeOpacity="0.22"
          strokeWidth="0.75"
        />
      </svg>

      {/* Vòng xoay 3D: Trước khi bốc xoay cả bộ bài; sau khi bốc CHỈ xoay đúng các lá được bốc */}
      {Array.from({ length: activeSlotCount }, (_, slotIdx) => {
        if (isDrawnMode && drawnCards) {
          const dc = drawnCards[slotIdx];
          const hoverInfo: CelestialOrbitCardInfo = {
            hexNumber: dc.hexNumber,
            yaoNumber: dc.yaoNumber ?? null,
            drawnIndex: dc.index,
            symbol: dc.symbol,
            nameVi: dc.nameVi,
            nameEn: dc.nameEn,
          };

          return (
            <div
              key={`drawn-${dc.id}`}
              ref={(el) => {
                slotElsRef.current[slotIdx] = el;
              }}
              className="absolute left-1/2 top-1/2 -ml-[54px] -mt-[84px] sm:-ml-[64px] sm:-mt-[100px] will-change-[transform,opacity]"
              style={{ opacity: 0 }}
            >
              <button
                type="button"
                onClick={() => onSelectDrawnCard?.(dc.index)}
                onPointerEnter={() => onHoverHexagram?.(hoverInfo)}
                onPointerLeave={() => onHoverHexagram?.(null)}
                onFocus={() => onHoverHexagram?.(hoverInfo)}
                onBlur={() => onHoverHexagram?.(null)}
                aria-label={isEn ? dc.nameEn : dc.nameVi}
                title={
                  isEn
                    ? `${dc.nameEn} — Click to inspect both sides`
                    : `${dc.nameVi} — Nhấp để soi 2 mặt & lời giải`
                }
                className="group relative block h-[168px] w-[108px] sm:h-[200px] sm:w-[128px] cursor-pointer overflow-hidden rounded-xl border border-[#E6D3A3]/85 bg-[#120E0A] shadow-[0_16px_36px_rgba(0,0,0,0.75)] transition-transform duration-200 hover:-translate-y-2 hover:scale-105 hover:border-[#FFF4DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#241B12] via-[#17120C] to-[#0D0A07] p-2 text-center"
                >
                  <span className="font-serif text-3xl leading-none text-[#E6D3A3]">
                    {dc.symbol}
                  </span>
                  <span className="mt-2 font-serif text-[11px] font-semibold leading-snug text-[#F2EBDD]">
                    {isEn ? dc.nameEn : dc.nameVi}
                  </span>
                </span>

                <img
                  key={dc.id}
                  src={dc.frontUrl}
                  alt=""
                  decoding="async"
                  loading="eager"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className={`relative z-10 h-full w-full ${
                    dc.isYao ? "object-contain bg-[#120E0A]" : "object-cover"
                  } ${dc.isReversed ? "rotate-180" : ""}`}
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-xl ring-1 ring-inset ring-[#FFF4DC]/35 group-hover:ring-[#FFF4DC]/90"
                />
              </button>
            </div>
          );
        }

        const lap = slotLaps[slotIdx] || 0;
        const { deckMeta: slotDeckMeta, cardInfo } = resolveDeckWheelSlot(slotIdx, lap, deckId);
        const isYaoCard = Boolean(cardInfo.yaoNumber && cardInfo.yaoNumber >= 1 && cardInfo.yaoNumber <= 6);
        const imgSrc = slotDeckMeta.getFrontUrl(cardInfo.hexNumber, cardInfo.yaoNumber ?? null, isEn);

        return (
          <div
            key={`deck-slot-${slotIdx}`}
            ref={(el) => {
              slotElsRef.current[slotIdx] = el;
            }}
            className="absolute left-1/2 top-1/2 -ml-[54px] -mt-[84px] sm:-ml-[64px] sm:-mt-[100px] will-change-[transform,opacity]"
            style={{ opacity: 0 }}
          >
            <button
              type="button"
              onClick={() =>
                onSelectHexagram?.(cardInfo.hexNumber, cardInfo.yaoNumber ?? null, slotDeckMeta.id)
              }
              onPointerEnter={() => onHoverHexagram?.(cardInfo)}
              onPointerLeave={() => onHoverHexagram?.(null)}
              onFocus={() => onHoverHexagram?.(cardInfo)}
              onBlur={() => onHoverHexagram?.(null)}
              aria-label={isEn ? cardInfo.nameEn : cardInfo.nameVi}
              title={
                isEn
                  ? `${cardInfo.nameEn} — Click to inspect`
                  : `${cardInfo.nameVi} — Nhấp để soi chi tiết lá bài`
              }
              className="group relative block h-[168px] w-[108px] sm:h-[200px] sm:w-[128px] cursor-pointer overflow-hidden rounded-xl border border-[#E6D3A3]/75 bg-[#120E0A] shadow-[0_16px_36px_rgba(0,0,0,0.72)] transition-transform duration-200 hover:-translate-y-2 hover:scale-105 hover:border-[#FFF4DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#241B12] via-[#17120C] to-[#0D0A07] p-2 text-center"
              >
                <span className="font-serif text-3xl leading-none text-[#E6D3A3]">
                  {cardInfo.symbol}
                </span>
                <span className="mt-2 font-serif text-[11px] font-semibold leading-snug text-[#F2EBDD]">
                  {isEn ? cardInfo.nameEn : cardInfo.nameVi}
                </span>
              </span>

              <img
                key={`${slotDeckMeta.id}-${cardInfo.hexNumber}-${cardInfo.yaoNumber || 0}`}
                src={imgSrc}
                alt=""
                decoding="async"
                loading="eager"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className={`relative z-10 h-full w-full ${
                  isYaoCard ? "object-contain bg-[#120E0A]" : "object-cover"
                }`}
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 rounded-xl ring-1 ring-inset ring-[#FFF4DC]/30 group-hover:ring-[#FFF4DC]/85"
              />
            </button>
          </div>
        );
      })}
    </div>
  );
};
