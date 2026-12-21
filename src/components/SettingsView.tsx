import React, { useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Globe,
  Mic,
  Building2,
  BookA,
  ListChecks,
  ShieldCheck,
  FilePlus2,
  Edit3,
  Ruler,
  Check,
  X,
} from "lucide-react";
import type {
  AppSettings,
  DictionaryRule,
  ItemMode,
  ItemSection,
  PresetItem,
  QuoteDocument,
} from "../types";
import type { TranslationBundle } from "../i18n/translations";
import {
  DEFAULT_DICTIONARY_RULES,
  DEFAULT_PRESETS,
  DEFAULT_UNITS,
  GST_RATE_PRESETS,
} from "../data/defaults";
import { exportBackupJson, parseBackupFile } from "../utils/storage";
import { ConfirmDialog } from "./ConfirmDialog";

interface SettingsViewProps {
  t: TranslationBundle;
  settings: AppSettings;
  documents: QuoteDocument[];
  onChangeSettings: (next: AppSettings) => void;
  onRestoreBackup: (docs: QuoteDocument[], settings: AppSettings) => void;
  onRestoreSample: () => void;
  onToast: (opts: {
    message: string;
    detail?: string;
    tone?: "success" | "info" | "warning" | "error";
    onUndo?: () => void;
  }) => void;
}

