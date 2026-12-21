import type { DictionaryRule, QuoteSection } from "../types";
import { createItemId, parseNumericInput, round2 } from "./formatters";
import { formatContractorText } from "./textFormatter";

export interface OcrParsedRow {
  id: string;
  rawLine: string;
  description: string;
  mode: "calculated" | "lump_sum";
  unit: string;
  qty: number;
  rate: number;
  amount: number;
  sectionId: string;
  note?: string;
  confidenceHint: "high" | "medium" | "low";
}

export interface OcrProgressUpdate {
  percent: number;
  stage: "loading" | "preprocessing" | "recognizing" | "parsing";
}

const UNIT_MATCHERS: Array<{ pattern: RegExp; unit: string }> = [
  { pattern: /^(?:sq\.?\s*ft\.?|sqft|sft|square\s*feet|square\s*foot|sq\s*f\.?)$/i, unit: "Sq. Ft." },
  { pattern: /^(?:r\.?\s*ft\.?|rft|run\.?\s*ft\.?|running\s*feet|running\s*foot)$/i, unit: "R. Ft." },
  { pattern: /^(?:pcs\.?|pc\.?|pieces?|nos\.?|no\.?|numbers?)$/i, unit: "Pcs." },
  { pattern: /^(?:bags?|bag|bori)$/i, unit: "Bags" },
  { pattern: /^(?:kgs?\.?|kilo|kilogram)$/i, unit: "Kg" },
  { pattern: /^(?:ltr\.?|ltrs\.?|litre|liter|l\.?)$/i, unit: "Ltr." },
  { pattern: /^(?:mtr\.?|mtrs\.?|meter|metre|m\.?)$/i, unit: "Mtr." },
  { pattern: /^(?:points?|pts?\.?)$/i, unit: "Point" },
  { pattern: /^(?:jobs?|job)$/i, unit: "Job" },
  { pattern: /^(?:lots?|lot)$/i, unit: "Lot" },
  { pattern: /^(?:brass)$/i, unit: "Brass" },
  { pattern: /^(?:trips?|trip)$/i, unit: "Trip" },
  { pattern: /^(?:days?|day)$/i, unit: "Day" },
  { pattern: /^(?:sets?|set)$/i, unit: "Set" },
];

const UNIT_ALT_REGEX =
  "(?:sq\\.?\\s*ft\\.?|sqft|sft|square\\s*feet|square\\s*foot|r\\.?\\s*ft\\.?|rft|run\\.?\\s*ft\\.?|running\\s*feet|pcs\\.?|pc\\.?|pieces?|nos\\.?|no\\.?|bags?|bori|kgs?\\.?|kilo|ltrs?\\.?|litres?|liters?|mtrs?\\.?|meters?|metres?|points?|pts?\\.?|jobs?|lots?|brass|trips?|days?|sets?)";

function normalizeUnitToken(raw?: string): string {
  if (!raw) return "";
  const cleaned = raw.trim().replace(/[,:]+$/, "");
  for (const m of UNIT_MATCHERS) {
    if (m.pattern.test(cleaned)) return m.unit;
  }
  return cleaned;
}

const SKIP_HEADER_REGEX =
  /^(?:sr\.?\s*no\.?|s\.?\s*no\.?|description(?:\s+of\s+work)?|particulars?|items?|unit|qty|quantity|rate|amount|total|sub\s*total|grand\s*total|quotation|estimate|bill|invoice|date|client|name|mobile|phone|address|gst|cgst|sgst|igst|rupees|thank\s*you|sarang\s+enterprises|authorized\s+signatory)\b/i;

const MATERIAL_HINT_REGEX =
  /\b(?:material|transport(?:ation)?|cement|sand|ret|reti|kapchi|supply|purchase|unloading|material\s+loading)\b/i;

/**
 * Repairs common OCR confusions inside numeric tokens only (e.g., "6O" -> "60",
 * "1,OO0" -> "1,000", "l20" -> "120") without corrupting description words.
 */
