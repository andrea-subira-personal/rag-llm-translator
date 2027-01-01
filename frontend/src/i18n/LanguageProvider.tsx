import { type ReactNode, useMemo, useState } from "react";
import { type Language, LanguageContext, LANGUAGES } from "./language";

const STORAGE_KEY = "as-tra.language";

/** Keeps the chosen language in the browser. Spanish is the default. */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setCurrent] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.find((option) => option === saved) ?? "es";
  });

  const state = useMemo(
    () => ({
      language,
      setLanguage(next: Language) {
        localStorage.setItem(STORAGE_KEY, next);
        setCurrent(next);
      },
    }),
    [language],
  );

  return <LanguageContext value={state}>{children}</LanguageContext>;
}
