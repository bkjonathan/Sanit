import Link from "next/link";
import { localizeCourse } from "@/lib/content/localize";
import {
  type Dictionary,
  getDictionary,
  type Locale,
  locales,
} from "@/lib/i18n";
import { CourseDrawer } from "./CourseDrawer";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { LogoMark } from "./Logo";
import { SearchTrigger } from "./SearchTrigger";
import { ThemeSwitcher } from "./ThemeSwitcher";

/** Menu, logo, search, language and theme. */
export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <header className="flex min-h-14 items-center gap-2 border-b-2 border-line bg-card px-2 sm:px-4 print:hidden">
      <CourseDrawer
        sections={localizeCourse(locale, dict.course.sections)}
        labels={{ nav: dict.nav, comingSoon: dict.course.comingSoon }}
        locale={locale}
      />
      <Link
        href={`/${locale}`}
        className="mr-auto inline-flex min-h-11 min-w-11 items-center gap-2 font-mono font-extrabold tracking-tight"
      >
        <LogoMark />
        <span className="sr-only sm:not-sr-only">{dict.meta.siteName}</span>
      </Link>
      <SearchTrigger labels={dict.search} locale={locale} />
      <LocaleSwitcher
        current={locale}
        label={dict.locale.label}
        options={locales.map((l) => ({
          locale: l,
          label: getDictionary(l).locale.self,
        }))}
      />
      <ThemeSwitcher label={dict.theme.label} names={dict.theme.names} />
    </header>
  );
}
