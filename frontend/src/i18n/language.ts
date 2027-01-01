import { createContext, useContext } from "react";
import { en } from "./en";
import { es } from "./es";
import { ja } from "./ja";

const TEXTS = { es, en, ja };

export type Language = keyof typeof TEXTS;

/** In the order of their buttons. */
export const LANGUAGES: Language[] = ["es", "en", "ja"];

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const LanguageContext = createContext<LanguageState>({
  language: "es",
  setLanguage: () => {},
});

export const useLanguage = () => useContext(LanguageContext);

/** The texts of the interface in the chosen language. */
export const useTexts = () => TEXTS[useLanguage().language];
