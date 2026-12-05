export const CONTACT_LINKS = {
  accountHolder: "VƯƠNG THẾ ĐẠT",
  zaloPhone: "090 285 3305",
  zaloPhoneDots: "0902.853.305",
  zaloPhoneRaw: "0902853305",
  zaloLink: "https://zalo.me/0902853305",
  zaloGroupLink: "https://zalo.me/g/vwzsqvnh3gdbzst2psyh",
  wechatPhone: "+84 386890390",
  wechatPhoneRaw: "+84386890390",
  wechatAppLink: "weixin://",
  paypalEmail: "thedat.hk@gmail.com",
  paypalSendLink: "https://www.paypal.com/myaccount/transfer/homepage",
} as const;

export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile|MicroMessenger/i.test(navigator.userAgent);
}

function legacyCopy(text: string): boolean {
  if (typeof document === "undefined") return false;
  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText =
    "position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none;";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacyCopy for restricted/non-HTTPS contexts
  }
  return legacyCopy(text);
}
