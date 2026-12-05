import { useState, useRef, useCallback, useEffect } from "react";
import { copyToClipboard } from "./contactLinks";

export type CopyStatus = "idle" | "copied" | "failed";

let lastGlobalLiveMessage = "";

export function useCopyFeedback(timeoutMs = 2400) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [status, setStatus] = useState<CopyStatus>("idle");
  const [liveMessage, setLiveMessage] = useState("");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerCopy = useCallback(
    async (
      key: string,
      text: string,
      successAnnouncement: string,
      failureAnnouncement: string
    ): Promise<boolean> => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      const ok = await copyToClipboard(text);
      setActiveKey(key);
      setStatus(ok ? "copied" : "failed");

      let announcement = ok ? successAnnouncement : failureAnnouncement;
      if (announcement === lastGlobalLiveMessage) {
        announcement += "\u00A0";
      }
      lastGlobalLiveMessage = announcement;

      setLiveMessage("");
      window.requestAnimationFrame(() => {
        setLiveMessage(announcement);
      });

      timerRef.current = window.setTimeout(() => {
        setActiveKey(null);
        setStatus("idle");
        setLiveMessage("");
        timerRef.current = null;
      }, timeoutMs);

      return ok;
    },
    [timeoutMs]
  );

  const getStatus = useCallback(
    (key: string): CopyStatus => (activeKey === key ? status : "idle"),
    [activeKey, status]
  );

  return {
    activeKey,
    status,
    liveMessage,
    triggerCopy,
    getStatus,
  };
}
