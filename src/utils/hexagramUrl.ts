export const HEX_SLUGS: Record<number, string> = {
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
  61: "zhongfugua61", 62: "xiaoguogua62", 63: "jijigua63", 64: "weijigua64",
};

const FALLBACK_PUBLIC_ORIGIN = "https://huyen-hoc-site.khietvidai.workers.dev";

/**
 * Lấy gốc tên miền công khai thực tế đang chạy (hỗ trợ cả domain chính, Cloudflare, GitHub Pages),
 * tự động fallback sang địa chỉ công khai chuẩn khi đang chạy ở môi trường nội bộ để liên kết dán cho AI luôn đọc được.
 */
export function resolvePublicSiteBaseUrl(): string {
  if (typeof window !== "undefined" && window.location) {
    const { protocol, hostname, origin, pathname } = window.location;
    const isLocalOrLan =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(hostname);

    if (!isLocalOrLan && /^https?:$/i.test(protocol)) {
      const repoSubpathMatch = pathname.match(/^(\/huyen-hoc-site)(?:\/|$)/i);
      const subpath = repoSubpathMatch ? repoSubpathMatch[1] : "";
      return `${origin.replace(/\/+$/, "")}${subpath}`;
    }
  }
  return FALLBACK_PUBLIC_ORIGIN;
}

/**
 * Tạo đường dẫn tuyệt đối tới trang Bách Khoa chi tiết của Quẻ hoặc Hào động để đính kèm trong bản Chép cho AI.
 */
export function getPublicHexagramUrl(
  hexNumber: number,
  yaoNumber?: number,
  lang: "vi" | "en" = "vi"
): string {
  const slug = HEX_SLUGS[hexNumber] || `qiangua${hexNumber}`;
  const langDir = lang === "en" ? "en" : "vi";
  const isYao = Boolean(yaoNumber && yaoNumber >= 1 && yaoNumber <= 6);
  const relPath = isYao
    ? `${langDir}/hexagram/${slug}/yao-${yaoNumber}/`
    : `${langDir}/hexagram/${slug}/`;
  return `${resolvePublicSiteBaseUrl()}/${relPath}`;
}
