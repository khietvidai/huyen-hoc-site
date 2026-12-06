import React, { useState, useEffect, useMemo, useRef, useId } from "react";
import {
  BookOpen,
  Sparkles,
  Compass,
  Layers,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  Camera,
  X,
  Search,
  Star,
  Flame,
  Eye,
  Stethoscope,
} from "lucide-react";
import { PillarItem, CAN_MAP, CHI_MAP } from "../data/baziConstants";
import {
  ALL_CAN_DOCTRINES,
  CanName,
  ChiName,
  CanPairEntry,
  CanChiEntry,
  HoaGiapCombatEntry,
  getLamCungDuongGian,
  getCanPairAnalysis,
  getCanChiAnalysis,
  getHoaGiapCombat,
} from "../data/baziCanChiPhoiTuong";

const CAN_LIST_ORDER: CanName[] = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];

const CHI_LIST_ORDER: ChiName[] = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];

// Thuận bố Quý Nhân: Hợi -> Tý -> Sửu -> Dần -> Mão -> Thìn (nửa bàn Dương thăng: Tiên dị hậu nan)
// Nghịch bố Quý Nhân: Tỵ -> Ngọ -> Mùi -> Thân -> Dậu -> Tuất (nửa bàn Âm giáng: Tiên nan hậu dị)
const THUAN_BO_BRANCHES = new Set<string>(["Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn"]);

// 5 cặp Thiên Can Ngũ Hợp & Hóa tượng vật lý hiện đại
interface NguHopModernRule {
  canA: CanName;
  canB: CanName;
  hoaElement: string;
  modernImage: string;
  hoaThanCan: CanName[];
  hoaThanChiHint: string;
  untransformedRule: string;
}

const NGU_HOP_MODERN_RULES: NguHopModernRule[] = [
  {
    canA: "Giáp",
    canB: "Kỷ",
    hoaElement: "Hóa Thổ (Mậu Thổ)",
    modernImage: "Bê Tông Cốt Thép (混凝土 / 鋼筋水泥) — Cốt chịu kéo Giáp Mộc đan quyện xi măng Kỷ Thổ tăng sức chịu tải gấp bội",
    hoaThanCan: ["Mậu"],
    hoaThanChiHint: "Thìn, Tuất, Sửu, Mùi",
    untransformedRule:
      "«Vô Mậu tắc bất hóa chân» — Thiếu Mậu dẫn hóa thì chỉ Hợp nhi bất hóa (Đái Thiên ngô Lý Địa); áp dụng khẩu quyết «Giáp Kỷ hợp vô Hóa Thần yếu Hợi» để tìm nguồn sinh tồn.",
  },
  {
    canA: "Ất",
    canB: "Canh",
    hoaElement: "Hóa Kim",
    modernImage: "Công Cụ Sắt Thép Cán Gỗ (工具鋼鐵) • Cây Bonsai • Định Chế / Quỹ Tín Thác Gia Tộc (Trust Fund)",
    hoaThanCan: ["Canh", "Tân", "Mậu", "Kỷ"],
    hoaThanChiHint: "Thân, Dậu, Sửu",
    untransformedRule:
      "«Năng thắng Giáp huynh, thâu ư Ất muội» — Lưỡi búa Canh Kim bị dây mềm Ất Mộc quấn giữ; nếu không hóa hoàn toàn vẫn tạo liên minh khóa giữ tài sản hoặc hôn phối bền chặt.",
  },
  {
    canA: "Bính",
    canB: "Tân",
    hoaElement: "Hóa Thủy",
    modernImage: "Dòng Điện & Từ Trường Quang Điện (電流) — Năng lượng Bính Hỏa truyền dẫn qua lõi kim khí Tân/Thân",
    hoaThanCan: ["Nhâm", "Quý"],
    hoaThanChiHint: "Thân, Tý, Thìn, Hợi",
    untransformedRule:
      "Đắc Hóa Thần Thủy (đặc biệt Hợi/Thân/Tý) thì hoán vị thành Hậu Thiên Thủy lưu thông tài chính; thiếu Thủy dẫn hóa thì Bính – Tân chỉ hợp uy chế mà giữ nguyên bản tính.",
  },
  {
    canA: "Đinh",
    canB: "Nhâm",
    hoaElement: "Hóa Mộc (Hậu Thiên Giáp/Ất Mộc)",
    modernImage: "Dầu Mỏ & Nhiên Liệu Hóa Thạch (石油) — Chất lỏng Nhâm Thủy mang đặc tính bắt lửa cháy sinh nhiệt cực mạnh",
    hoaThanCan: ["Giáp", "Ất"],
    hoaThanChiHint: "Hợi, Dần, Mão",
    untransformedRule:
      "Có Giáp/Ất hoặc căn Hợi/Dần/Mão dẫn hóa (không Hình Hại) thì sinh Hậu Thiên Mộc («Tiên Thiên vi Thể – Hậu Thiên vi Dụng»); thiếu Mộc dẫn hóa thì Nhâm vẫn là Quan tinh hợp trói Đinh.",
  },
  {
    canA: "Mậu",
    canB: "Quý",
    hoaElement: "Hóa Hỏa",
    modernImage: "Hơi Nước Áp Suất Cao / Địa Nhiệt (高壓蒸汽) — Nước ngầm Quý chạm đá nóng Mậu bốc thành động năng hơi nước",
    hoaThanCan: ["Bính", "Đinh"],
    hoaThanChiHint: "Dần, Tỵ, Ngọ, Tuất",
    untransformedRule:
      "Kiến Hỏa đắc thời (Tỵ, Ngọ, Tuất, Bính, Đinh) thì Vô tình biến hữu tình; thiếu Hỏa căn hoặc sinh mùa Đông/Thu ẩm thì Mậu – Quý hợp nhi bất hóa, giữ nguyên tính Thổ – Thủy riêng biệt.",
  },
];

// 3 Cặp Hoàn Toàn Ám Hợp (70% - 100% thành ý)
const HOAN_TOAN_AM_HOP: { b1: ChiName; b2: ChiName; desc: string }[] = [
  {
    b1: "Dần",
    b2: "Sửu",
    desc: "Hoàn Toàn Ám Hợp (70–100% thành ý): Giáp–Kỷ, Bính–Tân, Mậu–Quý trong Dần và Sửu khóa khít 100% — giao dịch ngầm thiện chí, rút kho vàng bạc Sửu về bản cung.",
  },
  {
    b1: "Ngọ",
    b2: "Hợi",
    desc: "Hoàn Toàn Ám Hợp (70–100% thành ý): Đinh–Nhâm và Kỷ–Giáp trong Ngọ và Hợi giao cảm Thủy – Hỏa ngầm trọn vẹn — quý nhân & tài quyền hậu trường nâng đỡ.",
  },
  {
    b1: "Mão",
    b2: "Thân",
    desc: "Hoàn Toàn Ám Hợp (70–100% thành ý): Ất Mộc (100% trong Mão) bắt tay ngầm với Canh Kim trong Thân — đóng vai «Đại sứ Ngoại giao» hóa giải xung đột Đông – Tây.",
  },
];

// Các trụ Tự Ám Hợp tiêu biểu trong 60 Hoa Giáp
const TU_AM_HOP_PILLARS: Record<string, string> = {
  "Giáp_Ngọ": "Thương Quan (Đinh) sinh Chính Tài (Kỷ) đồng trụ, Giáp tự ám hợp Kỷ Thổ ngay dưới chân — có dòng người qua lại là ra tiền.",
  "Ất_Tỵ": "Thương (Bính) → Tài (Mậu) → Quan (Canh) đồng cung, Ất tự ám hợp Canh Kim Chính Quan ngay dưới tọa chi.",
  "Bính_Tuất": "Bính Hỏa tọa Hỏa khố, có Mậu Thực Thần làm vỏ bọc và tự ám hợp 30% Tân Kim Chính Tài ngay dưới chân («Tự đắc kỳ lạc»).",
  "Đinh_Hợi": "Nhật Quý Nhân đồng trụ: Nhâm Thủy Chính Quan tự ám hợp Đinh Hỏa, đồng thời dưỡng Giáp Mộc Chính Ấn Trường Sinh («Tuyệt xứ phùng sinh»).",
  "Mậu_Tý": "Lục Tú Nhật: Mậu Thổ tự ám hợp 100% Quý Thủy Chính Tài chuyên khí ngay dưới chân — cực nhạy bén đầu tư.",
  "Kỷ_Hợi": "Tài Quan song mỹ: Giáp Mộc Chính Quan trong Hợi tự ám hợp giữ chặt bùn Kỷ Thổ, tự giải thế Nhâm xung Kỷ.",
  "Canh_Thìn": "Khôi Cương tọa Mẫu Thể Thủy Khố: Canh Kim tự ám hợp 30% Ất Mộc Chính Tài ẩn trong kho Thìn.",
  "Tân_Tỵ": "Trường Sinh của Kim: Tân Kim tự ám hợp 60% Bính Hỏa Chính Quan kèm 30% Mậu Thổ Chính Ấn hộ thân.",
  "Nhâm_Ngọ": "Đương gia tự chủ: Nhâm Thủy tự ám hợp 70% Đinh Hỏa Chính Tài kèm 30% Kỷ Thổ Chính Quan ngay dưới chân.",
  "Nhâm_Tuất": "Nhâm Thủy tọa Quan Đới giữ Tài khố, ngầm nối dây Đinh – Nhâm tự ám hợp với 10% Đinh Hỏa trong Tuất.",
  "Quý_Tỵ": "Nhật Quý Nhân trên Nhân sinh lộ: Quý Thủy tự ám hợp Mậu Chính Quan, có sẵn Bính Tài sinh Canh Ấn tuần hoàn.",
};

