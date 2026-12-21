import React from "react";
import { WifiOff, CheckCircle2, RefreshCw } from "lucide-react";
import type { AppLanguage } from "../types";
import type { TranslationBundle } from "../i18n/translations";

interface HeaderProps {
  t: TranslationBundle;
  language: AppLanguage;
  companyName: string;
  isOnline: boolean;
  updateReady: boolean;
  onLanguageChange: (lang: AppLanguage) => void;
  onApplyUpdate: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  language,
  companyName,
  isOnline,
  updateReady,
  onLanguageChange,
  onApplyUpdate,
  onGoHome,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 pt-safe shadow-sm">
      {updateReady && (
        <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2 font-medium">
            <RefreshCw className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.updateAvailable}</span>
          </div>
          <button
            type="button"
            onClick={onApplyUpdate}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-3 py-1 rounded-full text-xs shrink-0 transition"
          >
            {t.updateBtn}
          </button>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left min-w-0 focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-brand-red text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0 tracking-tight">
            SE
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-[15px] sm:text-base text-brand-red leading-tight truncate tracking-tight">
              {companyName || "SARANG ENTERPRISES"}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 font-medium leading-tight mt-0.5">
              <span className="truncate">{t.appTagline}</span>
              <span className="text-slate-300">•</span>
              {isOnline ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  <span className="hidden xs:inline">{t.onlineReadyBadge}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700 font-semibold shrink-0">
                  <WifiOff className="w-3 h-3" />
                  <span>{t.offlineBadge}</span>
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Prominent EN | हिंदी pill toggle */}
        <div
          className="inline-flex items-center bg-slate-100 p-1 rounded-full border border-slate-200 shrink-0"
          role="group"
          aria-label="Language toggle"
        >
          <button
            type="button"
            onClick={() => onLanguageChange("en")}
            className={`px-3 py-1.5 rounded-full text-sm font-bold transition min-h-[36px] ${
              language === "en"
                ? "bg-brand-slate text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
            aria-pressed={language === "en"}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange("hi")}
            className={`px-3 py-1.5 rounded-full text-sm font-bold transition min-h-[36px] ${
              language === "hi"
                ? "bg-brand-red text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
            aria-pressed={language === "hi"}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Clear bilingual note near language toggle when Hindi is active */}
      {language === "hi" && (
        <div className="bg-amber-50 border-t border-amber-200 px-4 py-1.5">
          <p className="max-w-5xl mx-auto text-[12px] sm:text-[13px] font-medium text-amber-900 leading-snug text-center">
            {t.langToggleNote}
          </p>
        </div>
      )}
    </header>
  );
};
