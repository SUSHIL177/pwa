import React, { useId, useState } from "react";
import {
  Mic,
  Save,
  FileDown,
  Plus,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Check,
  ArrowLeft,
  Trash2,
  FolderPlus,
  ArrowUp,
  ArrowDown,
  StickyNote,
  RotateCcw,
  PenTool,
  Layers,
  Camera,
} from "lucide-react";
import type {
  AppSettings,
  ItemSection,
  LineItem,
  NoteItem,
  PresetItem,
  QuoteDocument,
  QuoteSection,
  SectionTheme,
  VoiceLanguage,
} from "../types";
import type { TranslationBundle } from "../i18n/translations";
import {
  DEFAULT_DOC_TITLE_SUGGESTIONS,
  DEFAULT_LOCATION_SUGGESTIONS,
  DEFAULT_NOTE_SUGGESTIONS,
  DEFAULT_PRESETS,
  DEFAULT_SECTION_TITLE_SUGGESTIONS,
  DEFAULT_SUBJECT_SUGGESTIONS,
  GST_RATE_PRESETS,
  SECTION_THEME_ORDER,
} from "../data/defaults";
import {
  computeTotals,
  createItemId,
  createNoteId,
  createSectionId,
  formatIndianCurrency,
  getDocSections,
  getOrderedItems,
  parseNumericInput,
  round2,
  sanitizeDecimalDraft,
} from "../utils/formatters";
import { SmartTextInput } from "./SmartTextInput";
import { LineItemCard } from "./LineItemCard";
import { VoiceAssistantModal } from "./VoiceAssistantModal";
import { OcrUploadModal } from "./OcrUploadModal";
import { ConfirmDialog } from "./ConfirmDialog";
import { parseVoiceCommand } from "../utils/voiceParser";

const THEME_HEADER_CLASSES: Record<SectionTheme, string> = {
  slate: "bg-brand-slate text-white",
  amber: "bg-amber-800 text-white",
  teal: "bg-teal-800 text-white",
  blue: "bg-blue-800 text-white",
  rose: "bg-rose-800 text-white",
  emerald: "bg-emerald-800 text-white",
};

const THEME_DOT_CLASSES: Record<SectionTheme, string> = {
  slate: "bg-slate-600",
  amber: "bg-amber-600",
  teal: "bg-teal-600",
  blue: "bg-blue-600",
  rose: "bg-rose-600",
  emerald: "bg-emerald-600",
};

interface EditorViewProps {
  t: TranslationBundle;
  doc: QuoteDocument;
  settings: AppSettings;
  isOnline: boolean;
  onChange: (updated: QuoteDocument) => void;
  onSave: () => void;
  onPreview: () => void;
  onBack: () => void;
  onVoiceLanguageChange: (lang: VoiceLanguage) => void;
  onToast: (opts: {
    message: string;
    detail?: string;
    tone?: "success" | "info" | "warning" | "error";
    onUndo?: () => void;
  }) => void;
}

type PendingDelete =
  | { kind: "item"; item: LineItem }
  | { kind: "section"; section: QuoteSection; itemCount: number }
  | { kind: "note"; note: NoteItem };

