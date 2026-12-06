import { CanMasterDoctrine, CanName, ChiName, CanPairEntry, CanChiEntry, HoaGiapCombatEntry } from "./types";
import { MOCDOCTRINE } from "./mocDoctrine";
import { HOADOCTRINE } from "./hoaDoctrine";
import { THODOCTRINE } from "./thoDoctrine";
import { KIMDOCTRINE } from "./kimDoctrine";
import { THUYDOCTRINE } from "./thuyDoctrine";

export * from "./types";

export const ALL_CAN_DOCTRINES: Record<CanName, CanMasterDoctrine> = {
  ...(MOCDOCTRINE as Record<CanName, CanMasterDoctrine>),
  ...(HOADOCTRINE as Record<CanName, CanMasterDoctrine>),
  ...(THODOCTRINE as Record<CanName, CanMasterDoctrine>),
  ...(KIMDOCTRINE as Record<CanName, CanMasterDoctrine>),
  ...(THUYDOCTRINE as Record<CanName, CanMasterDoctrine>),
};

export const HOA_GIAP_COMBAT_BY_ID: Record<string, HoaGiapCombatEntry> = {};
export const HOA_GIAP_COMBAT_BY_CAN_CHI: Record<string, HoaGiapCombatEntry> = {};

(Object.values(ALL_CAN_DOCTRINES) as CanMasterDoctrine[]).forEach((doc) => {
  doc.hoaGiapPillars.forEach((p) => {
    HOA_GIAP_COMBAT_BY_ID[p.id] = p;
    HOA_GIAP_COMBAT_BY_CAN_CHI[`${p.can}_${p.chi}`] = p;
  });
});

// Quy tắc Đếm Thuận 12 Lâm Cung ở Dương Gian cho cả 10 Thiên Can
const CHI_RING: ChiName[] = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const LAM_CUNG_STAGES = [
  "Trường Sinh (1)",
  "Mộc Dục (2)",
  "Quan Đới (3)",
  "Lâm Quan / Kiến Lộc (4)",
  "Đế Vượng (5)",
  "Suy (6)",
  "Bệnh (7)",
  "Tử (8)",
  "Mộ (9)",
  "Tuyệt (10)",
  "Thai (11)",
  "Dưỡng (12)",
] as const;

export function getLamCungDuongGian(can: string, chi: string): string {
  const doc = ALL_CAN_DOCTRINES[can as CanName];
  if (!doc) return "";
  const startIdx = CHI_RING.indexOf(doc.meta.truongSinhDuongGianStart);
  const targetIdx = CHI_RING.indexOf(chi as ChiName);
  if (startIdx === -1 || targetIdx === -1) return "";
  const step = (targetIdx - startIdx + 12) % 12;
  return LAM_CUNG_STAGES[step];
}

export function getCanPairAnalysis(sourceCan: string, targetCan: string): CanPairEntry | undefined {
  const doc = ALL_CAN_DOCTRINES[sourceCan as CanName];
  if (!doc) return undefined;
  return doc.canPairs.find((p) => p.targetCan === targetCan);
}

export function getCanChiAnalysis(sourceCan: string, targetChi: string): CanChiEntry | undefined {
  const doc = ALL_CAN_DOCTRINES[sourceCan as CanName];
  if (!doc) return undefined;
  return doc.chiPairs.find((p) => p.targetChi === targetChi);
}

export function getHoaGiapCombat(can: string, chi: string): HoaGiapCombatEntry | undefined {
  if (!can || !chi) return undefined;
  return HOA_GIAP_COMBAT_BY_CAN_CHI[`${can}_${chi}`];
}
