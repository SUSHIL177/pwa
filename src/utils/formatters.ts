import type {
  ComputedTotals,
  LineItem,
  QuoteDocument,
  QuoteSection,
  SectionSubtotal,
} from "../types";

/**
 * Formats a number using Indian comma grouping (e.g., 132150 -> "1,32,150.00")
 */
export function formatIndianCurrency(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return (0).toFixed(decimals);
  const fixed = value.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const isNeg = intPart.startsWith("-");
  const digits = isNeg ? intPart.slice(1) : intPart;

  let formatted = digits;
  if (digits.length > 3) {
    const lastThree = digits.slice(-3);
    const rest = digits.slice(0, -3);
    formatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
  }

  const sign = isNeg ? "-" : "";
  return decPart !== undefined ? `${sign}${formatted}.${decPart}` : `${sign}${formatted}`;
}

/**
 * Formats quantity cleanly (no trailing .00 for integers, up to 2 decimals otherwise)
 */
export function formatQty(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Number.isInteger(value)) return formatIndianCurrency(value, 0);
  const rounded = Math.round(value * 100) / 100;
  return formatIndianCurrency(rounded, Number.isInteger(rounded * 10) ? 1 : 2);
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one > 0 ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred > 0 && rest > 0) return `${ONES[hundred]} Hundred ${twoDigitsToWords(rest)}`;
  if (hundred > 0) return `${ONES[hundred]} Hundred`;
  return twoDigitsToWords(rest);
}

function numberToIndianWordsRaw(n: number): string {
  if (n < 100) return twoDigitsToWords(n);
  if (n < 1000) return threeDigitsToWords(n);
  const parts: string[] = [];
  let rem = n;
  if (rem >= 100000) {
    parts.push(`${twoDigitsToWords(Math.floor(rem / 100000))} Lakh`);
    rem %= 100000;
  }
  if (rem >= 1000) {
    parts.push(`${twoDigitsToWords(Math.floor(rem / 1000))} Thousand`);
    rem %= 1000;
  }
  if (rem > 0) parts.push(threeDigitsToWords(rem));
  return parts.join(" ");
}

/**
 * Converts a number into Indian-system words: Crore, Lakh, Thousand, Hundred, Only.
 */
export function numberToIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "Rupees Zero Only";

  const rounded = Math.round(amount * 100) / 100;
  let rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  if (rupees === 0 && paise === 0) return "Rupees Zero Only";

  const parts: string[] = [];

  if (rupees >= 10000000) {
    const crore = Math.floor(rupees / 10000000);
    parts.push(`${numberToIndianWordsRaw(crore)} Crore`);
    rupees %= 10000000;
  }

  if (rupees >= 100000) {
    const lakh = Math.floor(rupees / 100000);
    parts.push(`${twoDigitsToWords(lakh)} Lakh`);
    rupees %= 100000;
  }

  if (rupees >= 1000) {
    const thousand = Math.floor(rupees / 1000);
    parts.push(`${twoDigitsToWords(thousand)} Thousand`);
    rupees %= 1000;
  }

  if (rupees > 0) {
    parts.push(threeDigitsToWords(rupees));
  }

  const rupeeStr = parts.length > 0 ? `Rupees ${parts.join(" ")}` : "Rupees Zero";
  if (paise > 0) {
    return `${rupeeStr} and ${twoDigitsToWords(paise)} Paise Only`;
  }
  return `${rupeeStr} Only`;
}

export function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Strips accidental spaces, commas, currency symbols, and invalid characters
 * from user-typed/pasted decimal input while keeping a single decimal point.
 * Preserves in-progress drafts like "12." or "12.0".
 */
export function sanitizeDecimalDraft(raw: string): string {
  const cleaned = raw.replace(/[\s,₹Rsrs]+/g, "").replace(/[^0-9.]/g, "");
  const dotIdx = cleaned.indexOf(".");
  if (dotIdx === -1) return cleaned;
  return cleaned.slice(0, dotIdx + 1) + cleaned.slice(dotIdx + 1).replace(/\./g, "");
}

/**
 * Safely parses any numeric string/number (handling commas, spaces, ₹, empty strings)
 * without ever returning NaN or negative values.
 */
export function parseNumericInput(raw: string | number | null | undefined): number {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  }
  if (typeof raw !== "string") return 0;
  const cleaned = raw
    .replace(/[\s,₹]+/g, "")
    .replace(/rs\.?/gi, "")
    .replace(/[^0-9.]/g, "");
  if (!cleaned || cleaned === ".") return 0;
  const dotIdx = cleaned.indexOf(".");
  const normalized =
    dotIdx === -1
      ? cleaned
      : cleaned.slice(0, dotIdx + 1) + cleaned.slice(dotIdx + 1).replace(/\./g, "");
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function getItemAmount(item: LineItem): number {
  if (item.mode === "lump_sum") {
    return round2(parseNumericInput(item.amount));
  }
  const qty = parseNumericInput(item.qty);
  const rate = parseNumericInput(item.rate);
  return round2(qty * rate);
}

/**
 * Ensures any document has a valid sections array and returns them cleanly.
 */