export const EditorView: React.FC<EditorViewProps> = ({
  t,
  doc,
  settings,
  isOnline,
  onChange,
  onSave,
  onPreview,
  onBack,
  onVoiceLanguageChange,
  onToast,
}) => {
  const titleListId = useId();
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [ocrOpen, setOcrOpen] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [showAddSection, setShowAddSection] = useState(false);
  const [showNoteSuggestions, setShowNoteSuggestions] = useState(false);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [customGstInput, setCustomGstInput] = useState(
    !GST_RATE_PRESETS.includes(doc.gstRate) ? String(doc.gstRate) : ""
  );

  const sections = getDocSections(doc);
  const totals = computeTotals(doc);
  const orderedItems = getOrderedItems(doc);

  const srMap = new Map<string, number>();
  orderedItems.forEach((item, idx) => srMap.set(item.id, idx + 1));

  // Helper: pick best matching section for a preset or voice command
  const resolveTargetSectionId = (hint: ItemSection, ensureExists = true): { sectionId: string; sections: QuoteSection[] } => {
    const keyword = hint === "material" ? /material|transport|supply/i : /labour|labor|work|clean|civil/i;
    const matched =
      sections.find((s) => (hint === "material" ? s.id === "sec-material" : s.id === "sec-labour")) ||
      sections.find((s) => keyword.test(s.title));
    if (matched) return { sectionId: matched.id, sections };
    if (sections.length > 0 && !ensureExists) {
      return { sectionId: sections[0].id, sections };
    }
    if (sections.length > 0 && hint === "labour") {
      return { sectionId: sections[0].id, sections };
    }
    const newSec: QuoteSection = {
      id: createSectionId(),
      title: hint === "material" ? "Material & Transportation" : "Labour & Cleaning / Debris Work",
      theme: hint === "material" ? "amber" : "slate",
    };
    return { sectionId: newSec.id, sections: [...sections, newSec] };
  };

  // --- SECTION ACTIONS ---
  const handleAddSection = (titleRaw?: string) => {
    const title = (titleRaw ?? newSectionTitle).trim() || `Section ${sections.length + 1}`;
    const nextTheme = SECTION_THEME_ORDER[sections.length % SECTION_THEME_ORDER.length];
    const newSec: QuoteSection = {
      id: createSectionId(),
      title,
      theme: nextTheme,
    };
    onChange({ ...doc, sections: [...sections, newSec] });
    setNewSectionTitle("");
    setShowAddSection(false);
  };

  const handleRenameSection = (sectionId: string, title: string) => {
    onChange({
      ...doc,
      sections: sections.map((s) => (s.id === sectionId ? { ...s, title } : s)),
    });
  };

  const handleCycleSectionTheme = (sectionId: string) => {
    onChange({
      ...doc,
      sections: sections.map((s) => {
        if (s.id !== sectionId) return s;
        const idx = SECTION_THEME_ORDER.indexOf(s.theme);
        return { ...s, theme: SECTION_THEME_ORDER[(idx + 1) % SECTION_THEME_ORDER.length] };
      }),
    });
  };

  const handleMoveSection = (sectionId: string, dir: -1 | 1) => {
    const pos = sections.findIndex((s) => s.id === sectionId);
    const target = pos + dir;
    if (pos < 0 || target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(pos, 1);
    next.splice(target, 0, moved);
    onChange({ ...doc, sections: next });
  };

  // --- LINE ITEM ACTIONS ---
  const handleAddEmptyItem = (sectionId: string) => {
    const newItem: LineItem = {
      id: createItemId(),
      sectionId,
      mode: "calculated",
      description: "",
      unit: settings.units[0] || "Sq. Ft.",
      qty: 1,
      rate: 0,
      amount: 0,
    };
    onChange({ ...doc, items: [...doc.items, newItem] });
  };

  const handleAddPreset = (preset: PresetItem) => {
    const resolved = resolveTargetSectionId(preset.section, preset.section === "material");
    const newItem: LineItem = {
      id: createItemId(),
      sectionId: resolved.sectionId,
      section: preset.section,
      mode: preset.mode,
      description: preset.description, // ALWAYS English for PDF
      unit: preset.unit || "Sq. Ft.",
      qty: 1,
      rate: preset.mode === "calculated" ? preset.defaultRate ?? 0 : 0,
      amount:
        preset.mode === "lump_sum"
          ? preset.defaultAmount ?? 0
          : round2(1 * (preset.defaultRate ?? 0)),
      note: preset.note ?? "",
    };
    const prevDoc = doc;
    onChange({
      ...doc,
      sections: resolved.sections,
      items: [...doc.items, newItem],
    });
    const secName = resolved.sections.find((s) => s.id === resolved.sectionId)?.title || "";
    onToast({
      message: preset.description,
      detail: secName,
      tone: "success",
      onUndo: () => onChange(prevDoc),
    });
  };

  const handleUpdateItem = (updatedItem: LineItem) => {
    onChange({
      ...doc,
      items: doc.items.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
    });
  };

  const handleDuplicateItem = (item: LineItem) => {
    const clone: LineItem = { ...item, id: createItemId() };
    const idx = doc.items.findIndex((i) => i.id === item.id);
    const next = [...doc.items];
    next.splice(idx + 1, 0, clone);
    onChange({ ...doc, items: next });
  };

  const handleMoveWithinSection = (item: LineItem, direction: -1 | 1) => {
    const sectionItems = doc.items.filter((i) => i.sectionId === item.sectionId);
    const otherItems = doc.items.filter((i) => i.sectionId !== item.sectionId);
    const pos = sectionItems.findIndex((i) => i.id === item.id);
    const targetPos = pos + direction;
    if (pos < 0 || targetPos < 0 || targetPos >= sectionItems.length) return;
    const reordered = [...sectionItems];
    const [moved] = reordered.splice(pos, 1);
    reordered.splice(targetPos, 0, moved);
    onChange({ ...doc, items: [...otherItems, ...reordered] });
  };

  const handleMoveToSection = (item: LineItem, targetSectionId: string) => {
    if (item.sectionId === targetSectionId) return;
    onChange({
      ...doc,
      items: doc.items.map((i) =>
        i.id === item.id ? { ...i, sectionId: targetSectionId } : i
      ),
    });
  };

  const handleDropOnItem = (targetItem: LineItem) => {
    if (!draggedItemId || draggedItemId === targetItem.id) {
      setDraggedItemId(null);
      return;
    }
    const dragged = doc.items.find((i) => i.id === draggedItemId);
    if (!dragged) {
      setDraggedItemId(null);
      return;
    }
    const withoutDragged = doc.items.filter((i) => i.id !== draggedItemId);
    const targetIdx = withoutDragged.findIndex((i) => i.id === targetItem.id);
    const moved: LineItem = { ...dragged, sectionId: targetItem.sectionId };
    withoutDragged.splice(targetIdx, 0, moved);
    onChange({ ...doc, items: withoutDragged });
    setDraggedItemId(null);
  };

  const handleDropOnEmptySection = (sectionId: string) => {
    if (!draggedItemId) return;
    onChange({
      ...doc,
      items: doc.items.map((i) => (i.id === draggedItemId ? { ...i, sectionId } : i)),
    });
    setDraggedItemId(null);
  };

  // --- NOTE BULLET ACTIONS ---
  const noteItems = doc.noteItems || [];
  const handleAddNote = (text = "") => {
    const newNote: NoteItem = { id: createNoteId(), text };
    onChange({ ...doc, noteItems: [...noteItems, newNote] });
  };
  const handleUpdateNote = (noteId: string, text: string) => {
    onChange({
      ...doc,
      noteItems: noteItems.map((n) => (n.id === noteId ? { ...n, text } : n)),
    });
  };
  const handleMoveNote = (noteId: string, dir: -1 | 1) => {
    const pos = noteItems.findIndex((n) => n.id === noteId);
    const target = pos + dir;
    if (pos < 0 || target < 0 || target >= noteItems.length) return;
    const next = [...noteItems];
    const [moved] = next.splice(pos, 1);
    next.splice(target, 0, moved);
    onChange({ ...doc, noteItems: next });
  };

  // --- CONFIRMED DELETE HANDLER ---
  const executeConfirmedDelete = () => {
    if (!pendingDelete) return;
    const prevDoc = doc;

    if (pendingDelete.kind === "item") {
      const target = pendingDelete.item;
      onChange({ ...doc, items: doc.items.filter((i) => i.id !== target.id) });
      onToast({
        message: t.deleteItemToast,
        detail: target.description || undefined,
        tone: "info",
        onUndo: () => onChange(prevDoc),
      });
    } else if (pendingDelete.kind === "section") {
      const target = pendingDelete.section;
      onChange({
        ...doc,
        sections: sections.filter((s) => s.id !== target.id),
        items: doc.items.filter((i) => i.sectionId !== target.id),
      });
      onToast({
        message: t.deletedSectionToast,
        detail: target.title,
        tone: "info",
        onUndo: () => onChange(prevDoc),
      });
    } else if (pendingDelete.kind === "note") {
      const target = pendingDelete.note;
      onChange({
        ...doc,
        noteItems: noteItems.filter((n) => n.id !== target.id),
      });
      onToast({
        message: t.deletedNoteToast,
        detail: target.text || undefined,
        tone: "info",
        onUndo: () => onChange(prevDoc),
      });
    }
    setPendingDelete(null);
  };

  // --- VOICE PHRASE EXECUTION ---
  const handleExecuteVoicePhrase = (phrase: string) => {
    const action = parseVoiceCommand(phrase, settings.dictionary);
    const prevDoc = doc;

    if (action.kind === "add_item") {
      const resolved = resolveTargetSectionId(action.sectionHint, true);
      const nextItem: LineItem = { ...action.item, sectionId: resolved.sectionId };
      onChange({
        ...doc,
        sections: resolved.sections,
        items: [...doc.items, nextItem],
      });
      onToast({
        message: action.summary,
        detail: `"${phrase}"`,
        tone: "success",
        onUndo: () => onChange(prevDoc),
      });
      return;
    }

    if (action.kind === "delete_item") {
      const target = orderedItems[action.itemNumber - 1];
      if (!target) {
        onToast({ message: t.voiceClearItemNotFound, detail: `"${phrase}"`, tone: "warning" });
        return;
      }
      onChange({ ...doc, items: doc.items.filter((i) => i.id !== target.id) });
      onToast({
        message: `${t.deleteItemToast} #${action.itemNumber}`,
        detail: target.description,
        tone: "info",
        onUndo: () => onChange(prevDoc),
      });
      return;
    }

    if (action.kind === "edit_item_field") {
      const target = orderedItems[action.itemNumber - 1];
      if (!target) {
        onToast({ message: t.voiceClearItemNotFound, detail: `"${phrase}"`, tone: "warning" });
        return;
      }
      const nextItem: LineItem = { ...target };
      if (action.field === "qty" && typeof action.value === "number") {
        nextItem.mode = "calculated";
        nextItem.qty = action.value;
        nextItem.amount = round2(nextItem.qty * nextItem.rate);
      } else if (action.field === "rate" && typeof action.value === "number") {
        nextItem.mode = "calculated";
        nextItem.rate = action.value;
        nextItem.amount = round2(nextItem.qty * nextItem.rate);
      } else if (action.field === "amount" && typeof action.value === "number") {
        nextItem.mode = "lump_sum";
        nextItem.amount = round2(action.value);
      } else if (action.field === "description" && typeof action.value === "string") {
        nextItem.description = action.value;
      } else if (action.field === "unit" && typeof action.value === "string") {
        nextItem.unit = action.value;
      }
      onChange({
        ...doc,
        items: doc.items.map((i) => (i.id === target.id ? nextItem : i)),
      });
      onToast({
        message: action.summary,
        detail: target.description,
        tone: "success",
        onUndo: () => onChange(prevDoc),
      });
      return;
    }

    if (action.kind === "update_section_amount") {
      const resolved = resolveTargetSectionId(action.section, true);
      const secItems = doc.items.filter((i) => i.sectionId === resolved.sectionId);
      if (secItems.length > 0) {
        const target = secItems.find((i) => i.mode === "lump_sum") || secItems[0];
        onChange({
          ...doc,
          sections: resolved.sections,
          items: doc.items.map((i) =>
            i.id === target.id ? { ...i, mode: "lump_sum", amount: action.amount } : i
          ),
        });
      } else {
        const newItem: LineItem = {
          id: createItemId(),
          sectionId: resolved.sectionId,
          mode: "lump_sum",
          description:
            action.section === "material"
              ? "Materials (Lump Sum)"
              : "Labour & Cleaning Work (Lump Sum)",
          unit: "Lot",
          qty: 1,
          rate: 0,
          amount: action.amount,
        };
        onChange({
          ...doc,
          sections: resolved.sections,
          items: [...doc.items, newItem],
        });
      }
      onToast({
        message: action.summary,
        detail: t.voiceSectionUpdated,
        tone: "success",
        onUndo: () => onChange(prevDoc),
      });
      return;
    }

    const resolved = resolveTargetSectionId("labour", true);
    const draftItem: LineItem = {
      id: createItemId(),
      sectionId: resolved.sectionId,
      mode: "lump_sum",
      description: action.cleaned,
      unit: "Job",
      qty: 1,
      rate: 0,
      amount: 0,
    };
    onChange({
      ...doc,
      sections: resolved.sections,
      items: [...doc.items, draftItem],
    });
    onToast({
      message: t.voiceNeedMoreInfo,
      detail: action.cleaned,
      tone: "warning",
      onUndo: () => onChange(prevDoc),
    });
  };

  const confirmDialogText =
    pendingDelete?.kind === "section"
      ? {
          title: t.deleteSectionTitle,
          msg: `${t.deleteSectionMsg} (${pendingDelete.section.title} — ${pendingDelete.itemCount} ${t.itemsCountSuffix})`,
        }
      : pendingDelete?.kind === "note"
        ? { title: t.deleteNoteTitle, msg: t.deleteNoteMsg }
        : {
            title: t.deleteItemTitle,
            msg: `${t.deleteItemMsg}${pendingDelete?.kind === "item" && pendingDelete.item.description ? ` (${pendingDelete.item.description})` : ""}`,
          };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-5 pt-3 pb-44 space-y-4">
      {/* Top Action Strip */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 min-h-[42px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backBtn}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 font-bold text-sm hover:bg-emerald-50 min-h-[42px]"
          >
            <Save className="w-4 h-4" />
            <span>{t.saveBtn}</span>
          </button>
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-slate text-white font-bold text-sm hover:bg-slate-900 min-h-[42px] shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            <span>{t.previewPdfBtn}</span>
          </button>
        </div>
      </div>

      {/* DOCUMENT CONTROLS, CUSTOM TITLE & TOGGLES */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t.docTypeLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { type: "QUOTATION", title: "QUOTATION", label: t.quotationLabel },
                { type: "BILL", title: "BILL", label: t.billLabel },
                { type: "QUOTATION", title: "ESTIMATE", label: t.estimateLabel },
              ] as const
            ).map((opt) => {
              const active = (doc.customDocTitle || doc.docType).toUpperCase() === opt.title;
              return (
                <button
                  key={opt.title}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      docType: opt.type,
                      customDocTitle: opt.title,
                    })
                  }
                  className={`min-h-[44px] rounded-xl font-extrabold text-xs sm:text-sm border transition flex items-center justify-center gap-1 ${
                    active
                      ? opt.title === "BILL"
                        ? "bg-brand-red text-white border-brand-red shadow-sm"
                        : "bg-brand-slate text-white border-brand-slate shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">
                {t.customDocTitleLabel}
              </label>
              <input
                type="text"
                list={titleListId}
                value={doc.customDocTitle ?? doc.docType}
                placeholder={t.customDocTitlePlaceholder}
                onChange={(e) => onChange({ ...doc, customDocTitle: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-bold uppercase focus:border-brand-red outline-none"
              />
              <datalist id={titleListId}>
                {DEFAULT_DOC_TITLE_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">
                {t.infoBoxLabelField}
              </label>
              <input
                type="text"
                value={doc.infoBoxLabel ?? ""}
                placeholder={doc.docType === "BILL" ? "BILLED TO" : "QUOTED TO"}
                onChange={(e) => onChange({ ...doc, infoBoxLabel: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-semibold focus:border-brand-red outline-none"
              />
            </div>
          </div>
        </div>

        {/* Letterhead Toggle + Per-doc Company Name Override */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t.letterheadLabel}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChange({ ...doc, includeLetterhead: true })}
              className={`min-h-[44px] px-3 rounded-xl font-bold text-sm border transition ${
                doc.includeLetterhead
                  ? "bg-red-50 text-brand-red border-brand-red ring-1 ring-red-200"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {t.letterheadOn}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...doc, includeLetterhead: false })}
              className={`min-h-[44px] px-3 rounded-xl font-bold text-sm border transition ${
                !doc.includeLetterhead
                  ? "bg-slate-800 text-white border-slate-800"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {t.letterheadOff}
            </button>
          </div>
          {doc.includeLetterhead && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">
                {t.docCompanyOverrideLabel}
              </label>
              <input
                type="text"
                value={doc.companyName ?? settings.companyName}
                onChange={(e) => onChange({ ...doc, companyName: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-red-200 bg-red-50/30 px-3 text-[15px] font-bold text-brand-red focus:border-brand-red outline-none"
              />
            </div>
          )}
          <p className="text-[12px] text-slate-500">
            {doc.includeLetterhead ? t.letterheadOnDesc : t.letterheadOffDesc}
          </p>
        </div>

        {/* GST Toggle */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t.gstLabel}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChange({ ...doc, includeGst: false })}
              className={`min-h-[44px] px-3 rounded-xl font-bold text-sm border transition ${
                !doc.includeGst
                  ? "bg-emerald-50 text-emerald-800 border-emerald-500 ring-1 ring-emerald-200"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {t.gstOff}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...doc, includeGst: true })}
              className={`min-h-[44px] px-3 rounded-xl font-bold text-sm border transition ${
                doc.includeGst
                  ? "bg-sky-600 text-white border-sky-600"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {t.gstOn}
            </button>
          </div>

          {doc.includeGst && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 space-y-3">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-sky-900">{t.gstRateLabel}</div>
                <div className="flex flex-wrap items-center gap-2">
                  {GST_RATE_PRESETS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setCustomGstInput("");
                        onChange({ ...doc, gstRate: rate });
                      }}
                      className={`min-w-[58px] min-h-[40px] px-3 rounded-lg font-extrabold text-sm border transition tabular-nums-lining ${
                        doc.gstRate === rate && !customGstInput
                          ? "bg-sky-700 text-white border-sky-700"
                          : "bg-white text-sky-900 border-sky-200 hover:bg-sky-100"
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                  <input
                    type="text"
                    inputMode="decimal"
                    value={customGstInput}
                    placeholder={t.gstCustomLabel}
                    onChange={(e) => {
                      const sanitized = sanitizeDecimalDraft(e.target.value);
                      setCustomGstInput(sanitized);
                      const parsed = sanitized === "" ? 0 : Math.min(100, parseNumericInput(sanitized));
                      onChange({ ...doc, gstRate: parsed });
                    }}
                    className="w-24 min-h-[40px] rounded-lg border border-sky-300 bg-white px-2.5 text-sm font-bold text-slate-900 tabular-nums-lining outline-none focus:border-sky-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-sky-900">{t.gstSplitLabel}</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onChange({ ...doc, gstMode: "split" })}
                    className={`min-h-[40px] px-2.5 rounded-lg text-xs font-bold border transition ${
                      doc.gstMode === "split"
                        ? "bg-sky-700 text-white border-sky-700"
                        : "bg-white text-sky-900 border-sky-200"
                    }`}
                  >
                    {t.gstSplitOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...doc, gstMode: "single" })}
                    className={`min-h-[40px] px-2.5 rounded-lg text-xs font-bold border transition ${
                      doc.gstMode === "single"
                        ? "bg-sky-700 text-white border-sky-700"
                        : "bg-white text-sky-900 border-sky-200"
                    }`}
                  >
                    {t.gstSingleOption}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Payment Note Toggle + Editable Payee / Full Override */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.paymentNoteLabel}
            </span>
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => onChange({ ...doc, includePaymentNote: true })}
                className={`px-3 py-1 rounded-md text-xs font-bold transition min-h-[32px] ${
                  doc.includePaymentNote ? "bg-amber-500 text-white shadow-sm" : "text-slate-600"
                }`}
              >
                {t.paymentNoteOn}
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...doc, includePaymentNote: false })}
                className={`px-3 py-1 rounded-md text-xs font-bold transition min-h-[32px] ${
                  !doc.includePaymentNote ? "bg-slate-700 text-white shadow-sm" : "text-slate-600"
                }`}
              >
                {t.paymentNoteOff}
              </button>
            </div>
          </div>
          {doc.includePaymentNote && (
            <div className="space-y-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-amber-900 block">
                  {t.chequePayeeLabel}
                </label>
                <input
                  type="text"
                  value={doc.chequePayeeName}
                  placeholder={t.chequePayeePlaceholder}
                  onChange={(e) => onChange({ ...doc, chequePayeeName: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-amber-300 bg-amber-50/70 px-3 text-[15px] font-bold text-amber-950 focus:border-amber-600 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 block">
                  {t.customPaymentNoteLabel}
                </label>
                <input
                  type="text"
                  value={doc.paymentNoteText ?? ""}
                  placeholder={t.customPaymentNotePlaceholder}
                  onChange={(e) => onChange({ ...doc, paymentNoteText: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-[14px] text-slate-800 focus:border-amber-600 outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CLIENT & JOB DETAILS */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900">{t.detailsSectionTitle}</h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3 h-3" />
            {t.englishPdfHint}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[14px] font-bold text-slate-800 block">
              {t.docNumberLabel}
            </label>
            <input
              type="text"
              value={doc.docNumber}
              onChange={(e) => onChange({ ...doc, docNumber: e.target.value })}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-[15px] font-bold tabular-nums-lining focus:border-brand-red focus:bg-white outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[14px] font-bold text-slate-800 block">{t.dateLabel}</label>
            <input
              type="date"
              value={doc.date}
              onChange={(e) => onChange({ ...doc, date: e.target.value })}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] font-bold tabular-nums-lining focus:border-brand-red outline-none"
            />
          </div>
        </div>

        <SmartTextInput
          label={t.clientNameLabel}
          value={doc.clientName}
          onChange={(clientName) => onChange({ ...doc, clientName })}
          placeholder={t.clientNamePlaceholder}
          voiceLanguage={settings.voiceLanguage}
          dictionary={settings.dictionary}
          t={t}
          isProperNoun
          onNotify={(message, detail, tone) => onToast({ message, detail, tone })}
        />

        <SmartTextInput
          label={t.clientAddressLabel}
          value={doc.clientAddress ?? ""}
          onChange={(clientAddress) => onChange({ ...doc, clientAddress })}
          placeholder={t.clientAddressPlaceholder}
          multiline
          rows={2}
          voiceLanguage={settings.voiceLanguage}
          dictionary={settings.dictionary}
          t={t}
          onNotify={(message, detail, tone) => onToast({ message, detail, tone })}
        />

        <div className="space-y-1">
          <label className="text-[14px] font-bold text-slate-800 block">
            {t.clientPhoneLabel}
          </label>
          <input
            type="tel"
            inputMode="tel"
            value={doc.clientPhone ?? ""}
            placeholder={t.clientPhonePlaceholder}
            onChange={(e) => onChange({ ...doc, clientPhone: e.target.value })}
            className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-[16px] tabular-nums-lining focus:border-brand-red outline-none"
          />
        </div>

        <SmartTextInput
          label={t.locationLabel}
          value={doc.location}
          onChange={(location) => onChange({ ...doc, location })}
          placeholder={t.locationPlaceholder}
          multiline
          rows={2}
          voiceLanguage={settings.voiceLanguage}
          dictionary={settings.dictionary}
          t={t}
          suggestions={DEFAULT_LOCATION_SUGGESTIONS}
          onNotify={(message, detail, tone) => onToast({ message, detail, tone })}
        />

        <SmartTextInput
          label={t.subjectLabel}
          value={doc.subject}
          onChange={(subject) => onChange({ ...doc, subject })}
          placeholder={t.subjectPlaceholder}
          multiline
          rows={2}
          voiceLanguage={settings.voiceLanguage}
          dictionary={settings.dictionary}
          t={t}
          suggestions={DEFAULT_SUBJECT_SUGGESTIONS}
          onNotify={(message, detail, tone) => onToast({ message, detail, tone })}
        />
      </section>

      {/* VOICE & OCR PHOTO UPLOAD BUTTONS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setVoiceOpen(true)}
          className="w-full min-h-[68px] rounded-2xl bg-gradient-to-r from-brand-red to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg px-4 py-3 flex items-center justify-between gap-2.5 transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 text-left min-w-0">
            <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold leading-tight truncate">
                {t.speakButtonTitle}
              </div>
              <div className="text-[11px] sm:text-xs text-red-100 font-medium leading-tight mt-0.5 truncate">
                {t.speakButtonSub}
              </div>
            </div>
          </div>
          <span className="px-2 py-1 rounded-full bg-white/20 text-[10px] font-bold shrink-0">
            {settings.voiceLanguage === "hi-IN" ? "हिंदी / EN" : "en-IN"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOcrOpen(true)}
          className="w-full min-h-[68px] rounded-2xl bg-gradient-to-r from-brand-slate to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white shadow-lg px-4 py-3 flex items-center justify-between gap-2.5 transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 text-left min-w-0">
            <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold leading-tight truncate">
                {t.uploadNoteBtn}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-200 font-medium leading-tight mt-0.5 truncate">
                {t.uploadNoteSub}
              </div>
            </div>
          </div>
          <span className="px-2 py-1 rounded-full bg-emerald-500/30 text-emerald-100 text-[10px] font-bold shrink-0">
            OCR
          </span>
        </button>
      </div>

      {/* OPTIONAL QUICK-FILL PRESETS */}
      {(settings.presets.length > 0 ? settings.presets : DEFAULT_PRESETS).length > 0 &&
        settings.presets.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">{t.quickPresetsTitle}</h3>
              <span className="text-[11px] text-slate-500 font-medium">{t.quickPresetsHint}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleAddPreset(preset)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-bold border transition active:scale-95 min-h-[40px] ${
                    preset.section === "material"
                      ? "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-red-50 hover:text-brand-red hover:border-red-200"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>{settings.language === "hi" ? preset.labelHi : preset.labelEn}</span>
                </button>
              ))}
            </div>
          </section>
        )}

      {/* DYNAMIC OPEN-ENDED SECTIONS */}
      <div className="space-y-5">
        {sections.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 space-y-2">
            <Layers className="w-6 h-6 mx-auto text-slate-400" />
            <p>{t.emptySectionsText}</p>
          </div>
        )}

        {sections.map((section, secIdx) => {
          const secItems = doc.items.filter((i) => i.sectionId === section.id);
          const secSubtotal =
            totals.sectionTotals.find((s) => s.sectionId === section.id)?.subtotal ?? 0;

          return (
            <section
              key={section.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (secItems.length === 0) handleDropOnEmptySection(section.id);
              }}
              className="space-y-3"
            >
              {/* Editable Section Heading Bar */}
              <div
                className={`rounded-2xl shadow-sm p-3 sm:p-3.5 space-y-2 ${THEME_HEADER_CLASSES[section.theme]}`}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCycleSectionTheme(section.id)}
                    className={`w-5 h-5 rounded-full border-2 border-white/80 shrink-0 ${THEME_DOT_CLASSES[section.theme]}`}
                    title={t.sectionColorLabel}
                    aria-label={t.sectionColorLabel}
                  />
                  <input
                    type="text"
                    value={section.title}
                    onChange={(e) => handleRenameSection(section.id, e.target.value)}
                    placeholder={t.sectionTitleLabel}
                    aria-label={t.sectionTitleLabel}
                    className="flex-1 min-w-0 bg-white/15 hover:bg-white/20 focus:bg-white focus:text-slate-900 text-white placeholder:text-white/70 font-extrabold text-[15px] sm:text-base rounded-lg px-2.5 py-1.5 outline-none transition"
                  />
                  <span className="font-extrabold text-sm sm:text-base tabular-nums-lining shrink-0 pl-1">
                    ₹{formatIndianCurrency(secSubtotal)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-white/80 text-[11px]">{t.renameSectionHint}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={secIdx === 0}
                      onClick={() => handleMoveSection(section.id, -1)}
                      className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-30 flex items-center justify-center"
                      aria-label={t.moveUp}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={secIdx === sections.length - 1}
                      onClick={() => handleMoveSection(section.id, 1)}
                      className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-30 flex items-center justify-center"
                      aria-label={t.moveDown}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: "section",
                          section,
                          itemCount: secItems.length,
                        })
                      }
                      className="h-8 px-2.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white font-bold text-[11px] inline-flex items-center gap-1"
                      title={t.deleteSectionBtn}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden xs:inline">{t.deleteSectionBtn}</span>
                    </button>
                  </div>
                </div>
              </div>

              {secItems.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                  {t.emptySectionText}
                </div>
              ) : (
                <div className="space-y-3">
                  {secItems.map((item, idx) => (
                    <LineItemCard
                      key={item.id}
                      item={item}
                      srNo={srMap.get(item.id) ?? idx + 1}
                      sections={sections}
                      unitSuggestions={settings.units}
                      canMoveUp={idx > 0}
                      canMoveDown={idx < secItems.length - 1}
                      isDragging={draggedItemId === item.id}
                      t={t}
                      voiceLanguage={settings.voiceLanguage}
                      dictionary={settings.dictionary}
                      onChange={handleUpdateItem}
                      onMoveUp={() => handleMoveWithinSection(item, -1)}
                      onMoveDown={() => handleMoveWithinSection(item, 1)}
                      onMoveToSection={(targetId) => handleMoveToSection(item, targetId)}
                      onDuplicate={() => handleDuplicateItem(item)}
                      onRequestDelete={() => setPendingDelete({ kind: "item", item })}
                      onDragStart={() => setDraggedItemId(item.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOnItem(item)}
                      onDragEnd={() => setDraggedItemId(null)}
                      onNotify={(message, detail, tone) => onToast({ message, detail, tone })}
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleAddEmptyItem(section.id)}
                className="w-full min-h-[48px] rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-brand-slate hover:bg-slate-50 text-slate-800 font-bold text-sm transition"
              >
                {t.addItemToSectionBtn} ({section.title})
              </button>
            </section>
          );
        })}

        {/* ADD CUSTOM SECTION */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-3.5 space-y-3">
          {!showAddSection ? (
            <button
              type="button"
              onClick={() => setShowAddSection(true)}
              className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <FolderPlus className="w-5 h-5" />
              <span>{t.addSectionBtn}</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder={t.newSectionPlaceholder}
                  className="flex-1 min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-[15px] font-bold focus:border-brand-red outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => handleAddSection()}
                  className="px-4 min-h-[46px] rounded-xl bg-brand-red text-white font-bold text-sm shrink-0"
                >
                  {t.addBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddSection(false);
                    setNewSectionTitle("");
                  }}
                  className="px-3 min-h-[46px] rounded-xl border border-slate-200 text-slate-600 font-bold text-sm shrink-0"
                >
                  {t.cancelBtn}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_SECTION_TITLE_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => handleAddSection(sug)}
                    className="px-2.5 py-1.5 rounded-full text-xs font-semibold bg-slate-50 hover:bg-red-50 hover:text-brand-red border border-slate-200 text-slate-700"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MULTIPLE CUSTOM NOTE BULLET POINTS */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-brand-red" />
            <h2 className="text-base font-extrabold text-slate-900">
              {t.notesSectionTitle} ({noteItems.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowNoteSuggestions((v) => !v)}
            className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
          >
            {t.suggestionsLabel}
          </button>
        </div>

        {showNoteSuggestions && (
          <div className="flex flex-wrap gap-1.5 pb-1">
            {DEFAULT_NOTE_SUGGESTIONS.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => handleAddNote(sug)}
                className="text-left text-xs font-medium px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950"
              >
                + {sug}
              </button>
            ))}
          </div>
        )}

        {noteItems.length === 0 ? (
          <p className="text-xs text-slate-500 py-1">{t.emptyNotesText}</p>
        ) : (
          <div className="space-y-2.5">
            {noteItems.map((note, idx) => (
              <div
                key={note.id}
                className="bg-slate-50 rounded-xl border border-slate-200 p-2.5 space-y-2"
              >
                <SmartTextInput
                  label={`• #${idx + 1}`}
                  value={note.text}
                  onChange={(txt) => handleUpdateNote(note.id, txt)}
                  placeholder={t.notePlaceholder}
                  voiceLanguage={settings.voiceLanguage}
                  dictionary={settings.dictionary}
                  t={t}
                  onNotify={(message, detail, tone) => onToast({ message, detail, tone })}
                />
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveNote(note.id, -1)}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white disabled:opacity-30 flex items-center justify-center text-slate-600"
                    aria-label={t.moveUp}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === noteItems.length - 1}
                    onClick={() => handleMoveNote(note.id, 1)}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white disabled:opacity-30 flex items-center justify-center text-slate-600"
                    aria-label={t.moveDown}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete({ kind: "note", note })}
                    className="w-8 h-8 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 flex items-center justify-center text-brand-red"
                    aria-label={t.deleteBtn}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => handleAddNote("")}
          className="w-full min-h-[44px] rounded-xl border-2 border-dashed border-slate-300 hover:border-brand-slate bg-white text-slate-800 font-bold text-sm transition"
        >
          {t.addNoteBtn}
        </button>
      </section>

      {/* AMOUNT IN WORDS OVERRIDE & SIGNATORY LABELS */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <PenTool className="w-4 h-4 text-brand-red" />
          <span>{t.wordsAndSignSectionTitle}</span>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-700">
              {t.amountWordsOverrideLabel}
            </label>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  totals.isWordsOverridden
                    ? "bg-amber-100 text-amber-900"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {totals.isWordsOverridden ? t.manualWordsBadge : t.autoWordsBadge}
              </span>
              {totals.isWordsOverridden && (
                <button
                  type="button"
                  onClick={() => onChange({ ...doc, amountInWordsOverride: "" })}
                  className="text-[11px] font-bold text-slate-600 hover:text-brand-red inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t.resetAutoWordsBtn}
                </button>
              )}
            </div>
          </div>
          <textarea
            rows={2}
            value={doc.amountInWordsOverride ?? ""}
            placeholder={totals.autoAmountInWords}
            onChange={(e) => onChange({ ...doc, amountInWordsOverride: e.target.value })}
            className="w-full rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-[14px] font-semibold text-emerald-950 placeholder:text-emerald-700/70 focus:border-emerald-600 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block">
              {t.clientSignatureLabel}
            </label>
            <input
              type="text"
              value={doc.clientSignatureLabel ?? settings.defaultClientSignatureLabel}
              onChange={(e) => onChange({ ...doc, clientSignatureLabel: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-semibold focus:border-brand-red outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block">
              {t.authorizedSignatoryLabel}
            </label>
            <input
              type="text"
              value={doc.authorizedSignatoryLabel ?? settings.defaultSignatoryLabel}
              onChange={(e) => onChange({ ...doc, authorizedSignatoryLabel: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-semibold focus:border-brand-red outline-none"
            />
          </div>
        </div>
      </section>

      {/* LIVE PINNED BOTTOM SUMMARY BAR */}
      <div className="no-print fixed bottom-[62px] left-0 right-0 z-30 px-2 sm:px-4 pointer-events-none">
        <div className="max-w-4xl mx-auto pointer-events-auto bg-white border border-slate-200 rounded-t-2xl shadow-sticky overflow-hidden">
          {summaryExpanded && (
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-1.5 text-sm max-h-48 overflow-y-auto">
              {totals.sectionTotals.map((st) => (
                <div key={st.sectionId} className="flex justify-between gap-2 tabular-nums-lining">
                  <span className="text-slate-600 font-medium truncate">{st.title}</span>
                  <span className="font-bold text-slate-900 shrink-0">
                    ₹{formatIndianCurrency(st.subtotal)}
                  </span>
                </div>
              ))}
              {doc.includeGst && (
                <div className="flex justify-between tabular-nums-lining text-sky-800 pt-1 border-t border-slate-200">
                  <span className="font-medium">
                    {doc.gstMode === "split"
                      ? `CGST + SGST (${doc.gstRate}%)`
                      : `GST / IGST (${doc.gstRate}%)`}
                  </span>
                  <span className="font-bold">₹{formatIndianCurrency(totals.gstAmount)}</span>
                </div>
              )}
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-[12px] text-emerald-900 font-bold leading-snug mt-1">
                {totals.amountInWords}
              </div>
            </div>
          )}

          <div className="px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSummaryExpanded((v) => !v)}
              className="text-left min-w-0 flex-1"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase">
                <span>{t.grandTotalLabel}</span>
                {doc.includeGst && (
                  <span className="text-sky-700 normal-case">({doc.gstRate}% GST)</span>
                )}
                {summaryExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-800 tabular-nums-lining leading-tight">
                ₹{formatIndianCurrency(totals.grandTotal)}
              </div>
              <div className="text-[10.5px] text-emerald-700 font-semibold truncate hidden sm:block">
                {totals.amountInWords}
              </div>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 text-brand-red flex items-center justify-center hover:bg-red-100 transition"
                aria-label={t.speakButtonTitle}
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onPreview}
                className="min-h-[44px] px-4 rounded-xl bg-brand-red hover:bg-brand-red-dark text-white font-extrabold text-sm shadow-sm inline-flex items-center gap-1.5 transition"
              >
                <FileDown className="w-4 h-4" />
                <span>{t.previewPdfBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Modal */}
      <VoiceAssistantModal
        open={voiceOpen}
        t={t}
        voiceLanguage={settings.voiceLanguage}
        isOnline={isOnline}
        dictionary={settings.dictionary}
        onVoiceLanguageChange={onVoiceLanguageChange}
        onExecutePhrase={handleExecuteVoicePhrase}
        onClose={() => setVoiceOpen(false)}
      />

      {/* OCR Image / Handwritten Note Upload Modal */}
      <OcrUploadModal
        open={ocrOpen}
        t={t}
        dictionary={settings.dictionary}
        unitSuggestions={settings.units}
        activeDoc={doc}
        onAddItems={(newItems) => {
          const prevDoc = doc;
          onChange({
            ...doc,
            items: [...doc.items, ...newItems],
          });
          onToast({
            message: t.ocrAddedToast,
            detail: `+${newItems.length} ${t.itemsCountSuffix}`,
            tone: "success",
            onUndo: () => onChange(prevDoc),
          });
        }}
        onClose={() => setOcrOpen(false)}
      />

      {/* Delete Confirmation Modal (items, sections, notes) */}
      <ConfirmDialog
        open={pendingDelete !== null}
        title={confirmDialogText.title}
        message={confirmDialogText.msg}
        confirmLabel={t.deleteBtn}
        cancelLabel={t.cancelBtn}
        danger
        onConfirm={executeConfirmedDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
