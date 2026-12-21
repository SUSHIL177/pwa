import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Camera,
  ImagePlus,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
  Plus,
  Sparkles,
  AlertCircle,
  Loader2,
  Check,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import type { DictionaryRule, LineItem, QuoteDocument, QuoteSection } from "../types";
import type { TranslationBundle } from "../i18n/translations";
import {
  createItemId,
  formatIndianCurrency,
  getDocSections,
  getEffectiveDocTitle,
  round2,
} from "../utils/formatters";
import { formatContractorText } from "../utils/textFormatter";
import {
  parseOcrTextToRows,
  recognizeImageWithTesseract,
  type OcrParsedRow,
  type OcrProgressUpdate,
} from "../utils/ocrParser";
import { LiveDecimalInput } from "./LiveDecimalInput";

interface OcrUploadModalProps {
  open: boolean;
  t: TranslationBundle;
  dictionary: DictionaryRule[];
  unitSuggestions: string[];
  /** When opened inside Editor, target is fixed to activeDoc. */
  activeDoc?: QuoteDocument;
  /** When opened from Home screen, user can pick an existing quote or "+ New Quotation Draft". */
  availableDocs?: QuoteDocument[];
  onAddItems: (items: LineItem[], targetDocId: string | "NEW") => void;
  onClose: () => void;
}

type ModalStep = "pick" | "scanning" | "review" | "error";

const ZOOM_STEPS = [1, 1.5, 2, 2.5];

