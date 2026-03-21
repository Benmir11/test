import { useState } from "react";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANGUAGES, LangCode, TRANSLATIONS, TranslationKey } from "@/i18n/translations";
import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const PREVIEW_KEYS: TranslationKey[] = [
  "nav_list", "nav_storage", "nav_receipts",
  "nav_history", "list_title", "storage_fridge",
];

export function LanguagePage() {
  const { lang, setLang, t } = useLanguage();
  const [selected, setSelected] = useState<LangCode>(lang);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setLang(selected);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const previewDict = TRANSLATIONS[selected] as Record<string, string>;

  return (
    <MobileContainer>
      <Header />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">
        <div className="px-4 pt-4 pb-2">
          <h2 className="text-2xl font-bold text-white">{t("language_title")}</h2>
          <p className="text-sm text-white/40 mt-1">{t("language_subtitle")}</p>
        </div>

        {/* Language cards */}
        <div className="px-4 mt-4 flex flex-col gap-3">
          {LANGUAGES.map((l) => {
            const isSelected = selected === l.code;
            return (
              <motion.button
                key={l.code}
                onClick={() => setSelected(l.code)}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left",
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-white/8 bg-card hover:border-white/20 hover:bg-white/5"
                )}
              >
                <span className="text-4xl flex-shrink-0">{l.flag}</span>

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-base text-white">{l.nativeName}</p>
                  <p className="text-sm text-white/40">{l.name}</p>
                  {l.dir === "rtl" && (
                    <p className="text-[10px] text-primary/70 mt-0.5 font-medium">RTL ←</p>
                  )}
                </div>

                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                  isSelected ? "bg-primary border-primary" : "border-white/20"
                )}>
                  {isSelected && <Check className="w-3.5 h-3.5 text-black" strokeWidth={3} />}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Save button */}
        <div className="px-4 mt-6">
          <button
            onClick={handleSave}
            disabled={selected === lang}
            className={cn(
              "w-full h-14 rounded-2xl font-bold text-base transition-all active:scale-[0.97]",
              selected !== lang
                ? "bg-primary text-black shadow-lg shadow-primary/30"
                : "bg-white/8 text-white/30 cursor-not-allowed"
            )}
          >
            {t("save")} {LANGUAGES.find(l => l.code === selected)?.flag}
          </button>

          <AnimatePresence>
            {saved && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-3 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary/15 border border-primary/30"
              >
                <Check className="w-4 h-4 text-primary" />
                <p className="text-sm font-semibold text-primary">{t("language_saved")}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Preview */}
        <div className="mx-4 mt-6 p-4 rounded-2xl bg-card border border-white/8">
          <p className="text-xs text-white/40 mb-3 uppercase tracking-wider font-semibold">
            Preview
          </p>
          <div
            className="grid grid-cols-2 gap-2 text-sm"
            dir={LANGUAGES.find(l => l.code === selected)?.dir}
          >
            {PREVIEW_KEYS.map(k => (
              <div key={k} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
                <span className="text-white/70 truncate">
                  {previewDict[k] ?? k}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </MobileContainer>
  );
}
