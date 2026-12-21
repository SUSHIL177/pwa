# SARANG ENTERPRISES — Quotations & Bills PWA User Guide

Welcome to the **SARANG ENTERPRISES Quotations & Bills App** — a simple, free, offline-first app designed for fast quotation and bill creation on an Android phone, with **Voice Input**, **Hindi / English menus**, and crisp **English-only A4 PDF export**.

- **No Login Required**
- **No Paid AI or Monthly Fees**
- **All Data Saved Safely on Your Phone** (`IndexedDB` + `localStorage`)

---

## 1. How to Install on Android Phone

You do not need the Play Store. Install it directly from **Google Chrome**:

1. Open the app link in **Google Chrome** on your Android phone.
2. Tap the **three-dot menu (`⋮`)** at the top-right corner of Chrome.
3. Tap **"Add to Home Screen"** (or **"Install App"**).
4. Tap **"Install"** / **"Add"** to confirm.
5. The red **`SE`** (**Sarang Quotes**) icon will appear on your home screen just like a regular app.
6. The first time you tap any **Microphone** button, tap **"Allow"** when Chrome asks for Microphone permission.

> **Tip:** Open the app once while connected to the internet so it saves all files to your phone for 100% offline use later.

---

## 2. How to Switch App Language (`EN | हिंदी`)

You can switch the app menus between **English** and **Hindi** anytime with one tap:

1. Look at the **top-right corner** of the header bar for the **`EN | हिंदी`** toggle button.
2. Tap **`हिंदी`** to switch **every app element** to Hindi — navigation tabs, buttons (`+ नया बनाएँ`, `सहेजें`, `PDF देखें`, `व्हाट्सएप पर शेयर करें`), form labels (`ग्राहक का नाम`, `जगह / एरिया`, `तारीख`, `मज़दूरी और सफाई का काम`, `मटेरियल और ट्रांसपोर्ट`), presets, toggle buttons, alerts, settings, and the in-app Help Guide.
3. You can also set your default language inside **Settings → App Menu Language**.

> **CRITICAL NOTE:**  
> *Changing the app language to Hindi only changes the app menus for easy use. Your final PDF quotation will **always** be generated in English only.*

---

## 3. How to Create a New Quotation or Bill

1. From the **Quotes** home screen, tap **`+ New Quote`** (Hindi: **`+ नया बनाएँ`**).
2. At the top of the editor, set your **Document Controls**:
   - **Document Type:** Switch between **`QUOTATION`** and **`BILL`**.
   - **Letterhead Toggle:**
     - **With Letterhead (ON):** Shows **SARANG ENTERPRISES** in bold red (`#C81E1E`) in the PDF header and signature block.
     - **Plain Paper (OFF):** Hides the company name, branding, and signatory company label — ideal when printing onto pre-printed letterhead paper or sending a plain estimate.
   - **GST Option:**
     - **Without GST (OFF — Default):** Removes **every** GST row, percentage, column, and note from both the screen summary and the PDF. Zero mention of GST anywhere.
     - **Include GST (ON):** Reveals rate buttons (`5%`, `12%`, `18%`, `28%`, or custom `%`) and lets you choose **`CGST + SGST (50/50)`** or **`Single GST / IGST`**. Grand Total and *Amount in Words* update automatically.
   - **Cheque Payment Note Toggle:** ON by default with an editable payee name:
     *"If cheque is issued for payment then cheque to be name by - ANITA RAMAVATAR KUMAVAT"*. Toggle OFF to hide it completely.
3. Fill in **Client & Job Details** (all completely free-text):
   - **Custom PDF Heading:** Quick buttons for **`QUOTATION`**, **`BILL`**, **`ESTIMATE`**, or type any custom heading (*TAX INVOICE*, *PROFORMA INVOICE*, *WORK ORDER*, etc.).
   - **Client Box Label:** Defaults to `QUOTED TO` / `BILLED TO`, freely editable.
   - **Company Name Override:** Editable per document when Letterhead is ON.
   - **Document No.** & **Date** (auto-filled, editable).
   - **Client Name**, optional **Client Address**, and optional **Client WhatsApp No.**
   - **Location / Area** and **Subject** (free-text for any trade, with optional quick-fill suggestion chips).

---

## 4. How to Add Items Using Voice (Hindi / Hinglish / English)

The app uses your phone's built-in **Web Speech API** (free, zero AI cost).

1. Inside the editor, tap the big red **`Speak to Add Item / Edit`** button — or tap the small **Mic icon** next to *Client Name*, *Location / Area*, *Subject*, or any item *Description*.
2. Choose your voice language:
   - **`Hindi / Hinglish (hi-IN)`**
   - **`English India (en-IN)`**
3. Speak one line item or edit command clearly.
4. Check the confirmation toast at the bottom — tap **`Undo`** immediately if you want to revert the change.
5. Anytime you type Hinglish or make a spelling mistake, tap **`Clean & Format`** inside the text box to convert it into clean English automatically!