export interface FocusedPillarModalData {
  can: string;
  chi: string;
  pillarLabel: string;
}

export interface BaziLaSoHoaGiapPhoiTuongProps {
  pillars: [PillarItem, PillarItem, PillarItem, PillarItem]; // [0]: Giờ, [1]: Ngày, [2]: Tháng, [3]: Năm
  activeDaiVan?: {
    can: string;
    chi: string;
    fullName?: string;
    step?: number;
    ageStart?: number;
    ageEnd?: number;
  } | null;
  activeLuuNien?: {
    year: number;
    can: string;
    chi: string;
    fullName?: string;
    age?: number;
  } | null;
  birthHour?: number | null;
  onSelectJiazi?: (jiaziId: string) => void;
  onCapture?: () => void;
  externalModalTarget?: { can: string; chi: string; pillarLabel: string; nonce: number } | null;
  className?: string;
}

type PanelTabId = "pillars_60" | "day_master" | "can_pairs" | "chi_pairs" | "advanced_cases";

const PANEL_TABS: { id: PanelTabId; label: string; shortBadge: string }[] = [
  { id: "pillars_60", label: "1. 60 Hoa Giáp Trên Lá Số", shortBadge: "60 Trụ" },
  { id: "day_master", label: "2. Bản Thể Nhật Chủ • Ký Cung • Quý Nhân", shortBadge: "Phần I" },
  { id: "can_pairs", label: "3. Phối Tượng 10 Thiên Can & Ngũ Hợp", shortBadge: "100 Cặp" },
  { id: "chi_pairs", label: "4. Phối Tượng 12 Địa Chi • Tàng Can & Ám Hợp", shortBadge: "120 Mục" },
  { id: "advanced_cases", label: "5. Y Lý • 24 Sơn • Kỳ Môn & Đại Án Lệ", shortBadge: "Thực Phê" },
];

function renderFormattedText(text: string) {
  if (!text) return null;
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => (
        <p key={i} className="text-xs sm:text-[13px] text-[#2C241B] leading-relaxed">
          {line}
        </p>
      ))}
    </div>
  );
}

