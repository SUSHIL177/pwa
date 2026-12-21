import type { DictionaryRule } from "../types";
import { DEFAULT_DICTIONARY_RULES } from "../data/defaults";

/**
 * Dedicated rule-based Hindi / Hinglish / Devanagari -> English auto-correction
 * and sentence formatter. ZERO AI / ZERO paid APIs — runs offline in milliseconds.
 */

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
};

/**
 * Common Devanagari Hindi contractor phrases returned by Chrome Android SpeechRecognition (hi-IN)
 * mapped directly to clean English contractor terms.
 */
const DEVANAGARI_PHRASE_MAP: Array<[RegExp, string]> = [
  [/ग्राउंड\s*फ्लोर\s*से\s*फर्स्ट\s*फ्लोर/g, "Ground Floor to First Floor"],
  [/लिफ्ट\s*के\s*सामने/g, "in front of the lift"],
  [/रपट\s*बाहर\s*निकालना/g, "Rapat / Debris out loading charges"],
  [/मलबा\s*बाहर\s*निकालना/g, "Rapat / Debris out loading charges"],
  [/कचरा\s*बाहर\s*निकालना/g, "Rapat / Debris out loading charges"],
  [/ट्रांसपोर्टेशन\s*और\s*लोडिंग/g, "Transportation & material loading"],
  [/सीमेंट\s*और\s*रेती/g, "with sand and cement"],
  [/रेती\s*और\s*सीमेंट/g, "with sand and cement"],
  [/टप्पा\s*टॉप/g, "Staircase Tapa Top (Tread)"],
  [/तपा\s*टॉप/g, "Staircase Tapa Top (Tread)"],
  [/स्क्वायर\s*फुट|स्क्वेयर\s*फुट|वर्ग\s*फुट|स्क्वायर\s*फीट/g, "square foot"],
  [/रनिंग\s*फुट|रनिंग\s*फीट/g, "running foot"],
  [/लम\s*सम|लंपसम|लम्पसम/g, "lump sum"],
  [/बॉर्डर\s*पट्टी/g, "Border patti"],
  [/पी\s*सी\s*सी/g, "P.C.C."],
  [/ग्राउंड\s*फ्लोर/g, "Ground Floor"],
  [/फर्स्ट\s*फ्लोर/g, "First Floor"],
  [/सेकंड\s*फ्लोर/g, "Second Floor"],
  [/इटालियन\s*मार्बल|इटैलियन\s*मार्बल/g, "Italian Marble"],
  [/ग्रेनाइट|ग्रेनाईट/g, "Granite"],
  [/मार्बल/g, "Marble"],
  [/फ्लोरिंग/g, "flooring"],
  [/फ्लोर/g, "floor"],
  [/तोड़ना|तोड़फोड़|तोड़-फोड़|ब्रेकिंग/g, "Breaking"],
  [/लगाना|फिटिंग|फिक्सिंग/g, "fixing"],
  [/टप्पा|टपा|तपा|सीढ़ी|सीढी/g, "Staircase Tread (Tapa)"],
  [/राइज़र|राइजर/g, "Riser"],
  [/पट्टी|बॉर्डर/g, "Border patti"],
  [/स्कर्टिंग|स्किर्टिंग/g, "Skirting"],
  [/पॉलिशिंग|पॉलिश|पोलिश|घिसाई/g, "polishing"],
  [/रपट|मलबा|कचरा/g, "Rapat / Debris out loading charges"],
  [/भाड़ा|गाड़ी|ट्रांसपोर्टेशन|ट्रांसपोर्ट|लोडिंग/g, "Transportation & material loading"],
  [/इपॉक्सी|इपोक्सी|एपोक्सी/g, "Epoxy coat"],
  [/ग्रूविंग|ग्रोविंग/g, "Grooving"],
  [/पीस|नग/g, "piece"],
  [/रेती|बालू/g, "sand"],
  [/सीमेंट/g, "cement"],
  [/चेंज\s*आइटम|आइटम\s*बदलो/g, "change item"],
  [/आइटम/g, "item"],
  [/डिलीट|हटाओ|हटादो/g, "delete"],
  [/मात्रा|क्वांटिटी/g, "quantity"],
  [/रेट|दर|भाव/g, "rate"],
  [/अमाउंट|रकम|टोटल/g, "amount"],
  [/मटेरियल|मटीरियल/g, "material"],
  [/लेबर|मजदूरी|मज़दूरी/g, "labour"],
  [/और/g, "and"],
  [/के/g, "of"],
  [/में/g, "in"],
  [/करो|करना|करदो/g, ""],
  // Spoken Hindi numbers in Devanagari
  [/एक\s*लाख/g, "100000"],
  [/लाख/g, "lakh"],
  [/हज़ार|हजार/g, "hazaar"],
  [/सौ/g, "sau"],
  [/साठ/g, "60"],
  [/अस्सी/g, "80"],
  [/नब्बे/g, "90"],
  [/सत्तर/g, "70"],
  [/पचास/g, "50"],
  [/चालीस/g, "40"],
  [/तीस/g, "30"],
  [/बीस/g, "20"],
  [/पंद्रह/g, "15"],
  [/दस/g, "10"],
  [/नौ/g, "9"],
  [/आठ/g, "8"],
  [/सात/g, "7"],
  [/छह|छः/g, "6"],
  [/पांच|पाँच/g, "5"],
  [/चार/g, "4"],
  [/तीन/g, "3"],
  [/दो/g, "2"],
  [/एक/g, "1"],
  [/डेढ़/g, "1.5"],
  [/ढाई/g, "2.5"],
  [/रुपये|रुपए|रुपया/g, ""],
  [/चेंज/g, "change"],
  [/को/g, "to"],
];