export const OcrUploadModal: React.FC<OcrUploadModalProps> = ({
  open,
  t,
  dictionary,
  unitSuggestions,
  activeDoc,
  availableDocs = [],
  onAddItems,
  onClose,
}) => {
  const unitListId = useId();
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const runIdRef = useRef(0);

  const [step, setStep] = useState<ModalStep>("pick");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [enhance, setEnhance] = useState(true);
  const [progress, setProgress] = useState<OcrProgressUpdate>({ percent: 0, stage: "preprocessing" });
  const [confidence, setConfidence] = useState<number>(0);
  const [rawText, setRawText] = useState<string>("");
  const [showRawText, setShowRawText] = useState(false);
  const [rows, setRows] = useState<OcrParsedRow[]>([]);
  const [zoom, setZoom] = useState<number>(1);
  const [errorDetail, setErrorDetail] = useState<string>("");
  const [targetDocChoice, setTargetDocChoice] = useState<string>(activeDoc?.id ?? "NEW");
  const [bulkSectionId, setBulkSectionId] = useState<string>("");
  const [isDragOver, setIsDragOver] = useState(false);

  const targetSections: QuoteSection[] = useMemo(() => {
    const doc = activeDoc || availableDocs.find((d) => d.id === targetDocChoice);
    if (doc) {
      const secs = getDocSections(doc);
      if (secs.length > 0) return secs;
    }
    return [
      { id: "sec-labour", title: "Labour & Cleaning / Debris Work", theme: "slate" },
      { id: "sec-material", title: "Material & Transportation", theme: "amber" },
    ];
  }, [activeDoc, availableDocs, targetDocChoice]);

  useEffect(() => {
    if (open) {
      setTargetDocChoice(activeDoc?.id ?? "NEW");
    } else {
      runIdRef.current += 1;
      setStep("pick");
      setErrorDetail("");
      setShowRawText(false);
      setZoom(1);
    }
  }, [open, activeDoc]);

  useEffect(() => {
    if (!bulkSectionId || !targetSections.some((s) => s.id === bulkSectionId)) {
      setBulkSectionId(targetSections[0]?.id || "sec-labour");
    }
  }, [targetSections, bulkSectionId]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  if (!open) return null;

  const runScan = async (file: File, useEnhance: boolean) => {
    const currentRun = ++runIdRef.current;
    setSelectedFile(file);
    setErrorDetail("");
    setStep("scanning");
    setProgress({ percent: 5, stage: "preprocessing" });

    try {
      const result = await recognizeImageWithTesseract(file, {
        enhance: useEnhance,
        onProgress: (upd) => {
          if (runIdRef.current === currentRun) setProgress(upd);
        },
      });
      if (runIdRef.current !== currentRun) return;
      setRawText(result.text);
      setConfidence(result.confidence);
      const parsed = parseOcrTextToRows(
        result.text,
        dictionary,
        targetSections,
        targetSections[0]?.id
      );
      setRows(parsed);
      setZoom(1);
      setStep("review");
    } catch (err) {
      if (runIdRef.current !== currentRun) return;
      console.error("OCR failed:", err);
      setErrorDetail(err instanceof Error ? err.message : String(err));
      setStep("error");
    }
  };

  const handleFileSelected = (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
    void runScan(file, enhance);
  };

  const handleReparse = () => {
    const parsed = parseOcrTextToRows(rawText, dictionary, targetSections, targetSections[0]?.id);
    setRows(parsed);
  };

  const updateRow = (id: string, patch: Partial<OcrParsedRow>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const handleRowModeSwitch = (row: OcrParsedRow, nextMode: "calculated" | "lump_sum") => {
    if (row.mode === nextMode) return;
    if (nextMode === "lump_sum") {
      updateRow(row.id, {
        mode: "lump_sum",
        unit: "",
        qty: 0,
        rate: 0,
        amount: row.mode === "calculated" ? round2(row.qty * row.rate) : row.amount,
      });
    } else {
      const qty = row.qty > 0 ? row.qty : 1;
      const rate = row.rate > 0 ? row.rate : row.amount > 0 ? round2(row.amount / qty) : 0;
      updateRow(row.id, {
        mode: "calculated",
        unit: row.unit || unitSuggestions[0] || "Sq. Ft.",
        qty,
        rate,
        amount: round2(qty * rate),
      });
    }
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddBlankRow = () => {
    const secId = bulkSectionId || targetSections[0]?.id || "sec-labour";
    setRows((prev) => [
      ...prev,
      {
        id: createItemId(),
        rawLine: "",
        description: "",
        mode: "calculated",
        unit: unitSuggestions[0] || "Sq. Ft.",
        qty: 1,
        rate: 0,
        amount: 0,
        sectionId: secId,
        confidenceHint: "medium",
      },
    ]);
  };

  const handleApplySectionToAll = () => {
    if (!bulkSectionId) return;
    setRows((prev) => prev.map((r) => ({ ...r, sectionId: bulkSectionId })));
  };

  const totalBatchAmount = rows.reduce((sum, r) => {
    const rowAmt = r.mode === "lump_sum" ? r.amount : round2(r.qty * r.rate);
    return round2(sum + rowAmt);
  }, 0);

  const handleConfirmAdd = () => {
    const validRows = rows.filter(
      (r) => r.description.trim().length > 0 || r.amount > 0 || (r.qty > 0 && r.rate > 0)
    );
    if (validRows.length === 0) return;

    const lineItems: LineItem[] = validRows.map((r) => {
      const cleanDesc = formatContractorText(r.description.trim() || "Work item", dictionary);
      if (r.mode === "lump_sum") {
        return {
          id: createItemId(),
          sectionId: r.sectionId || targetSections[0]?.id || "sec-labour",
          mode: "lump_sum",
          description: cleanDesc,
          unit: "",
          qty: 0,
          rate: 0,
          amount: round2(r.amount),
          note: r.note || "",
        };
      }
      return {
        id: createItemId(),
        sectionId: r.sectionId || targetSections[0]?.id || "sec-labour",
        mode: "calculated",
        description: cleanDesc,
        unit: r.unit.trim() || "Sq. Ft.",
        qty: r.qty,
        rate: r.rate,
        amount: round2(r.qty * r.rate),
      };
    });

    onAddItems(lineItems, activeDoc ? activeDoc.id : (targetDocChoice as string | "NEW"));
    onClose();
  };

  const stageLabel =
    progress.stage === "preprocessing"
      ? t.ocrStagePreprocessing
      : progress.stage === "loading"
        ? t.ocrStageLoading
        : progress.stage === "recognizing"
          ? t.ocrStageRecognizing
          : t.ocrStageParsing;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.ocrModalTitle}
    >
      <div className="bg-[#F4F5F7] w-full max-w-4xl max-h-[96vh] sm:max-h-[92vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-brand-slate text-white px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold leading-tight truncate">
              {t.ocrModalTitle}
            </h2>
            <div className="text-[11px] font-semibold text-emerald-300 mt-0.5 truncate">
              {t.ocrFreeLocalBadge}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              runIdRef.current += 1;
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"
            aria-label={t.closeBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hidden file inputs (gallery + Android rear camera) */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {/* TIP BANNER (Always visible in pick & review) */}
          {(step === "pick" || step === "review") && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5 text-amber-950">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-[13px] font-semibold leading-snug">{t.ocrTipText}</p>
            </div>
          )}

          {/* STEP 1: PICK / CAMERA CAPTURE */}
          {step === "pick" && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              className={`bg-white rounded-3xl border-2 border-dashed p-5 sm:p-8 text-center space-y-5 transition ${
                isDragOver ? "border-brand-red bg-red-50/40" : "border-slate-300"
              }`}
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 text-brand-red flex items-center justify-center">
                <Camera className="w-8 h-8" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="min-h-[58px] px-5 rounded-2xl bg-brand-red hover:bg-brand-red-dark text-white font-extrabold text-[15px] shadow-md inline-flex items-center justify-center gap-2 transition active:scale-[0.98]"
                >
                  <Camera className="w-5 h-5" />
                  <span>{t.ocrTakePhotoBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="min-h-[58px] px-5 rounded-2xl bg-brand-slate hover:bg-slate-700 text-white font-extrabold text-[15px] shadow-md inline-flex items-center justify-center gap-2 transition active:scale-[0.98]"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span>{t.ocrChoosePhotoBtn}</span>
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enhance}
                  onChange={(e) => setEnhance(e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-red"
                />
                <span>{t.ocrEnhanceLabel}</span>
              </label>

              <p className="text-xs text-slate-500 max-w-sm mx-auto">{t.ocrDropHint}</p>
            </div>
          )}

          {/* STEP 2: SCANNING PROGRESS */}
          {step === "scanning" && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-4">
              {imageUrl && (
                <div className="max-w-xs mx-auto rounded-2xl overflow-hidden border border-slate-200 max-h-48 bg-slate-50">
                  <img
                    src={imageUrl}
                    alt="Uploaded note"
                    className="w-full h-full object-contain max-h-48"
                  />
                </div>
              )}
              <div className="flex items-center justify-center gap-2 text-brand-slate font-extrabold text-base">
                <Loader2 className="w-5 h-5 animate-spin text-brand-red" />
                <span>{t.ocrScanningTitle}</span>
              </div>
              <div className="max-w-sm mx-auto space-y-1.5">
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-brand-red transition-all duration-200"
                    style={{ width: `${Math.max(5, progress.percent)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span className="truncate pr-2">{stageLabel}</span>
                  <span className="tabular-nums-lining shrink-0">{progress.percent}%</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: ERROR STATE */}
          {step === "error" && (
            <div className="bg-white rounded-3xl border border-red-200 p-6 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-brand-red flex items-center justify-center">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">{t.ocrErrorTitle}</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">{t.ocrErrorMsg}</p>
              {errorDetail && (
                <p className="text-[11px] font-mono text-red-700 bg-red-50 border border-red-100 rounded-xl p-2 max-w-md mx-auto break-words">
                  {errorDetail}
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {selectedFile && (
                  <button
                    type="button"
                    onClick={() => void runScan(selectedFile, false)}
                    className="min-h-[44px] px-4 rounded-xl bg-brand-slate text-white font-bold text-sm"
                  >
                    {t.ocrRescanRawBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStep("pick")}
                  className="min-h-[44px] px-4 rounded-xl bg-brand-red text-white font-bold text-sm"
                >
                  {t.ocrRetryBtn}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PREVIEW & EDITABLE REVIEW TABLE */}
          {step === "review" && (
            <div className="space-y-4">
              {/* Zoomable / Scrollable Image Preview on Top */}
              {imageUrl && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-extrabold text-slate-800 truncate">
                        {t.ocrImagePreviewTitle}
                      </span>
                      {confidence > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums-lining shrink-0 ${
                            confidence >= 70
                              ? "bg-emerald-100 text-emerald-800"
                              : confidence >= 45
                                ? "bg-amber-100 text-amber-900"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {t.ocrConfidenceLabel}: {confidence}%
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const idx = ZOOM_STEPS.indexOf(zoom);
                          setZoom(ZOOM_STEPS[Math.max(0, idx - 1)]);
                        }}
                        disabled={zoom <= ZOOM_STEPS[0]}
                        className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center"
                        aria-label="Zoom out"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoom(1)}
                        className="px-2 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-bold tabular-nums-lining"
                      >
                        {zoom === 1 ? t.ocrZoomFit : `${Math.round(zoom * 100)}%`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const idx = ZOOM_STEPS.indexOf(zoom);
                          setZoom(ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, idx + 1)]);
                        }}
                        disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                        className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center"
                        aria-label="Zoom in"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                      {selectedFile && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextEnh = !enhance;
                            setEnhance(nextEnh);
                            void runScan(selectedFile, nextEnh);
                          }}
                          className="ml-1 px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-bold inline-flex items-center gap-1"
                          title={enhance ? t.ocrRescanRawBtn : t.ocrRescanEnhancedBtn}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">
                            {enhance ? t.ocrRescanRawBtn : t.ocrRescanEnhancedBtn}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-56 sm:max-h-72 overflow-auto bg-slate-900/5 p-2">
                    <div
                      className="mx-auto transition-all"
                      style={{
                        width: zoom === 1 ? "100%" : `${Math.round(zoom * 100)}%`,
                        minWidth: zoom === 1 ? undefined : `${Math.round(zoom * 360)}px`,
                      }}
                    >
                      <img
                        src={imageUrl}
                        alt="Uploaded note preview"
                        className="w-full h-auto rounded-lg object-contain bg-white shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Collapsible Raw OCR Text Editor */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowRawText((v) => !v)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-extrabold text-slate-700 hover:bg-slate-50"
                >
                  <span>{t.ocrRawTextToggle}</span>
                  {showRawText ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showRawText && (
                  <div className="p-3 border-t border-slate-100 space-y-2">
                    <textarea
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      rows={5}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-mono leading-relaxed focus:bg-white focus:border-brand-red outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleReparse}
                        className="px-3.5 min-h-[38px] rounded-xl bg-brand-slate text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.ocrReparseBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Target Document picker (when opened from Home screen) */}
              {!activeDoc && (
                <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center gap-2">
                  <label className="text-xs font-extrabold text-slate-700 shrink-0">
                    {t.ocrTargetDocLabel}
                  </label>
                  <select
                    value={targetDocChoice}
                    onChange={(e) => setTargetDocChoice(e.target.value)}
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold text-slate-900 outline-none focus:border-brand-red"
                  >
                    <option value="NEW">{t.ocrTargetNewDocOption}</option>
                    {availableDocs.map((d) => (
                      <option key={d.id} value={d.id}>
                        {getEffectiveDocTitle(d)} — {d.clientName || d.docNumber} ({d.docNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Review Section Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {t.ocrReviewTitle} ({rows.length})
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500">{t.ocrVerifyHint}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-2 py-1">
                    <span className="text-[10px] font-bold text-slate-500 hidden sm:inline">
                      {t.ocrAssignAllLabel}
                    </span>
                    <select
                      value={bulkSectionId}
                      onChange={(e) => setBulkSectionId(e.target.value)}
                      className="text-xs font-bold text-slate-800 bg-transparent outline-none max-w-[140px]"
                    >
                      {targetSections.map((sec) => (
                        <option key={sec.id} value={sec.id}>
                          {sec.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleApplySectionToAll}
                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-800"
                    >
                      {t.ocrApplyAllBtn}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddBlankRow}
                    className="px-3 min-h-[38px] rounded-xl bg-white border border-slate-300 hover:border-brand-red text-xs font-extrabold text-slate-800 inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.ocrAddBlankRowBtn.replace(/^\+\s*/, "")}</span>
                  </button>
                </div>
              </div>

              {/* Editable Review Table / Responsive Cards */}
              {rows.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-6 text-center space-y-2">
                  <p className="text-sm font-extrabold text-slate-800">{t.ocrNoRowsTitle}</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">{t.ocrNoRowsDesc}</p>
                  <button
                    type="button"
                    onClick={handleAddBlankRow}
                    className="mt-1 min-h-[42px] px-4 rounded-xl bg-brand-red text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.ocrAddBlankRowBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <datalist id={unitListId}>
                    {unitSuggestions.map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>

                  {rows.map((row, idx) => {
                    const liveAmt =
                      row.mode === "lump_sum" ? row.amount : round2(row.qty * row.rate);
                    return (
                      <div
                        key={row.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-card p-3 space-y-2.5"
                      >
                        {/* Top row: index + mode toggle + confidence badge + live amt + delete */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded-md bg-brand-slate text-white font-bold text-[11px] tabular-nums-lining">
                              {idx + 1}
                            </span>
                            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                              <button
                                type="button"
                                onClick={() => handleRowModeSwitch(row, "calculated")}
                                className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
                                  row.mode === "calculated"
                                    ? "bg-white text-slate-900 shadow-sm"
                                    : "text-slate-500"
                                }`}
                              >
                                {t.calculatedMode}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRowModeSwitch(row, "lump_sum")}
                                className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
                                  row.mode === "lump_sum"
                                    ? "bg-white text-brand-red shadow-sm"
                                    : "text-slate-500"
                                }`}
                              >
                                {t.lumpSumMode}
                              </button>
                            </div>
                            {row.confidenceHint === "low" && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                                {t.ocrRowLowConfidence}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-emerald-800 tabular-nums-lining">
                              ₹{formatIndianCurrency(liveAmt)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(row.id)}
                              className="w-8 h-8 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-brand-red flex items-center justify-center"
                              aria-label={t.deleteBtn}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Description + Clean button */}
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={row.description}
                            placeholder={t.descriptionPlaceholder}
                            onChange={(e) => updateRow(row.id, { description: e.target.value })}
                            className="flex-1 min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-brand-red outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateRow(row.id, {
                                description: formatContractorText(row.description, dictionary),
                              })
                            }
                            className="px-2.5 min-h-[42px] rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 shrink-0 flex items-center gap-1 text-xs font-bold"
                            title={t.cleanFormatBtn}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Section + Numeric inputs */}
                        <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
                          <div className="col-span-2 sm:col-span-4 space-y-0.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase block">
                              {t.sectionSelectLabel}
                            </label>
                            <select
                              value={row.sectionId}
                              onChange={(e) => updateRow(row.id, { sectionId: e.target.value })}
                              className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-xs font-bold text-slate-800 outline-none focus:border-brand-red"
                            >
                              {targetSections.map((sec) => (
                                <option key={sec.id} value={sec.id}>
                                  {sec.title}
                                </option>
                              ))}
                            </select>
                          </div>

                          {row.mode === "calculated" ? (
                            <>
                              <div className="col-span-1 sm:col-span-2 space-y-0.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase block">
                                  {t.unitLabel}
                                </label>
                                <input
                                  type="text"
                                  list={unitListId}
                                  value={row.unit}
                                  placeholder={t.unitPlaceholder}
                                  onChange={(e) => updateRow(row.id, { unit: e.target.value })}
                                  className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-brand-red"
                                />
                              </div>
                              <div className="col-span-1 sm:col-span-2 space-y-0.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase block">
                                  {t.qtyLabel}
                                </label>
                                <LiveDecimalInput
                                  value={row.qty}
                                  placeholder="0"
                                  ariaLabel={t.qtyLabel}
                                  onNumericChange={(qty) =>
                                    updateRow(row.id, { qty, amount: round2(qty * row.rate) })
                                  }
                                  className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-bold text-right tabular-nums-lining outline-none focus:border-brand-red"
                                />
                              </div>
                              <div className="col-span-1 sm:col-span-2 space-y-0.5">
                                <label className="text-[10px] font-bold text-slate-500 uppercase block">
                                  {t.rateLabel}
                                </label>
                                <LiveDecimalInput
                                  value={row.rate}
                                  placeholder="0"
                                  ariaLabel={t.rateLabel}
                                  onNumericChange={(rate) =>
                                    updateRow(row.id, { rate, amount: round2(row.qty * rate) })
                                  }
                                  className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-bold text-right tabular-nums-lining outline-none focus:border-brand-red"
                                />
                              </div>
                              <div className="col-span-1 sm:col-span-2 space-y-0.5">
                                <label className="text-[10px] font-bold text-emerald-700 uppercase block">
                                  {t.amountLabel}
                                </label>
                                <div className="w-full min-h-[40px] rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 text-sm font-extrabold text-right tabular-nums-lining text-emerald-900 flex items-center justify-end">
                                  {formatIndianCurrency(liveAmt)}
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="col-span-2 sm:col-span-8 space-y-0.5">
                              <label className="text-[10px] font-bold text-emerald-700 uppercase block">
                                {t.amountLabel} ({t.lumpSumMode})
                              </label>
                              <LiveDecimalInput
                                value={row.amount}
                                placeholder="0.00"
                                ariaLabel={t.amountLabel}
                                onNumericChange={(amount) =>
                                  updateRow(row.id, {
                                    unit: "",
                                    qty: 0,
                                    rate: 0,
                                    amount: round2(amount),
                                  })
                                }
                                className="w-full min-h-[40px] rounded-xl border border-emerald-300 bg-emerald-50/50 px-3 text-sm font-extrabold text-right tabular-nums-lining text-emerald-900 outline-none focus:border-emerald-600"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        {step === "review" && (
          <div className="bg-white border-t border-slate-200 px-3.5 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <button
                type="button"
                onClick={() => setStep("pick")}
                className="px-3 min-h-[42px] rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t.ocrScanAnotherBtn}
              </button>
              <div className="text-right sm:text-left tabular-nums-lining">
                <div className="text-[10px] font-bold text-slate-500 uppercase">
                  {rows.length} {t.itemsCountSuffix}
                </div>
                <div className="text-base font-extrabold text-emerald-900">
                  ₹{formatIndianCurrency(totalBatchAmount)}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 min-h-[46px] rounded-xl border border-slate-300 text-slate-700 font-bold text-sm"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                disabled={rows.length === 0}
                onClick={handleConfirmAdd}
                className="flex-[2] sm:flex-none px-5 min-h-[46px] rounded-xl bg-brand-red hover:bg-brand-red-dark disabled:opacity-40 text-white font-extrabold text-sm shadow-md inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>
                  {t.ocrAddToQuoteBtn} ({rows.length})
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