export const BaziLaSoHoaGiapPhoiTuong: React.FC<BaziLaSoHoaGiapPhoiTuongProps> = ({
  pillars,
  activeDaiVan,
  activeLuuNien,
  birthHour = null,
  onSelectJiazi,
  onCapture,
  externalModalTarget = null,
  className = "",
}) => {
  const uid = useId();
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<PanelTabId>("pillars_60");
  const [browseCan, setBrowseCan] = useState<CanName>("Giáp");
  const [search60Query, setSearch60Query] = useState<string>("");
  const [modalData, setModalData] = useState<FocusedPillarModalData | null>(null);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelsContainerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogTitleId = `${uid}-pillar-dialog-title`;

  const dayCan = (pillars[1]?.can || "") as CanName | "";
  const dayChi = (pillars[1]?.chi || "") as ChiName | "";

  // Sync browseCan automatically when user sets/changes Nhật Chủ (dayCan)
  useEffect(() => {
    if (dayCan && ALL_CAN_DOCTRINES[dayCan as CanName]) {
      setBrowseCan(dayCan as CanName);
    }
  }, [dayCan]);

  const effectiveCan: CanName =
    dayCan && ALL_CAN_DOCTRINES[dayCan as CanName] ? (dayCan as CanName) : browseCan;
  const activeDoctrine = ALL_CAN_DOCTRINES[effectiveCan];
  const browseDoctrine = ALL_CAN_DOCTRINES[browseCan];

  // Sync tab selection when browser Find-in-Page (Ctrl+F) matches hidden="until-found" panel
  useEffect(() => {
    const container = panelsContainerRef.current;
    if (!container) return;
    const handleBeforeMatch = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const matchedPanel = target?.closest<HTMLElement>("[data-tab-panel]");
      const tabId = matchedPanel?.dataset.tabPanel as PanelTabId | undefined;
      if (tabId) {
        setIsOpen(true);
        setActiveTab(tabId);
      }
    };
    container.addEventListener("beforematch", handleBeforeMatch);
    return () => container.removeEventListener("beforematch", handleBeforeMatch);
  }, []);

  // Scroll active tab button into view smoothly inside the horizontal tablist only
  useEffect(() => {
    const btn = tabRefs.current[activeTab];
    if (btn && typeof btn.scrollIntoView === "function") {
      try {
        btn.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          container: "nearest",
        } as ScrollIntoViewOptions);
      } catch {
        // Fallback for browsers without container option
      }
    }
  }, [activeTab]);

  // Open native <dialog> modal when modalData is set (either internally or from 6-column Lá Số)
  const openPillarModal = (data: FocusedPillarModalData) => {
    setModalData(data);
    requestAnimationFrame(() => {
      const dlg = dialogRef.current;
      if (dlg && !dlg.open) {
        dlg.showModal();
      }
    });
  };

  useEffect(() => {
    if (externalModalTarget && externalModalTarget.can && externalModalTarget.chi) {
      openPillarModal({
        can: externalModalTarget.can,
        chi: externalModalTarget.chi,
        pillarLabel: externalModalTarget.pillarLabel,
      });
    }
  }, [externalModalTarget]);

  // Fallback light-dismiss for browsers where HTMLDialogElement.prototype.closedBy is not yet supported
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const handleClose = () => {
      dlg.returnValue = "";
      setModalData(null);
    };
    dlg.addEventListener("close", handleClose);

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = e.target === dlg && isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && e.target === dlg && isOutside(e)) {
          dlg.close();
        }
        pressedOutside = false;
      };
      dlg.addEventListener("pointerdown", onDown);
      dlg.addEventListener("pointerup", onUp);
      return () => {
        dlg.removeEventListener("close", handleClose);
        dlg.removeEventListener("pointerdown", onDown);
        dlg.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dlg.removeEventListener("close", handleClose);
    };
  }, []);

  // Collect all 6 active pillars on the Lá Số chart
  const chartPillars = useMemo(() => {
    const items: {
      key: string;
      label: string;
      subLabel: string;
      can: string;
      chi: string;
      isDayMaster?: boolean;
      isLuck?: boolean;
    }[] = [
      {
        key: "year",
        label: "Trụ Năm (Niên Trụ)",
        subLabel: "Gốc rễ • Tổ tiên • Quốc gia",
        can: pillars[3]?.can || "",
        chi: pillars[3]?.chi || "",
      },
      {
        key: "month",
        label: "Trụ Tháng (Nguyệt Lệnh)",
        subLabel: "Cha mẹ • Môi trường • Đề cương",
        can: pillars[2]?.can || "",
        chi: pillars[2]?.chi || "",
      },
      {
        key: "day",
        label: "Trụ Ngày (Nhật Trụ)",
        subLabel: "Bản thân (Nhật Chủ) & Cung Phu Thê",
        can: pillars[1]?.can || "",
        chi: pillars[1]?.chi || "",
        isDayMaster: true,
      },
      {
        key: "hour",
        label: "Trụ Giờ (Thời Trụ)",
        subLabel: "Con cái • Hậu vận • Quy túc",
        can: pillars[0]?.can || "",
        chi: pillars[0]?.chi || "",
      },
    ];

    if (activeDaiVan?.can && activeDaiVan?.chi) {
      items.push({
        key: "daivan",
        label: `Đại Vận ${activeDaiVan.step || ""}`,
        subLabel:
          activeDaiVan.ageStart !== undefined
            ? `${activeDaiVan.ageStart} – ${activeDaiVan.ageEnd} tuổi`
            : "Vận trình 10 năm",
        can: activeDaiVan.can,
        chi: activeDaiVan.chi,
        isLuck: true,
      });
    }

    if (activeLuuNien?.can && activeLuuNien?.chi) {
      items.push({
        key: "luunien",
        label: `Lưu Niên ${activeLuuNien.year}`,
        subLabel: activeLuuNien.age ? `${activeLuuNien.age} tuổi • Thái Tuế` : "Thái Tuế đương niên",
        can: activeLuuNien.can,
        chi: activeLuuNien.chi,
        isLuck: true,
      });
    }

    return items;
  }, [pillars, activeDaiVan, activeLuuNien]);

  const filledChartPillars = useMemo(
    () => chartPillars.filter((p) => Boolean(p.can && p.chi)),
    [chartPillars]
  );

  // Detect Day vs Night birth hour for Nhật Quý / Dạ Quý Nhân Bắc Đẩu
  // Ban ngày: Giờ Mão (5h) đến hết Giờ Thân (16h59). Ban đêm: Giờ Dậu (17h) đến hết Giờ Dần (4h59)
  const birthTimeNobleMode = useMemo(() => {
    const hourChi = pillars[0]?.chi || "";
    const dayBranches = new Set(["Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân"]);
    let isDaytime: boolean | null = null;
    if (birthHour !== null && birthHour >= 0 && birthHour <= 23) {
      isDaytime = birthHour >= 5 && birthHour < 17;
    } else if (hourChi) {
      isDaytime = dayBranches.has(hourChi);
    }
    const meta = activeDoctrine.meta;
    const activeNobleChi =
      isDaytime === null ? null : isDaytime ? meta.nhatQuy : meta.daQuy;
    const isThuanBo = activeNobleChi ? THUAN_BO_BRANCHES.has(activeNobleChi) : null;
    const matchedPillars = chartPillars.filter(
      (p) => p.chi && (p.chi === meta.nhatQuy || p.chi === meta.daQuy)
    );
    return {
      isDaytime,
      activeNobleChi,
      isThuanBo,
      matchedPillars,
    };
  }, [birthHour, pillars, activeDoctrine, chartPillars]);

  // Scan Thiên Can Ngũ Hợp across active chart stems
  const detectedNguHopList = useMemo(() => {
    const activeStems = chartPillars
      .filter((p) => Boolean(p.can))
      .map((p) => ({ label: p.label, can: p.can as CanName }));
    const activeBranches = chartPillars.filter((p) => Boolean(p.chi)).map((p) => p.chi);
    const results: {
      rule: NguHopModernRule;
      holdersA: string[];
      holdersB: string[];
      hasHoaThanCan: boolean;
      matchedHoaThanStems: string[];
    }[] = [];

    for (const rule of NGU_HOP_MODERN_RULES) {
      const holdersA = activeStems.filter((s) => s.can === rule.canA).map((s) => s.label);
      const holdersB = activeStems.filter((s) => s.can === rule.canB).map((s) => s.label);
      if (holdersA.length > 0 && holdersB.length > 0) {
        const matchedHoaThanStems = activeStems
          .filter((s) => rule.hoaThanCan.includes(s.can))
          .map((s) => `${s.can} (${s.label})`);
        results.push({
          rule,
          holdersA,
          holdersB,
          hasHoaThanCan: matchedHoaThanStems.length > 0,
          matchedHoaThanStems,
        });
      }
    }
    void activeBranches;
    return results;
  }, [chartPillars]);

  // Scan Ám Hợp (3 cặp Hoàn Toàn Ám Hợp + các trụ Tự Ám Hợp) trên Lá Số
  const detectedAmHopInfo = useMemo(() => {
    const branchHolders = chartPillars.filter((p) => Boolean(p.chi));
    const fullAmHopMatches: { pairLabel: string; holders: string; desc: string }[] = [];
    for (const rule of HOAN_TOAN_AM_HOP) {
      const h1 = branchHolders.filter((p) => p.chi === rule.b1).map((p) => p.label);
      const h2 = branchHolders.filter((p) => p.chi === rule.b2).map((p) => p.label);
      if (h1.length > 0 && h2.length > 0) {
        fullAmHopMatches.push({
          pairLabel: `${rule.b1} – ${rule.b2}`,
          holders: `${h1.join(", ")} ⟷ ${h2.join(", ")}`,
          desc: rule.desc,
        });
      }
    }

    const selfAmHopMatches = filledChartPillars
      .map((p) => {
        const note = TU_AM_HOP_PILLARS[`${p.can}_${p.chi}`];
        return note ? { pillarName: `${p.can} ${p.chi}`, label: p.label, note } : null;
      })
      .filter((x): x is { pillarName: string; label: string; note: string } => Boolean(x));

    // Check Thủy Khố Thìn & Khai thủy hầu vị (Thân - Thìn củng Tý) vs Tuất xung Thìn
    const hasThin = branchHolders.some((p) => p.chi === "Thìn");
    const hasThan = branchHolders.some((p) => p.chi === "Thân");
    const hasTuat = branchHolders.some((p) => p.chi === "Tuất");

    return {
      fullAmHopMatches,
      selfAmHopMatches,
      hasThin,
      hasThanThinKhaiKho: hasThin && hasThan,
      hasThinTuatXung: hasThin && hasTuat,
    };
  }, [chartPillars, filledChartPillars]);

  // Filtered 60 Hoa Giáp list for the quick lookup matrix inside Tab 1
  const filtered60List = useMemo(() => {
    const q = search60Query.trim().toLowerCase();
    const allPillars: HoaGiapCombatEntry[] = CAN_LIST_ORDER.flatMap(
      (c) => ALL_CAN_DOCTRINES[c].hoaGiapPillars
    ).sort((a, b) => a.order - b.order);

    if (!q) {
      return ALL_CAN_DOCTRINES[browseCan].hoaGiapPillars;
    }
    return allPillars.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.chinese.includes(q) ||
        p.napAm.toLowerCase().includes(q) ||
        p.coreSymbolism.toLowerCase().includes(q) ||
        p.combatHighlights.toLowerCase().includes(q) ||
        String(p.order) === q ||
        `#${p.order}` === q
    );
  }, [browseCan, search60Query]);

  // Modal computed records
  const modalResolved = useMemo(() => {
    if (!modalData) return null;
    const combat = getHoaGiapCombat(modalData.can, modalData.chi);
    const samePillarCanChi = getCanChiAnalysis(modalData.can, modalData.chi);
    const vsDayMasterCan: CanPairEntry | undefined =
      dayCan && dayCan !== modalData.can
        ? getCanPairAnalysis(dayCan, modalData.can)
        : dayCan
        ? getCanPairAnalysis(dayCan, modalData.can)
        : undefined;
    const vsDayMasterChi: CanChiEntry | undefined =
      dayCan && dayCan !== modalData.can ? getCanChiAnalysis(dayCan, modalData.chi) : undefined;
    const canDoc = ALL_CAN_DOCTRINES[modalData.can as CanName];
    return {
      combat,
      samePillarCanChi,
      vsDayMasterCan,
      vsDayMasterChi,
      canDoc,
    };
  }, [modalData, dayCan]);

  return (
    <div
      className={`rounded-2xl bg-gradient-to-b from-[#FFFDF8] via-[#FFFDF8] to-[#FAF5E8] border border-[#C4963E]/55 shadow-xl overflow-hidden ${className}`}
    >
      {/* HEADER BAR */}
      <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 border-b border-[#C4963E]/45 bg-[#FAF6EE]/80 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#9E2A2B] text-[#FFFDF8] flex items-center justify-center shadow-sm shrink-0">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-base font-bold font-serif text-[#1C1813] tracking-wide">
                LUẬN GIẢI 60 HOA GIÁP &amp; PHỐI TƯỢNG 10 CAN × 12 CHI TRÊN LÁ SỐ
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-[#9E2A2B]/10 text-[#9E2A2B] border border-[#9E2A2B]/35 text-[10px] font-bold">
                60 Trụ • 100 Cặp Can • 120 Mục Chi
              </span>
            </div>
            <p className="text-[11px] text-[#5C4D3C] mt-0.5">
              {dayCan ? (
                <>
                  Đang luận trực tiếp theo Nhật Chủ{" "}
                  <strong className="text-[#9E2A2B] font-serif">
                    {dayCan} {dayChi} ({activeDoctrine.meta.chinese} • {activeDoctrine.meta.element}{" "}
                    {activeDoctrine.meta.polarity})
                  </strong>{" "}
                  • Ký cung tại <strong>{activeDoctrine.meta.kyCung}</strong> • Quý Nhân:{" "}
                  <strong>
                    Ngày {activeDoctrine.meta.nhatQuy} / Đêm {activeDoctrine.meta.daQuy}
                  </strong>
                </>
              ) : (
                <>
                  Điền ngày sinh Dương lịch hoặc chọn Can Chi ở 8 ô phía trên để tự động phân tích
                  Lá Số (hoặc tra cứu trực tiếp 10 Thiên Can &amp; 60 Hoa Giáp bên dưới).
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {onCapture && (
            <button
              type="button"
              onClick={onCapture}
              className="no-capture inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#FFFDF8] hover:bg-[#FAF6EE] text-[#78350F] border border-[#C4963E]/50 hover:border-[#B8862D] transition-all cursor-pointer shadow-xs"
            >
              <Camera className="w-3.5 h-3.5 text-[#92400E]" aria-hidden="true" />
              <span>Chụp Hoa Giáp Lá Số</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#FFFDF8] text-[#6E4E16] border border-[#C4963E]/50 hover:bg-[#FAF6EE] transition-all cursor-pointer"
          >
            <span>{isOpen ? "Thu Gọn" : "Mở Rộng"}</span>
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div>
          {/* HORIZONTAL SCROLLABLE TABLIST (Modern Web Guidance compliant: 1 row, underline indicator, ARIA synced) */}
          <div
            role="tablist"
            aria-label="Các tầng luận giải 60 Hoa Giáp và Phối Tượng Lá Số"
            className="bazi-mwg-tablist bg-[#FFFDF8] px-2 sm:px-4"
          >
            {PANEL_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${tab.id}`}
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => {
                    const idx = PANEL_TABS.findIndex((t) => t.id === tab.id);
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      const next = PANEL_TABS[(idx + 1) % PANEL_TABS.length];
                      setActiveTab(next.id);
                      tabRefs.current[next.id]?.focus();
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      const prev = PANEL_TABS[(idx - 1 + PANEL_TABS.length) % PANEL_TABS.length];
                      setActiveTab(prev.id);
                      tabRefs.current[prev.id]?.focus();
                    }
                  }}
                  className="bazi-mwg-tab flex items-center gap-1.5 font-serif whitespace-nowrap"
                >
                  <span>{tab.label}</span>
                  <span className="px-1.5 py-0.2 rounded bg-[#FAF6EE] border border-[#C4963E]/40 text-[10px] font-sans text-[#6E4E16]">
                    {tab.shortBadge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* STEM SELECTOR BAR (Allows switching Thiên Can when chart is empty or comparing another Can) */}
          <div className="px-3.5 py-2.5 sm:px-5 bg-[#FAF6EE]/60 border-b border-[#EAE2D0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[#5C4D3C] font-semibold">Thiên Can khảo sát:</span>
              {CAN_LIST_ORDER.map((c) => {
                const isDay = c === dayCan;
                const isActive =
                  activeTab === "pillars_60" ? c === browseCan : c === (dayCan ? browseCan : browseCan);
                const cMap = CAN_MAP.get(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBrowseCan(c)}
                    aria-pressed={c === browseCan}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      c === browseCan
                        ? "bg-[#9E2A2B] text-[#FFFDF8] border-[#9E2A2B] shadow-xs"
                        : isDay
                        ? "bg-[#FEF3C7] text-[#78350F] border-[#C4963E]"
                        : "bg-[#FFFDF8] hover:bg-[#FAF6EE] text-[#2C241B] border-[#D8C8A8]"
                    }`}
                  >
                    <span>{cMap?.chinese}</span>
                    <span>{c}</span>
                    {isDay && (
                      <span className="text-[9px] px-1 rounded bg-[#FFFDF8]/90 text-[#9E2A2B] font-sans">
                        NC
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {dayCan && browseCan !== dayCan && (
              <button
                type="button"
                onClick={() => setBrowseCan(dayCan as CanName)}
                className="text-[11px] font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
              >
                ↺ Quay về Nhật Chủ ({dayCan})
              </button>
            )}
          </div>

          {/* TAB PANELS CONTAINER (No gap/padding on tabpanel itself so hidden="until-found" leaves zero visual strip) */}
          <div ref={panelsContainerRef}>
            {/* =====================================================================
                TAB 1: 60 HOA GIÁP TRÊN LÁ SỐ (4 TRỤ + ĐẠI VẬN + LƯU NIÊN + TRA CỨU 60 TRỤ)
                ===================================================================== */}
            <div
              role="tabpanel"
              data-tab-panel="pillars_60"
              aria-labelledby={`${uid}-tab-pillars_60`}
              {...(activeTab !== "pillars_60" ? ({ hidden: "until-found" } as any) : {})}
            >
              <div className="p-3.5 sm:p-5 space-y-5">
                {/* A. CÁC TRỤ HOA GIÁP HIỆN HỮU TRÊN LÁ SỐ */}
                {filledChartPillars.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                        <span>
                          GIẢI MÃ CHI TIẾT CÁC TRỤ HOA GIÁP ĐANG HIỆN TRÊN LÁ SỐ ({filledChartPillars.length}{" "}
                          TRỤ)
                        </span>
                      </h4>
                      <span className="text-[11px] text-[#5C4D3C]">
                        Lâm Cung tính theo quy tắc Dương Gian đếm thuận một chiều kim đồng hồ
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {filledChartPillars.map((p) => {
                        const combat = getHoaGiapCombat(p.can, p.chi);
                        const canChi = getCanChiAnalysis(p.can, p.chi);
                        const dayLamCung = dayCan ? getLamCungDuongGian(dayCan, p.chi) : "";
                        const selfLamCung = getLamCungDuongGian(p.can, p.chi);
                        const tuAmHop = TU_AM_HOP_PILLARS[`${p.can}_${p.chi}`];
                        const isKyCungOfDay = dayCan && activeDoctrine.meta.kyCung === p.chi;
                        const isNobleOfDay =
                          dayCan &&
                          (activeDoctrine.meta.nhatQuy === p.chi ||
                            activeDoctrine.meta.daQuy === p.chi);

                        if (!combat) return null;

                        return (
                          <div
                            key={p.key}
                            className={`rounded-xl p-3.5 sm:p-4 border flex flex-col justify-between space-y-2.5 transition-all ${
                              p.isDayMaster
                                ? "bg-[#FFFDF6] border-[1.5px] border-[#9E2A2B]/80 shadow-sm"
                                : p.isLuck
                                ? "bg-[#FAF7F0] border-[#C4963E]/60"
                                : "bg-[#FFFDF8] border-[#D8C8A8]"
                            }`}
                          >
                            <div className="space-y-2">
                              {/* Top row: Pillar title + Order & Name */}
                              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#EAE2D0]">
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span
                                      className={`text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                        p.isDayMaster
                                          ? "bg-[#9E2A2B] text-white"
                                          : p.isLuck
                                          ? "bg-[#6E4E16] text-white"
                                          : "bg-[#FAF6EE] text-[#6E4E16] border border-[#C4963E]/45"
                                      }`}
                                    >
                                      {p.label}
                                    </span>
                                    {isKyCungOfDay && (
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-[#78350F] border border-amber-400 font-semibold">
                                        📍 Ký Cung Nhật Chủ
                                      </span>
                                    )}
                                    {isNobleOfDay && (
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-[#14532D] border border-emerald-400 font-semibold">
                                        ★ Quý Nhân Nhật Chủ
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-[#5C4D3C] mt-0.5">{p.subLabel}</p>
                                </div>

                                <div className="text-right shrink-0">
                                  <div className="text-sm sm:text-base font-serif font-extrabold text-[#1C1813]">
                                    #{combat.order.toString().padStart(2, "0")} {combat.name}{" "}
                                    <span className="text-[#9E2A2B]">({combat.chinese})</span>
                                  </div>
                                  <div className="text-[11px] font-semibold text-[#6E4E16]">
                                    {combat.napAm}
                                  </div>
                                </div>
                              </div>

                              {/* Badges: Lâm Cung Thuận */}
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span className="px-2 py-0.5 rounded-md bg-[#FAF6EE] border border-[#D8C8A8] text-[#2C241B]">
                                  Tự tọa Lâm Cung: <strong className="text-[#6E4E16]">{selfLamCung}</strong>
                                </span>
                                {dayCan && !p.isDayMaster && (
                                  <span className="px-2 py-0.5 rounded-md bg-[#FAF6EE] border border-[#D8C8A8] text-[#2C241B]">
                                    Lâm Cung Nhật Chủ ({dayCan}):{" "}
                                    <strong className="text-[#9E2A2B]">{dayLamCung}</strong>
                                  </span>
                                )}
                                {combat.lamCungForward && (
                                  <span className="px-2 py-0.5 rounded-md bg-[#FFFDF8] border border-[#EAE2D0] text-[#5C4D3C]">
                                    {combat.lamCungForward}
                                  </span>
                                )}
                              </div>

                              {/* Vật tượng cốt lõi & Âm thanh Nạp Âm động */}
                              <div className="p-2.5 rounded-lg bg-[#FAF6EE]/85 border border-[#E5D8BE] space-y-1 text-xs">
                                <div>
                                  <strong className="text-[#9E2A2B] font-serif">
                                    • Vật tượng cốt lõi:{" "}
                                  </strong>
                                  <span className="text-[#1C1813] font-medium">
                                    {combat.coreSymbolism}
                                  </span>
                                </div>
                                {combat.napAmDynamicSound &&
                                  combat.napAmDynamicSound !== combat.coreSymbolism && (
                                    <div>
                                      <strong className="text-[#6E4E16] font-serif">
                                        • Âm thanh &amp; Hiện tượng Nạp Âm động:{" "}
                                      </strong>
                                      <span className="text-[#2C241B]">
                                        {combat.napAmDynamicSound}
                                      </span>
                                    </div>
                                  )}
                              </div>

                              {/* Điểm mấu chốt thực chiến */}
                              <div className="text-xs sm:text-[12.5px] text-[#1C1813] leading-relaxed">
                                <strong className="text-[#6E4E16] font-serif">
                                  ⚡ Điểm mấu chốt thực chiến:{" "}
                                </strong>
                                <span>{combat.combatHighlights}</span>
                              </div>

                              {tuAmHop && (
                                <div className="p-2 rounded-lg bg-emerald-50/80 border border-emerald-600/35 text-[11.5px] text-[#14532D]">
                                  <strong>🔗 Trụ Tự Ám Hợp:</strong> {tuAmHop}
                                </div>
                              )}

                              {/* Disclosure: Chi tiết Can x Chi đồng trụ */}
                              {canChi && (
                                <details className="bazi-mwg-details pt-1 border-t border-[#EAE2D0]">
                                  <summary className="text-xs font-semibold text-[#6E4E16] hover:text-[#9E2A2B] py-1">
                                    <span>
                                      Xem phân tích chuyên sâu {p.can} tọa {p.chi} (Nguyệt Tướng •
                                      Thiên Tướng • Tàng Can)
                                    </span>
                                  </summary>
                                  <div className="pt-2 pl-2 space-y-2 text-xs border-l-2 border-[#C4963E]/50 mt-1">
                                    <div className="flex flex-wrap gap-2 text-[11px] text-[#5C4D3C]">
                                      <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#D8C8A8]">
                                        <strong>Thức Thần:</strong> {canChi.lucNhamGeneral}
                                      </span>
                                      <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#D8C8A8]">
                                        <strong>Tàng Can:</strong> {canChi.hiddenStemsAndGods}
                                      </span>
                                    </div>
                                    {renderFormattedText(canChi.combatAnalysis)}
                                  </div>
                                </details>
                              )}
                            </div>

                            {/* Footer actions */}
                            <div className="pt-2 border-t border-[#EAE2D0] flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openPillarModal({
                                    can: p.can,
                                    chi: p.chi,
                                    pillarLabel: p.label,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF6EE] hover:bg-[#F3E8D2] text-[#6E4E16] border border-[#C4963E]/50 text-[11px] font-semibold cursor-pointer transition-colors"
                              >
                                <Eye className="w-3 h-3 text-[#9E2A2B]" aria-hidden="true" />
                                <span>Mở Bảng Chi Tiết Trụ</span>
                              </button>

                              {onSelectJiazi && (
                                <button
                                  type="button"
                                  onClick={() => onSelectJiazi(combat.id)}
                                  className="text-[11px] font-serif font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                                >
                                  Mở Cẩm Nang #{combat.order} {combat.name} ↗
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#FAF6EE]/80 border border-dashed border-[#C4963E]/60 text-xs text-[#5C4D3C] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Lá số phía trên hiện đang để trống 4 Trụ. Bạn có thể điền ngày giờ sinh Dương
                      lịch hoặc nhấp vào từng ô Can/Chi để lập lá số, hoặc tra cứu trực tiếp toàn bộ{" "}
                      <strong className="text-[#6E4E16]">60 Trụ Hoa Giáp Thực Chiến</strong> ngay
                      bên dưới.
                    </span>
                  </div>
                )}

                {/* B. TRA CỨU NHANH 6 TRỤ HOA GIÁP CỦA CAN ĐANG CHỌN (HOẶC TÌM KIẾM TOÀN BỘ 60 TRỤ) */}
                <div className="pt-3 border-t border-[#EAE2D0] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813] flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-[#6E4E16]" aria-hidden="true" />
                      <span>
                        {search60Query.trim()
                          ? `KẾT QUẢ TÌM KIẾM TRONG 60 HOA GIÁP (${filtered60List.length} TRỤ)`
                          : `BẢNG TỔNG KẾT 6 TRỤ LỤC ${browseCan.toUpperCase()} (${browseDoctrine.meta.chinese}) & GIẢI MÃ NẠP ÂM ĐỘNG`}
                      </span>
                    </h4>

                    <search className="relative w-full sm:w-72">
                      <Search
                        className="w-3.5 h-3.5 text-[#8A7960] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={search60Query}
                        onChange={(e) => setSearch60Query(e.target.value)}
                        aria-label="Tìm nhanh trong 60 trụ Hoa Giáp"
                        placeholder="Tìm trụ (VD: Giáp Dần, Đinh Hợi, Hải Trung Kim...)"
                        className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#C4963E]/55 text-xs text-[#1C1813] placeholder:text-[#8A7960] focus-visible:outline-2 focus-visible:outline-[#9E2A2B]"
                      />
                      {search60Query && (
                        <button
                          type="button"
                          aria-label="Xóa từ khóa tìm kiếm"
                          onClick={() => setSearch60Query("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#5C4D3C] hover:text-[#9E2A2B] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </search>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filtered60List.map((jg) => {
                      const isOnChart = filledChartPillars.some(
                        (p) => p.can === jg.can && p.chi === jg.chi
                      );
                      return (
                        <div
                          key={jg.id}
                          className={`p-3 rounded-xl border flex flex-col justify-between space-y-2 transition-all ${
                            isOnChart
                              ? "bg-[#FFFDF5] border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30"
                              : "bg-[#FFFDF8] border-[#D8C8A8] hover:border-[#B8862D]"
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-[#EAE2D0]">
                              <span className="font-serif font-bold text-sm text-[#1C1813]">
                                #{jg.order.toString().padStart(2, "0")} {jg.name}{" "}
                                <span className="text-[#9E2A2B]">({jg.chinese})</span>
                              </span>
                              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-[#FAF6EE] text-[#6E4E16] border border-[#C4963E]/40">
                                {jg.napAm}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#6E4E16] font-medium">
                              Lâm Cung Thuận: <strong>{getLamCungDuongGian(jg.can, jg.chi)}</strong>{" "}
                              {jg.lamCungForward ? `• ${jg.lamCungForward}` : ""}
                            </div>
                            <p className="text-[11.5px] text-[#9E2A2B] font-serif italic line-clamp-2">
                              {jg.coreSymbolism}
                            </p>
                            <p className="text-xs text-[#2C241B] leading-snug line-clamp-4">
                              {jg.combatHighlights}
                            </p>
                          </div>

                          <div className="pt-1.5 border-t border-[#EAE2D0] flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openPillarModal({
                                  can: jg.can,
                                  chi: jg.chi,
                                  pillarLabel: `Trụ Hoa Giáp #${jg.order}`,
                                })
                              }
                              className="text-[11px] font-semibold text-[#6E4E16] hover:text-[#9E2A2B] cursor-pointer"
                            >
                              Xem trọn vẹn ▸
                            </button>
                            {isOnChart && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#9E2A2B] text-white font-bold">
                                Có trên Lá Số
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* =====================================================================
                TAB 2: BẢN THỂ NHẬT CHỦ • KÝ CUNG • CHÂN THÁI TUẾ & QUÝ NHÂN BẮC ĐẨU
                ===================================================================== */}
            <div
              role="tabpanel"
              data-tab-panel="day_master"
              aria-labelledby={`${uid}-tab-day_master`}
              {...(activeTab !== "day_master" ? ({ hidden: "until-found" } as any) : {})}
            >
              <div className="p-3.5 sm:p-5 space-y-5">
                {/* Summary Matrix of Can Core Meta */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E2A2B]">
                      1. Vũ Trụ Quan Thực – Hư &amp; Mẫu Thể
                    </div>
                    <div className="text-sm font-serif font-bold text-[#1C1813]">
                      Can {browseDoctrine.meta.can} ({browseDoctrine.meta.chinese}) —{" "}
                      {browseDoctrine.meta.polarity} {browseDoctrine.meta.element}
                    </div>
                    <p className="text-xs text-[#2C241B] leading-relaxed">
                      {browseDoctrine.meta.vuTruQuan}
                    </p>
                    <div className="pt-1 text-[11.5px] text-[#6E4E16] font-medium">
                      {browseDoctrine.meta.isMauThe ? "★ Thuộc 5 Mẫu Thể: " : "• Tư cách: "}
                      {browseDoctrine.meta.mauTheRole}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E4E16]">
                      2. Thập Can Ký Cung &amp; Chân Thái Tuế
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FAF6EE] border border-[#C4963E]/55 font-semibold text-[#1C1813]">
                        Ký Cung: <strong className="text-[#9E2A2B]">{browseDoctrine.meta.kyCung}</strong>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#FAF6EE] border border-[#C4963E]/55 font-semibold text-[#1C1813]">
                        Lộc Vị: <strong className="text-[#15803D]">{browseDoctrine.meta.locVi}</strong>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#FAF6EE] border border-[#C4963E]/55 font-semibold text-[#1C1813]">
                        Trường Sinh Thuận:{" "}
                        <strong className="text-[#6E4E16]">
                          {browseDoctrine.meta.truongSinhDuongGianStart}
                        </strong>
                      </span>
                    </div>
                    {activeLuuNien?.can && ALL_CAN_DOCTRINES[activeLuuNien.can as CanName] && (
                      <p className="text-xs text-[#2C241B] pt-1 leading-relaxed">
                        • Năm Lưu Niên{" "}
                        <strong className="text-[#9E2A2B]">
                          {activeLuuNien.year} ({activeLuuNien.can} {activeLuuNien.chi})
                        </strong>{" "}
                        có ổ phát động năng lượng{" "}
                        <strong>
                          Chân Thái Tuế đóng tại cung{" "}
                          {ALL_CAN_DOCTRINES[activeLuuNien.can as CanName].meta.kyCung}
                        </strong>{" "}
                        (nơi Can {activeLuuNien.can} ký cung) — kiêng khoan đục, động thổ bừa bãi!
                      </p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                      3. Nhật / Dạ Quý Nhân Bắc Đẩu &amp; Thiên Tướng
                    </div>
                    <div className="text-xs font-semibold text-[#1C1813]">
                      {browseDoctrine.meta.quyNhanVerse}
                    </div>
                    <p className="text-xs text-[#5C4D3C]">
                      Thiên Tướng bản mệnh: <strong>{browseDoctrine.meta.thienTuongBanMenh}</strong>
                    </p>
                    {browseCan === dayCan && birthTimeNobleMode.activeNobleChi && (
                      <div className="p-2 rounded-lg bg-emerald-50/90 border border-emerald-600/35 text-[11.5px] text-[#14532D]">
                        <strong>
                          Lá số sinh {birthTimeNobleMode.isDaytime ? "Ban Ngày" : "Ban Đêm"}:
                        </strong>{" "}
                        Dùng Quý Nhân tại{" "}
                        <strong>{birthTimeNobleMode.activeNobleChi}</strong> (
                        {birthTimeNobleMode.isThuanBo
                          ? "Thuận Bố — Tiên dị hậu nan: đầu thuận lợi, cần tránh chủ quan về sau"
                          : "Nghịch Bố — Tiên nan hậu dị: đầu rèn luyện vất vả, hậu vận vững bền"}
                        ).
                      </div>
                    )}
                  </div>
                </div>

                {/* Phú Đích Thiên Tủy Table if available (Nhâm / Quý) */}
                {browseDoctrine.dichThienTuyRows.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                      GIẢI MÃ THỰC CHIẾN PHÚ ĐÍCH THIÊN TỦY — CAN {browseCan.toUpperCase()}
                    </h4>
                    <div className="overflow-x-auto rounded-xl border border-[#D8C8A8]">
                      <table className="w-full text-left border-collapse text-xs">
                        <caption className="sr-only">
                          Bảng giải mã phú Đích Thiên Tủy của Can {browseCan}
                        </caption>
                        <thead className="bg-[#FAF6EE] text-[#6E4E16] border-b border-[#D8C8A8]">
                          <tr>
                            <th scope="col" className="p-2.5 font-serif font-bold w-1/4">
                              Câu Phú Cổ Điển
                            </th>
                            <th scope="col" className="p-2.5 font-serif font-bold w-1/3">
                              Chú Giải Truyền Thống
                            </th>
                            <th scope="col" className="p-2.5 font-serif font-bold">
                              Giải Mã &amp; Phản Biện Thực Chiến
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAE2D0] bg-[#FFFDF8]">
                          {browseDoctrine.dichThienTuyRows.map((row, idx) => (
                            <tr key={idx}>
                              <th scope="row" className="p-2.5 font-serif font-bold text-[#9E2A2B] align-top">
                                {row.verse}
                              </th>
                              <td className="p-2.5 text-[#5C4D3C] align-top leading-relaxed">
                                {row.classicNote}
                              </td>
                              <td className="p-2.5 text-[#1C1813] align-top leading-relaxed">
                                {row.combatAnalysis}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Bảng Đối Chiếu 12 Tiêu Chí Âm – Dương Can */}
                <div className="space-y-2">
                  <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                    BẢNG ĐỐI CHIẾU 12 TIÊU CHÍ CỐT TỬ ÂM – DƯƠNG CAN CÙNG HÀNH (
                    {browseDoctrine.meta.element.toUpperCase()})
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-[#D8C8A8]">
                    <table className="w-full text-left border-collapse text-xs">
                      <caption className="sr-only">
                        Bảng đối chiếu 12 tiêu chí Âm Dương hành {browseDoctrine.meta.element}
                      </caption>
                      <thead className="bg-[#FAF6EE] text-[#6E4E16] border-b border-[#D8C8A8]">
                        <tr>
                          <th scope="col" className="p-2.5 font-serif font-bold w-48">
                            Tiêu Chí Đối Chiếu
                          </th>
                          <th scope="col" className="p-2.5 font-serif font-bold">
                            {browseDoctrine.comparisonRows[0]?.colALabel}
                          </th>
                          <th scope="col" className="p-2.5 font-serif font-bold">
                            {browseDoctrine.comparisonRows[0]?.colBLabel}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAE2D0] bg-[#FFFDF8]">
                        {browseDoctrine.comparisonRows.map((r) => (
                          <tr key={r.index} className="hover:bg-[#FAF6EE]/50">
                            <th scope="row" className="p-2.5 font-semibold text-[#6E4E16] align-top">
                              {r.criterion}
                            </th>
                            <td className="p-2.5 text-[#1C1813] align-top leading-relaxed">
                              {r.colAContent}
                            </td>
                            <td className="p-2.5 text-[#1C1813] align-top leading-relaxed">
                              {r.colBContent}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Prose sections of Phần I */}
                {browseDoctrine.parts[0] && (
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                      TOÀN VĂN LÝ PHÁP PHẦN I — CAN {browseCan.toUpperCase()}
                    </h4>
                    <div className="space-y-2">
                      {browseDoctrine.parts[0].sections.map((sec, idx) => (
                        <details
                          key={idx}
                          open={idx === 0}
                          className="bazi-mwg-details rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] p-3"
                        >
                          <summary className="text-xs sm:text-sm font-serif font-bold text-[#6E4E16]">
                            <span>{sec.heading}</span>
                          </summary>
                          <div className="pt-2.5 mt-2 border-t border-[#EAE2D0] space-y-2">
                            {sec.paragraphs.map((para, pIdx) => (
                              <p
                                key={pIdx}
                                className="text-xs sm:text-[13px] text-[#2C241B] leading-relaxed"
                              >
                                {para}
                              </p>
                            ))}
                          </div>
                        </details>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* =====================================================================
                TAB 3: PHỐI TƯỢNG 10 THIÊN CAN & NGŨ HỢP HÓA KHÍ HIỆN ĐẠI
                ===================================================================== */}
            <div
              role="tabpanel"
              data-tab-panel="can_pairs"
              aria-labelledby={`${uid}-tab-can_pairs`}
              {...(activeTab !== "can_pairs" ? ({ hidden: "until-found" } as any) : {})}
            >
              <div className="p-3.5 sm:p-5 space-y-5">
                {/* Auto-detected Ngũ Hợp on Chart */}
                {detectedNguHopList.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#FAF6EE] border border-[#C4963E] space-y-2.5">
                    <div className="text-xs sm:text-sm font-bold font-serif text-[#9E2A2B] flex items-center gap-1.5">
                      <Flame className="w-4 h-4" aria-hidden="true" />
                      <span>
                        PHÁT HIỆN THIÊN CAN NGŨ HỢP TRÊN LÁ SỐ &amp; VẬN NIÊN (
                        {detectedNguHopList.length} CẶP)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {detectedNguHopList.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <strong className="text-sm font-serif text-[#1C1813]">
                              {item.rule.canA} – {item.rule.canB} Hợp ({item.rule.hoaElement})
                            </strong>
                            <span
                              className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                                item.hasHoaThanCan
                                  ? "bg-emerald-100 text-[#14532D] border border-emerald-500"
                                  : "bg-amber-100 text-[#78350F] border border-amber-500"
                              }`}
                            >
                              {item.hasHoaThanCan
                                ? `Có Hóa Thần Lộ: ${item.matchedHoaThanStems.join(", ")}`
                                : "Chưa lộ Hóa Thần trên Can (Hợp nhi bất hóa)"}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#5C4D3C]">
                            Vị trí: <strong>{item.holdersA.join(", ")}</strong> ⟷{" "}
                            <strong>{item.holdersB.join(", ")}</strong>
                          </div>
                          <p className="text-[#9E2A2B] font-medium">
                            • Hóa tượng hiện đại: {item.rule.modernImage}
                          </p>
                          <p className="text-[#2C241B] leading-relaxed">
                            • Pháp quyết: {item.rule.untransformedRule}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Direct Chart Stem Pairings with Day Master */}
                {dayCan && filledChartPillars.some((p) => !p.isDayMaster) && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813] flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                      <span>
                        PHỐI TƯỢNG TRỰC TIẾP NHẬT CHỦ {dayCan.toUpperCase()} VỚI CÁC THIÊN CAN TRÊN
                        LÁ SỐ
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {chartPillars
                        .filter((p) => Boolean(p.can) && !p.isDayMaster)
                        .map((p) => {
                          const pair = getCanPairAnalysis(dayCan, p.can);
                          if (!pair) return null;
                          return (
                            <div
                              key={p.key}
                              className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EAE2D0]">
                                <span className="text-xs font-bold text-[#6E4E16]">{p.label}</span>
                                <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#C4963E]/50 text-xs font-serif font-bold text-[#9E2A2B]">
                                  {dayCan} gặp {p.can} • {pair.tenGod}
                                </span>
                              </div>
                              <div className="text-xs font-serif font-semibold text-[#1C1813] bg-[#FAF6EE]/80 p-2 rounded-lg border border-[#E5D8BE]">
                                {pair.naturalImage}
                              </div>
                              {renderFormattedText(pair.combatAnalysis)}
                              {pair.conditionsAndHR && (
                                <div className="pt-1.5 border-t border-[#EAE2D0] text-xs text-[#5C4D3C]">
                                  <strong className="text-[#6E4E16]">
                                    Ứng dụng &amp; Điều kiện Cát/Hung:{" "}
                                  </strong>
                                  {pair.conditionsAndHR}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Full 10 Thiên Can Pairing Table for browseCan */}
                <div className="space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                    BẢNG TOÀN TẬP CAN {browseCan.toUpperCase()} ({browseDoctrine.meta.chinese}) PHỐI
                    TƯỢNG VỚI 10 THIÊN CAN
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {browseDoctrine.canPairs.map((pair, idx) => (
                      <div
                        key={pair.targetCan}
                        className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EAE2D0]">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#9E2A2B] text-white text-xs font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-sm font-serif font-bold text-[#1C1813]">
                              {pair.pairLabel}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6EE] border border-[#C4963E]/55 text-xs font-semibold text-[#6E4E16]">
                            {pair.tenGod}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#FAF6EE]/80 border border-[#E5D8BE] text-xs font-serif font-semibold text-[#9E2A2B]">
                          Tượng tự nhiên &amp; Khẩu quyết: {pair.naturalImage}
                        </div>
                        {renderFormattedText(pair.combatAnalysis)}
                        {pair.conditionsAndHR && (
                          <div className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#EAE2D0] text-xs text-[#2C241B]">
                            <strong className="text-[#6E4E16]">
                              • Điều kiện Cát / Hung &amp; Nhân sự:{" "}
                            </strong>
                            {pair.conditionsAndHR}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Phần II Prose Disclosures */}
                {browseDoctrine.parts[1] && (
                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                      CHUYÊN ĐỀ THẬP THẦN, TÀNG CAN % &amp; ÁM HỢP — CAN {browseCan.toUpperCase()}
                    </h4>
                    {browseDoctrine.parts[1].sections.map((sec, idx) => (
                      <details
                        key={idx}
                        className="bazi-mwg-details rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] p-3"
                      >
                        <summary className="text-xs sm:text-sm font-serif font-bold text-[#6E4E16]">
                          <span>{sec.heading}</span>
                        </summary>
                        <div className="pt-2.5 mt-2 border-t border-[#EAE2D0] space-y-2">
                          {sec.paragraphs.map((para, pIdx) => (
                            <p
                              key={pIdx}
                              className="text-xs sm:text-[13px] text-[#2C241B] leading-relaxed"
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* =====================================================================
                TAB 4: PHỐI TƯỢNG 12 ĐỊA CHI • TÀNG CAN • ÁM HỢP & TÀI CỤC MỘ KHỐ
                ===================================================================== */}
            <div
              role="tabpanel"
              data-tab-panel="chi_pairs"
              aria-labelledby={`${uid}-tab-chi_pairs`}
              {...(activeTab !== "chi_pairs" ? ({ hidden: "until-found" } as any) : {})}
            >
              <div className="p-3.5 sm:p-5 space-y-5">
                {/* Auto-detected Ám Hợp & Thủy Khố Thìn */}
                {(detectedAmHopInfo.fullAmHopMatches.length > 0 ||
                  detectedAmHopInfo.selfAmHopMatches.length > 0 ||
                  detectedAmHopInfo.hasThin) && (
                  <div className="p-3.5 rounded-xl bg-[#FAF6EE] border border-[#C4963E] space-y-2.5 text-xs">
                    <div className="text-xs sm:text-sm font-bold font-serif text-[#6E4E16] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                      <span>QUÉT TỰ ĐỘNG MẠCH ÁM HỢP &amp; MỘ KHỐ TRÊN LÁ SỐ</span>
                    </div>

                    {detectedAmHopInfo.fullAmHopMatches.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-600/40 text-[#14532D]"
                      >
                        <strong>★ Hoàn Toàn Ám Hợp {m.pairLabel}</strong> ({m.holders}): {m.desc}
                      </div>
                    ))}

                    {detectedAmHopInfo.selfAmHopMatches.map((s, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#D8C8A8] text-[#2C241B]"
                      >
                        <strong className="text-[#9E2A2B]">
                          🔗 Đồng Trụ Tự Ám Hợp ({s.pillarName} — {s.label}):
                        </strong>{" "}
                        {s.note}
                      </div>
                    ))}

                    {detectedAmHopInfo.hasThin && (
                      <div className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#C4963E]/60 text-[#2C241B]">
                        <strong className="text-[#6E4E16]">
                          💧 Định Lý «Duy Thìn Vi Thủy Khố»:
                        </strong>{" "}
                        Lá số có chữ <strong>Thìn (辰)</strong> — Thủy Khố sống duy nhất chứa Quý
                        Thủy &amp; rễ tươi Ất Mộc (nguồn vốn gốc sinh sôi).{" "}
                        {detectedAmHopInfo.hasThanThinKhaiKho && (
                          <strong className="text-[#15803D]">
                            Đắc thêm chữ Thân tạo «Thân – Thìn củng Tý (Khai thủy hầu vị)» mở van
                            nguồn vốn thượng đẳng!{" "}
                          </strong>
                        )}
                        {detectedAmHopInfo.hasThinTuatXung && (
                          <strong className="text-[#991B1B]">
                            ⚠️ Cảnh báo đang xuất hiện cả Thìn và Tuất: tuyệt đối cẩn trọng họa
                            Thìn – Tuất tương xung làm vỡ đập Thủy Khố!
                          </strong>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Direct Day Master x Chart Branches */}
                {dayCan && filledChartPillars.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                      PHÂN TÍCH NHẬT CHỦ {dayCan.toUpperCase()} TẠI CÁC ĐỊA CHI TRÊN LÁ SỐ
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {chartPillars
                        .filter((p) => Boolean(p.chi))
                        .map((p) => {
                          const entry = getCanChiAnalysis(dayCan, p.chi);
                          if (!entry) return null;
                          return (
                            <div
                              key={p.key}
                              className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EAE2D0]">
                                <span className="text-xs font-bold text-[#6E4E16]">
                                  {p.label}: Chi {p.chi} ({CHI_MAP.get(p.chi)?.chinese})
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#C4963E]/50 text-[11px] font-bold text-[#9E2A2B]">
                                  {getLamCungDuongGian(dayCan, p.chi)}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#5C4D3C] flex flex-wrap gap-2">
                                <span>
                                  <strong>Tàng Can:</strong> {entry.hiddenStemsAndGods}
                                </span>
                              </div>
                              <div className="p-2 rounded-lg bg-[#FAF6EE]/80 border border-[#E5D8BE] text-xs font-serif text-[#6E4E16] font-semibold">
                                {entry.pillarOrCombo}
                              </div>
                              {renderFormattedText(entry.combatAnalysis)}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Full 12 Địa Chi Table for browseCan */}
                <div className="space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                    BẢNG TOÀN TẬP CAN {browseCan.toUpperCase()} ({browseDoctrine.meta.chinese}) PHỐI
                    TƯỢNG VỚI 12 ĐỊA CHI (TÝ → HỢI)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {browseDoctrine.chiPairs.map((item, idx) => (
                      <div
                        key={item.targetChi}
                        className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EAE2D0]">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#6E4E16] text-white text-xs font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-sm font-serif font-bold text-[#1C1813]">
                              {browseCan} gặp {item.targetChi} (
                              {CHI_MAP.get(item.targetChi)?.chinese})
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#C4963E]/55 text-[11px] font-bold text-[#9E2A2B]">
                            {getLamCungDuongGian(browseCan, item.targetChi)}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-[#5C4D3C] space-y-0.5">
                          <div>
                            <strong>• Thức Thần Lục Nhâm:</strong> {item.lucNhamGeneral}
                          </div>
                          <div>
                            <strong>• Tàng Can &amp; Thập Thần:</strong> {item.hiddenStemsAndGods}
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-[#FAF6EE]/80 border border-[#E5D8BE] text-xs font-serif font-semibold text-[#9E2A2B]">
                          {item.pillarOrCombo}
                        </div>
                        {renderFormattedText(item.combatAnalysis)}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Phần III Prose Disclosures */}
                {browseDoctrine.parts[2] && (
                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                      LÝ PHÁP 12 LÂM CUNG, THIÊN TƯỚNG, TÀI CỤC &amp; BÍ PHÁP ÁM CỦNG — CAN{" "}
                      {browseCan.toUpperCase()}
                    </h4>
                    {browseDoctrine.parts[2].sections.map((sec, idx) => (
                      <details
                        key={idx}
                        className="bazi-mwg-details rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] p-3"
                      >
                        <summary className="text-xs sm:text-sm font-serif font-bold text-[#6E4E16]">
                          <span>{sec.heading}</span>
                        </summary>
                        <div className="pt-2.5 mt-2 border-t border-[#EAE2D0] space-y-2">
                          {sec.paragraphs.map((para, pIdx) => (
                            <p
                              key={pIdx}
                              className="text-xs sm:text-[13px] text-[#2C241B] leading-relaxed"
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* =====================================================================
                TAB 5: Y LÝ ĐÔNG–TÂY Y • 24 SƠN PHONG THỦY • KỲ MÔN & ĐẠI ÁN LỆ THỰC PHÊ
                ===================================================================== */}
            <div
              role="tabpanel"
              data-tab-panel="advanced_cases"
              aria-labelledby={`${uid}-tab-advanced_cases`}
              {...(activeTab !== "advanced_cases" ? ({ hidden: "until-found" } as any) : {})}
            >
              <div className="p-3.5 sm:p-5 space-y-5">
                {/* Quick Highlight Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E2A2B] flex items-center gap-1">
                      <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Y Lý Đông – Tây Y Lâm Sàng</span>
                    </div>
                    <p className="text-xs text-[#1C1813] leading-relaxed">
                      {browseDoctrine.meta.yLyCoThe}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E4E16] flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>24 Sơn Phong Thủy Lý Khí – Loan Đầu</span>
                    </div>
                    <p className="text-xs text-[#1C1813] leading-relaxed">
                      {browseDoctrine.meta.phongThuy24Son}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kỳ Môn Độn Giáp &amp; Tam Thức</span>
                    </div>
                    <p className="text-xs text-[#1C1813] leading-relaxed">
                      {browseDoctrine.meta.kyMonDanhHieu}
                    </p>
                  </div>
                </div>

                {/* Phần IV Full Disclosures: 24 Sơn Phong Thủy, Tam Thức & Đại Án Lệ Thực Phê */}
                {browseDoctrine.parts[3] && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-[#1C1813]">
                      PHONG THỦY 24 SƠN, TAM THỨC &amp; HỒ SƠ ĐẠI ÁN LỆ THỰC PHÊ — CAN{" "}
                      {browseCan.toUpperCase()}
                    </h4>
                    {browseDoctrine.parts[3].sections.map((sec, idx) => (
                      <details
                        key={idx}
                        open={idx >= browseDoctrine.parts[3].sections.length - 1}
                        className="bazi-mwg-details rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] p-3.5"
                      >
                        <summary className="text-xs sm:text-sm font-serif font-bold text-[#9E2A2B]">
                          <span>{sec.heading}</span>
                        </summary>
                        <div className="pt-2.5 mt-2 border-t border-[#EAE2D0] space-y-2">
                          {sec.paragraphs.map((para, pIdx) => (
                            <p
                              key={pIdx}
                              className="text-xs sm:text-[13px] text-[#2C241B] leading-relaxed"
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          NATIVE MODAL <dialog> FOR SINGLE-PILLAR DEEP DIVE (Light-dismiss + Esc)
          ========================================================================= */}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as any)}
        aria-labelledby={dialogTitleId}
        className="bazi-mwg-dialog shadow-2xl"
      >
        {modalData && modalResolved && (
          <div className="flex flex-col max-h-[86vh]">
            {/* Sticky Header */}
            <div className="px-4 py-3.5 sm:px-6 border-b border-[#C4963E]/45 bg-[#FAF6EE] flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E2A2B]">
                  {modalData.pillarLabel} • Luận Giải Hoa Giáp Thực Chiến
                </div>
                <h2
                  id={dialogTitleId}
                  className="text-base sm:text-xl font-serif font-bold text-[#1C1813]"
                >
                  {modalResolved.combat ? (
                    <>
                      #{modalResolved.combat.order.toString().padStart(2, "0")}{" "}
                      {modalResolved.combat.name} ({modalResolved.combat.chinese}) —{" "}
                      <span className="text-[#6E4E16]">{modalResolved.combat.napAm}</span>
                    </>
                  ) : (
                    <>
                      {modalData.can} {modalData.chi}
                    </>
                  )}
                </h2>
              </div>

              <form method="dialog">
                <button
                  type="submit"
                  value="close"
                  aria-label="Đóng cửa sổ chi tiết trụ Hoa Giáp"
                  className="p-2 rounded-lg bg-[#FFFDF8] hover:bg-[#F3ECE0] text-[#5C4D3C] hover:text-[#9E2A2B] border border-[#C4963E]/45 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-[13px]">
              {modalResolved.combat && (
                <div className="p-3.5 rounded-xl bg-[#FAF6EE]/90 border border-[#C4963E]/60 space-y-2">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded bg-[#FFFDF8] border border-[#D8C8A8] font-semibold">
                      Lâm Cung Thuận (Tự tọa):{" "}
                      <strong className="text-[#9E2A2B]">
                        {getLamCungDuongGian(modalData.can, modalData.chi)}
                      </strong>
                    </span>
                    {modalResolved.canDoc && (
                      <>
                        <span className="px-2.5 py-0.5 rounded bg-[#FFFDF8] border border-[#D8C8A8]">
                          Can {modalData.can} ký cung:{" "}
                          <strong>{modalResolved.canDoc.meta.kyCung}</strong>
                        </span>
                        <span className="px-2.5 py-0.5 rounded bg-[#FFFDF8] border border-[#D8C8A8]">
                          Quý Nhân: <strong>Ngày {modalResolved.canDoc.meta.nhatQuy}</strong> /{" "}
                          <strong>Đêm {modalResolved.canDoc.meta.daQuy}</strong>
                        </span>
                      </>
                    )}
                  </div>

                  <div>
                    <strong className="text-[#9E2A2B] font-serif">• Vật tượng cốt lõi: </strong>
                    <span className="font-medium text-[#1C1813]">
                      {modalResolved.combat.coreSymbolism}
                    </span>
                  </div>

                  <div>
                    <strong className="text-[#6E4E16] font-serif">
                      • Giải mã Âm thanh &amp; Hiện tượng Nạp Âm động:{" "}
                    </strong>
                    <span className="text-[#2C241B]">
                      {modalResolved.combat.napAmDynamicSound}
                    </span>
                  </div>

                  <div>
                    <strong className="text-[#15803D] font-serif">
                      • Điểm mấu chốt thực chiến &amp; Cảnh báo:{" "}
                    </strong>
                    <span className="text-[#1C1813]">{modalResolved.combat.combatHighlights}</span>
                  </div>
                </div>
              )}

              {modalResolved.samePillarCanChi && (
                <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2">
                  <h3 className="text-sm font-serif font-bold text-[#6E4E16]">
                    Phân Tích Chuyên Sâu Tổ Hợp Đồng Trụ: {modalData.can} tọa {modalData.chi}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs text-[#5C4D3C]">
                    <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#EAE2D0]">
                      <strong>Thức Thần:</strong> {modalResolved.samePillarCanChi.lucNhamGeneral}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FAF6EE] border border-[#EAE2D0]">
                      <strong>Tàng Can:</strong>{" "}
                      {modalResolved.samePillarCanChi.hiddenStemsAndGods}
                    </span>
                  </div>
                  {renderFormattedText(modalResolved.samePillarCanChi.combatAnalysis)}
                </div>
              )}

              {dayCan && modalResolved.vsDayMasterCan && dayCan !== modalData.can && (
                <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2">
                  <h3 className="text-sm font-serif font-bold text-[#9E2A2B]">
                    Tương Tác Với Nhật Chủ ({dayCan}): {dayCan} gặp {modalData.can} (
                    {modalResolved.vsDayMasterCan.tenGod})
                  </h3>
                  <div className="text-xs font-serif italic text-[#6E4E16]">
                    {modalResolved.vsDayMasterCan.naturalImage}
                  </div>
                  {renderFormattedText(modalResolved.vsDayMasterCan.combatAnalysis)}
                </div>
              )}

              {dayCan && modalResolved.vsDayMasterChi && dayCan !== modalData.can && (
                <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D8C8A8] space-y-2">
                  <h3 className="text-sm font-serif font-bold text-[#15803D]">
                    Nhật Chủ ({dayCan}) Lâm Địa Chi {modalData.chi} (
                    {getLamCungDuongGian(dayCan, modalData.chi)})
                  </h3>
                  {renderFormattedText(modalResolved.vsDayMasterChi.combatAnalysis)}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 sm:px-6 border-t border-[#EAE2D0] bg-[#FAF6EE] flex flex-wrap items-center justify-between gap-2 shrink-0">
              {onSelectJiazi && modalResolved.combat && (
                <button
                  type="button"
                  onClick={() => {
                    dialogRef.current?.close();
                    onSelectJiazi(modalResolved.combat!.id);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#9E2A2B] hover:bg-[#7F1E20] text-white text-xs font-serif font-bold cursor-pointer transition-colors"
                >
                  Mở Thẻ Cẩm Nang #{modalResolved.combat.order} {modalResolved.combat.name} ↗
                </button>
              )}
              <form method="dialog" className="ml-auto">
                <button
                  type="submit"
                  value="close"
                  className="px-4 py-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#F3ECE0] text-[#1C1813] border border-[#C4963E]/55 text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
              </form>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};