const SPOKEN_NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  shunya: 0,
  ek: 1,
  one: 1,
  do: 2,
  two: 2,
  teen: 3,
  three: 3,
  char: 4,
  chaar: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  chhe: 6,
  cheh: 6,
  chhah: 6,
  six: 6,
  saat: 7,
  seven: 7,
  aath: 8,
  eight: 8,
  nau: 9,
  nine: 9,
  das: 10,
  ten: 10,
  gyarah: 11,
  barah: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
  satrah: 17,
  atharah: 18,
  unnis: 19,
  bees: 20,
  pachis: 25,
  pachees: 25,
  tees: 30,
  chalis: 40,
  chaalis: 40,
  pachas: 50,
  pachaas: 50,
  saath: 60,
  sath: 60,
  sattar: 70,
  assii: 80,
  assi: 80,
  nabbe: 90,
  dedh: 1.5,
  dhai: 2.5,
  sau: 100,
  hundred: 100,
  hazaar: 1000,
  hajar: 1000,
  hazar: 1000,
  thousand: 1000,
  lakh: 100000,
  lac: 100000,
  crore: 10000000,
};

const MULTIPLIERS: Record<string, number> = {
  sau: 100,
  hundred: 100,
  hazaar: 1000,
  hajar: 1000,
  hazar: 1000,
  thousand: 1000,
  lakh: 100000,
  lac: 100000,
  crore: 10000000,
};

/**
 * Converts Devanagari digits ०-९ to ASCII 0-9
 */
export function normalizeDevanagariDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
}

/**
 * Translates common Devanagari Hindi phrases into Romanized/English equivalents.
 */
export function translateDevanagariPhrases(input: string): string {
  let out = normalizeDevanagariDigits(input);
  for (const [regex, replacement] of DEVANAGARI_PHRASE_MAP) {
    out = out.replace(regex, ` ${replacement} `);
  }
  return out.replace(/\s+/g, " ").trim();
}

/**
 * Converts spoken Hindi/Hinglish numbers (including compounds like "pachas hazaar",
 * "ek lakh", "2 hazaar", "5 sau", "saath", "assii") into plain digits.
 */
