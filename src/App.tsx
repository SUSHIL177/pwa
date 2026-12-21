import React, { useCallback, useEffect, useRef, useState } from "react";
import type {
  AppLanguage,
  AppSettings,
  AppView,
  DocumentType,
  LineItem,
  QuoteDocument,
  ToastState,
  VoiceLanguage,
} from "./types";
import {
  DEFAULT_SETTINGS,
  SAMPLE_DOCUMENT,
  createEmptyDocument,
} from "./data/defaults";
import { TRANSLATIONS } from "./i18n/translations";
import {
  loadDocuments,
  loadSettings,
  saveDocuments,
  saveSettings,
} from "./utils/storage";
import { createItemId, createNoteId, createSectionId } from "./utils/formatters";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { QuotesListView } from "./components/QuotesListView";
import { EditorView } from "./components/EditorView";
import { PreviewView } from "./components/PreviewView";
import { HelpGuideView } from "./components/HelpGuideView";
import { SettingsView } from "./components/SettingsView";
import { Toast } from "./components/Toast";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { OcrUploadModal } from "./components/OcrUploadModal";

export const App: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [documents, setDocuments] = useState<QuoteDocument[]>([]);
  const [activeView, setActiveView] = useState<AppView>("list");
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [updateReady, setUpdateReady] = useState(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuoteDocument | null>(null);
  const [homeOcrOpen, setHomeOcrOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[settings.language];

  const showToast = useCallback(
    (opts: {
      message: string;
      detail?: string;
      tone?: "success" | "info" | "warning" | "error";
      undoLabel?: string;
      onUndo?: () => void;
    }) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      const id = `toast-${Date.now()}`;
      setToast({
        id,
        message: opts.message,
        detail: opts.detail,
        tone: opts.tone ?? "success",
        undoLabel: opts.onUndo ? opts.undoLabel ?? t.undoBtn : undefined,
        onUndo: opts.onUndo,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur));
      }, opts.onUndo ? 6500 : 3500);
    },
    [t.undoBtn]
  );

  // Initial load from IndexedDB + localStorage
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [loadedSettings, loadedDocs] = await Promise.all([
        loadSettings(),
        loadDocuments(),
      ]);
      if (!mounted) return;
      setSettings(loadedSettings);
      setDocuments(loadedDocs);
      if (loadedDocs.length > 0) {
        setActiveDocId(loadedDocs[0].id);
      }
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // Service worker update detection
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return;
      setSwRegistration(reg);
      if (reg.waiting) setUpdateReady(true);
      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            setUpdateReady(true);
          }
        });
      });
    });
  }, []);

  const handleApplyUpdate = () => {
    if (swRegistration?.waiting) {
      swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
      window.location.reload();
    } else {
      window.location.reload();
    }
  };

  const persistSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    void saveSettings(next);
  }, []);

  const persistDocuments = useCallback((next: QuoteDocument[]) => {
    setDocuments(next);
    void saveDocuments(next);
  }, []);

  const handleLanguageChange = (language: AppLanguage) => {
    persistSettings({ ...settings, language });
  };

  const handleVoiceLanguageChange = (voiceLanguage: VoiceLanguage) => {
    persistSettings({ ...settings, voiceLanguage });
  };

  const nextDocNumber = (type: DocumentType, s: AppSettings) => {
    const year = new Date().getFullYear();
    if (type === "BILL") {
      return {
        number: `${s.docPrefixBill}/${year}/${String(s.nextBillNum).padStart(3, "0")}`,
        updatedSettings: { ...s, nextBillNum: s.nextBillNum + 1 },
      };
    }
    return {
      number: `${s.docPrefixQuotation}/${year}/${String(s.nextQuotationNum).padStart(3, "0")}`,
      updatedSettings: { ...s, nextQuotationNum: s.nextQuotationNum + 1 },
    };
  };

  const handleCreateNew = (type: DocumentType = "QUOTATION") => {
    const base = createEmptyDocument(settings);
    const { number, updatedSettings } = nextDocNumber(type, settings);
    const fresh: QuoteDocument = {
      ...base,
      docType: type,
      customDocTitle: type,
      docNumber: number,
    };
    persistSettings(updatedSettings);
    persistDocuments([fresh, ...documents]);
    setActiveDocId(fresh.id);
    setActiveView("editor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateActiveDoc = (updated: QuoteDocument) => {
    const stamped: QuoteDocument = {
      ...updated,
      updatedAt: new Date().toISOString(),
    };
    const exists = documents.some((d) => d.id === stamped.id);
    const nextDocs = exists
      ? documents.map((d) => (d.id === stamped.id ? stamped : d))
      : [stamped, ...documents];
    persistDocuments(nextDocs);
  };

  const handleDuplicateDoc = (doc: QuoteDocument) => {
    const { number, updatedSettings } = nextDocNumber(doc.docType, settings);
    const now = new Date().toISOString();
    const sectionIdMap = new Map<string, string>();
    const clonedSections = (doc.sections || []).map((sec) => {
      const nextId = createSectionId();
      sectionIdMap.set(sec.id, nextId);
      return { ...sec, id: nextId };
    });
    const copy: QuoteDocument = {
      ...doc,
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      docNumber: number,
      date: now.slice(0, 10),
      sections: clonedSections,
      items: doc.items.map((i) => ({
        ...i,
        id: createItemId(),
        sectionId: sectionIdMap.get(i.sectionId) ?? clonedSections[0]?.id ?? i.sectionId,
      })),
      noteItems: (doc.noteItems || []).map((n) => ({ ...n, id: createNoteId() })),
      createdAt: now,
      updatedAt: now,
    };
    persistSettings(updatedSettings);
    persistDocuments([copy, ...documents]);
    setActiveDocId(copy.id);
    setActiveView("editor");
    showToast({ message: t.duplicatedToast, detail: copy.docNumber, tone: "success" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    const prevDocs = documents;
    const nextDocs = documents.filter((d) => d.id !== removed.id);
    persistDocuments(nextDocs);
    if (activeDocId === removed.id) {
      setActiveDocId(nextDocs[0]?.id ?? null);
    }
    setDeleteTarget(null);
    showToast({
      message: t.deletedDocToast,
      detail: `${removed.clientName || removed.docNumber}`,
      tone: "info",
      onUndo: () => {
        persistDocuments(prevDocs);
        setActiveDocId(removed.id);
      },
    });
  };

  const handleNavigate = (view: AppView) => {
    if ((view === "editor" || view === "preview") && !activeDocId) {
      if (documents.length > 0) {
        setActiveDocId(documents[0].id);
      } else {
        handleCreateNew("QUOTATION");
        return;
      }
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRestoreSample = () => {
    const sampleCopy: QuoteDocument = {
      ...SAMPLE_DOCUMENT,
      id: documents.some((d) => d.id === SAMPLE_DOCUMENT.id)
        ? `sample-${Date.now()}`
        : SAMPLE_DOCUMENT.id,
      updatedAt: new Date().toISOString(),
    };
    persistDocuments([sampleCopy, ...documents]);
    setActiveDocId(sampleCopy.id);
    showToast({ message: t.savedToast, detail: "Elite Square (₹1,32,150.00)", tone: "success" });
  };

  const handleAddOcrItemsFromHome = (newItems: LineItem[], targetDocId: string | "NEW") => {
    const prevDocs = documents;
    if (targetDocId === "NEW") {
      const base = createEmptyDocument(settings);
      const { number, updatedSettings } = nextDocNumber("QUOTATION", settings);
      const fresh: QuoteDocument = {
        ...base,
        docType: "QUOTATION",
        customDocTitle: "QUOTATION",
        docNumber: number,
        items: [...newItems],
      };
      persistSettings(updatedSettings);
      persistDocuments([fresh, ...documents]);
      setActiveDocId(fresh.id);
      setActiveView("editor");
      showToast({
        message: t.ocrAddedToast,
        detail: `+${newItems.length} ${t.itemsCountSuffix}`,
        tone: "success",
        onUndo: () => {
          persistDocuments(prevDocs);
          setActiveDocId(prevDocs[0]?.id ?? null);
          setActiveView("list");
        },
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const target = documents.find((d) => d.id === targetDocId);
    if (!target) return;
    const updatedDoc: QuoteDocument = {
      ...target,
      items: [...target.items, ...newItems],
      updatedAt: new Date().toISOString(),
    };
    persistDocuments(documents.map((d) => (d.id === target.id ? updatedDoc : d)));
    setActiveDocId(target.id);
    setActiveView("editor");
    showToast({
      message: t.ocrAddedToast,
      detail: `+${newItems.length} ${t.itemsCountSuffix}`,
      tone: "success",
      onUndo: () => {
        persistDocuments(prevDocs);
      },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? documents[0] ?? null;

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F5F7] gap-3">
        <div className="w-14 h-14 rounded-2xl bg-brand-red text-white font-extrabold text-xl flex items-center justify-center shadow-md">
          SE
        </div>
        <div className="text-sm font-bold text-slate-600">Loading SARANG ENTERPRISES...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
      <Header
        t={t}
        language={settings.language}
        companyName={settings.companyName}
        isOnline={isOnline}
        updateReady={updateReady}
        onLanguageChange={handleLanguageChange}
        onApplyUpdate={handleApplyUpdate}
        onGoHome={() => handleNavigate("list")}
      />

      <main className={`flex-1 ${activeView === "editor" ? "pb-6" : "pb-24"}`}>
        {activeView === "list" && (
          <QuotesListView
            t={t}
            documents={documents}
            onCreateNew={handleCreateNew}
            onOpenOcrUpload={() => setHomeOcrOpen(true)}
            onEdit={(doc) => {
              setActiveDocId(doc.id);
              setActiveView("editor");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onPreview={(doc) => {
              setActiveDocId(doc.id);
              setActiveView("preview");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onDuplicate={handleDuplicateDoc}
            onRequestDelete={(doc) => setDeleteTarget(doc)}
          />
        )}

        {activeView === "editor" && activeDoc && (
          <EditorView
            t={t}
            doc={activeDoc}
            settings={settings}
            isOnline={isOnline}
            onChange={(updated) => handleUpdateActiveDoc(updated)}
            onSave={() => showToast({ message: t.savedToast, detail: activeDoc.docNumber })}
            onPreview={() => {
              setActiveView("preview");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBack={() => handleNavigate("list")}
            onVoiceLanguageChange={handleVoiceLanguageChange}
            onToast={showToast}
          />
        )}

        {activeView === "preview" && activeDoc && (
          <PreviewView
            t={t}
            doc={activeDoc}
            settings={settings}
            onUpdateDoc={handleUpdateActiveDoc}
            onEdit={() => {
              setActiveView("editor");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onToast={showToast}
          />
        )}

        {activeView === "guide" && <HelpGuideView t={t} />}

        {activeView === "settings" && (
          <SettingsView
            t={t}
            settings={settings}
            documents={documents}
            onChangeSettings={persistSettings}
            onRestoreBackup={(docs, nextSettings) => {
              persistDocuments(docs);
              persistSettings(nextSettings);
              setActiveDocId(docs[0]?.id ?? null);
            }}
            onRestoreSample={handleRestoreSample}
            onToast={showToast}
          />
        )}
      </main>

      <BottomNav t={t} activeView={activeView} onNavigate={handleNavigate} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      <ConfirmDialog
        open={deleteTarget !== null}
        title={t.deleteDocTitle}
        message={`${t.deleteDocMsg}${
          deleteTarget ? ` (${deleteTarget.clientName || deleteTarget.docNumber})` : ""
        }`}
        confirmLabel={t.deleteBtn}
        cancelLabel={t.cancelBtn}
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <OcrUploadModal
        open={homeOcrOpen}
        t={t}
        dictionary={settings.dictionary}
        unitSuggestions={settings.units}
        availableDocs={documents}
        onAddItems={handleAddOcrItemsFromHome}
        onClose={() => setHomeOcrOpen(false)}
      />
    </div>
  );
};

export default App;
