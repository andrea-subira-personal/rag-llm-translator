import { createContext, useContext } from "react";
import { en } from "./en";
import { es } from "./es";

export type Language = "es" | "en";

const TEXTS = { es, en };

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
