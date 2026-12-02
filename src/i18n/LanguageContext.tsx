import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type AppLang = "vi" | "en";

const APP_LANG_STORAGE_KEY = "cuunhi_app_lang";
const YILORE_LANG_STORAGE_KEY = "yilore_clone_lang_v4";

const META_TITLE: Record<AppLang, string> = {
  vi: "Cửu Nhị · Mệnh Lý, Phong Thủy & Kinh Dịch",
  en: "Cuu Nhi · I Ching Tarot, Divination & Eastern Wisdom",
};

const META_DESC: Record<AppLang, string> = {
  vi: "Ứng dụng bốc bài gieo quẻ Kinh Dịch, tra cứu Thuyết Minh 64 quẻ, kho tàng diễn giải Lục Thập Hoa Giáp (60 Can Chi) & nạp ảnh cá nhân hóa, âm thanh thiền định và lưu trữ lịch sử bói.",
  en: "Draw I Ching Tarot cards, explore all 64 Hexagrams and 384 Changing Lines, consult Zhuge Liang (Khong Minh) Oracles, and receive thoughtful Eastern philosophy guidance with Little Dragon Cuu Nhi.",
};

export function detectInitialLanguage(): AppLang {
  if (typeof window === "undefined") return "vi";
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = (params.get("lang") || "").toLowerCase();
    if (qLang === "en" || qLang.startsWith("en-")) return "en";
    if (qLang === "vi" || qLang.startsWith("vi-")) return "vi";

    const p = window.location.pathname.toLowerCase();
    if (p === "/en" || p === "/en/" || p.startsWith("/en/")) return "en";

    const saved = localStorage.getItem(APP_LANG_STORAGE_KEY);
    if (saved === "en" || saved === "vi") return saved;
  } catch {
    // ignore storage/URL errors
  }
  return "vi";
}

function syncDocumentMetadata(lang: AppLang) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.title = META_TITLE[lang];
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", META_DESC[lang]);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", META_TITLE[lang]);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", META_DESC[lang]);
}

function syncUrlForLanguage(nextLang: AppLang) {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const p = url.pathname;
    const lowerP = p.toLowerCase();

    if (nextLang === "en") {
      url.searchParams.delete("lang");
      if (lowerP === "/" || lowerP === "" || lowerP === "/vi" || lowerP === "/vi/") {
        url.pathname = "/en";
      } else if (lowerP === "/en/") {
        url.pathname = "/en";
      } else if (!lowerP.startsWith("/en")) {
        url.searchParams.set("lang", "en");
      }
    } else {
      url.searchParams.delete("lang");
      if (lowerP === "/en" || lowerP === "/en/") {
        url.pathname = "/";
      }
    }

    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const curHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref !== curHref) {
      window.history.replaceState(null, "", nextHref);
    }
  } catch {
    // ignore history errors
  }
}

export interface LanguageContextValue {
  lang: AppLang;
  isEn: boolean;
  setLang: (next: AppLang) => void;
  toggleLang: () => void;
  t: (vi: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "vi",
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (vi) => vi,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLang>(() => detectInitialLanguage());

  useEffect(() => {
    syncDocumentMetadata(lang);
    try {
      localStorage.setItem(APP_LANG_STORAGE_KEY, lang);
      localStorage.setItem(YILORE_LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent("cuunhi-lang-change", { detail: { lang } }));
  }, [lang]);

  useEffect(() => {
    const onPopState = () => {
      const detected = detectInitialLanguage();
      setLangState(detected);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const setLang = useCallback((next: AppLang) => {
    setLangState(next);
    syncUrlForLanguage(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: AppLang = prev === "vi" ? "en" : "vi";
      syncUrlForLanguage(next);
      return next;
    });
  }, []);

  const t = useCallback((vi: string, en: string) => (lang === "en" ? en : vi), [lang]);

  return (
    <LanguageContext.Provider value={{ lang, isEn: lang === "en", setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

export function tr(lang: AppLang, vi: string, en: string): string {
  return lang === "en" ? en : vi;
}
