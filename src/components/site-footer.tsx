import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const brand = await getTranslations("Common");

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-3">
        <div>
          <p className="font-semibold">{brand("brand")}</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("description")}</p>
        </div>
        <div className="text-sm text-slate-600">
          <p className="font-medium text-slate-950">{t("practiceRoutes")}</p>
          <Link className="mt-3 block hover:text-slate-950" href="/products">
            {t("productListing")}
          </Link>
          <Link className="mt-2 block hover:text-slate-950" href="/learn">
            {t("interviewNotes")}
          </Link>
        </div>
        <div className="text-sm text-slate-600">
          <p className="font-medium text-slate-950">{t("independentSignals")}</p>
          <p className="mt-3">{t("independentSignalsBody")}</p>
        </div>
      </div>
    </footer>
  );
}
