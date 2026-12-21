import type { DictionaryRule, ItemSection, LineItem } from "../types";
import { DEFAULT_DICTIONARY_RULES } from "../data/defaults";
import { createItemId, formatIndianCurrency, round2 } from "./formatters";
import {
  formatContractorText,
  normalizeSpokenNumbers,
  translateDevanagariPhrases,
} from "./textFormatter";

export type VoiceAction =
  | {
      kind: "add_item";
      sectionHint: ItemSection;
      item: LineItem;
      summary: string;
    }
  | {
      kind: "edit_item_field";
      itemNumber: number; // 1-based matching displayed SR. NO.
      field: "qty" | "rate" | "amount" | "description" | "unit";
      value: number | string;
      summary: string;
    }
  | {
      kind: "delete_item";
      itemNumber: number; // 1-based
      summary: string;
    }
  | {
      kind: "update_section_amount";
      section: ItemSection;
      amount: number;
      summary: string;
    }
  | {
      kind: "unknown";
      raw: string;
      cleaned: string;
      summary: string;
    };

function detectUnit(text: string): { unit: string; matched: boolean } {
  const lower = text.toLowerCase();
  if (/(running\s*f(?:oo|ee)?t|r\.?\s*ft\.?|rft|running\s*mtr)/i.test(lower)) {
    return { unit: "R. Ft.", matched: true };
  }
  if (/(sq(?:uare|ure|aure)?\.?\s*f(?:oo|ee)?t|sq\.?\s*ft\.?|sqft|sft)/i.test(lower)) {
    return { unit: "Sq. Ft.", matched: true };
  }
  if (/(pieces?|pcs\.?|pices?|peice)/i.test(lower)) {
    return { unit: "Pcs.", matched: true };
  }
  if (/(bags?|bori|bora)/i.test(lower)) {
    return { unit: "Bags", matched: true };
  }
  if (/(kg|kilo|kilogram)/i.test(lower)) {
    return { unit: "Kg", matched: true };
  }
  if (/(points?)/i.test(lower)) {
    return { unit: "Point", matched: true };
  }
  if (/(jobs?)/i.test(lower)) {
    return { unit: "Job", matched: true };
  }
  if (/(lots?)/i.test(lower)) {
    return { unit: "Lot", matched: true };
  }
  if (/(brass)/i.test(lower)) {
    return { unit: "Brass", matched: true };
  }
  if (/(trips?)/i.test(lower)) {
    return { unit: "Trip", matched: true };
  }
  if (/(lit(?:re|er)s?|ltr\.?)/i.test(lower)) {
    return { unit: "Ltr.", matched: true };
  }
  if (/(met(?:re|er)s?|mtr\.?)/i.test(lower)) {
    return { unit: "Mtr.", matched: true };
  }
  if (/(days?|din)/i.test(lower)) {
    return { unit: "Day", matched: true };
  }
  if (/(nos\.?|numbers?|nag|items?)/i.test(lower)) {
    return { unit: "Nos.", matched: true };
  }
  return { unit: "Sq. Ft.", matched: false };
}

function detectSection(text: string): ItemSection {
  const lower = text.toLowerCase();
  if (
    /(transport|transportation|bhada|gaadi|gadi|material|italian marble|granite slab|cement|sand|reti|adhesive|chemical|marble slab|3 piece|pieces?\s*lump)/i.test(
      lower
    ) &&
    !/(fixing|breaking|polishing|polish|grooving|groving|cleaning|rapat|malba|debris|kacra|kachra|ghisai|edge)/i.test(
      lower
    )
  ) {
    return "material";
  }
  if (/(transportation|material loading|bhada|gaadi)/i.test(lower)) {
    return "material";
  }
  return "labour";
}

/**
 * Parses a spoken or typed contractor phrase (English, Hinglish, or Devanagari Hindi)
 * into a structured add/edit/delete command for any trade or custom work item.
 */