### Spoken Examples (Adding Items)

| What You Say | What the App Adds (Always English) |
|---|---|
| *"Breaking flooring 60 square foot rate 50"* | Labour: `Breaking flooring` \| `Sq. Ft.` \| Qty `60` \| Rate `50.00` \| `₹3,000.00` |
| *"Staircase tapa top granite fixing 160 running foot 190"* | Labour: `Staircase Tapa Top (Tread) – Granite fixing` \| `R. Ft.` \| Qty `160` \| Rate `190.00` \| `₹30,400.00` |
| *"Italian marble 3 piece lump sum 55000"* | Material: `Materials (Italian Marble – 3 pieces)` \| `Lump Sum` \| `₹55,000.00` |
| *"Marble polishing 8000 lump sum"* | Labour: `Marble polishing floor` \| `Lump Sum` \| `₹8,000.00` |
| *"Rapat bahar nikalna 6000"* | Labour: `Rapat / Debris out loading charges` \| `Lump Sum` \| `₹6,000.00` |
| *"Transportation aur loading 4500"* | Material: `Transportation & material loading` \| `Lump Sum` \| `₹4,500.00` |

### Spoken Examples (Editing & Deleting)

| What You Say | What the App Does |
|---|---|
| *"change item 2 quantity to 160"* | Updates Item **#2** Qty to `160` and recalculates amount |
| *"delete item 4"* | Removes Item **#4** (with **Undo** button) |
| *"make material 40000"* | Updates the Material lump sum amount to `₹40,000.00` |

> **Tip:** Spoken Hindi numbers (`saath` → 60, `assii` → 80, `sau` → 100, `hazaar` → 1000, `lakh` → 100000) and common Hinglish terms (`tapa`, `todna`, `lagana`, `ghisai`, `rapat`, `malba`, `bhada`, `apoxi`, `patti`, `marbal`, `grenite`) are converted automatically! You can edit or add words in **Settings → Hindi / Hinglish → English Dictionary**.

---

## 5. Unrestricted Sections, Custom Units, Notes & Complete Delete Controls

Every section, field, preset, and unit is open-ended — use it for **civil work, marble/granite, tiling, waterproofing, plumbing, painting, electrical, POP, carpentry**, or anything else:

- **Custom Sections:**
  - Rename any section heading directly inside the editor (e.g., rename *Labour & Cleaning / Debris Work* to *Waterproofing Work* or *Internal Plumbing*).
  - Tap **`+ Add Custom Section`** to add a 3rd, 4th, or 5th section (*Electrical Work*, *Painting & Putty Work*, etc.) and pick color badges.
  - Reorder sections with `↑` / `↓`, or delete an entire section (e.g., remove Material for labour-only quotes) with a confirmation dialog + Undo.
- **Free-Text Line Items & Custom Units:**
  - All presets are purely **optional quick-fill suggestions**. Type or speak any custom work description.
  - **Unit** is a free-text box with suggestions (`Sq. Ft.`, `R. Ft.`, `Pcs.`, `Nos.`, `Kg`, `Bags`, `Job`, `Point`, `Lot`, `Ltr.`, `Mtr.`, `Brass`, `Trip`, `Day`, `Set`) — type **any** custom unit directly!
  - Switch anytime between **`Qty × Rate`** (where editing `Amount (₹)` directly updates `Rate`) and **`Lump Sum`**.
  - **Reorder items** via drag-and-drop handle (`⋮⋮`) or `↑` / `↓` arrows, and move any item to **any section** via its Section dropdown.
- **Multiple Custom Note Bullet Points:**
  - Add unlimited bullet points under **Notes & Terms** (payment terms, advance %, site water/electricity notes, etc.), pick optional suggestions, reorder, edit, or delete individual notes.
- **Amount in Words Override & Signatures:**
  - *Amount in Words* auto-calculates by default, with a manual override box and 1-tap **`Reset to Auto`** button.
  - Customize **`Client's Signature`** and **`Authorized Signatory`** labels per document or in **Settings**.
- **Full CRUD in Settings:** Add, edit, and delete any **Unit suggestion**, **Preset work item**, or **Hindi → English Dictionary rule** (all deletions ask *"Are you sure?"* with Undo).
- **Complete Delete Controls (With Confirmation):** Every Delete button (`🗑️`) — saved quotation/bill, line item, entire section, note bullet, preset, unit, and dictionary rule — prompts for confirmation and supports Undo.

### Upload Note / Photo → Quotation (Free Client-Side OCR)
1. Tap **`Upload Note / Photo`** on either the **Home Screen** or the **Editor**.
2. Choose **Take Photo (Camera)** on Android or **Choose Photo / Gallery** (`accept="image/*"`).
3. Review the zoomable photo at the top alongside the parsed editable rows (supports `60 x 50`, `60 * 50`, `80 @ 190`, `160 rft 85`, table rows, and Lump Sum lines like `Rapat 6000` / `Material 55000`).
4. Fix any misread handwritten digits, switch rows between `Qty × Rate` and `Lump Sum`, delete bad rows, pick sections, and tap **`Add to Quotation`**.
5. *Tip: Clear, well-lit photos work best. Always verify handwritten numbers before clicking Add.*
6. Runs **100% free & locally in your browser** via `tesseract.js` — zero paid APIs or photo uploads.

