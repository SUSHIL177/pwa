# SARANG ENTERPRISES — Quotations & Bills PWA (`sarang-quotes`)

Offline-first **Progressive Web App (PWA)** built with **React + TypeScript + Vite + Tailwind CSS** for creating, managing, and exporting crisp English A4 PDF **Quotations** and **Bills** for **SARANG ENTERPRISES**.

- **Zero paid AI APIs, zero cloud databases, zero logins** — everything runs locally in the browser (`IndexedDB` + `localStorage`).
- **Bilingual UI (`EN | हिंदी`)** — every menu, button, label, preset, alert, and help guide translates to Hindi while **all exported PDFs remain strictly in English**.
- **Voice-First Input (Web Speech API)** — supports Hindi / Hinglish (`hi-IN`) and English India (`en-IN`) with contractor phrase parsing and edit commands.
- **Upload Note / Photo → Quotation (Free Client-Side OCR via `tesseract.js`)** — snap or upload handwritten/printed notes (Android camera `accept="image/*"` supported), zoomable image preview alongside an editable review table, Hinglish/typo cleanup via `textFormatter.ts`, detects `Qty × Rate`, `@`, unit-rate rows, and Lump Sum amounts — runs 100% locally in the browser using self-hosted `./tesseract/` assets with zero API keys or uploads.
- **Real-Time Zero-Delay Auto-Calculation** — sanitized decimal inputs (`inputMode="decimal"`, ignores accidental spaces/commas/₹, zero `NaN`), instant `onChange` line amounts, clearing `Unit` & `Rate` on `Lump Sum` switch, live section subtotals, Grand Total (+ optional GST), and Indian-system `Amount in Words`.
- **Smart Hinglish → English Auto-Formatter (`src/utils/textFormatter.ts`)** — editable dictionary, Devanagari support, spoken Hindi numbers, typo correction, and sentence polish.
- **Exact A4 Portrait PDF Export (`html2pdf.js` + `@media print`)** — clean blank footer, Indian comma formatting (`1,32,150.00`), tabular lining numerals, optional letterhead & GST toggles, single cream payment note box, and WhatsApp sharing via Web Share API.
- **Unrestricted Editing & Delete Controls** — free-text inputs everywhere (custom PDF heading, company overrides, client address, custom units, optional presets), dynamic sections (add, rename, reorder, delete), drag-and-drop & arrow reordering of items across sections, multiple custom note bullets, editable Amount in Words override & signature labels, full Add/Edit/Delete CRUD in Settings (units, presets, dictionary rules), and confirmation dialogs + Undo on every delete action.
- **Installable PWA** — includes `public/manifest.json`, branded icons, and a build-time precaching Service Worker (`sw.js`).

## Getting Started

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build production dist/ + sw.js
npm run preview  # Preview production build
```

See [`USER_GUIDE.md`](./USER_GUIDE.md) for the complete contractor guide (also available in English & Hindi inside the app's **Guide** tab).
