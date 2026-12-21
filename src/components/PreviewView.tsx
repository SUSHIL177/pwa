import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FileDown,
  Share2,
  Printer,
  Edit3,
  AlertTriangle,
  Loader2,
  ZoomIn,
  ZoomOut,
  FileCheck2,
} from "lucide-react";
import type { AppSettings, QuoteDocument } from "../types";
import type { TranslationBundle } from "../i18n/translations";
import { buildPdfFilename, getDocSections, getEffectiveDocTitle } from "../utils/formatters";
import { ensureEnglishForPdf, hasDevanagari } from "../utils/textFormatter";
import { downloadPdf, printDocument, sharePdfOnWhatsApp } from "../utils/pdfExport";
import { PdfDocument } from "./PdfDocument";

interface PreviewViewProps {
  t: TranslationBundle;
  doc: QuoteDocument;
  settings: AppSettings;
  onUpdateDoc: (updated: QuoteDocument) => void;
  onEdit: () => void;
  onToast: (opts: {
    message: string;
    detail?: string;
    tone?: "success" | "info" | "warning" | "error";
  }) => void;
}

export const PreviewView: React.FC<PreviewViewProps> = ({
  t,
  doc,
  settings,
  onUpdateDoc,
  onEdit,
  onToast,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfCaptureRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [fitMode, setFitMode] = useState(true);
  const [busyAction, setBusyAction] = useState<"pdf" | "share" | null>(null);

  const filename = buildPdfFilename(doc);
  const sections = getDocSections(doc);

  const hasHindiText = useMemo(() => {
    const fields = [
      doc.customDocTitle ?? "",
      doc.infoBoxLabel ?? "",
      doc.companyName ?? "",
      doc.companySubtitle ?? "",
      doc.companyAddress ?? "",
      doc.clientName,
      doc.clientAddress ?? "",
      doc.location,
      doc.subject,
      doc.chequePayeeName,
      doc.paymentNoteText ?? "",
      doc.amountInWordsOverride ?? "",
      doc.clientSignatureLabel ?? "",
      doc.authorizedSignatoryLabel ?? "",
      ...sections.map((s) => s.title),
      ...(doc.noteItems || []).map((n) => n.text),
      ...doc.items.flatMap((i) => [i.description, i.unit, i.note ?? ""]),
    ];
    return fields.some((f) => hasDevanagari(f));
  }, [doc, sections]);

  useEffect(() => {
    const updateScale = () => {
      if (!fitMode || !containerRef.current) return;
      const available = containerRef.current.clientWidth - 16;
      const next = Math.min(1, Math.max(0.32, available / 794));
      setScale(next);
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [fitMode]);

  const handleAutoConvertHindi = () => {
    const dict = settings.dictionary;
    const cleaned: QuoteDocument = {
      ...doc,
      customDocTitle: ensureEnglishForPdf(doc.customDocTitle ?? "", dict),
      infoBoxLabel: ensureEnglishForPdf(doc.infoBoxLabel ?? "", dict),
      companyName: doc.companyName ? ensureEnglishForPdf(doc.companyName, dict, true) : doc.companyName,
      companySubtitle: doc.companySubtitle ? ensureEnglishForPdf(doc.companySubtitle, dict) : doc.companySubtitle,
      companyAddress: doc.companyAddress ? ensureEnglishForPdf(doc.companyAddress, dict) : doc.companyAddress,
      clientName: ensureEnglishForPdf(doc.clientName, dict, true),
      clientAddress: ensureEnglishForPdf(doc.clientAddress ?? "", dict),
      location: ensureEnglishForPdf(doc.location, dict),
      subject: ensureEnglishForPdf(doc.subject, dict),
      chequePayeeName: ensureEnglishForPdf(doc.chequePayeeName, dict, true),
      paymentNoteText: ensureEnglishForPdf(doc.paymentNoteText ?? "", dict),
      amountInWordsOverride: ensureEnglishForPdf(doc.amountInWordsOverride ?? "", dict),
      clientSignatureLabel: ensureEnglishForPdf(doc.clientSignatureLabel ?? "", dict),
      authorizedSignatoryLabel: ensureEnglishForPdf(doc.authorizedSignatoryLabel ?? "", dict),
      sections: sections.map((s) => ({ ...s, title: ensureEnglishForPdf(s.title, dict) })),
      noteItems: (doc.noteItems || []).map((n) => ({
        ...n,
        text: ensureEnglishForPdf(n.text, dict),
      })),
      items: doc.items.map((item) => ({
        ...item,
        description: ensureEnglishForPdf(item.description, dict),
        unit: ensureEnglishForPdf(item.unit, dict),
        note: item.note ? ensureEnglishForPdf(item.note, dict) : "",
      })),
    };
    onUpdateDoc(cleaned);
    onToast({ message: t.formattedToast, tone: "success" });
  };

  const handleSavePdf = async () => {
    if (!pdfCaptureRef.current) return;
    setBusyAction("pdf");
    try {
      const result = await downloadPdf(pdfCaptureRef.current, doc);
      onToast({ message: t.pdfSavedToast, detail: result.filename, tone: "success" });
    } catch {
      onToast({ message: t.pdfErrorToast, tone: "error" });
    } finally {
      setBusyAction(null);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!pdfCaptureRef.current) return;
    setBusyAction("share");
    try {
      const status = await sharePdfOnWhatsApp(
        pdfCaptureRef.current,
        doc,
        (doc.companyName ?? settings.companyName) || "SARANG ENTERPRISES"
      );
      if (status === "shared") {
        onToast({ message: t.pdfSharedToast, detail: filename, tone: "success" });
      } else if (status === "fallback") {
        onToast({ message: t.pdfFallbackToast, detail: filename, tone: "info" });
      }
    } catch {
      onToast({ message: t.pdfErrorToast, tone: "error" });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-3.5">
      <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{t.previewTitle}</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 break-all">
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                {t.pdfFilenameLabel}: <strong className="text-slate-800">{filename}</strong>
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm inline-flex items-center gap-1.5"
          >
            <Edit3 className="w-4 h-4" />
            <span>{t.editThisDocBtn}</span>
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium text-amber-900 leading-snug">
          {t.pdfEnglishBanner}
        </div>

        {hasHindiText && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2 text-red-900 text-xs leading-snug">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-brand-red" />
              <div>
                <div className="font-bold">{t.devanagariWarnTitle}</div>
                <div className="mt-0.5">{t.devanagariWarnBody}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAutoConvertHindi}
              className="min-h-[38px] px-3 rounded-lg bg-brand-red text-white font-bold text-xs shrink-0 hover:bg-brand-red-dark"
            >
              {t.autoFixEnglishBtn}
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const nextType = doc.docType === "QUOTATION" ? "BILL" : "QUOTATION";
              onUpdateDoc({
                ...doc,
                docType: nextType,
                customDocTitle: nextType,
              });
            }}
            className="px-3 py-1.5 rounded-full text-xs font-bold border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800"
          >
            {getEffectiveDocTitle(doc)}
          </button>
          <button
            type="button"
            onClick={() => onUpdateDoc({ ...doc, includeLetterhead: !doc.includeLetterhead })}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
              doc.includeLetterhead
                ? "bg-red-50 text-brand-red border-red-300"
                : "bg-slate-100 text-slate-600 border-slate-300"
            }`}
          >
            {doc.includeLetterhead ? t.letterheadOn : t.letterheadOff}
          </button>
          <button
            type="button"
            onClick={() => onUpdateDoc({ ...doc, includeGst: !doc.includeGst })}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
              doc.includeGst
                ? "bg-sky-50 text-sky-800 border-sky-300"
                : "bg-emerald-50 text-emerald-800 border-emerald-300"
            }`}
          >
            {doc.includeGst ? `${t.gstIncludedBadge} ${doc.gstRate}%` : t.gstOff}
          </button>
          <button
            type="button"
            onClick={() => onUpdateDoc({ ...doc, includePaymentNote: !doc.includePaymentNote })}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
              doc.includePaymentNote
                ? "bg-amber-50 text-amber-900 border-amber-300"
                : "bg-slate-100 text-slate-600 border-slate-300"
            }`}
          >
            {doc.includePaymentNote ? t.paymentNoteOn : t.paymentNoteOff}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleSavePdf}
            className="min-h-[50px] px-4 rounded-xl bg-brand-red hover:bg-brand-red-dark disabled:opacity-60 text-white font-extrabold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition"
          >
            {busyAction === "pdf" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t.pdfGenerating}</span>
              </>
            ) : (
              <>
                <FileDown className="w-5 h-5" />
                <span>{t.saveBtn} PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleShareWhatsApp}
            className="min-h-[50px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-extrabold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition"
          >
            {busyAction === "share" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t.pdfGenerating}</span>
              </>
            ) : (
              <>
                <Share2 className="w-5 h-5" />
                <span>{t.shareWhatsappBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={printDocument}
            className="min-h-[50px] px-4 rounded-xl bg-brand-slate hover:bg-slate-900 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Printer className="w-5 h-5" />
            <span>{t.printBtn}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500">
          <span>{t.pdfBlankFooterNote}</span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFitMode(true)}
              className={`px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 ${
                fitMode
                  ? "bg-slate-800 text-white border-slate-800"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
              {t.zoomFit}
            </button>
            <button
              type="button"
              onClick={() => {
                setFitMode(false);
                setScale(1);
              }}
              className={`px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 ${
                !fitMode
                  ? "bg-slate-800 text-white border-slate-800"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              {t.zoomFull}
            </button>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="print-only-container bg-slate-200/80 rounded-2xl p-2 sm:p-4 overflow-x-auto border border-slate-300 flex justify-center"
      >
        <div
          className="print-reset-box"
          style={{
            width: `${Math.round(794 * scale)}px`,
            minHeight: `${Math.round(1116 * scale)}px`,
            position: "relative",
          }}
        >
          <div
            className="print-reset-scale shadow-sheet"
            style={{
              width: "794px",
              transformOrigin: "top left",
              transform: `scale(${scale})`,
            }}
          >
            <PdfDocument doc={doc} settings={settings} id="sarang-pdf-preview-sheet" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="no-print"
        style={{
          position: "fixed",
          left: "-12000px",
          top: 0,
          width: "794px",
          zIndex: -1,
          pointerEvents: "none",
          background: "#FFFFFF",
        }}
      >
        <PdfDocument ref={pdfCaptureRef} doc={doc} settings={settings} id="sarang-pdf-export-node" />
      </div>
    </div>
  );
};