### Real-Time Instant Auto-Calculation
- Every keystroke updates **Amount (`Qty × Rate`)**, **Section Sub-Totals**, **Grand Total (+ optional GST)**, and Indian-system **Amount in Words** instantaneously.
- Switching an item to **Lump Sum** clears `Unit` and `Rate` and makes `Amount` directly editable.
- Accidental spaces, commas, and `₹` signs are sanitized automatically with zero `NaN` errors.

---

## 6. How to Preview, Save PDF & Share on WhatsApp

1. Tap **`PDF View`** (or **`View PDF`** inside the editor).
2. Inspect the live A4 Portrait preview:
   - **Bold Red (`#C81E1E`)** company header & signatory name *(only when Letterhead is ON)*
   - **Dark Slate (`#2D3748`)** title badge & table header
   - **Soft Gray (`#F8FAFC`)** `QUOTED TO` & `DETAILS` info cards
   - Tabular aligned right-hand Indian numbers (e.g., `1,32,150.00`)
   - Separate shaded `Sub-Total (Labour & Cleaning)` and `Sub-Total (Material & Transportation)` rows, optional GST rows, and bold `GRAND TOTAL`
   - **Soft Green (`#F0FDF4`)** `Amount in Words` bar
   - **Single Cream (`#FFFBEB`)** Cheque Payment Note box *(when enabled)*
   - **Completely blank footer** (no page numbers, URLs, or app watermarks)
3. Tap **`Save PDF`** — automatically downloads with a clean name such as:  
   `Quotation_Elite_Square_21-12-2026.pdf` (or `Bill_Elite_Square_21-12-2026.pdf`).
4. Tap **`Share on WhatsApp`**:
   - On **Android Chrome**, the native share sheet opens with the **actual PDF attached** — select WhatsApp and tap Send!
   - On **desktop browsers**, it downloads the PDF and opens WhatsApp Web with a pre-written English summary so you can simply attach the file.
5. Need direct vector printing? Tap **`Print / Save A4`**. (In Chrome print dialog, ensure *Headers and footers* is turned OFF.)

---

## 7. How to Duplicate, Edit & Delete Old Quotations

Open the **`Quotes`** tab to manage all saved work:

- **Search & Filter:** Search by client name, location, subject, or document number; filter by **`All`**, **`Quotations`**, or **`Bills`**.
- **Duplicate:** Tap **`Duplicate`** (`कॉपी बनाएँ`) on any past job to copy all line items into a fresh draft with a new document number and today's date — huge time-saver for repeat jobs!
- **Edit:** Tap **`Edit`** (`बदलें`) to modify prices, add items, or switch a `QUOTATION` to a `BILL`.
- **Delete:** Tap **`Delete`** (`हटाएँ`), confirm, and tap **`Undo`** on the toast if you changed your mind.

---

## 8. Offline Usage & Troubleshooting

### What Works 100% Offline (No Internet Needed)
- Opening the installed app from your Android Home Screen
- Viewing, searching, duplicating, editing, and deleting all quotations & bills
- Typing line items, using **Quick-Pick Presets**, and using **Clean & Format** (Hinglish → English dictionary)
- Automatic totals, GST math, Indian comma grouping, and *Amount in Words*
- **Generating & saving A4 PDFs** (`html2pdf.js` runs completely inside your browser)
- Exporting & restoring JSON backups

### What May Require Internet
- **Voice Microphone (`hi-IN` / `en-IN`):** On some Android phones, Chrome's built-in Speech Recognition sends audio to Google speech servers. If you are inside a basement with no signal and see a *network error*, simply type the phrase or tap Quick-Pick Presets instead.
- **Sending on WhatsApp:** Sharing the PDF file to a client over WhatsApp requires mobile data/Wi-Fi.

### Common Troubleshooting
- **Mic won't start:** Check Chrome → tap the lock/settings icon in the address bar → **Permissions → Microphone → Allow**.
- **Hindi words appear in a field before PDF export:** Tap **`Clean & Format`** inside the box, or tap **`Auto-Convert to English`** if the warning banner appears on the PDF Preview screen.
- **Backing up your data (No Cloud):** All quotations live only on your phone. Once a month, go to **Settings → Download Backup (.json)** and save the file to your phone/Google Drive/WhatsApp *Saved Messages*. Use **Restore Backup (.json)** anytime on a new phone.
- **Updating the app:** When a newer version is deployed, an **"Update Now"** banner appears at the top while online. Tap it to refresh to the latest version without losing your saved quotations.
