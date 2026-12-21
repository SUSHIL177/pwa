import type { AppSettings, NoteItem, QuoteDocument, QuoteSection } from "../types";
import { DEFAULT_SETTINGS, DEFAULT_UNITS, SAMPLE_DOCUMENT } from "../data/defaults";

/**
 * Local-only offline persistence using IndexedDB as primary store
 * with synchronous localStorage mirror/fallback. Includes seamless migration
 * from v1 documents (fixed labour/material sections & single notes string)
 * to v2 open-ended custom sections & multi-bullet notes.
 */

const DB_NAME = "sarang_enterprises_db";
const DB_VERSION = 1;
const STORE_DOCS = "documents";
const STORE_META = "meta";

const LS_DOCS_KEY = "sarang_quotes_docs_v1";
const LS_SETTINGS_KEY = "sarang_quotes_settings_v1";
const LS_SEEDED_KEY = "sarang_quotes_seeded_v1";

/**
 * Migrates older v1 document shapes seamlessly without losing any user data.
 */
export function migrateDocument(raw: Partial<QuoteDocument>): QuoteDocument {
  const hasSections = Array.isArray(raw.sections);
  const rawItems = Array.isArray(raw.items) ? raw.items : [];

  let sections: QuoteSection[];
  if (hasSections) {
    sections = raw.sections as QuoteSection[];
  } else {
    const needsLabour =
      rawItems.some((i) => !i.sectionId && (i.section === "labour" || !i.section)) ||
      rawItems.length === 0;
    const needsMaterial = rawItems.some((i) => !i.sectionId && i.section === "material");
    sections = [];
    if (needsLabour) {
      sections.push({
        id: "sec-labour",
        title: "Labour & Cleaning / Debris Work",
        theme: "slate",
      });
    }
    if (needsMaterial) {
      sections.push({
        id: "sec-material",
        title: "Material & Transportation",
        theme: "amber",
      });
    }
    if (sections.length === 0) {
      sections.push({
        id: "sec-labour",
        title: "Work Details",
        theme: "slate",
      });
    }
  }

  const fallbackSecId = sections[0]?.id ?? "sec-labour";
  const items = rawItems.map((i) => {
    let sectionId = i.sectionId;
    if (!sectionId) {
      if (i.section === "material") {
        sectionId =
          sections.find((s) => s.id === "sec-material" || /material/i.test(s.title))?.id ??
          fallbackSecId;
      } else {
        sectionId =
          sections.find((s) => s.id === "sec-labour" || /labour/i.test(s.title))?.id ??
          fallbackSecId;
      }
    }
    return {
      ...i,
      sectionId,
      unit: i.unit || "Sq. Ft.",
    };
  });

  // Migrate legacy single notes string into noteItems array
  let noteItems: NoteItem[];
  if (Array.isArray(raw.noteItems)) {
    noteItems = raw.noteItems;
  } else if (typeof raw.notes === "string" && raw.notes.trim()) {
    noteItems = raw.notes
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, idx) => ({ id: `migrated-note-${idx}-${Date.now()}`, text }));
  } else {
    noteItems = [];
  }

  const now = new Date().toISOString();
  return {
    id: raw.id || `doc-${Date.now()}`,
    docNumber: raw.docNumber || "SE-QTN/2026/001",
    docType: raw.docType === "BILL" ? "BILL" : "QUOTATION",
    customDocTitle: raw.customDocTitle ?? (raw.docType === "BILL" ? "BILL" : "QUOTATION"),
    infoBoxLabel: raw.infoBoxLabel ?? "",
    includeLetterhead: raw.includeLetterhead ?? true,
    companyName: raw.companyName,
    companySubtitle: raw.companySubtitle,
    companyPhone: raw.companyPhone,
    companyAddress: raw.companyAddress,
    includeGst: raw.includeGst ?? false,
    gstRate: typeof raw.gstRate === "number" ? raw.gstRate : 18,
    gstMode: raw.gstMode === "single" ? "single" : "split",
    includePaymentNote: raw.includePaymentNote ?? true,
    chequePayeeName: raw.chequePayeeName ?? DEFAULT_SETTINGS.defaultChequePayeeName,
    paymentNoteText: raw.paymentNoteText ?? "",
    date: raw.date || now.slice(0, 10),
    clientName: raw.clientName ?? "",
    clientAddress: raw.clientAddress ?? "",
    clientPhone: raw.clientPhone ?? "",
    location: raw.location ?? "",
    subject: raw.subject ?? "",
    sections,
    items,
    noteItems,
    amountInWordsOverride: raw.amountInWordsOverride ?? "",
    clientSignatureLabel: raw.clientSignatureLabel ?? "Client's Signature",
    authorizedSignatoryLabel: raw.authorizedSignatoryLabel ?? "Authorized Signatory",
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
  };
}

