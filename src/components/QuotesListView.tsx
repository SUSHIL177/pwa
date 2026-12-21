import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Edit3,
  FileDown,
  Copy,
  Trash2,
  MapPin,
  Calendar,
  FileText,
  Camera,
} from "lucide-react";
import type { DocumentType, QuoteDocument } from "../types";
import type { TranslationBundle } from "../i18n/translations";
import {
  computeTotals,
  formatDateDDMMYYYY,
  formatIndianCurrency,
  getEffectiveDocTitle,
} from "../utils/formatters";

interface QuotesListViewProps {
  t: TranslationBundle;
  documents: QuoteDocument[];
  onCreateNew: (type?: DocumentType) => void;
  onOpenOcrUpload: () => void;
  onEdit: (doc: QuoteDocument) => void;
  onPreview: (doc: QuoteDocument) => void;
  onDuplicate: (doc: QuoteDocument) => void;
  onRequestDelete: (doc: QuoteDocument) => void;
}

export const QuotesListView: React.FC<QuotesListViewProps> = ({
  t,
  documents,
  onCreateNew,
  onOpenOcrUpload,
  onEdit,
  onPreview,
  onDuplicate,
  onRequestDelete,
}) => {
  const [filter, setFilter] = useState<"ALL" | DocumentType>("ALL");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    let quotes = 0;
    let bills = 0;
    let totalValue = 0;
    for (const d of documents) {
      if (d.docType === "BILL") bills += 1;
      else quotes += 1;
      totalValue += computeTotals(d).grandTotal;
    }
    return { quotes, bills, totalValue };
  }, [documents]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (filter !== "ALL" && doc.docType !== filter) return false;
      if (!q) return true;
      return (
        doc.clientName.toLowerCase().includes(q) ||
        (doc.clientAddress || "").toLowerCase().includes(q) ||
        doc.location.toLowerCase().includes(q) ||
        doc.docNumber.toLowerCase().includes(q) ||
        doc.subject.toLowerCase().includes(q) ||
        getEffectiveDocTitle(doc).toLowerCase().includes(q)
      );
    });
  }, [documents, filter, query]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-2 sm:gap-3 flex-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-card">
            <div className="text-[11px] font-bold text-slate-500 uppercase truncate">
              {t.totalQuotesStat}
            </div>
            <div className="text-xl font-extrabold text-brand-slate tabular-nums-lining mt-0.5">
              {stats.quotes}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-card">
            <div className="text-[11px] font-bold text-slate-500 uppercase truncate">
              {t.totalBillsStat}
            </div>
            <div className="text-xl font-extrabold text-brand-red tabular-nums-lining mt-0.5">
              {stats.bills}
            </div>
          </div>
          <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-3 shadow-card">
            <div className="text-[11px] font-bold text-emerald-800 uppercase truncate">
              {t.totalValueStat}
            </div>
            <div className="text-base sm:text-lg font-extrabold text-emerald-900 tabular-nums-lining mt-0.5 truncate">
              ₹{formatIndianCurrency(stats.totalValue, 0)}
            </div>
          </div>
        </div>

        <div className="flex flex-row sm:flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onCreateNew("QUOTATION")}
            className="flex-1 min-h-[50px] px-5 rounded-2xl bg-brand-red hover:bg-brand-red-dark text-white font-extrabold text-sm sm:text-base shadow-md inline-flex items-center justify-center gap-2 transition active:scale-[0.98] whitespace-nowrap"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>{t.newQuoteBtn.replace(/^\+\s*/, "")}</span>
          </button>
          <button
            type="button"
            onClick={onOpenOcrUpload}
            className="flex-1 min-h-[46px] px-4 rounded-2xl bg-brand-slate hover:bg-slate-700 text-white font-bold text-xs sm:text-sm shadow-sm inline-flex items-center justify-center gap-2 transition active:scale-[0.98] whitespace-nowrap"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>{t.uploadNoteBtn}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-[15px] placeholder:text-slate-400 focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none"
          />
        </div>
        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shrink-0 self-start sm:self-auto">
          {(
            [
              { id: "ALL", label: t.allFilter },
              { id: "QUOTATION", label: t.quotationsFilter },
              { id: "BILL", label: t.billsFilter },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-bold transition min-h-[38px] ${
                filter === tab.id
                  ? "bg-brand-slate text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-brand-red flex items-center justify-center">
            <FileText className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-800">{t.noDocsTitle}</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">{t.noDocsDesc}</p>
          <button
            type="button"
            onClick={() => onCreateNew("QUOTATION")}
            className="mt-2 min-h-[48px] px-6 rounded-xl bg-brand-red text-white font-bold text-sm hover:bg-brand-red-dark transition"
          >
            {t.newQuoteBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((doc) => {
            const totals = computeTotals(doc);
            const isBill = doc.docType === "BILL";
            const badgeTitle = getEffectiveDocTitle(doc);
            const isSample = doc.id === "sample-elite-square-001";
            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-card hover:border-slate-300 transition p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide ${
                          isBill ? "bg-red-100 text-brand-red" : "bg-slate-800 text-white"
                        }`}
                      >
                        {badgeTitle}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums-lining">
                        {doc.docNumber}
                      </span>
                      {isSample && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                          {t.sampleBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-slate-500 flex items-center gap-1 tabular-nums-lining">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDateDDMMYYYY(doc.date)}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                      {doc.clientName || "Untitled Client"}
                    </h3>
                    {(doc.location || doc.clientAddress) && (
                      <p className="text-xs text-slate-600 flex items-start gap-1 mt-0.5 leading-snug">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                        <span>{doc.location || doc.clientAddress}</span>
                      </p>
                    )}
                    {doc.subject && (
                      <p className="text-[11.5px] text-slate-500 mt-1 line-clamp-1">
                        {doc.subject}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {doc.items.length} {t.itemsCountSuffix}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md ${
                          doc.includeLetterhead
                            ? "bg-red-50 text-red-800"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {doc.includeLetterhead ? t.withLetterheadBadge : t.plainPaperBadge}
                      </span>
                      {doc.includeGst && (
                        <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800">
                          {t.gstIncludedBadge} {doc.gstRate}%
                        </span>
                      )}
                    </div>
                    <div className="text-right tabular-nums-lining">
                      <div className="text-xl font-extrabold text-emerald-800 leading-none">
                        ₹{formatIndianCurrency(totals.grandTotal)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-1.5 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onEdit(doc)}
                    className="min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs flex flex-col items-center justify-center gap-0.5 transition"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span className="truncate max-w-full px-1">{t.editBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreview(doc)}
                    className="min-h-[42px] rounded-xl bg-brand-slate hover:bg-slate-900 text-white font-bold text-xs flex flex-col items-center justify-center gap-0.5 transition"
                  >
                    <FileDown className="w-4 h-4" />
                    <span className="truncate max-w-full px-1">{t.previewPdfBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(doc)}
                    className="min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex flex-col items-center justify-center gap-0.5 transition"
                  >
                    <Copy className="w-4 h-4" />
                    <span className="truncate max-w-full px-1">{t.duplicateBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(doc)}
                    className="min-h-[42px] rounded-xl bg-red-50 hover:bg-red-100 text-brand-red font-bold text-xs flex flex-col items-center justify-center gap-0.5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="truncate max-w-full px-1">{t.deleteBtn}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