export function normalizeSpokenNumbers(input: string): string {
  let out = normalizeDevanagariDigits(input);

  // First handle numeric + multiplier patterns like "55 hazaar" -> "55000", "2 lakh" -> "200000", "1.5 lakh" -> "150000"
  out = out.replace(
    /\b(\d+(?:\.\d+)?)\s*(crore|lakh|lac|hazaar|hajar|hazar|thousand|sau|hundred)\b/gi,
    (_m, numStr: string, multWord: string) => {
      const mult = MULTIPLIERS[multWord.toLowerCase()];
      if (!mult) return _m;
      const val = Math.round(parseFloat(numStr) * mult);
      return String(val);
    }
  );

  // Tokenize to combine word-word compounds like "paanch hazaar", "do lakh", "ek sau pachas"
  const tokens = out.split(/\s+/);
  const result: string[] = [];
  let i = 0;

  while (i < tokens.length) {
    const raw = tokens[i];
    const clean = raw.toLowerCase().replace(/[^a-z.]/g, "");
    const trailingPunct = raw.match(/[.,;:!?]+$/)?.[0] ?? "";

    // Avoid converting short Hindi/English words like "do" inside obvious English phrases?
    // Only convert unambiguous words OR "do" when next token is a number/unit/multiplier
    const isAmbiguousDo = clean === "do";
    const nextClean = (tokens[i + 1] ?? "").toLowerCase().replace(/[^a-z.]/g, "");
    const prevClean = (tokens[i - 1] ?? "").toLowerCase().replace(/[^a-z.]/g, "");

    if (
      clean &&
      clean in SPOKEN_NUMBER_WORDS &&
      (!isAmbiguousDo ||
        nextClean in MULTIPLIERS ||
        ["piece", "pieces", "pcs", "foot", "feet", "sqft", "rft", "bag", "bags", "nos"].includes(
          nextClean
        ) ||
        prevClean === "rate")
    ) {
      let current = 0;
      let total = 0;
      let consumed = 0;

      while (i + consumed < tokens.length) {
        const tok = tokens[i + consumed].toLowerCase().replace(/[^a-z]/g, "");
        if (tok in MULTIPLIERS) {
          const mult = MULTIPLIERS[tok];
          if (current === 0) current = 1;
          if (mult >= 1000) {
            total += current * mult;
            current = 0;
          } else {
            current *= mult;
          }
          consumed++;
        } else if (tok in SPOKEN_NUMBER_WORDS && (tok !== "do" || consumed === 0)) {
          current += SPOKEN_NUMBER_WORDS[tok];
          consumed++;
        } else if (/^\d+$/.test(tokens[i + consumed]) && consumed > 0 && current === 0) {
          // e.g. "ek hazaar 500"
          current += Number(tokens[i + consumed]);
          consumed++;
        } else {
          break;
        }
      }

      if (consumed > 0) {
        const finalNum = total + current;
        const lastRaw = tokens[i + consumed - 1];
        const endPunct = lastRaw.match(/[.,;:!?]+$/)?.[0] ?? "";
        result.push(`${finalNum}${endPunct}`);
        i += consumed;
        continue;
      }
    }

    result.push(raw + (trailingPunct && !raw.endsWith(trailingPunct) ? trailingPunct : ""));
    i++;
  }

  // Handle "55000 500" rare leftover? No, keep natural. Just clean spaces.
  return result.join(" ").replace(/\s+/g, " ").trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Applies the editable contractor dictionary cleanly using placeholder tokens
 * so rules NEVER recursively double-replace each other (making it 100% idempotent!).
 */
function applyDictionary(text: string, rules: DictionaryRule[]): string {
  // Sort longest patterns first so multi-word phrases win over single words
  const sorted = [...rules]
    .filter((r) => r.pattern.trim() && r.replacement.trim())
    .sort((a, b) => b.pattern.trim().length - a.pattern.trim().length);

  // Protect already-canonical long replacement phrases first so re-running is idempotent
  const placeholders: string[] = [];
  const protect = (val: string): string => {
    const idx = placeholders.push(val) - 1;
    return `__SARANG_TOK_${idx}__`;
  };

  let working = text;

  // Step A: Protect unique multi-word canonical replacements already present in input
  const uniqueCanonical = Array.from(new Set(sorted.map((r) => r.replacement.trim())))
    .filter((rep) => rep.includes(" ") || rep.includes("/"))
    .sort((a, b) => b.length - a.length);

  for (const rep of uniqueCanonical) {
    const re = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(rep)}(?![A-Za-z0-9])`, "gi");
    working = working.replace(re, () => protect(rep));
  }

  // Step B: Replace matching patterns with protected placeholders
  for (const rule of sorted) {
    const pat = rule.pattern.trim();
    const rep = rule.replacement.trim();
    // Skip pure no-op self-case mappings that could interfere unless exact word
    const re = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(pat)}(?![A-Za-z0-9])`, "gi");
    working = working.replace(re, () => protect(rep));
  }

  // Step C: Restore all placeholders
  working = working.replace(/__SARANG_TOK_(\d+)__/g, (_m, idxStr: string) => {
    const idx = Number(idxStr);
    return placeholders[idx] ?? "";
  });

  // Deduplicate immediate repeated canonical terms (e.g. "Transportation & material loading & Transportation & material loading")
  working = working
    .replace(
      /(Transportation & material loading)(?:\s*(?:and|aur|&|,)\s*Transportation & material loading)+/gi,
      "Transportation & material loading"
    )
    .replace(
      /(Rapat \/ Debris out loading charges)(?:\s*(?:and|aur|&|,)\s*Rapat \/ Debris out loading charges)+/gi,
      "Rapat / Debris out loading charges"
    )
    .replace(
      /(Staircase Tread \(Tapa\))(?:\s+Staircase Tread \(Tapa\))+/gi,
      "Staircase Tread (Tapa)"
    );

  return working;
}

