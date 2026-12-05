import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Mail,
  Lock,
  Crown,
  CheckCircle2,
  Sparkles,
  Flame,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  RotateCw,
  ExternalLink,
  MessageSquare,
  Check,
} from "lucide-react";
import { AuthService, AppUser } from "../services/authService";
import { TEMPORARILY_HIDE_OTHER_SPREADS } from "./LandingPage";
import { useLanguage } from "../i18n/LanguageContext";
import { CONTACT_LINKS, isMobileDevice } from "../utils/contactLinks";
import { useCopyFeedback } from "../utils/useCopyFeedback";
import { WeChatIcon, PayPalIcon } from "./ContactIcons";

const ZALO_GROUP_LINK = CONTACT_LINKS.zaloGroupLink;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "login" | "register" | "upgrade";
  onSuccess?: (user: AppUser) => void;
  onShowToast?: (msg: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultMode = "login",
  onSuccess,
  onShowToast,
}) => {
  const { t } = useLanguage();
  const {
    liveMessage: authContactLiveMsg,
    triggerCopy: triggerAuthCopy,
    getStatus: getAuthCopyStatus,
  } = useCopyFeedback(2200);
  const [mode, setMode] = useState<"login" | "register" | "upgrade">(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Trạng thái bước OTP xác thực email khi đăng ký
  const [regStep, setRegStep] = useState<"form" | "otp">("form");
  const [otpCode, setOtpCode] = useState("");
  const [lastGeneratedOtp, setLastGeneratedOtp] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(defaultMode);
      setErrorMsg(null);
      setRegStep("form");
      setOtpCode("");
      setLastGeneratedOtp(null);
    }
  }, [isOpen, defaultMode]);

  if (!isOpen) return null;

  const handleResetForm = () => {
    setErrorMsg(null);
    setRegStep("form");
    setOtpCode("");
    setLastGeneratedOtp(null);
  };

  const handleModeChange = (newMode: "login" | "register") => {
    setMode(newMode);
    handleResetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === "login") {
      const res = await AuthService.login(email, password);
      if (!res.success) {
        setErrorMsg(res.message);
        return;
      }
      if (onShowToast) onShowToast(res.message);
      if (onSuccess && res.user) onSuccess(res.user);
      onClose();
    } else if (mode === "register") {
      if (regStep === "form") {
        // Bước 1: Yêu cầu gửi mã 6 số tới mail
        const res = await AuthService.requestRegistrationCode(email, password, name);
        if (!res.success) {
          setErrorMsg(res.message);
          return;
        }
        setLastGeneratedOtp(res.code || null);
        setRegStep("otp");
        if (onShowToast) {
          onShowToast(res.message);
        }
      } else {
        // Bước 2: Điền mã 6 số để chính thức đăng nhập
        const res = await AuthService.verifyOtpAndRegister(email, otpCode);
        if (!res.success) {
          setErrorMsg(res.message);
          return;
        }
        if (onShowToast) onShowToast(res.message);
        if (onSuccess && res.user) onSuccess(res.user);
        onClose();
      }
    } else if (mode === "upgrade") {
      const res = AuthService.upgradeToMember();
      if (!res.success) {
        setErrorMsg(res.message);
        return;
      }
      if (onShowToast) onShowToast(res.message);
      if (onSuccess && res.user) onSuccess(res.user);
      onClose();
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    setErrorMsg(null);
    try {
      const res = await AuthService.resendRegistrationCode(email);
      setIsResending(false);
      if (res.success) {
        setLastGeneratedOtp(res.code || null);
        if (onShowToast) onShowToast(res.message);
      } else {
        setErrorMsg(res.message);
      }
    } catch {
      setIsResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[250] flex justify-center p-3 sm:p-4 overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="royal-frame my-auto w-full max-w-md px-5 py-7 sm:px-8 sm:py-9 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)]">
        <span className="royal-corner tl" />
        <span className="royal-corner tr" />
        <span className="royal-corner bl" />
        <span className="royal-corner br" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 text-ivory-500 hover:text-gold-300 p-1.5 rounded-sm transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="text-center mb-6">
          <span className="royal-seal w-12 h-12 text-sm">
            {mode === "upgrade" ? <Crown className="w-5 h-5" /> : regStep === "otp" && mode === "register" ? <KeyRound className="w-5 h-5" /> : <span className="[writing-mode:vertical-rl] leading-none">玖貳</span>}
          </span>

          <div className="royal-eyebrow mt-5">{t("Cửu Nhị · Phong Thủy Mệnh Lý", "Cuu Nhi · I Ching Sanctuary")}</div>

          <h3 className="royal-title mt-3 text-2xl sm:text-[1.75rem] tracking-[0.04em]">
            {mode === "login"
              ? t("ĐĂNG NHẬP CỬU NHỊ", "SIGN IN TO CUU NHI")
              : mode === "register"
              ? regStep === "otp"
                ? t("XÁC THỰC MÃ 6 SỐ EMAIL", "VERIFY 6-DIGIT EMAIL CODE")
                : t("ĐĂNG KÝ THÀNH VIÊN", "CREATE MEMBER ACCOUNT")
              : t("NÂNG CẤP HỘI VIÊN THƯỜNG NIÊN", "UPGRADE TO ANNUAL MEMBERSHIP")}
          </h3>

          <p className="mt-2 text-[13px] text-ivory-500 font-serif leading-relaxed">
            {mode === "login"
              ? TEMPORARILY_HIDE_OTHER_SPREADS
                ? t(
                    "Đăng nhập tài khoản thành viên để đọc Thuyết Minh 64 Quẻ & lưu trữ lịch sử thỉnh quẻ Cửu Nhị",
                    "Sign in to access the 64-Hexagram Companion Guidebook and save your divination history"
                  )
                : t(
                    "Đăng nhập tài khoản thành viên để mở khóa sử dụng trọn bộ tất cả Quẻ Trận & tính năng Cửu Nhị",
                    "Sign in to unlock all 12 sacred spreads and full Cuu Nhi features"
                  )
              : mode === "register"
              ? regStep === "otp"
                ? t(
                    `Mã 6 số đã gửi tới mail: ${email}. Nhập mã để chính thức đăng nhập tài khoản thành viên.`,
                    `A 6-digit verification code was sent to ${email}. Enter it below to complete sign-in.`
                  )
                : t(
                    "Đăng ký thành viên để đọc Thuyết Minh 64 Quẻ, lưu trữ lịch sử thỉnh quẻ & luận giải chuyên sâu",
                    "Join to read the full 64-Hexagram Guidebook, save your journal, and unlock deep readings"
                  )
              : t(
                  "Nhận trọn vẹn đặc quyền đọc thuyết minh toàn thư & lưu trữ lịch sử thỉnh quẻ",
                  "Unlock full guidebook access and unlimited reading history"
                )}
          </p>
        </div>

        {/* Mode Selector Tabs (Login vs Register) */}
        {mode !== "upgrade" && (
          <div className="grid grid-cols-2 border-b border-gold-800 mb-5">
            <button
              type="button"
              onClick={() => handleModeChange("login")}
              className={`py-2.5 -mb-px border-b-2 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                mode === "login"
                  ? "border-gold-400 text-gold-200"
                  : "border-transparent text-ivory-500 hover:text-gold-300"
              }`}
            >
              {t("Đăng Nhập", "Sign In")}
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("register")}
              className={`py-2.5 -mb-px border-b-2 text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                mode === "register"
                  ? "border-gold-400 text-gold-200"
                  : "border-transparent text-ivory-500 hover:text-gold-300"
              }`}
            >
              {t("Đăng Ký Thành Viên", "Create Account")}
            </button>
          </div>
        )}

        {/* Benefits Box for Members */}
        {regStep !== "otp" && (
          <div className="border border-gold-800 bg-lacquer-950/50 p-4 mb-5 text-xs font-serif space-y-2.5">
            <div className="text-[10.5px] font-sans font-medium text-gold-400 uppercase tracking-[0.2em] flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-gold-500" />
              <span>{t("ĐẶC QUYỀN THÀNH VIÊN CỬU NHỊ:", "CUU NHI MEMBER BENEFITS:")}</span>
            </div>
            <div className="space-y-1.5 text-ivory-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0" />
                <span>
                  <strong>{t("Đọc toàn văn Thuyết Minh:", "Full 64-Hexagram Guidebook:")}</strong>{" "}
                  {t("64 Quẻ Dịch & Tiên Triết Đạo Học Chu Dịch.", "All 64 Hexagrams & 384 Moving Lines.")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0" />
                <span>
                  <strong>{t("Lưu trữ & tra cứu vô hạn:", "Unlimited Reading Journal:")}</strong>{" "}
                  {t("Toàn bộ lịch sử thỉnh quẻ chiêm đoán.", "Save and revisit every cast with personal reflections.")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0" />
                <span>
                  <strong>{t("Trải nghiệm chuyên sâu:", "Guided Wisdom:")}</strong>{" "}
                  {t("Thỉnh Quẻ Khổng Minh & Luận Giải Tiểu Long Cửu Nhị.", "Zhuge Liang Oracles & Little Dragon Cuu Nhi interpretations.")}
                </span>
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 rounded-sm bg-rose-950/80 border border-rose-600/70 text-rose-200 text-xs font-serif flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Body */}
        {mode === "upgrade" ? (
          <div className="space-y-4">
            <p className="text-xs text-ivory-300 font-serif leading-relaxed">
              {TEMPORARILY_HIDE_OTHER_SPREADS ? (
                <>
                  Bạn đang ở tài khoản thường. Kích hoạt ngay gói <strong>Hội Viên Thường Niên (1.000.000 VNĐ / 1 Năm)</strong> để nhận trọn vẹn đặc quyền đọc thuyết minh toàn thư và luận giải chuyên sâu.
                </>
              ) : (
                <>
                  Bạn đang ở tài khoản thường. Kích hoạt ngay gói <strong>Hội Viên Thường Niên (1.000.000 VNĐ / 1 Năm)</strong> để nhận trọn vẹn đặc quyền đọc thuyết minh toàn thư và trải nghiệm trọn bộ 8 phương thức chiêm đoán.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={handleSubmit}
              className="royal-btn w-full"
            >
              Xác Nhận Kích Hoạt Hội Viên VIP ➔
            </button>
          </div>
        ) : mode === "register" && regStep === "otp" ? (
          /* GIAO DIỆN BƯỚC 2: NHẬP MÃ 6 SỐ TỪ MAIL */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-4 border border-gold-700 bg-lacquer-950/50 text-xs font-serif space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gold-300 font-bold flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                  Mã xác thực 6 số gửi đến:
                </span>
                <span className="text-[10px] text-amber-300 font-mono underline">{email}</span>
              </div>
              <p className="text-ivory-300 leading-relaxed text-[11px]">
                Vui lòng kiểm tra hộp thư đến (hoặc hòm thư Spam/Quảng cáo). Nhập chính xác dãy 6 chữ số bên dưới để kích hoạt tài khoản và chính thức đăng nhập:
              </p>
              {lastGeneratedOtp && (
                <div className="p-2 rounded-sm bg-lacquer-900 border border-amber-500/40 text-center space-y-1">
                  <span className="text-[10px] text-ivory-500 block">Mã gửi về email của bạn là:</span>
                  <div className="font-mono font-black text-xl tracking-[0.3em] text-gold-300">
                    {lastGeneratedOtp}
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtpCode(lastGeneratedOtp)}
                    className="text-[10px] text-amber-300 hover:underline cursor-pointer"
                  >
                    (Bấm vào đây để điền tự động mã {lastGeneratedOtp})
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.18em] text-gold-500 mb-2 text-center">
                Nhập 6 số xác thực:
              </label>
              <input
                type="text"
                required
                maxLength={6}
                autoFocus
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="• • • • • •"
                className="w-full bg-lacquer-950 border border-gold-600 focus:border-gold-400 rounded-sm py-3 text-center text-2xl font-mono font-bold tracking-[0.4em] text-gold-300 placeholder:text-gold-700 outline-none transition-colors"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-serif pt-1">
              <button
                type="button"
                onClick={() => setRegStep("form")}
                className="text-ivory-500 hover:text-gold-200 cursor-pointer"
              >
                ← Quay lại sửa Email
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isResending}
                className="text-amber-400 hover:text-amber-300 underline cursor-pointer flex items-center gap-1"
              >
                <RotateCw className={`w-3 h-3 ${isResending ? "animate-spin" : ""}`} />
                <span>Gửi lại mã</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={otpCode.length !== 6}
              className={`w-full ${
                otpCode.length === 6
                  ? "royal-btn"
                  : "royal-btn-ghost opacity-50 !cursor-not-allowed"
              }`}
            >
              <span>XÁC THỰC & CHÍNH THỨC ĐĂNG NHẬP</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* FORM NHẬP THÔNG TIN (LOGIN HOẶC BƯỚC 1 REGISTER) */
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <div>
                <label className="block text-[10.5px] uppercase tracking-[0.18em] text-gold-500 mb-1.5">
                  {t("Họ và tên / Pháp danh:", "Full Name / Display Name:")}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gold-700" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("VD: Nguyễn Văn An", "e.g., Alex Chen")}
                    className="w-full bg-lacquer-950 border border-gold-800 focus:border-gold-500 rounded-sm pl-9 pr-3 py-2.5 text-sm text-ivory-100 placeholder:text-ivory-500/60 outline-none font-serif transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[10.5px] uppercase tracking-[0.18em] text-gold-500">
                  {mode === "login"
                    ? t("Email hoặc Tên đăng nhập:", "Email or Username:")
                    : t("Địa chỉ Email tiếp nhận mã 6 số:", "Email address for 6-digit code:")}
                </label>
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gold-700" />
                <input
                  type={mode === "login" ? "text" : "email"}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={mode === "login" ? t("name@example.com hoặc cuunhi", "name@example.com") : "name@example.com"}
                  className="w-full bg-lacquer-950 border border-gold-800 focus:border-gold-500 rounded-sm pl-9 pr-3 py-2.5 text-sm text-ivory-100 placeholder:text-ivory-500/60 outline-none font-serif transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.18em] text-gold-500 mb-1.5">
                {t("Mật khẩu:", "Password:")}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gold-700" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("Mật khẩu của bạn (tối thiểu 6 ký tự)", "Your password (min. 6 characters)")}
                  className="w-full bg-lacquer-950 border border-gold-800 focus:border-gold-500 rounded-sm pl-9 pr-3 py-2.5 text-sm text-ivory-100 placeholder:text-ivory-500/60 outline-none font-serif transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              className="royal-btn w-full !mt-5"
            >
              <span>
                {mode === "login"
                  ? t("ĐĂNG NHẬP NGAY", "SIGN IN NOW")
                  : t("TIẾP TỤC ➔ NHẬN MÃ 6 SỐ QUA EMAIL", "CONTINUE ➔ SEND 6-DIGIT EMAIL CODE")}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ========================================================
            LINK THAM GIA NHÓM ZALO GIAO LƯU HỌC THUẬT & HỖ TRỢ
            ======================================================== */}
        <div className="mt-6 pt-5 border-t border-gold-800 space-y-2.5">
          <span className="sr-only" role="status">
            {authContactLiveMsg}
          </span>
          <a
            href={ZALO_GROUP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between p-3 border border-gold-800 hover:border-gold-500 bg-lacquer-950/50 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-sm border border-gold-700 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-gold-400" aria-hidden="true" />
              </div>
              <div className="text-left min-w-0">
                <div className="text-[13px] font-serif text-ivory-100 group-hover:text-gold-200 flex items-center gap-1.5 truncate">
                  <span>{t("Tham Gia Nhóm Zalo Cửu Nhị", "Join Cuu Nhi Zalo Community")}</span>
                  <span className="text-[9.5px] uppercase tracking-[0.14em] text-gold-600">Official</span>
                </div>
                <div className="text-[11px] text-ivory-500 truncate">
                  {t("Giao lưu luận quẻ, chia sẻ kinh nghiệm & giải đáp", "Discuss readings, share insights & get support")}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[10.5px] uppercase tracking-[0.14em] text-gold-500 group-hover:text-gold-300 shrink-0 ml-2">
              <span>{t("Vào Nhóm", "Join")}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a
              href={CONTACT_LINKS.wechatAppLink}
              onClick={(e) => {
                if (!isMobileDevice()) e.preventDefault();
                void triggerAuthCopy(
                  "auth-wechat",
                  CONTACT_LINKS.wechatPhone,
                  t("Đã sao chép số WeChat +84 386890390", "WeChat number +84 386890390 copied"),
                  t("Không thể sao chép số WeChat", "Failed to copy WeChat number")
                ).then((ok) => {
                  if (ok && onShowToast) {
                    onShowToast(t(`Đã sao chép WeChat: ${CONTACT_LINKS.wechatPhone}`, `Copied WeChat: ${CONTACT_LINKS.wechatPhone}`));
                  }
                });
              }}
              className="flex items-center justify-between gap-2 px-3 py-2 border border-emerald-800/60 hover:border-emerald-500/70 bg-emerald-950/25 text-xs text-emerald-200 transition-colors"
              title={t("Sao chép số WeChat +84 386890390", "Copy WeChat +84 386890390")}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                {getAuthCopyStatus("auth-wechat") === "copied" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                ) : (
                  <WeChatIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span className="truncate font-mono text-[11px]">
                  {getAuthCopyStatus("auth-wechat") === "copied"
                    ? t("Đã chép WeChat", "Copied WeChat")
                    : `WeChat: ${CONTACT_LINKS.wechatPhone}`}
                </span>
              </span>
            </a>

            <a
              href={CONTACT_LINKS.paypalSendLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void triggerAuthCopy(
                  "auth-paypal",
                  CONTACT_LINKS.paypalEmail,
                  t("Đã sao chép tài khoản PayPal thedat.hk@gmail.com", "PayPal account thedat.hk@gmail.com copied"),
                  t("Không thể sao chép tài khoản PayPal", "Failed to copy PayPal account")
                ).then((ok) => {
                  if (ok && onShowToast) {
                    onShowToast(t(`Đã sao chép PayPal: ${CONTACT_LINKS.paypalEmail}`, `Copied PayPal: ${CONTACT_LINKS.paypalEmail}`));
                  }
                });
              }}
              className="flex items-center justify-between gap-2 px-3 py-2 border border-sky-800/60 hover:border-sky-500/70 bg-sky-950/25 text-xs text-sky-200 transition-colors"
              title={t("Mở PayPal & sao chép thedat.hk@gmail.com", "Open PayPal & copy thedat.hk@gmail.com")}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                {getAuthCopyStatus("auth-paypal") === "copied" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                ) : (
                  <PayPalIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                )}
                <span className="truncate font-mono text-[11px]">
                  {getAuthCopyStatus("auth-paypal") === "copied"
                    ? t("Đã chép PayPal", "Copied PayPal")
                    : CONTACT_LINKS.paypalEmail}
                </span>
              </span>
              <ExternalLink className="w-3 h-3 text-sky-400 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