type PendingSettingsDelete =
  | { kind: "unit"; unit: string }
  | { kind: "preset"; preset: PresetItem }
  | { kind: "dict"; rule: DictionaryRule };

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  settings,
  documents,
  onChangeSettings,
  onRestoreBackup,
  onRestoreSample,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingSettingsDelete | null>(null);

  // Units state
  const [newUnit, setNewUnit] = useState("");
  const [editingUnitIdx, setEditingUnitIdx] = useState<number | null>(null);
  const [editingUnitVal, setEditingUnitVal] = useState("");

  // Dictionary state
  const [newPattern, setNewPattern] = useState("");
  const [newReplacement, setNewReplacement] = useState("");
  const [editingDictId, setEditingDictId] = useState<string | null>(null);
  const [editDictPattern, setEditDictPattern] = useState("");
  const [editDictReplacement, setEditDictReplacement] = useState("");

  // Preset state (add & edit)
  const [presetFormOpen, setPresetFormOpen] = useState(false);
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [pLabelEn, setPLabelEn] = useState("");
  const [pLabelHi, setPLabelHi] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pSection, setPSection] = useState<ItemSection>("labour");
  const [pMode, setPMode] = useState<ItemMode>("calculated");
  const [pUnit, setPUnit] = useState("Sq. Ft.");
  const [pRate, setPRate] = useState("");
  const [pAmount, setPAmount] = useState("");

  const resetPresetForm = () => {
    setPresetFormOpen(false);
    setEditingPresetId(null);
    setPLabelEn("");
    setPLabelHi("");
    setPDesc("");
    setPSection("labour");
    setPMode("calculated");
    setPUnit(settings.units[0] || "Sq. Ft.");
    setPRate("");
    setPAmount("");
  };

  const openEditPreset = (preset: PresetItem) => {
    setEditingPresetId(preset.id);
    setPLabelEn(preset.labelEn);
    setPLabelHi(preset.labelHi);
    setPDesc(preset.description);
    setPSection(preset.section);
    setPMode(preset.mode);
    setPUnit(preset.unit);
    setPRate(preset.defaultRate !== undefined ? String(preset.defaultRate) : "");
    setPAmount(preset.defaultAmount !== undefined ? String(preset.defaultAmount) : "");
    setPresetFormOpen(true);
  };

  // --- UNIT CRUD ---
  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newUnit.trim();
    if (!trimmed) return;
    if (settings.units.some((u) => u.toLowerCase() === trimmed.toLowerCase())) {
      setNewUnit("");
      return;
    }
    onChangeSettings({ ...settings, units: [...settings.units, trimmed] });
    setNewUnit("");
    onToast({ message: t.settingsSavedToast, detail: trimmed });
  };

  const handleSaveEditUnit = (idx: number) => {
    const trimmed = editingUnitVal.trim();
    if (!trimmed) return;
    const nextUnits = settings.units.map((u, i) => (i === idx ? trimmed : u));
    onChangeSettings({ ...settings, units: nextUnits });
    setEditingUnitIdx(null);
    setEditingUnitVal("");
    onToast({ message: t.settingsSavedToast, detail: trimmed });
  };

  // --- PRESET CRUD ---
  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pDesc.trim() && !pLabelEn.trim()) return;
    const desc = (pDesc || pLabelEn).trim();
    const labelEn = (pLabelEn || desc).trim();
    const labelHi = (pLabelHi || labelEn).trim();
    const unitVal = pUnit.trim() || "Sq. Ft.";

    const record: PresetItem = {
      id: editingPresetId || `p-custom-${Date.now()}`,
      section: pSection,
      mode: pMode,
      labelEn,
      labelHi,
      description: desc,
      unit: unitVal,
      defaultRate: pMode === "calculated" ? parseFloat(pRate) || 0 : undefined,
      defaultAmount: pMode === "lump_sum" ? parseFloat(pAmount) || 0 : undefined,
    };

    const nextPresets = editingPresetId
      ? settings.presets.map((p) => (p.id === editingPresetId ? record : p))
      : [...settings.presets, record];

    onChangeSettings({ ...settings, presets: nextPresets });
    onToast({ message: t.settingsSavedToast, detail: desc });
    resetPresetForm();
  };

  // --- DICTIONARY CRUD ---
  const handleAddDictRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPattern.trim() || !newReplacement.trim()) return;
    const rule: DictionaryRule = {
      id: `d-custom-${Date.now()}`,
      pattern: newPattern.trim().toLowerCase(),
      replacement: newReplacement.trim(),
      isDefault: false,
    };
    onChangeSettings({ ...settings, dictionary: [rule, ...settings.dictionary] });
    setNewPattern("");
    setNewReplacement("");
    onToast({ message: t.settingsSavedToast, detail: `${rule.pattern} → ${rule.replacement}` });
  };

  const handleSaveEditDict = (id: string) => {
    if (!editDictPattern.trim() || !editDictReplacement.trim()) return;
    onChangeSettings({
      ...settings,
      dictionary: settings.dictionary.map((r) =>
        r.id === id
          ? {
              ...r,
              pattern: editDictPattern.trim().toLowerCase(),
              replacement: editDictReplacement.trim(),
            }
          : r
      ),
    });
    setEditingDictId(null);
    onToast({ message: t.settingsSavedToast });
  };

  // --- CONFIRMED DELETE HANDLER ---
  const executeConfirmedDelete = () => {
    if (!pendingDelete) return;
    const prevSettings = settings;

    if (pendingDelete.kind === "unit") {
      onChangeSettings({
        ...settings,
        units: settings.units.filter((u) => u !== pendingDelete.unit),
      });
      onToast({
        message: t.settingsSavedToast,
        detail: pendingDelete.unit,
        tone: "info",
        onUndo: () => onChangeSettings(prevSettings),
      });
    } else if (pendingDelete.kind === "preset") {
      onChangeSettings({
        ...settings,
        presets: settings.presets.filter((p) => p.id !== pendingDelete.preset.id),
      });
      onToast({
        message: t.settingsSavedToast,
        detail: pendingDelete.preset.labelEn,
        tone: "info",
        onUndo: () => onChangeSettings(prevSettings),
      });
    } else if (pendingDelete.kind === "dict") {
      onChangeSettings({
        ...settings,
        dictionary: settings.dictionary.filter((r) => r.id !== pendingDelete.rule.id),
      });
      onToast({
        message: t.settingsSavedToast,
        detail: `${pendingDelete.rule.pattern} → ${pendingDelete.rule.replacement}`,
        tone: "info",
        onUndo: () => onChangeSettings(prevSettings),
      });
    }
    setPendingDelete(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const payload = await parseBackupFile(file);
      onRestoreBackup(payload.documents, payload.settings);
      onToast({
        message: t.backupImportedToast,
        detail: `${payload.documents.length} documents`,
        tone: "success",
      });
    } catch {
      onToast({ message: t.backupErrorToast, tone: "error" });
    } finally {
      e.target.value = "";
    }
  };

  const dialogCopy =
    pendingDelete?.kind === "unit"
      ? { title: t.deleteUnitTitle, msg: `${t.deleteUnitMsg} (${pendingDelete.unit})` }
      : pendingDelete?.kind === "preset"
        ? { title: t.deletePresetTitle, msg: `${t.deletePresetMsg} (${pendingDelete.preset.labelEn})` }
        : {
            title: t.deleteDictTitle,
            msg: `${t.deleteDictMsg}${pendingDelete?.kind === "dict" ? ` (${pendingDelete.rule.pattern} → ${pendingDelete.rule.replacement})` : ""}`,
          };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 px-1">{t.settingsTitle}</h1>

      {/* LANGUAGE & VOICE */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-4">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Globe className="w-4 h-4 text-brand-red" />
            <span>{t.appLanguageSetting}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, language: "en" })}
              className={`min-h-[46px] rounded-xl font-bold text-sm border transition ${
                settings.language === "en"
                  ? "bg-brand-slate text-white border-brand-slate"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, language: "hi" })}
              className={`min-h-[46px] rounded-xl font-bold text-sm border transition ${
                settings.language === "hi"
                  ? "bg-brand-red text-white border-brand-red"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              हिंदी (Hindi UI)
            </button>
          </div>
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5 leading-snug">
            {t.langToggleNote}
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Mic className="w-4 h-4 text-brand-red" />
            <span>{t.voiceLanguageSetting}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, voiceLanguage: "hi-IN" })}
              className={`min-h-[44px] rounded-xl font-bold text-sm border transition ${
                settings.voiceLanguage === "hi-IN"
                  ? "bg-brand-red text-white border-brand-red"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              {t.voiceHindiOption}
            </button>
            <button
              type="button"
              onClick={() => onChangeSettings({ ...settings, voiceLanguage: "en-IN" })}
              className={`min-h-[44px] rounded-xl font-bold text-sm border transition ${
                settings.voiceLanguage === "en-IN"
                  ? "bg-brand-slate text-white border-brand-slate"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              {t.voiceEnglishOption}
            </button>
          </div>
        </div>
      </section>

      {/* COMPANY BRANDING & DEFAULT SIGNATORIES */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <Building2 className="w-4 h-4 text-brand-red" />
          <span>{t.companySectionTitle}</span>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">{t.companyNameLabel}</label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => onChangeSettings({ ...settings, companyName: e.target.value })}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-[15px] font-bold text-brand-red focus:border-brand-red outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">{t.companySubtitleLabel}</label>
            <input
              type="text"
              value={settings.companySubtitle}
              onChange={(e) => onChangeSettings({ ...settings, companySubtitle: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-[15px] focus:border-brand-red outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">{t.companyPhoneLabel}</label>
              <input
                type="tel"
                value={settings.companyPhone}
                onChange={(e) => onChangeSettings({ ...settings, companyPhone: e.target.value })}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-[15px] focus:border-brand-red outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">{t.chequePayeeLabel}</label>
              <input
                type="text"
                value={settings.defaultChequePayeeName}
                onChange={(e) =>
                  onChangeSettings({ ...settings, defaultChequePayeeName: e.target.value })
                }
                className="w-full min-h-[44px] rounded-xl border border-amber-300 bg-amber-50/60 px-3.5 text-[15px] font-bold text-amber-950 focus:border-amber-600 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">{t.clientSignatureLabel}</label>
              <input
                type="text"
                value={settings.defaultClientSignatureLabel}
                onChange={(e) =>
                  onChangeSettings({ ...settings, defaultClientSignatureLabel: e.target.value })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-semibold focus:border-brand-red outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">
                {t.authorizedSignatoryLabel}
              </label>
              <input
                type="text"
                value={settings.defaultSignatoryLabel}
                onChange={(e) =>
                  onChangeSettings({ ...settings, defaultSignatoryLabel: e.target.value })
                }
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-semibold focus:border-brand-red outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">{t.companyAddressLabel}</label>
            <textarea
              rows={2}
              value={settings.companyAddress}
              onChange={(e) => onChangeSettings({ ...settings, companyAddress: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-[15px] focus:border-brand-red outline-none"
            />
          </div>
        </div>
      </section>

      {/* DEFAULTS: GST & PREFIXES */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="text-sm font-extrabold text-slate-900">{t.defaultsSectionTitle}</div>
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-600">{t.gstRateLabel}</div>
          <div className="flex flex-wrap gap-2">
            {GST_RATE_PRESETS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onChangeSettings({ ...settings, defaultGstRate: rate })}
                className={`min-w-[58px] min-h-[40px] px-3 rounded-lg font-extrabold text-sm border tabular-nums-lining ${
                  settings.defaultGstRate === rate
                    ? "bg-brand-slate text-white border-brand-slate"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">{t.docPrefixQuoteLabel}</label>
            <input
              type="text"
              value={settings.docPrefixQuotation}
              onChange={(e) =>
                onChangeSettings({ ...settings, docPrefixQuotation: e.target.value })
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-brand-red outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">{t.docPrefixBillLabel}</label>
            <input
              type="text"
              value={settings.docPrefixBill}
              onChange={(e) => onChangeSettings({ ...settings, docPrefixBill: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-bold focus:border-brand-red outline-none"
            />
          </div>
        </div>
      </section>

      {/* EDITABLE UNITS CRUD */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Ruler className="w-4 h-4 text-brand-red" />
            <span>
              {t.unitsSectionTitle} ({settings.units.length})
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onChangeSettings({ ...settings, units: DEFAULT_UNITS });
              onToast({ message: t.settingsSavedToast });
            }}
            className="text-xs font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetUnitsDefaultsBtn}</span>
          </button>
        </div>

        <p className="text-xs text-slate-500">{t.unitsHint}</p>

        <form onSubmit={handleAddUnit} className="flex gap-2">
          <input
            type="text"
            placeholder={t.unitInputPlaceholder}
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
          />
          <button
            type="submit"
            disabled={!newUnit.trim()}
            className="min-h-[44px] px-4 rounded-xl bg-brand-slate text-white font-bold text-sm disabled:opacity-40"
          >
            + {t.addBtn}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {settings.units.map((unit, idx) =>
            editingUnitIdx === idx ? (
              <div
                key={`edit-${idx}`}
                className="inline-flex items-center gap-1 bg-slate-100 rounded-xl p-1 border border-slate-300"
              >
                <input
                  type="text"
                  value={editingUnitVal}
                  onChange={(e) => setEditingUnitVal(e.target.value)}
                  className="w-24 px-2 py-1 text-xs font-bold rounded-lg bg-white border border-slate-300 outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => handleSaveEditUnit(idx)}
                  className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center"
                  aria-label={t.saveChangesBtn}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUnitIdx(null)}
                  className="w-7 h-7 rounded-lg bg-slate-300 text-slate-700 flex items-center justify-center"
                  aria-label={t.cancelBtn}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div
                key={unit}
                className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-1 py-1 text-xs font-bold text-slate-800"
              >
                <span>{unit}</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUnitIdx(idx);
                    setEditingUnitVal(unit);
                  }}
                  className="w-6 h-6 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200 flex items-center justify-center"
                  aria-label={t.editBtn}
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete({ kind: "unit", unit })}
                  className="w-6 h-6 rounded-md text-slate-400 hover:text-brand-red hover:bg-red-50 flex items-center justify-center"
                  aria-label={t.deleteBtn}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )
          )}
        </div>
      </section>

      {/* PRESETS CRUD (ADD, EDIT, DELETE) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <ListChecks className="w-4 h-4 text-brand-red" />
            <span>
              {t.presetsSectionTitle} ({settings.presets.length})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onChangeSettings({ ...settings, presets: DEFAULT_PRESETS });
                onToast({ message: t.settingsSavedToast });
              }}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetPresetsDefaultsBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetPresetForm();
                setPresetFormOpen(true);
              }}
              className="min-h-[38px] px-3 rounded-xl bg-brand-red text-white font-bold text-xs inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addBtn}</span>
            </button>
          </div>
        </div>

        {presetFormOpen && (
          <form
            onSubmit={handleSavePreset}
            className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5"
          >
            <div className="text-xs font-extrabold text-slate-700">
              {editingPresetId ? t.editPresetTitle : t.addPresetBtn}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder={t.presetNameEnLabel}
                value={pLabelEn}
                onChange={(e) => setPLabelEn(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
              <input
                type="text"
                placeholder={t.presetNameHiLabel}
                value={pLabelHi}
                onChange={(e) => setPLabelHi(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder={t.presetDescPdfLabel}
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={pSection}
                onChange={(e) => setPSection(e.target.value as ItemSection)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
              >
                <option value="labour">{t.labourSubtotalLabel}</option>
                <option value="material">{t.materialSubtotalLabel}</option>
              </select>
              <select
                value={pMode}
                onChange={(e) => setPMode(e.target.value as ItemMode)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
              >
                <option value="calculated">{t.calculatedMode}</option>
                <option value="lump_sum">{t.lumpSumMode}</option>
              </select>
              {pMode === "calculated" ? (
                <input
                  type="text"
                  list="settings-preset-units"
                  value={pUnit}
                  onChange={(e) => setPUnit(e.target.value)}
                  placeholder={t.unitPlaceholder}
                  className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold"
                />
              ) : (
                <input
                  type="number"
                  placeholder={t.presetAmountLabel}
                  value={pAmount}
                  onChange={(e) => setPAmount(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                />
              )}
              <datalist id="settings-preset-units">
                {settings.units.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>
            {pMode === "calculated" && (
              <input
                type="number"
                placeholder={t.presetRateLabel}
                value={pRate}
                onChange={(e) => setPRate(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={resetPresetForm}
                className="px-3 py-2 text-xs font-bold text-slate-600"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand-slate text-white text-xs font-bold"
              >
                {editingPresetId ? t.saveChangesBtn : t.addPresetBtn}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
          {settings.presets.map((preset) => (
            <div key={preset.id} className="py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-800 truncate">
                  {settings.language === "hi" ? preset.labelHi : preset.labelEn}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  PDF: {preset.description} •{" "}
                  {preset.mode === "lump_sum"
                    ? `Lump Sum ₹${preset.defaultAmount ?? 0}`
                    : `${preset.unit} @ ₹${preset.defaultRate ?? 0}`}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditPreset(preset)}
                  className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center"
                  aria-label={t.editBtn}
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete({ kind: "preset", preset })}
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-brand-red hover:bg-red-50 flex items-center justify-center"
                  aria-label={t.deleteBtn}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DICTIONARY CRUD (ADD, EDIT, DELETE) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <BookA className="w-4 h-4 text-brand-red" />
            <span>
              {t.dictionarySectionTitle} ({settings.dictionary.length})
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onChangeSettings({ ...settings, dictionary: DEFAULT_DICTIONARY_RULES });
              onToast({ message: t.settingsSavedToast });
            }}
            className="text-xs font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetDictDefaultsBtn}</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">{t.dictionaryHint}</p>

        <form onSubmit={handleAddDictRule} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
          <input
            type="text"
            placeholder={t.dictPatternPlaceholder}
            value={newPattern}
            onChange={(e) => setNewPattern(e.target.value)}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
          />
          <input
            type="text"
            placeholder={t.dictReplacementPlaceholder}
            value={newReplacement}
            onChange={(e) => setNewReplacement(e.target.value)}
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
          />
          <button
            type="submit"
            disabled={!newPattern.trim() || !newReplacement.trim()}
            className="min-h-[44px] px-4 rounded-xl bg-brand-slate text-white font-bold text-sm disabled:opacity-40"
          >
            {t.addDictRuleBtn}
          </button>
        </form>

        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
          {settings.dictionary.map((rule) =>
            editingDictId === rule.id ? (
              <div key={rule.id} className="py-2 flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  value={editDictPattern}
                  onChange={(e) => setEditDictPattern(e.target.value)}
                  className="flex-1 min-w-[100px] min-h-[34px] rounded-lg border border-slate-300 px-2 text-xs font-mono"
                />
                <span className="text-slate-400">→</span>
                <input
                  type="text"
                  value={editDictReplacement}
                  onChange={(e) => setEditDictReplacement(e.target.value)}
                  className="flex-1 min-w-[120px] min-h-[34px] rounded-lg border border-slate-300 px-2 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => handleSaveEditDict(rule.id)}
                  className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center"
                  aria-label={t.saveChangesBtn}
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingDictId(null)}
                  className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center"
                  aria-label={t.cancelBtn}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div key={rule.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                    {rule.pattern}
                  </span>
                  <span className="mx-1.5 text-slate-400">→</span>
                  <span className="font-bold text-emerald-800">{rule.replacement}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDictId(rule.id);
                      setEditDictPattern(rule.pattern);
                      setEditDictReplacement(rule.replacement);
                    }}
                    className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center"
                    aria-label={t.editBtn}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete({ kind: "dict", rule })}
                    className="w-7 h-7 rounded-lg text-slate-400 hover:text-brand-red hover:bg-red-50 flex items-center justify-center"
                    aria-label={t.deleteBtn}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* BACKUP & RESTORE */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>{t.backupSectionTitle}</span>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">{t.backupHint}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportBackupJson(documents, settings);
              onToast({ message: t.backupExportedToast, tone: "success" });
            }}
            className="min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportBackupBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[46px] px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>{t.importBackupBtn}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <button
          type="button"
          onClick={onRestoreSample}
          className="w-full min-h-[42px] rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs inline-flex items-center justify-center gap-1.5"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>{t.resetDemoBtn}</span>
        </button>
      </section>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={pendingDelete !== null}
        title={dialogCopy.title}
        message={dialogCopy.msg}
        confirmLabel={t.deleteBtn}
        cancelLabel={t.cancelBtn}
        danger
        onConfirm={executeConfirmedDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
