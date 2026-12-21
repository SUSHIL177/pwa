import React, { useState } from "react";
import {
  Smartphone,
  Languages,
  FileText,
  Mic,
  ListPlus,
  Share2,
  Copy,
  WifiOff,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import type { TranslationBundle } from "../i18n/translations";

interface HelpGuideViewProps {
  t: TranslationBundle;
}

const iconMap: Record<string, React.ReactNode> = {
  smartphone: <Smartphone className="w-5 h-5" />,
  languages: <Languages className="w-5 h-5" />,
  "file-text": <FileText className="w-5 h-5" />,
  mic: <Mic className="w-5 h-5" />,
  "list-plus": <ListPlus className="w-5 h-5" />,
  "share-2": <Share2 className="w-5 h-5" />,
  copy: <Copy className="w-5 h-5" />,
  "wifi-off": <WifiOff className="w-5 h-5" />,
};

export const HelpGuideView: React.FC<HelpGuideViewProps> = ({ t }) => {
  const [openIds, setOpenIds] = useState<string[]>(["install", "language", "voice"]);

  const toggle = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 space-y-2">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.guideTitle}</h1>
        <p className="text-sm text-slate-600">{t.guideSubtitle}</p>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs sm:text-sm font-medium text-amber-900 leading-snug mt-2">
          {t.langToggleNote}
        </div>
      </div>

      <div className="space-y-3">
        {t.guideSections.map((sec) => {
          const isOpen = openIds.includes(sec.id);
          return (
            <section
              key={sec.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggle(sec.id)}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-brand-red flex items-center justify-center shrink-0">
                    {iconMap[sec.icon] ?? <FileText className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug">
                      {sec.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">{sec.summary}</p>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-3">
                  <ol className="space-y-2 text-[14px] text-slate-700 leading-relaxed list-decimal list-inside">
                    {sec.steps.map((step, i) => (
                      <li key={i} className="pl-1">
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  {sec.examples && sec.examples.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {sec.examples.map((ex, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs sm:text-sm space-y-1"
                        >
                          <div className="font-bold text-brand-red">“{ex.say}”</div>
                          <div className="text-emerald-800 font-semibold">→ {ex.result}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.tip && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2 text-xs sm:text-sm text-emerald-900 font-medium leading-snug">
                      <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                      <span>{sec.tip}</span>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
