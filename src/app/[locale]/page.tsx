import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-medium uppercase tracking-widest opacity-60">
        {t("setup.badge")}
      </p>
      <h1 className="text-4xl font-semibold">{t("setup.heading")}</h1>
      <p className="text-lg leading-relaxed opacity-80">{t("setup.body")}</p>

      <dl className="grid grid-cols-2 gap-2 rounded-xl border border-navy/15 p-4 text-sm">
        <dt className="opacity-60">{t("setup.locale")}</dt>
        <dd className="font-medium">{locale}</dd>
        <dt className="opacity-60">{t("setup.direction")}</dt>
        <dd className="font-medium">{locale === "ar" ? "rtl" : "ltr"}</dd>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          locale={locale === "ar" ? "en" : "ar"}
          className="rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-cream"
        >
          {t("common.switchLanguage")}
        </Link>
      </div>
    </main>
  );
}