export function parseVoiceCommand(
  rawTranscript: string,
  dictionary: DictionaryRule[] = DEFAULT_DICTIONARY_RULES
): VoiceAction {
  const raw = rawTranscript.trim();
  if (!raw) {
    return { kind: "unknown", raw: "", cleaned: "", summary: "No speech detected." };
  }

  const normalized = normalizeSpokenNumbers(translateDevanagariPhrases(raw))
    .replace(/,/g, "")
    .replace(/₹|\brs\.?|\binr\b|\brupees?\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  const lower = normalized.toLowerCase();

  // 1. VOICE EDIT COMMANDS
  const deleteMatch =
    /(?:delete|remove|hatao|hatado|clear)\s+(?:item|number|no\.?|sr\.?\s*no\.?)\s*#?(\d+)/i.exec(
      normalized
    ) ||
    /(?:item|number|no\.?|sr\.?\s*no\.?)\s*#?(\d+)\s+(?:delete|remove|hatao|hatado)/i.exec(
      normalized
    );
  if (deleteMatch) {
    const num = parseInt(deleteMatch[1], 10);
    return {
      kind: "delete_item",
      itemNumber: num,
      summary: `Delete Item #${num}`,
    };
  }

  const editFieldMatch =
    /(?:change|update|set|make)\s+(?:item|no\.?|sr\.?\s*no\.?)\s*#?(\d+)\s+(quantity|qty|rate|price|amount|total)\s*(?:to|as|=)?\s*(\d+(?:\.\d+)?)/i.exec(
      normalized
    ) ||
    /(?:item|no\.?|sr\.?\s*no\.?)\s*#?(\d+)\s+(quantity|qty|rate|price|amount|total)\s*(?:to|as|=)?\s*(\d+(?:\.\d+)?)/i.exec(
      normalized
    );
  if (editFieldMatch) {
    const num = parseInt(editFieldMatch[1], 10);
    const rawField = editFieldMatch[2].toLowerCase();
    const val = parseFloat(editFieldMatch[3]);
    const field: "qty" | "rate" | "amount" =
      rawField === "quantity" || rawField === "qty"
        ? "qty"
        : rawField === "rate" || rawField === "price"
          ? "rate"
          : "amount";
    const fieldLabel = field === "qty" ? "Qty" : field === "rate" ? "Rate" : "Amount";
    return {
      kind: "edit_item_field",
      itemNumber: num,
      field,
      value: val,
      summary: `Change Item #${num} ${fieldLabel} → ${val}`,
    };
  }

  const editUnitMatch =
    /(?:change|update|set)\s+(?:item|no\.?)\s*#?(\d+)\s+unit\s+(?:to|as)\s+(.+)/i.exec(
      normalized
    );
  if (editUnitMatch) {
    const num = parseInt(editUnitMatch[1], 10);
    const unit = editUnitMatch[2].trim();
    return {
      kind: "edit_item_field",
      itemNumber: num,
      field: "unit",
      value: unit,
      summary: `Change Item #${num} Unit → ${unit}`,
    };
  }

  const editDescMatch =
    /(?:change|update|set)\s+(?:item|no\.?)\s*#?(\d+)\s+(?:description|name|work)\s+(?:to|as)\s+(.+)/i.exec(
      normalized
    );
  if (editDescMatch) {
    const num = parseInt(editDescMatch[1], 10);
    const desc = formatContractorText(editDescMatch[2], dictionary);
    return {
      kind: "edit_item_field",
      itemNumber: num,
      field: "description",
      value: desc,
      summary: `Update Item #${num} → "${desc}"`,
    };
  }

  const sectionAmountMatch =
    /(?:make|set|change|update)?\s*(material|materials|labour|labor)\s*(?:amount|total|cost|price)?\s*(?:to|as|=)?\s*(\d+(?:\.\d+)?)\s*$/i.exec(
      normalized
    );
  if (
    sectionAmountMatch &&
    !/(fixing|breaking|polish|marble|granite|transport|loading|sq|running|piece|paint|pipe|wire)/i.test(
      lower
    )
  ) {
    const section: ItemSection = /material/i.test(sectionAmountMatch[1]) ? "material" : "labour";
    const amt = round2(parseFloat(sectionAmountMatch[2]));
    return {
      kind: "update_section_amount",
      section,
      amount: amt,
      summary: `Set ${section === "material" ? "Material" : "Labour"} amount → ₹${formatIndianCurrency(amt)}`,
    };
  }

  // 2. SPECIAL CONTRACTOR PHRASE SHORTCUTS
  if (/(rapat|malba|kacra|kachra|debris)/i.test(lower)) {
    const nums = normalized.match(/\d+(?:\.\d+)?/g) ?? [];
    const amount = nums.length > 0 ? round2(parseFloat(nums[nums.length - 1])) : 0;
    const item: LineItem = {
      id: createItemId(),
      sectionId: "sec-labour",
      section: "labour",
      mode: "lump_sum",
      description: "Rapat / Debris out loading charges",
      unit: "Lot",
      qty: 1,
      rate: 0,
      amount,
      note: "",
    };
    return {
      kind: "add_item",
      sectionHint: "labour",
      item,
      summary: `Added: Rapat / Debris out loading charges (Lump Sum ₹${formatIndianCurrency(amount)})`,
    };
  }

  if (
    /(transportation|transport|bhada|gaadi|gadi|material\s+loading|\bloading\b)/i.test(lower) &&
    !/(rapat|malba|debris)/i.test(lower)
  ) {
    const nums = normalized.match(/\d+(?:\.\d+)?/g) ?? [];
    const amount = nums.length > 0 ? round2(parseFloat(nums[nums.length - 1])) : 0;
    const item: LineItem = {
      id: createItemId(),
      sectionId: "sec-material",
      section: "material",
      mode: "lump_sum",
      description: "Transportation & material loading",
      unit: "Trip",
      qty: 1,
      rate: 0,
      amount,
      note: "",
    };
    return {
      kind: "add_item",
      sectionHint: "material",
      item,
      summary: `Added to Material: Transportation & material loading (Lump Sum ₹${formatIndianCurrency(amount)})`,
    };
  }

  // 3. LUMP SUM PHRASE PARSING
  const isLumpSum = /(lump\s*sum|lumpsump|lumsum|fixed\s*amount|fix\s*rate)/i.test(lower);
  if (isLumpSum) {
    const pieceMatch = /(\d+(?:\.\d+)?)\s*(pieces?|pcs\.?|pices?|peice|bags?|nos\.?|points?|jobs?|lots?)/i.exec(
      normalized
    );
    const noteRaw = pieceMatch
      ? `${pieceMatch[1]} ${/piece|pc|pice|peice/i.test(pieceMatch[2]) ? "pieces" : pieceMatch[2].toLowerCase()}`
      : "";
    const noteShort = pieceMatch
      ? `${pieceMatch[1]} ${/piece|pc|pice|peice/i.test(pieceMatch[2]) ? "pcs" : pieceMatch[2].toLowerCase()}`
      : "";

    let amount = 0;
    const afterLump = /lump\s*sum\s*(?:of|rs\.?|is)?\s*(\d+(?:\.\d+)?)/i.exec(normalized);
    const beforeLump = /(\d+(?:\.\d+)?)\s*lump\s*sum/i.exec(normalized);
    if (afterLump) {
      amount = parseFloat(afterLump[1]);
    } else if (beforeLump) {
      amount = parseFloat(beforeLump[1]);
    } else {
      const nums = (normalized.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
      if (nums.length > 0) amount = Math.max(...nums);
    }

    let descRaw = normalized
      .replace(/lump\s*sum|lumpsump|lumsum|fixed\s*amount/gi, "")
      .replace(new RegExp(String(amount).replace(".", "\\."), "g"), "");
    if (pieceMatch) {
      descRaw = descRaw.replace(pieceMatch[0], "");
    }
    descRaw = descRaw.replace(/\b(amount|rate|of|is|rs|for)\b/gi, "").replace(/\s+/g, " ").trim();

    let formattedDesc = formatContractorText(descRaw, dictionary);

    if (/italian\s+marble/i.test(formattedDesc) && noteRaw) {
      formattedDesc = `Materials (${formattedDesc} – ${noteRaw})`;
    } else if (/marble\s+polishing$/i.test(formattedDesc)) {
      formattedDesc = "Marble polishing floor";
    } else if (noteRaw) {
      formattedDesc = `${formattedDesc} (${noteRaw})`;
    }

    const section = detectSection(normalized);
    const { unit } = detectUnit(normalized);
    const item: LineItem = {
      id: createItemId(),
      sectionId: section === "material" ? "sec-material" : "sec-labour",
      section,
      mode: "lump_sum",
      description: formattedDesc || "Lump Sum Work",
      unit,
      qty: 1,
      rate: 0,
      amount: round2(amount),
      note: noteShort,
    };

    return {
      kind: "add_item",
      sectionHint: section,
      item,
      summary: `Added (${section === "material" ? "Material" : "Labour"}): ${item.description} – Lump Sum ₹${formatIndianCurrency(item.amount)}`,
    };
  }

  // 4. CALCULATED (QTY × RATE) PARSING — supports Sq.Ft., R.Ft., Point, Job, Lot, Brass, Trip, Ltr, Mtr, Day, Pcs, Bags, Kg, Nos
  const { unit, matched: unitMatched } = detectUnit(normalized);

  const qtyUnitRateRegex =
    /(\d+(?:\.\d+)?)\s*(?:sq(?:uare|ure|aure)?\.?\s*f(?:oo|ee)?t|sq\.?\s*ft\.?|sqft|sft|running\s*f(?:oo|ee)?t|r\.?\s*ft\.?|rft|pieces?|pcs\.?|pices?|peice|bags?|bori|kg|kilo|points?|jobs?|lots?|brass|trips?|lit(?:re|er)s?|ltr\.?|met(?:re|er)s?|mtr\.?|days?|din|nos\.?|nag)\s*(?:rate|at|@|bhav|dar|x|\*)?\s*(\d+(?:\.\d+)?)/i;
  const qMatch = qtyUnitRateRegex.exec(normalized);

  if (qMatch) {
    const qty = parseFloat(qMatch[1]);
    const rate = parseFloat(qMatch[2]);
    const descPart =
      normalized.slice(0, qMatch.index).trim() +
      " " +
      normalized.slice(qMatch.index + qMatch[0].length).trim();
    const cleanedDescPart = descPart
      .replace(/\b(rate|at|bhav|dar|per)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    let description = formatContractorText(cleanedDescPart, dictionary);
    if (/staircase\s+tapa\s+top/i.test(description) && /granite/i.test(description)) {
      description = description
        .replace(
          /Staircase Tapa Top \(Tread\)\s+Granite fixing/i,
          "Staircase Tapa Top (Tread) – Granite fixing"
        )
        .replace(/Staircase\s+Staircase/i, "Staircase");
    }

    const section = detectSection(normalized);
    const amount = round2(qty * rate);
    const item: LineItem = {
      id: createItemId(),
      sectionId: section === "material" ? "sec-material" : "sec-labour",
      section,
      mode: "calculated",
      description: description || "Work item",
      unit,
      qty,
      rate,
      amount,
    };
    return {
      kind: "add_item",
      sectionHint: section,
      item,
      summary: `Added: ${item.description} (${qty} ${unit} × ₹${rate} = ₹${formatIndianCurrency(amount)})`,
    };
  }

  const explicitRateMatch = /(\d+(?:\.\d+)?)\s*(?:rate|at|@)\s*(\d+(?:\.\d+)?)/i.exec(normalized);
  if (explicitRateMatch) {
    const qty = parseFloat(explicitRateMatch[1]);
    const rate = parseFloat(explicitRateMatch[2]);
    const descRaw = normalized.replace(explicitRateMatch[0], "").trim();
    const description = formatContractorText(descRaw, dictionary);
    const section = detectSection(normalized);
    const amount = round2(qty * rate);
    const item: LineItem = {
      id: createItemId(),
      sectionId: section === "material" ? "sec-material" : "sec-labour",
      section,
      mode: "calculated",
      description: description || "Contractor work",
      unit: unitMatched ? unit : "Sq. Ft.",
      qty,
      rate,
      amount,
    };
    return {
      kind: "add_item",
      sectionHint: section,
      item,
      summary: `Added: ${item.description} (${qty} ${item.unit} × ₹${rate} = ₹${formatIndianCurrency(amount)})`,
    };
  }

  const singleNumMatch = /^(.+?)\s+(\d+(?:\.\d+)?)$/.exec(normalized);
  if (singleNumMatch) {
    let description = formatContractorText(singleNumMatch[1], dictionary);
    const amount = round2(parseFloat(singleNumMatch[2]));
    if (/marble\s+polishing$/i.test(description)) {
      description = "Marble polishing floor";
    }
    const section = detectSection(normalized);
    const item: LineItem = {
      id: createItemId(),
      sectionId: section === "material" ? "sec-material" : "sec-labour",
      section,
      mode: "lump_sum",
      description: description || "Work item",
      unit: unitMatched ? unit : "Job",
      qty: 1,
      rate: 0,
      amount,
      note: "",
    };
    return {
      kind: "add_item",
      sectionHint: section,
      item,
      summary: `Added: ${item.description} (Lump Sum ₹${formatIndianCurrency(amount)})`,
    };
  }

  const cleaned = formatContractorText(raw, dictionary);
  return {
    kind: "unknown",
    raw,
    cleaned,
    summary: `Heard: "${cleaned}" — add Qty/Rate or Amount to complete.`,
  };
}
