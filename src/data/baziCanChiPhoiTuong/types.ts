export type CanName = "Giáp" | "Ất" | "Bính" | "Đinh" | "Mậu" | "Kỷ" | "Canh" | "Tân" | "Nhâm" | "Quý";
export type ChiName = "Tý" | "Sửu" | "Dần" | "Mão" | "Thìn" | "Tỵ" | "Ngọ" | "Mùi" | "Thân" | "Dậu" | "Tuất" | "Hợi";

export interface CanCoreMeta {
  can: CanName;
  chinese: string;
  element: "Mộc" | "Hỏa" | "Thổ" | "Kim" | "Thủy";
  polarity: "Dương" | "Âm";
  vuTruQuan: string;
  sinhMenh: string;
  isMauThe: boolean;
  mauTheRole: string;
  kyCung: ChiName;
  locVi: ChiName;
  nhatQuy: ChiName;
  daQuy: ChiName;
  quyNhanVerse: string;
  thienTuongBanMenh: string;
  truongSinhDuongGianStart: ChiName;
  phongThuy24Son: string;
  kyMonDanhHieu: string;
  yLyCoThe: string;
}

export interface CanComparisonRow {
  index: number;
  criterion: string;
  colALabel: string;
  colAContent: string;
  colBLabel: string;
  colBContent: string;
}

export interface DichThienTuyVerseRow {
  verse: string;
  classicNote: string;
  combatAnalysis: string;
}

export interface CanPairEntry {
  sourceCan: CanName;
  targetCan: CanName;
  pairLabel: string;
  tenGod: string;
  naturalImage: string;
  combatAnalysis: string;
  conditionsAndHR: string;
}

export interface CanChiEntry {
  sourceCan: CanName;
  targetChi: ChiName;
  branchHeader: string;
  lucNhamGeneral: string;
  lamCungForward: string;
  hiddenStemsAndGods: string;
  pillarOrCombo: string;
  combatAnalysis: string;
}

export interface HoaGiapCombatEntry {
  id: string;
  order: number;
  name: string;
  chinese: string;
  can: CanName;
  chi: ChiName;
  napAm: string;
  napAmDynamicSound: string;
  lamCungForward: string;
  coreSymbolism: string;
  combatHighlights: string;
}

export interface DoctrineProseSection {
  heading: string;
  paragraphs: string[];
}

export interface DoctrineProsePart {
  partTitle: string;
  sections: DoctrineProseSection[];
}

export interface CanMasterDoctrine {
  meta: CanCoreMeta;
  comparisonRows: CanComparisonRow[];
  dichThienTuyRows: DichThienTuyVerseRow[];
  canPairs: CanPairEntry[];
  chiPairs: CanChiEntry[];
  hoaGiapPillars: HoaGiapCombatEntry[];
  parts: DoctrineProsePart[];
}