function mergeSettings(raw?: Partial<AppSettings> | null): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...(raw || {}),
    units: Array.isArray(raw?.units) ? raw.units : DEFAULT_UNITS,
    presets: Array.isArray(raw?.presets) ? raw.presets : DEFAULT_SETTINGS.presets,
    dictionary: Array.isArray(raw?.dictionary) ? raw.dictionary : DEFAULT_SETTINGS.dictionary,
  };
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_DOCS)) {
          db.createObjectStore(STORE_DOCS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: "key" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readLocalStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or private mode — IndexedDB still persists
  }
}

export async function loadSettings(): Promise<AppSettings> {
  const fromLs = readLocalStorage<Partial<AppSettings>>(LS_SETTINGS_KEY);
  let merged = mergeSettings(fromLs);

  const db = await openDb();
  if (!db) return merged;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_META, "readonly");
      const req = tx.objectStore(STORE_META).get("settings");
      req.onsuccess = () => {
        const val = req.result?.value as Partial<AppSettings> | undefined;
        if (val) {
          merged = mergeSettings(val);
          writeLocalStorage(LS_SETTINGS_KEY, merged);
        }
        resolve(merged);
      };
      req.onerror = () => resolve(merged);
    } catch {
      resolve(merged);
    }
  });
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  writeLocalStorage(LS_SETTINGS_KEY, settings);
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_META, "readwrite");
      tx.objectStore(STORE_META).put({ key: "settings", value: settings });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadDocuments(): Promise<QuoteDocument[]> {
  const db = await openDb();
  let docs: Partial<QuoteDocument>[] | null = null;

  if (db) {
    docs = await new Promise<Partial<QuoteDocument>[] | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_DOCS, "readonly");
        const req = tx.objectStore(STORE_DOCS).getAll();
        req.onsuccess = () => resolve((req.result as Partial<QuoteDocument>[]) ?? []);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  if (!docs || docs.length === 0) {
    const lsDocs = readLocalStorage<Partial<QuoteDocument>[]>(LS_DOCS_KEY);
    if (lsDocs && lsDocs.length > 0) {
      docs = lsDocs;
    }
  }

  const alreadySeeded = window.localStorage.getItem(LS_SEEDED_KEY) === "1";
  if ((!docs || docs.length === 0) && !alreadySeeded) {
    docs = [SAMPLE_DOCUMENT];
    window.localStorage.setItem(LS_SEEDED_KEY, "1");
    await saveDocuments([SAMPLE_DOCUMENT]);
  }

  const finalDocs = (docs ?? []).map(migrateDocument);
  return finalDocs.sort((a, b) => (b.updatedAt || b.date).localeCompare(a.updatedAt || a.date));
}

export async function saveDocuments(docs: QuoteDocument[]): Promise<void> {
  writeLocalStorage(LS_DOCS_KEY, docs);
  window.localStorage.setItem(LS_SEEDED_KEY, "1");

  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_DOCS, "readwrite");
      const store = tx.objectStore(STORE_DOCS);
      store.clear();
      for (const doc of docs) {
        store.put(doc);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export interface BackupPayload {
  app: "sarang-quotes";
  version: 2;
  exportedAt: string;
  documents: QuoteDocument[];
  settings: AppSettings;
}

export function exportBackupJson(documents: QuoteDocument[], settings: AppSettings): void {
  const payload: BackupPayload = {
    app: "sarang-quotes",
    version: 2,
    exportedAt: new Date().toISOString(),
    documents,
    settings,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Sarang_Quotes_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parseBackupFile(file: File): Promise<BackupPayload> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<BackupPayload>;
  if (!parsed || !Array.isArray(parsed.documents)) {
    throw new Error("Invalid backup file format.");
  }
  return {
    app: "sarang-quotes",
    version: 2,
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    documents: parsed.documents.map(migrateDocument),
    settings: mergeSettings(parsed.settings),
  };
}