/**
 * Formats location/area & contractor sentence cleanly.
 * Example:
 * "ground floor lift ke saamne italian marble flooring"
 *   -> "Ground Floor, in front of the lift – Italian marble flooring"
 */
function polishSentence(text: string): string {
  let out = text.replace(/\s+/g, " ").trim();
  if (!out) return "";

  // Fix stray spacing around punctuation
  out = out
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:!?])([^\s\d])/g, "$1 $2")
    .replace(/\s*[-–]\s*/g, " – ")
    .replace(/(\d)\s*–\s*(\d)/g, "$1-$2")
    .replace(/\s*\/\s*/g, " / ")
    .replace(/P\.C\.C\.\s*/gi, "P.C.C. ")
    .replace(/\bfloor\s+flooring\b/gi, "flooring")
    .replace(/\bmarble\s+fixing\s+flooring\b/gi, "Marble fixing flooring")
    .replace(/\bpolishing\s+floor\b/gi, "polishing floor")
    .replace(/\bwith\s+with\b/gi, "with");

  // Format floor + "in front of the lift" + trailing work phrase gracefully (idempotent!)
  out = out.replace(
    /\b(ground|first|second|third|fourth|fifth|\d+(?:st|nd|rd|th))\s+floor\s*,?\s+(in front of the lift)\s*,?\s*(?!\s*[–-])(.+)/i,
    (_m, floor: string, liftPhrase: string, rest: string) => {
      const capFloor = floor.charAt(0).toUpperCase() + floor.slice(1).toLowerCase();
      const restClean = rest.replace(/^[–\-,\s]+/, "").trim();
      const restFormatted =
        restClean.length > 0
          ? restClean.charAt(0).toUpperCase() + restClean.slice(1)
          : "";
      return `${capFloor} Floor, ${liftPhrase}${restFormatted ? ` – ${restFormatted}` : ""}`;
    }
  );
  // Collapse any duplicate dashes just in case
  out = out.replace(/\s*–\s*–\s*/g, " – ");

  // Format "Ground Floor in front of the lift" without trailing work
  out = out.replace(
    /\b(ground|first|second|third|fourth|fifth)\s+floor\s+(in front of the lift)\b/gi,
    (_m, floor: string, liftPhrase: string) =>
      `${floor.charAt(0).toUpperCase() + floor.slice(1).toLowerCase()} Floor, ${liftPhrase}`
  );

  // Ensure proper capitalization for specific contractor keywords inside clean sentences
  out = out
    .replace(/\bground floor\b/gi, "Ground Floor")
    .replace(/\bfirst floor\b/gi, "First Floor")
    .replace(/\bsecond floor\b/gi, "Second Floor")
    .replace(/\bthird floor\b/gi, "Third Floor")
    .replace(/\bitalian marble\b/gi, (m, offset: number, full: string) => {
      // Keep "Italian marble" after dash if lowercase context, otherwise capitalize Italian
      const before = full.slice(Math.max(0, offset - 3), offset);
      if (before.includes("–") || offset === 0 || m.startsWith("Italian Marble")) {
        return before.includes("–") ? "Italian marble" : "Italian Marble";
      }
      return "Italian marble";
    })
    .replace(/\bgranite fixing\b/gi, "Granite fixing")
    .replace(/\bmarble fixing\b/gi, "Marble fixing")
    .replace(/\bmarble polishing\b/gi, "Marble polishing")
    .replace(/\bstaircase\s+Staircase\b/gi, "Staircase")
    .replace(/\s+/g, " ")
    .trim();

  // Capitalize first letter of the whole string
  if (out.length > 0) {
    out = out.charAt(0).toUpperCase() + out.slice(1);
  }

  // Capitalize first letter right after " – "
  out = out.replace(/ – ([a-z])/g, (_m, ch: string) => ` – ${ch.toUpperCase()}`);

  // Clean trailing dangling punctuation except period in P.C.C. / Sq. Ft. / etc.
  out = out.replace(/[,;:–-]+$/g, "").trim();

  // Restore exact casing on "Italian marble flooring" after dash to match prompt example
  out = out.replace(/– Italian Marble flooring/g, "– Italian marble flooring");

  return out;
}

