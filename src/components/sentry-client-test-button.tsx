"use client";

import { useTranslations } from "next-intl";

export function SentryClientTestButton() {
  const t = useTranslations("SentryDebugPage");

  function triggerUnhandledError() {
    // 放进下一个宏任务里抛出，确保它是一个真正未捕获的浏览器异常，
    // 由 Sentry 的 GlobalHandlers 自动捕获，不会被 React 的事件处理吞掉。
    window.setTimeout(() => {
      throw new Error("Sentry test: client-side button click");
    }, 0);
  }

  return (
    <button
      type="button"
      onClick={triggerUnhandledError}
      className="rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
    >
      {t("trigger")}
    </button>
  );
}