function fixNumericToken(token: string): string {
  return token
    .replace(/[Oo]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/S(?=\d)/g, "5")
    .replace(/(?<=\d)S/g, "5")
    .replace(/B(?=\d)/g, "8")
    .replace(/(?<=\d)B/g, "8");
}

const TRAILING_SEPS = new Set(["-", ":", "–", "—", "|", "=", "₹", " "]);

function trimTrailingSeparators(input: string): string {
  let end = input.length;
  while (end > 0 && TRAILING_SEPS.has(input[end - 1])) {
    end -= 1;
  }
  return input.slice(0, end).trim();
}

function cleanLineForParsing(raw: string): string {
  let line = raw
    .replace(/\t+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Strip bullet/checkbox or leading serial number (e.g., "1.", "2)", "3 -", "•")
  line = line.replace(/^[•·▪◦\-*+_|[\]()]+/, "").trim();
  line = line.replace(/^\d{1,2}\s*[.)\-:|]\s+(?=[A-Za-z\u0900-\u097F])/, "").trim();

  // Remove trailing "/-" or currency noise markers
  line = line.replace(/\/-\s*$/, "").trim();
  return line;
}

function isIgnorableLine(line: string): boolean {
  if (!line || line.length < 2) return true;
  if (/^[\s\-_=*~|:.,/\\#]+$/.test(line)) return true;
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(line)) return true; // standalone date
  if (SKIP_HEADER_REGEX.test(line) && !/\d{2,}/.test(line.replace(/\d{2}\/\d{2}\/\d{4}/g, ""))) {
    return true;
  }
  if (/^(?:sub\s*-?\s*total|grand\s*-?\s*total|total)\b/i.test(line)) {
    return true;
  }
  return false;
}

function guessSectionId(
  description: string,
  sections: QuoteSection[],
  defaultSectionId?: string
): string {
  if (sections.length === 0) return defaultSectionId || "sec-labour";
  if (MATERIAL_HINT_REGEX.test(description)) {
    const matSec =
      sections.find((s) => s.id === "sec-material") ||
      sections.find((s) => /material|transport|supply/i.test(s.title));
    if (matSec) return matSec.id;
  }
  if (defaultSectionId && sections.some((s) => s.id === defaultSectionId)) {
    return defaultSectionId;
  }
  return sections[0].id;
}

function repairEmbeddedOcrDigits(line: string): string {
  // Repair tokens like "6O x 5O", "8O @ 19O", "16O rft 85", "Rs 6,OOO"
  return line.replace(
    /\b(?:[0-9OoIl|][0-9OoIl|,./]*)\b/g,
    (tok) => {
      // Only repair if token already contains at least one real digit or sits after ₹/Rs/x/@
      if (/\d/.test(tok)) return fixNumericToken(tok);
      return tok;
    }
  );
}

/**
 * Parses a single OCR text line into an editable quotation row, running
 * descriptions through the existing `textFormatter.ts` Hinglish/typo cleaner.
 */
function parseSingleOcrLine(
  rawLine: string,
  dictionary: DictionaryRule[],
  sections: QuoteSection[],
  defaultSectionId?: string
): OcrParsedRow | null {
  const stripped = cleanLineForParsing(rawLine);
  if (isIgnorableLine(stripped)) return null;

  const line = repairEmbeddedOcrDigits(stripped)
    .replace(/\u00D7/g, " x ") // ×
    .replace(/₹/g, " ₹ ")
    .replace(/\s+/g, " ")
    .trim();

  // Pattern 1: "desc 60 [sq.ft.] x|* 50 [= 3000]"
  const multRegex = new RegExp(
    `^(.*?)\\s+([0-9][0-9.,]*)\\s*(${UNIT_ALT_REGEX})?\\s*[xX*]\\s*(?:rs\\.?|₹)?\\s*([0-9][0-9.,]*)(?:\\s*(?:=|->|rs\\.?|₹)?\\s*([0-9][0-9.,]*))?\\s*$`,
    "i"
  );
  const mMult = multRegex.exec(line);
  if (mMult) {
    const rawDesc = mMult[1].replace(/[-:–—|]+$/, "").trim();
    const qty = parseNumericInput(mMult[2]);
    const unit = normalizeUnitToken(mMult[3]) || "Sq. Ft.";
    const rate = parseNumericInput(mMult[4]);
    const desc = formatContractorText(rawDesc || "Work item", dictionary);
    const amount = round2(qty * rate);
    return {
      id: createItemId(),
      rawLine: stripped,
      description: desc,
      mode: "calculated",
      unit,
      qty,
      rate,
      amount,
      sectionId: guessSectionId(desc, sections, defaultSectionId),
      confidenceHint: qty > 0 && rate > 0 && rawDesc.length > 0 ? "high" : "medium",
    };
  }

  // Pattern 2: "desc 80 [sqft] @ 190 [= 15200]"
  const atRegex = new RegExp(
    `^(.*?)\\s+([0-9][0-9.,]*)\\s*(${UNIT_ALT_REGEX})?\\s*@\\s*(?:rs\\.?|₹)?\\s*([0-9][0-9.,]*)(?:\\s*(?:=|->|rs\\.?|₹)?\\s*([0-9][0-9.,]*))?\\s*$`,
    "i"
  );
  const mAt = atRegex.exec(line);
  if (mAt) {
    const rawDesc = mAt[1].replace(/[-:–—|]+$/, "").trim();
    const qty = parseNumericInput(mAt[2]);
    const unit = normalizeUnitToken(mAt[3]) || "Sq. Ft.";
    const rate = parseNumericInput(mAt[4]);
    const desc = formatContractorText(rawDesc || "Work item", dictionary);
    return {
      id: createItemId(),
      rawLine: stripped,
      description: desc,
      mode: "calculated",
      unit,
      qty,
      rate,
      amount: round2(qty * rate),
      sectionId: guessSectionId(desc, sections, defaultSectionId),
      confidenceHint: qty > 0 && rate > 0 && rawDesc.length > 0 ? "high" : "medium",
    };
  }

  // Pattern 3: "desc 160 rft 85 [13600]" (qty + explicit unit + rate [+ optional amount])
  const unitRateRegex = new RegExp(
    `^(.*?)\\s+([0-9][0-9.,]*)\\s*(${UNIT_ALT_REGEX})\\s*(?:rate\\s*)?(?:rs\\.?|₹|-|@)?\\s*([0-9][0-9.,]*)(?:\\s*(?:=|rs\\.?|₹)?\\s*([0-9][0-9.,]*))?\\s*$`,
    "i"
  );
  const mUnitRate = unitRateRegex.exec(line);
  if (mUnitRate) {
    const rawDesc = mUnitRate[1].replace(/[-:–—|]+$/, "").trim();
    const qty = parseNumericInput(mUnitRate[2]);
    const unit = normalizeUnitToken(mUnitRate[3]) || "Sq. Ft.";
    const rate = parseNumericInput(mUnitRate[4]);
    const desc = formatContractorText(rawDesc || "Work item", dictionary);
    return {
      id: createItemId(),
      rawLine: stripped,
      description: desc,
      mode: "calculated",
      unit,
      qty,
      rate,
      amount: round2(qty * rate),
      sectionId: guessSectionId(desc, sections, defaultSectionId),
      confidenceHint: qty > 0 && rate > 0 && rawDesc.length > 0 ? "high" : "medium",
    };
  }

  // Pattern 4: Table-like 3 trailing numbers: "desc [unit] 60 50 3000" where a * b ≈ c
  const table3Regex = new RegExp(
    `^(.*?)(?:\\s+(${UNIT_ALT_REGEX}))?\\s+([0-9][0-9.,]*)\\s+(?:rs\\.?|₹)?([0-9][0-9.,]*)\\s+(?:rs\\.?|₹)?([0-9][0-9.,]*)\\s*$`,
    "i"
  );
  const mTab3 = table3Regex.exec(line);
  if (mTab3) {
    const rawDesc = mTab3[1].replace(/[-:–—|]+$/, "").trim();
    const a = parseNumericInput(mTab3[3]);
    const b = parseNumericInput(mTab3[4]);
    const c = parseNumericInput(mTab3[5]);
    const expected = a * b;
    const isProductMatch =
      a > 0 && b > 0 && c > 0 && Math.abs(expected - c) <= Math.max(2, c * 0.02);
    if (isProductMatch && rawDesc.length >= 2) {
      const unit = normalizeUnitToken(mTab3[2]) || "Sq. Ft.";
      const desc = formatContractorText(rawDesc, dictionary);
      return {
        id: createItemId(),
        rawLine: stripped,
        description: desc,
        mode: "calculated",
        unit,
        qty: a,
        rate: b,
        amount: round2(a * b),
        sectionId: guessSectionId(desc, sections, defaultSectionId),
        confidenceHint: "high",
      };
    }
  }

  // Pattern 5: Explicit "desc 120 sqft rate 50" (keyword "rate")
  const explicitRateRegex = new RegExp(
    `^(.*?)\\s+([0-9][0-9.,]*)\\s*(${UNIT_ALT_REGEX})?\\s*(?:rate|rt|at)\\s*[:=]?\\s*(?:rs\\.?|₹)?\\s*([0-9][0-9.,]*)\\s*$`,
    "i"
  );
  const mExpRate = explicitRateRegex.exec(line);
  if (mExpRate) {
    const rawDesc = mExpRate[1].replace(/[-:–—|]+$/, "").trim();
    const qty = parseNumericInput(mExpRate[2]);
    const unit = normalizeUnitToken(mExpRate[3]) || "Sq. Ft.";
    const rate = parseNumericInput(mExpRate[4]);
    const desc = formatContractorText(rawDesc || "Work item", dictionary);
    return {
      id: createItemId(),
      rawLine: stripped,
      description: desc,
      mode: "calculated",
      unit,
      qty,
      rate,
      amount: round2(qty * rate),
      sectionId: guessSectionId(desc, sections, defaultSectionId),
      confidenceHint: "high",
    };
  }

  // Pattern 6: Lump Sum — single trailing amount ("Rapat 6000", "Material 55,000", "Debris Rs 4500")
  const lumpRegex =
    /^(.*?)(?:\s+(?:lump\s*sum|ls|l\/s|fix(?:ed)?|amount|amt|total))?\s*[:=\-–—]?\s*(?:rs\.?|₹)?\s*([0-9][0-9.,]*)\s*$/i;
  const mLump = lumpRegex.exec(line);
  if (mLump) {
    const rawDesc = trimTrailingSeparators(
      mLump[1].replace(/\b(?:lump\s*sum|l\/s|ls|rs\.?)\b/gi, "")
    );
    const amount = parseNumericInput(mLump[2]);
    // Ignore isolated tiny junk numbers without real description
    if (rawDesc.length >= 2 && /[A-Za-z\u0900-\u097F]/.test(rawDesc) && amount > 0) {
      const desc = formatContractorText(rawDesc, dictionary);
      return {
        id: createItemId(),
        rawLine: stripped,
        description: desc,
        mode: "lump_sum",
        unit: "",
        qty: 0,
        rate: 0,
        amount: round2(amount),
        sectionId: guessSectionId(desc, sections, defaultSectionId),
        confidenceHint: amount >= 50 ? "medium" : "low",
      };
    }
  }

  // Fallback: meaningful text line without recognized price — keep as editable row (low confidence)
  if (stripped.length >= 4 && /[A-Za-z\u0900-\u097F]{3,}/.test(stripped) && !/^(?:note|payment|terms|subject)\b/i.test(stripped)) {
    const desc = formatContractorText(stripped, dictionary);
    return {
      id: createItemId(),
      rawLine: stripped,
      description: desc,
      mode: "lump_sum",
      unit: "",
      qty: 0,
      rate: 0,
      amount: 0,
      sectionId: guessSectionId(desc, sections, defaultSectionId),
      confidenceHint: "low",
    };
  }

  return null;
}

/**
 * Parses full multi-line OCR output into structured editable rows.
 */
export function parseOcrTextToRows(
  rawText: string,
  dictionary: DictionaryRule[],
  sections: QuoteSection[],
  defaultSectionId?: string
): OcrParsedRow[] {
  const lines = rawText.split(/\r?\n/);
  const rows: OcrParsedRow[] = [];
  for (const line of lines) {
    const parsed = parseSingleOcrLine(line, dictionary, sections, defaultSectionId);
    if (parsed) rows.push(parsed);
  }
  return rows;
}

/**
 * Lightweight client-side grayscale + contrast preprocessing for clearer OCR
 * on handwritten/phone-camera notes while capping huge camera photos at 1800px.
 */
export async function preprocessImageForOcr(file: File | Blob): Promise<Blob> {
  if (typeof document === "undefined" || typeof createImageBitmap === "undefined") {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1800;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close?.();
      return file;
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const imageData = ctx.getImageData(0, 0, width, height);
    const d = imageData.data;

    // Sample average luminance for adaptive contrast boost
    let sum = 0;
    const step = 16;
    let count = 0;
    for (let i = 0; i < d.length; i += 4 * step) {
      sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      count += 1;
    }
    const mean = count > 0 ? sum / count : 128;
    const contrast = 1.45;
    const intercept = 128 - contrast * (mean * 0.92);

    for (let i = 0; i < d.length; i += 4) {
      const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const boosted = Math.max(0, Math.min(255, gray * contrast + intercept));
      d[i] = boosted;
      d[i + 1] = boosted;
      d[i + 2] = boosted;
    }
    ctx.putImageData(imageData, 0, 0);

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob || file),
        "image/png",
        0.95
      );
    });
  } catch {
    return file;
  }
}