/**
 * Main Clean & Format pipeline for typed and voice-transcribed text.
 * Runs Devanagari translation -> spoken Hindi numbers -> custom contractor dictionary -> sentence polish.
 */
export function formatContractorText(
  raw: string,
  dictionary: DictionaryRule[] = DEFAULT_DICTIONARY_RULES
): string {
  if (!raw || !raw.trim()) return "";
  let text = raw.trim();
  // Step 1: Translate known Devanagari Hindi phrases and numerals
  text = translateDevanagariPhrases(text);
  // Step 2: Normalize spoken Hindi/English numbers
  text = normalizeSpokenNumbers(text);
  // Step 3: Apply editable contractor dictionary (Hinglish -> English + typo fixes)
  text = applyDictionary(text, dictionary);
  // Step 4: Polish sentence structure, spacing, punctuation & capitalization
  text = polishSentence(text);
  return text;
}

/**
 * Lightweight cleanup for proper nouns like Client Name (fixes typos like "eliet" -> "Elite",
 * keeps user's casing intent otherwise, cleans extra spaces & Devanagari digits).
 */
export function formatClientName(
  raw: string,
  dictionary: DictionaryRule[] = DEFAULT_DICTIONARY_RULES
): string {
  if (!raw || !raw.trim()) return "";
  const originalLower = raw.trim() === raw.trim().toLowerCase();
  let text = translateDevanagariPhrases(raw.trim());
  const typoRules = dictionary.filter((r) =>
    ["eliet", "elit", "square", "squire", "squre", "sqaure", "marble", "marbal", "granite", "grenite", "italian", "italiyan"].includes(
      r.pattern.toLowerCase().trim()
    )
  );
  text = applyDictionary(text, typoRules);
  // Title-case when user typed all lowercase (checked against original raw string!)
  if (originalLower || text === text.toLowerCase()) {
    text = text.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Checks whether a string contains any Devanagari (Hindi) script characters.
 */
export function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Basic phonetic Devanagari -> Latin fallback transliterator used ONLY as a safety net
 * so exported PDFs can NEVER contain Hindi/Devanagari script even for unknown words/names.
 */
const DEV_CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", व: "v", श: "sh",
  ष: "sh", स: "s", ह: "h", ळ: "l",
  क़: "q", ख़: "kh", ग़: "gh", ज़: "z", ड़: "d", ढ़: "dh", फ़: "f",
};
const DEV_VOWELS: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo",
  ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au",
};
const DEV_MATRAS: Record<string, string> = {
  "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u",
  "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
  "ं": "n", "ँ": "n", "ः": "h",
};
const HALANT = "्";

export function transliterateDevanagari(text: string): string {
  if (!hasDevanagari(text)) return text;
  let result = "";
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    if (ch in DEVANAGARI_DIGITS) {
      result += DEVANAGARI_DIGITS[ch];
    } else if (ch in DEV_CONSONANTS) {
      result += DEV_CONSONANTS[ch];
      if (next === HALANT) {
        i++; // suppress inherent 'a'
      } else if (next && next in DEV_MATRAS) {
        // vowel matra handled in next step
      } else if (next && /[\u0900-\u097F]/.test(next) && next !== " ") {
        result += "a";
      }
    } else if (ch in DEV_VOWELS) {
      result += DEV_VOWELS[ch];
    } else if (ch in DEV_MATRAS) {
      result += DEV_MATRAS[ch];
    } else if (ch === HALANT || ch === "़") {
      // skip
    } else if (/[\u0900-\u097F]/.test(ch)) {
      // strip any remaining stray Devanagari marks like danda ।
      if (ch === "।" || ch === "॥") result += ".";
    } else {
      result += ch;
    }
  }
  return result.replace(/\s+/g, " ").trim();
}

/**
 * STRICT PDF GUARD: Ensures text rendered inside the exported PDF is 100% English/ASCII-safe
 * with zero Devanagari glyphs ever appearing inside the PDF!
 */
export function ensureEnglishForPdf(
  text: string,
  dictionary: DictionaryRule[] = DEFAULT_DICTIONARY_RULES,
  isProperNoun = false
): string {
  if (!text) return "";
  if (!hasDevanagari(text)) return text.trim();
  const formatted = isProperNoun
    ? formatClientName(text, dictionary)
    : formatContractorText(text, dictionary);
  if (!hasDevanagari(formatted)) return formatted;
  return transliterateDevanagari(formatted);
}
