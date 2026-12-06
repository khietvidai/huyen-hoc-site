import React, { useState } from "react";
import {
  X,
  FolderOpen,
  Search,
  Trash2,
  Calendar,
  Copy,
  Check,
  Edit3,
  Bookmark,
  Sparkles,
  ExternalLink,
  Clock,
} from "lucide-react";
import {
  SavedSpreadItem,
  updateSpreadItemAnswer,
  deleteSavedSpreadItem,
} from "../services/savedSpreadsService";
import { useLanguage } from "../i18n/LanguageContext";
import { StructuredQuestionDisplay } from "./StructuredQuestionInput";

interface SavedSpreadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedSpreads: SavedSpreadItem[];
  onReloadList: () => void;
  onLoadSpread: (spread: SavedSpreadItem) => void;
  onCopySpreadForAI: (spread: SavedSpreadItem) => void;
  onOpenTempSpreadsModal?: () => void;
  tempSpreadsCount?: number;
}

export const SavedSpreadsModal: React.FC<SavedSpreadsModalProps> = ({
  isOpen,
  onClose,
  savedSpreads,
  onReloadList,
  onLoadSpread,
  onCopySpreadForAI,
  onOpenTempSpreadsModal,
  tempSpreadsCount = 0,
}) => {
  const { isEn, t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingAnswerText, setEditingAnswerText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredSpreads = savedSpreads.filter((item) => {
    const q = searchTerm.toLowerCase();
    return (
      item.spreadTitle.toLowerCase().includes(q) ||
      item.question.toLowerCase().includes(q) ||
      (item.hexagramPrediction && item.hexagramPrediction.toLowerCase().includes(q)) ||
      (item.userAnswer && item.userAnswer.toLowerCase().includes(q)) ||
      item.cards.some((c) => c.name?.toLowerCase().includes(q))
    );
  });

  const handleStartEditAnswer = (item: SavedSpreadItem) => {
    setEditingId(item.id);
    setEditingAnswerText(item.userAnswer || "");
  };

  const handleSaveAnswer = (id: string) => {
    updateSpreadItemAnswer(id, editingAnswerText);
    setEditingId(null);
    onReloadList();
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa quẻ này khỏi danh sách đã lưu?")) {
      deleteSavedSpreadItem(id);
      onReloadList();
    }
  };

  const handleCopy = (item: SavedSpreadItem) => {
    onCopySpreadForAI(item);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none animate-in fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl h-[90vh] bg-[#14100D] border border-[#524128] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#EFE7D8]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#1E1712] via-[#2A1F16] to-[#1E1712] border-b border-[#3D2F1F] z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-600/30 text-amber-300 border border-amber-500/50 flex items-center justify-center shadow">
              <FolderOpen className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-base text-amber-200 flex items-center gap-2">
                {t(`Danh Sách Quẻ Đã Lưu (${savedSpreads.length})`, `Saved Readings (${savedSpreads.length})`)}
              </h3>
              <p className="text-[11px] text-stone-400">
                {t(
                  "Lưu giữ quẻ tượng, câu hỏi, dự đoán của quẻ & đáp án chiêm nghiệm thực tế",
                  "Your bookmarked spreads, questions, insights, and real-life reflections"
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenTempSpreadsModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTempSpreadsModal();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#221A13] hover:bg-[#2D2218] text-amber-300 text-xs border border-amber-600/30 transition cursor-pointer"
                title={t("Chuyển sang xem danh sách quẻ tạm thời trong ngày chưa lưu", "View today's recent unsaved spreads")}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{t(`Quẻ Tạm Hôm Nay (${tempSpreadsCount})`, `Today's Recent (${tempSpreadsCount})`)}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#271E17] hover:bg-rose-950/80 text-stone-400 hover:text-rose-200 border border-[#3E3120] transition cursor-pointer"
              title={t("Đóng (Esc)", "Close (Esc)")}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Thanh tìm kiếm */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#18130E] border-b border-[#2F2317] flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("Tìm kiếm theo câu hỏi, dự đoán, tên quẻ hoặc đáp án...", "Search by question, hexagram, or reflection...")}
              className="w-full pl-9 pr-3.5 py-1.5 rounded-xl bg-[#0F0C09] border border-[#3A2B1C] text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="text-xs text-stone-400 hover:text-stone-200 px-2 py-1 cursor-pointer"
            >
              {t("Xóa lọc", "Clear")}
            </button>
          )}
        </div>

        {/* Danh sách quẻ */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4">
          {filteredSpreads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#1F1710] border border-[#3D2D1B] flex items-center justify-center text-amber-400/60">
                <Bookmark className="w-6 h-6" />
              </div>
              <p className="text-sm font-serif text-stone-400">
                {searchTerm
                  ? t("Không tìm thấy quẻ nào khớp với từ khóa tìm kiếm.", "No saved readings match your search.")
                  : t(
                      "Chưa có quẻ nào được lưu. Bạn hãy bốc quẻ và nhấn 'Lưu Quẻ' để lưu giữ!",
                      "No saved readings yet. Draw a spread and click 'Save' to bookmark it!"
                    )}
              </p>
            </div>
          ) : (
            filteredSpreads.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#1A140F] border border-[#3D2E1D] hover:border-amber-500/50 transition-all space-y-3 shadow-lg"
              >
                {/* Dòng tiêu đề trận & thời gian */}
                <div className="flex items-center justify-between gap-2 flex-wrap border-b border-[#2E2215] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-sm text-amber-200">
                      {item.spreadTitle}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#271E15] text-amber-300/90 border border-amber-600/30 font-mono">
                      {item.cards.length} lá bài
                    </span>
                    {item.isRitualCompleted && (
                      <span className="text-[9.5px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 font-bold">
                        ✦ Tam Kính
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-stone-400 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    <span>{item.createdAt}</span>
                  </div>
                </div>

                {/* Danh sách các lá bài trong trận */}
                <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
                  {item.cards.map((c, idx) => (
                    <div
                      key={idx}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-[#221A12] border border-[#3D2C1B] flex items-center gap-1.5 text-xs"
                    >
                      <span className="font-serif text-amber-400 text-sm">{c.symbol || "䷀"}</span>
                      <div className="leading-tight">
                        <span className="font-semibold text-stone-200 block text-[11px]">
                          {c.name}
                        </span>
                        {c.positionLabel && (
                          <span className="text-[9px] text-stone-400 block font-serif">
                            {c.positionLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 1. Câu hỏi tâm niệm đã gửi AI */}
                <div className="p-2.5 rounded-xl bg-[#140F0A] border border-[#332517] space-y-1">
                  <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block font-bold">
                    🕊️ 1. Câu Hỏi / Tâm Niệm:
                  </span>
                  <div className="text-xs text-stone-200 italic font-serif">
                    <StructuredQuestionDisplay
                      question={item.question}
                      fallbackText={t("Không ghi nội dung tâm niệm", "No question recorded")}
                      isEn={isEn}
                      tone="dark-stone"
                    />
                  </div>
                </div>

                {/* 2. Dự đoán của quẻ ở giữa */}
                {item.hexagramPrediction && (
                  <div className="p-2.5 rounded-xl bg-[#16100B] border border-amber-600/30 space-y-1">
                    <span className="text-[10px] font-mono text-amber-300 uppercase tracking-wider block font-bold flex items-center gap-1">
                      <span>🔮</span>
                      <span>2. Dự Đoán / Điềm Báo Của Quẻ (Tự Điền):</span>
                    </span>
                    <p className="text-xs text-amber-100/90 leading-relaxed font-sans pl-2 border-l-2 border-amber-500/50">
                      {item.hexagramPrediction}
                    </p>
                  </div>
                )}

                {/* 3. Mục Đáp Án Tự Điền / Chiêm Nghiệm Thực Tế */}
                <div className="p-2.5 rounded-xl bg-[#120E09] border border-[#382818] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block font-bold flex items-center gap-1">
                      <span>✍️ 3. Đáp Án / Chiêm Nghiệm Thực Tế Tự Điền:</span>
                    </span>
                    {editingId !== item.id && (
                      <button
                        type="button"
                        onClick={() => handleStartEditAnswer(item)}
                        className="text-[11px] text-amber-300 hover:text-white flex items-center gap-1 cursor-pointer transition"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Sửa đáp án</span>
                      </button>
                    )}
                  </div>

                  {editingId === item.id ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        rows={3}
                        value={editingAnswerText}
                        onChange={(e) => setEditingAnswerText(e.target.value)}
                        placeholder="Điền đáp án, lời giải hoặc kết quả thực tế ứng nghiệm của quẻ này..."
                        className="w-full p-2.5 rounded-lg bg-[#0A0805] border border-amber-500/50 text-xs text-stone-100 focus:outline-none leading-relaxed"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1 rounded bg-[#251E17] text-stone-400 hover:text-white text-xs cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveAnswer(item.id)}
                          className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs cursor-pointer shadow transition"
                        >
                          Lưu Đáp Án
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-300 whitespace-pre-wrap leading-relaxed pl-2 border-l-2 border-emerald-500/40">
                      {item.userAnswer
                        ? item.userAnswer
                        : "Chưa điền đáp án. Bạn có thể nhấn 'Sửa đáp án' để ghi lại kết quả ứng nghiệm thực tế!"}
                    </p>
                  )}
                </div>

                {/* Các nút thao tác với quẻ đã lưu */}
                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#241B14] hover:bg-rose-950 text-stone-400 hover:text-rose-200 border border-[#3E2B1E] hover:border-rose-800 text-xs flex items-center gap-1 transition cursor-pointer"
                    title="Xóa quẻ này"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#221A12] hover:bg-[#2C2117] text-amber-300 border border-amber-600/40 text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Sao chép toàn bộ quẻ (kèm câu hỏi, dự đoán và đáp án) cho AI"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Đã chép!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-400" />
                          <span>Chép cho AI</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onLoadSpread(item)}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 shadow-md transition cursor-pointer active:scale-95"
                      title="Nạp quẻ này vào bàn trải bài chính"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Mở / Nạp Quẻ Này</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