export function getDocSections(doc: QuoteDocument): QuoteSection[] {
  if (Array.isArray(doc.sections) && doc.sections.length > 0) {
    return doc.sections;
  }
  // Fallback if an empty/migrated doc has items without sections
  if (doc.items.length > 0) {
    return [{ id: "sec-labour", title: "Work Details", theme: "slate" }];
  }
  return [];
}

/**
 * Orders items grouped by document sections (matching exact SR. NO. on Editor, Voice Commands, and PDF!)
 */
export function getOrderedItems(doc: QuoteDocument): LineItem[] {
  const sections = getDocSections(doc);
  const ordered: LineItem[] = [];
  const seen = new Set<string>();
  for (const sec of sections) {
    for (const item of doc.items) {
      if (item.sectionId === sec.id) {
        ordered.push(item);
        seen.add(item.id);
      }
    }
  }
  // Include any orphan items at the end so nothing is ever lost
  for (const item of doc.items) {
    if (!seen.has(item.id)) {
      ordered.push(item);
    }
  }
  return ordered;
}

/**
 * Computes per-section subtotals, overall subtotal, optional GST, grand total,
 * and auto/overridden Indian Amount in Words.
 */
export function computeTotals(doc: QuoteDocument): ComputedTotals {
  const sections = getDocSections(doc);
  const sectionTotals: SectionSubtotal[] = sections.map((sec) => {
    const secItems = doc.items.filter((i) => i.sectionId === sec.id);
    const subtotal = round2(secItems.reduce((sum, i) => sum + getItemAmount(i), 0));
    return {
      sectionId: sec.id,
      title: sec.title,
      theme: sec.theme,
      subtotal,
      itemCount: secItems.length,
    };
  });

  // Include any orphan items in subtotal just in case
  const sectionIds = new Set(sections.map((s) => s.id));
  const orphanTotal = round2(
    doc.items
      .filter((i) => !sectionIds.has(i.sectionId))
      .reduce((sum, i) => sum + getItemAmount(i), 0)
  );

  const subtotal = round2(
    sectionTotals.reduce((sum, s) => sum + s.subtotal, 0) + orphanTotal
  );

  const labourSubtotal = sectionTotals[0]?.subtotal ?? 0;
  const materialSubtotal = sectionTotals[1]?.subtotal ?? 0;

  const gstRate = doc.includeGst ? Math.max(0, Number(doc.gstRate) || 0) : 0;
  const gstAmount = doc.includeGst ? round2((subtotal * gstRate) / 100) : 0;
  const cgstAmount = doc.includeGst && doc.gstMode === "split" ? round2(gstAmount / 2) : 0;
  const sgstAmount = doc.includeGst && doc.gstMode === "split" ? round2(gstAmount - cgstAmount) : 0;
  const grandTotal = round2(subtotal + gstAmount);

  const autoAmountInWords = numberToIndianWords(grandTotal);
  const override = (doc.amountInWordsOverride || "").trim();

  return {
    sectionTotals,
    labourSubtotal,
    materialSubtotal,
    subtotal,
    gstAmount,
    cgstAmount,
    sgstAmount,
    grandTotal,
    autoAmountInWords,
    amountInWords: override || autoAmountInWords,
    isWordsOverridden: override.length > 0,
  };
}

/**
 * Converts ISO date "2026-12-21" -> "21-12-2026"
 */
export function formatDateDDMMYYYY(isoDate: string): string {
  if (!isoDate) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/**
 * Returns the effective PDF document title (e.g., "QUOTATION", "BILL", or custom title).
 */
export function getEffectiveDocTitle(doc: QuoteDocument): string {
  const custom = (doc.customDocTitle || "").trim();
  return custom ? custom.toUpperCase() : doc.docType === "BILL" ? "BILL" : "QUOTATION";
}

/**
 * Generates clean auto-named PDF filename:
 * e.g. "Quotation_Elite_Square_21-12-2026.pdf" or "Estimate_Sharma_Home_21-12-2026.pdf"
 */
export function buildPdfFilename(doc: QuoteDocument): string {
  const rawTitle = (doc.customDocTitle || (doc.docType === "BILL" ? "Bill" : "Quotation")).trim();
  const titlePart =
    rawTitle
      .toLowerCase()
      .replace(/[^a-z0-9\s_-]/g, "")
      .trim()
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join("_")
      .slice(0, 28) || (doc.docType === "BILL" ? "Bill" : "Quotation");

  const rawName = (doc.clientName || doc.location || "Client").trim();
  const safeName =
    rawName
      .replace(/[^a-zA-Z0-9\s_-]/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .slice(0, 40) || "Client";
  const datePart = formatDateDDMMYYYY(doc.date || new Date().toISOString().slice(0, 10));
  return `${titlePart}_${safeName}_${datePart}.pdf`;
}

/**
 * Returns Excel/index style section letter ("A", "B", "C", ..., "Z", "AA")
 */
export function getSectionLetter(index: number): string {
  let n = index;
  let label = "";
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

export function createItemId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createSectionId(): string {
  return `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createNoteId(): string {
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
