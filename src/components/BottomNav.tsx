import React from "react";
import { FileStack, PlusCircle, FileDown, BookOpen, Settings } from "lucide-react";
import type { AppView } from "../types";
import type { TranslationBundle } from "../i18n/translations";

interface BottomNavProps {
  t: TranslationBundle;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ t, activeView, onNavigate }) => {
  const items: Array<{ id: AppView; label: string; icon: React.ReactNode }> = [
    { id: "list", label: t.navQuotes, icon: <FileStack className="w-5 h-5" /> },
    { id: "editor", label: t.navCreate, icon: <PlusCircle className="w-5 h-5" /> },
    { id: "preview", label: t.navPreview, icon: <FileDown className="w-5 h-5" /> },
    { id: "guide", label: t.navGuide, icon: <BookOpen className="w-5 h-5" /> },
    { id: "settings", label: t.navSettings, icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <nav
      className="no-print fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-sticky pb-safe"
      aria-label="Main navigation"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-5 h-[62px]">
        {items.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-1 transition relative ${
                isActive ? "text-brand-red font-bold" : "text-slate-500 hover:text-slate-800 font-medium"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full bg-brand-red" />
              )}
              <span className={`${isActive ? "scale-105" : ""} transition-transform`}>
                {item.icon}
              </span>
              <span className="text-[11px] leading-tight truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