/**
 * Runs Tesseract.js v7 entirely inside the browser using local same-origin
 * worker/core/traineddata files served from `./tesseract/` (zero paid APIs,
 * zero external CDN dependency, works offline after first load).
 */
export async function recognizeImageWithTesseract(
  file: File | Blob,
  opts: {
    enhance?: boolean;
    onProgress?: (update: OcrProgressUpdate) => void;
  } = {}
): Promise<{ text: string; confidence: number }> {
  const { enhance = true, onProgress } = opts;
  onProgress?.({ percent: 5, stage: "preprocessing" });

  const inputBlob = enhance ? await preprocessImageForOcr(file) : file;

  onProgress?.({ percent: 15, stage: "loading" });
  const { createWorker } = await import("tesseract.js");

  const baseHref = window.location.href;
  const workerPath = new URL("./tesseract/worker.min.js", baseHref).href;
  const corePath = new URL("./tesseract/core", baseHref).href;
  const langPath = new URL("./tesseract/lang", baseHref).href;

  const worker = await createWorker("eng", 1, {
    workerPath,
    corePath,
    langPath,
    workerBlobURL: false,
    gzip: true,
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        onProgress?.({
          percent: Math.min(96, 30 + Math.round(m.progress * 66)),
          stage: "recognizing",
        });
      } else if (m.status.includes("loading") || m.status.includes("initializing")) {
        onProgress?.({ percent: 25, stage: "loading" });
      }
    },
  });

  try {
    await worker.setParameters({
      preserve_interword_spaces: "1",
    });
    const result = await worker.recognize(inputBlob);
    onProgress?.({ percent: 100, stage: "parsing" });
    return {
      text: result.data?.text || "",
      confidence: Math.round(result.data?.confidence || 0),
    };
  } finally {
    await worker.terminate();
  }
}
