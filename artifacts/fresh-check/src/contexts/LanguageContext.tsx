import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { LangCode, LANGUAGES, TRANSLATIONS, TranslationKey } from "@/i18n/translations";

const STORAGE_KEY = "fc_language";

interface LanguageContextValue {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: TranslationKey) => string;
  dir: "ltr" | "rtl";
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
  dir: "ltr",
  isRTL: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    return (stored && ["en", "he", "ar", "es"].includes(stored)) ? stored : "en";
  });

  const meta = LANGUAGES.find(l => l.code === lang)!;

  function setLang(code: LangCode) {
    setLangState(code);
    localStorage.setItem(STORAGE_KEY, code);
  }

  // Apply dir + lang to <html>
  useEffect(() => {
    document.documentElement.setAttribute("dir", meta.dir);
    document.documentElement.setAttribute("lang", lang);
  }, [lang, meta.dir]);

  function t(key: TranslationKey): string {
    const dict = TRANSLATIONS[lang] as Record<string, string>;
    return dict[key] ?? (TRANSLATIONS["en"] as Record<string, string>)[key] ?? key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir: meta.dir, isRTL: meta.dir === "rtl" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
