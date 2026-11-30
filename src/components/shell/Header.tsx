import Link from "next/link";
import {
  type Dictionary,
  getDictionary,
  type Locale,
  locales,
} from "@/lib/i18n";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <header className="flex min-h-14 items-center justify-between border-b-2 border-line bg-card px-4">
      <Link
        href={`/${locale}`}
        className="inline-flex min-h-11 items-center font-mono font-extrabold tracking-tight"
      >
        {dict.meta.siteName}
      </Link>
      <div className="flex items-center gap-2">
        <LocaleSwitcher
          current={locale}
          label={dict.locale.label}
          options={locales.map((l) => ({
            locale: l,
            label: getDictionary(l).locale.self,
          }))}
        />
        <ThemeSwitcher label={dict.theme.label} names={dict.theme.names} />
      </div>
    </header>
  );
}
