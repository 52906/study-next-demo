"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("ErrorPage");

  // The error boundary swallows the error before autocapture sees it.
  useEffect(() => {
    window.posthog?.captureException(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-[2rem] border border-red-100 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-3 text-slate-600">{error.message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          {t("retry")}
        </button>
      </div>
    </div>
  );
}
