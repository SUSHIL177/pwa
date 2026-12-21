import React from "react";
import { CheckCircle2, AlertTriangle, Info, Undo2, X } from "lucide-react";
import type { ToastState } from "../types";

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const toneStyles =
    toast.tone === "error"
      ? "bg-red-900 text-white border-red-700"
      : toast.tone === "warning"
        ? "bg-amber-900 text-amber-50 border-amber-700"
        : toast.tone === "info"
          ? "bg-slate-800 text-white border-slate-600"
          : "bg-slate-900 text-white border-emerald-500/60";

  const Icon =
    toast.tone === "error" || toast.tone === "warning"
      ? AlertTriangle
      : toast.tone === "info"
        ? Info
        : CheckCircle2;

  return (
    <div
      className="no-print fixed bottom-[76px] left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-50 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto rounded-2xl border shadow-xl px-4 py-3 flex items-start gap-3 ${toneStyles}`}
      >
        <Icon
          className={`w-5 h-5 shrink-0 mt-0.5 ${
            toast.tone === "error"
              ? "text-red-300"
              : toast.tone === "warning"
                ? "text-amber-300"
                : toast.tone === "info"
                  ? "text-sky-300"
                  : "text-emerald-400"
          }`}
        />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[14px] leading-snug">{toast.message}</div>
          {toast.detail && (
            <div className="text-[12px] text-slate-300 mt-0.5 leading-snug break-words">
              {toast.detail}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {toast.onUndo && toast.undoLabel && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                onDismiss();
              }}
              className="inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-full transition min-h-[34px]"
            >
              <Undo2 className="w-3.5 h-3.5" />
              {toast.undoLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 transition"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
