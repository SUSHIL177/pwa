export type AppLanguage = "en" | "hi";
export type VoiceLanguage = "hi-IN" | "en-IN";
export type DocumentType = "QUOTATION" | "BILL";
export type ItemSection = "labour" | "material";
export type ItemMode = "calculated" | "lump_sum";
export type GstMode = "split" | "single";
export type SectionTheme = "slate" | "amber" | "teal" | "blue" | "rose" | "emerald";

export type AppView = "list" | "editor" | "preview" | "guide" | "settings";

export interface QuoteSection {
  id: string;
  title: string; // Freely editable (e.g., "Waterproofing Work", "Electrical Work", etc.)
  theme: SectionTheme;
}

export interface NoteItem {
  id: string;
  text: string;
}

export interface LineItem {
  id: string;
  sectionId: string; // Links to QuoteSection.id
  section?: ItemSection; // Optional legacy hint kept for v1 migration & presets
  mode: ItemMode;
  description: string;
  unit: string; // Free-text unit (Sq. Ft., R. Ft., Job, Point, Lot, Brass, or ANY custom text)
  qty: number;
  rate: number;
  amount: number; // Direct value for lump_sum; qty * rate for calculated (also editable)
  note?: string; // Optional note for lump sum (e.g., "3 pcs")
}

export interface QuoteDocument {
  id: string;
  docNumber: string;
  docType: DocumentType; // Base category for filtering
  customDocTitle?: string; // Free-text PDF heading (e.g., "QUOTATION", "BILL", "ESTIMATE", "TAX INVOICE")
  infoBoxLabel?: string; // Free-text left card heading (default "QUOTED TO" / "BILLED TO")
  includeLetterhead: boolean;
  companyName?: string; // Per-document editable override
  companySubtitle?: string;
  companyPhone?: string;
  companyAddress?: string;
  includeGst: boolean;
  gstRate: number;
  gstMode: GstMode;
  includePaymentNote: boolean;
  chequePayeeName: string;
  paymentNoteText?: string; // Optional full custom payment note text
  date: string; // ISO YYYY-MM-DD
  clientName: string;
  clientAddress?: string; // Separate free-text client address
  clientPhone?: string;
  location: string;
  subject: string;
  sections: QuoteSection[]; // Open-ended dynamic sections (add, rename, reorder, delete)
  items: LineItem[];
  noteItems: NoteItem[]; // Multiple editable/deletable custom note bullet points
  notes?: string; // Legacy v1 field migrated into noteItems
  amountInWordsOverride?: string; // Optional manual override; auto-calculated when empty
  clientSignatureLabel?: string; // Editable (default "Client's Signature")
  authorizedSignatoryLabel?: string; // Editable (default "Authorized Signatory")
  createdAt: string;
  updatedAt: string;
}

export interface PresetItem {
  id: string;
  section: ItemSection; // Preferred section hint when tapping preset
  mode: ItemMode;
  labelEn: string;
  labelHi: string;
  description: string; // ALWAYS English for PDF
  unit: string; // Free-text unit
  defaultRate?: number;
  defaultAmount?: number;
  note?: string;
}

export interface DictionaryRule {
  id: string;
  pattern: string; // Phrase or word to match (case-insensitive)
  replacement: string; // English replacement
  isDefault?: boolean;
}

export interface AppSettings {
  language: AppLanguage;
  voiceLanguage: VoiceLanguage;
  companyName: string;
  companySubtitle: string;
  companyPhone: string;
  companyAddress: string;
  defaultChequePayeeName: string;
  defaultSignatoryLabel: string;
  defaultClientSignatureLabel: string;
  defaultGstRate: number;
  defaultGstMode: GstMode;
  docPrefixQuotation: string;
  docPrefixBill: string;
  nextQuotationNum: number;
  nextBillNum: number;
  units: string[]; // Editable quick-fill unit suggestions (never restrictive)
  presets: PresetItem[];
  dictionary: DictionaryRule[];
}

export interface SectionSubtotal {
  sectionId: string;
  title: string;
  theme: SectionTheme;
  subtotal: number;
  itemCount: number;
}

export interface ComputedTotals {
  sectionTotals: SectionSubtotal[];
  labourSubtotal: number; // First section / labour-matching sum (for convenience)
  materialSubtotal: number; // Second section / material-matching sum (for convenience)
  subtotal: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  grandTotal: number;
  autoAmountInWords: string;
  amountInWords: string; // Uses override if provided, otherwise auto
  isWordsOverridden: boolean;
}

export interface ToastState {
  id: string;
  message: string;
  detail?: string;
  tone?: "success" | "info" | "warning" | "error";
  undoLabel?: string;
  onUndo?: () => void;
}
