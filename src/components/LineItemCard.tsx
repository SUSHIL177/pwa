import React, { useId } from "react";
import { ArrowUp, ArrowDown, Copy, Trash2, GripVertical } from "lucide-react";
import type { DictionaryRule, LineItem, QuoteSection, VoiceLanguage } from "../types";
import type { TranslationBundle } from "../i18n/translations";
import { formatIndianCurrency, getItemAmount, round2 } from "../utils/formatters";
import { SmartTextInput } from "./SmartTextInput";

interface LineItemCardProps {
  item: LineItem;
  srNo: number;
  sections: QuoteSection[];
  unitSuggestions: string[];
  canMoveUp: boolean;
  canMoveDown: boolean;
  isDragging?: boolean;
  t: TranslationBundle;
  voiceLanguage: VoiceLanguage;
  dictionary: DictionaryRule[];
  onChange: (updated: LineItem) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onMoveToSection: (targetSectionId: string) => void;
  onDuplicate: () => void;
  onRequestDelete: () => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
  onDragEnd: () => void;
  onNotify: (msg: string, detail?: string, tone?: "success" | "warning" | "error") => void;
}

export const LineItemCard: React.FC<LineItemCardProps> = ({
  item,
  srNo,
  sections,
  unitSuggestions,
  canMoveUp,
  canMoveDown,
  isDragging = false,
  t,
  voiceLanguage,
  dictionary,
  onChange,
  onMoveUp,
  onMoveDown,
  onMoveToSection,
  onDuplicate,
  onRequestDelete,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onNotify,
}) => {
  const unitListId = useId();
  const computedAmount = getItemAmount(item);

  const handleModeSwitch = (mode: "calculated" | "lump_sum") => {
    if (mode === item.mode) return;
    if (mode === "lump_sum") {
      onChange({
        ...item,
        mode: "lump_sum",
        amount: computedAmount || item.amount || 0,
      });
    } else {
      const qty = item.qty || 1;
      const rate = item.rate || (qty > 0 && item.amount > 0 ? round2(item.amount / qty) : 0);
      onChange({
        ...item,
        mode: "calculated",
        qty,
        rate,
        amount: round2(qty * rate),
      });
    }
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`bg-white rounded-2xl border shadow-card p-3.5 sm:p-4 space-y-3 transition ${
        isDragging
          ? "opacity-50 border-brand-red ring-2 ring-red-200 scale-[0.99]"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {/* Top Row: Drag handle + SR NO badge + Mode toggle + Live Amount */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <span
            className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 p-1 -ml-1 rounded-md"
            title={t.dragToReorderHint}
            aria-label={t.dragToReorderHint}
          >
            <GripVertical className="w-4 h-4" />
          </span>
          <span className="inline-flex items-center justify-center min-w-[30px] h-7 px-2 rounded-lg bg-brand-slate text-white font-bold text-xs tabular-nums-lining">
            #{srNo}
          </span>
          <div className="inline-flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => handleModeSwitch("calculated")}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition min-h-[30px] ${
                item.mode === "calculated"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {t.calculatedMode}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("lump_sum")}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition min-h-[30px] ${
                item.mode === "lump_sum"
                  ? "bg-white text-brand-red shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {t.lumpSumMode}
            </button>
          </div>
        </div>

        <div className="text-right tabular-nums-lining">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            {t.amountLabel}
          </div>
          <div className="text-base sm:text-lg font-extrabold text-emerald-800 leading-tight">
            ₹{formatIndianCurrency(computedAmount)}
          </div>
        </div>
      </div>

      {/* Description: Free text + inline mic + Clean & Format */}
      <SmartTextInput
        label={t.descriptionLabel}
        value={item.description}
        onChange={(description) => onChange({ ...item, description })}
        placeholder={t.descriptionPlaceholder}
        voiceLanguage={voiceLanguage}
        dictionary={dictionary}
        t={t}
        onNotify={onNotify}
      />

      {/* Fields for Calculated vs Lump Sum */}
      {item.mode === "calculated" ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Free-text Unit field with optional suggestions datalist */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">{t.unitLabel}</label>
              <input
                type="text"
                list={unitListId}
                value={item.unit}
                placeholder={t.unitPlaceholder}
                onChange={(e) => onChange({ ...item, unit: e.target.value })}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none"
              />
              <datalist id={unitListId}>
                {unitSuggestions.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>

            {/* Direct-editable Amount field (updates Rate if Qty > 0) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 flex items-center justify-between gap-1">
                <span>{t.amountLabel}</span>
                <span className="text-[10px] font-medium text-slate-400">
                  {t.amountDirectEditHint}
                </span>
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={computedAmount === 0 ? "" : computedAmount}
                placeholder="0.00"
                onChange={(e) => {
                  const directAmt = e.target.value === "" ? 0 : parseFloat(e.target.value);
                  if (item.qty > 0) {
                    const nextRate = round2(directAmt / item.qty);
                    onChange({ ...item, rate: nextRate, amount: round2(directAmt) });
                  } else {
                    onChange({ ...item, qty: 1, rate: round2(directAmt), amount: round2(directAmt) });
                  }
                }}
                className="w-full min-h-[46px] rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 text-[16px] font-extrabold text-right tabular-nums-lining text-emerald-900 focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">{t.qtyLabel}</label>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={item.qty === 0 ? "" : item.qty}
                placeholder="0"
                onChange={(e) => {
                  const qty = e.target.value === "" ? 0 : parseFloat(e.target.value);
                  onChange({ ...item, qty, amount: round2(qty * item.rate) });
                }}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-[16px] font-bold text-right tabular-nums-lining text-slate-900 focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">{t.rateLabel}</label>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={item.rate === 0 ? "" : item.rate}
                placeholder="0"
                onChange={(e) => {
                  const rate = e.target.value === "" ? 0 : parseFloat(e.target.value);
                  onChange({ ...item, rate, amount: round2(item.qty * rate) });
                }}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-[16px] font-bold text-right tabular-nums-lining text-slate-900 focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none"
              />
            </div>
          </div>

          {/* Quick-tap unit suggestion pills (never restrictive) */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {unitSuggestions.slice(0, 12).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onChange({ ...item, unit: u })}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap transition shrink-0 ${
                  item.unit === u
                    ? "bg-brand-slate text-white border-brand-slate"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block">{t.amountLabel}</label>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={item.amount === 0 ? "" : item.amount}
              placeholder="0.00"
              onChange={(e) => {
                const amount = e.target.value === "" ? 0 : parseFloat(e.target.value);
                onChange({ ...item, amount: round2(amount) });
              }}
              className="w-full min-h-[46px] rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 text-[16px] font-extrabold text-right tabular-nums-lining text-emerald-900 focus:border-emerald-600 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block">{t.lumpSumNoteLabel}</label>
            <input
              type="text"
              value={item.note ?? ""}
              placeholder={t.lumpSumNotePlaceholder}
              onChange={(e) => onChange({ ...item, note: e.target.value })}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none"
            />
          </div>
        </div>
      )}

      {/* Action buttons row: reorder, section picker, duplicate, delete */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canMoveUp}
            onClick={onMoveUp}
            className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center text-slate-700"
            title={t.moveUp}
            aria-label={t.moveUp}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            onClick={onMoveDown}
            className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center text-slate-700"
            title={t.moveDown}
            aria-label={t.moveDown}
          >
            <ArrowDown className="w-4 h-4" />
          </button>

          {sections.length > 1 && (
            <select
              value={item.sectionId}
              onChange={(e) => onMoveToSection(e.target.value)}
              aria-label={t.sectionSelectLabel}
              className="h-9 max-w-[165px] px-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:border-brand-red"
            >
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onDuplicate}
            className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700"
            title={t.duplicateBtn}
            aria-label={t.duplicateBtn}
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            className="w-9 h-9 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 flex items-center justify-center text-brand-red"
            title={t.deleteBtn}
            aria-label={t.deleteBtn}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
