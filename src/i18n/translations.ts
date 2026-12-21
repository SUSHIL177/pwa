import type { AppLanguage } from "../types";

export interface GuideSection {
  id: string;
  icon: string;
  title: string;
  summary: string;
  steps: string[];
  examples?: Array<{ say: string; result: string }>;
  tip?: string;
}

export interface TranslationBundle {
  appName: string;
  appTagline: string;
  langToggleNote: string;
  offlineBadge: string;
  onlineReadyBadge: string;
  updateAvailable: string;
  updateBtn: string;

  // Navigation
  navQuotes: string;
  navCreate: string;
  navPreview: string;
  navGuide: string;
  navSettings: string;

  // Actions
  newQuoteBtn: string;
  saveBtn: string;
  savedToast: string;
  previewPdfBtn: string;
  shareWhatsappBtn: string;
  printBtn: string;
  editBtn: string;
  duplicateBtn: string;
  deleteBtn: string;
  cancelBtn: string;
  confirmBtn: string;
  undoBtn: string;
  closeBtn: string;
  cleanFormatBtn: string;
  formattedToast: string;
  addBtn: string;
  resetBtn: string;
  backBtn: string;
  saveChangesBtn: string;

  // List view
  allFilter: string;
  quotationsFilter: string;
  billsFilter: string;
  searchPlaceholder: string;
  noDocsTitle: string;
  noDocsDesc: string;
  totalQuotesStat: string;
  totalBillsStat: string;
  totalValueStat: string;
  itemsCountSuffix: string;
  sampleBadge: string;
  deleteDocTitle: string;
  deleteDocMsg: string;
  duplicatedToast: string;
  deletedDocToast: string;
  gstIncludedBadge: string;
  noGstBadge: string;
  withLetterheadBadge: string;
  plainPaperBadge: string;

  // Editor toggles & labels
  docTypeLabel: string;
  customDocTitleLabel: string;
  customDocTitlePlaceholder: string;
  infoBoxLabelField: string;
  infoBoxLabelPlaceholder: string;
  quotationLabel: string;
  billLabel: string;
  estimateLabel: string;
  letterheadLabel: string;
  letterheadOn: string;
  letterheadOff: string;
  letterheadOnDesc: string;
  letterheadOffDesc: string;
  docCompanyOverrideLabel: string;
  gstLabel: string;
  gstOff: string;
  gstOn: string;
  gstRateLabel: string;
  gstCustomLabel: string;
  gstSplitLabel: string;
  gstSplitOption: string;
  gstSingleOption: string;
  paymentNoteLabel: string;
  paymentNoteOn: string;
  paymentNoteOff: string;
  chequePayeeLabel: string;
  chequePayeePlaceholder: string;
  customPaymentNoteLabel: string;
  customPaymentNotePlaceholder: string;

  // Form fields
  detailsSectionTitle: string;
  docNumberLabel: string;
  clientNameLabel: string;
  clientNamePlaceholder: string;
  clientAddressLabel: string;
  clientAddressPlaceholder: string;
  clientPhoneLabel: string;
  clientPhonePlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  dateLabel: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  notesSectionTitle: string;
  addNoteBtn: string;
  notePlaceholder: string;
  emptyNotesText: string;
  deleteNoteTitle: string;
  deleteNoteMsg: string;
  deletedNoteToast: string;
  suggestionsLabel: string;
  englishPdfHint: string;

  // Signatures & Words Override
  wordsAndSignSectionTitle: string;
  amountWordsOverrideLabel: string;
  amountWordsOverridePlaceholder: string;
  resetAutoWordsBtn: string;
  autoWordsBadge: string;
  manualWordsBadge: string;
  authorizedSignatoryLabel: string;
  clientSignatureLabel: string;

  // Voice
  speakButtonTitle: string;
  speakButtonSub: string;
  voiceModalTitle: string;
  voiceLangLabel: string;
  voiceHindiOption: string;
  voiceEnglishOption: string;
  voiceTapToStart: string;
  voiceListening: string;
  voiceStopBtn: string;
  voiceOfflineWarning: string;
  voiceUnsupportedWarning: string;
  voiceMicDenied: string;
  voiceNoSpeech: string;
  voiceNetworkError: string;
  voiceTryExamples: string;
  voiceTypeTestLabel: string;
  voiceTypeTestPlaceholder: string;
  voiceRunPhraseBtn: string;
  voiceClearItemNotFound: string;
  voiceSectionUpdated: string;
  voiceNeedMoreInfo: string;
  voiceAddAsNoteBtn: string;
  voiceFieldListening: string;

  // Dynamic Sections & Line Items
  labourSectionTitle: string;
  materialSectionTitle: string;
  addSectionBtn: string;
  newSectionPlaceholder: string;
  sectionTitleLabel: string;
  sectionColorLabel: string;
  renameSectionHint: string;
  deleteSectionBtn: string;
  deleteSectionTitle: string;
  deleteSectionMsg: string;
  deletedSectionToast: string;
  emptySectionsText: string;
  addItemToSectionBtn: string;
  sectionSelectLabel: string;
  dragToReorderHint: string;
  quickPresetsTitle: string;
  quickPresetsHint: string;
  calculatedMode: string;
  lumpSumMode: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  unitLabel: string;
  unitPlaceholder: string;
  qtyLabel: string;
  rateLabel: string;
  amountLabel: string;
  amountDirectEditHint: string;
  lumpSumNoteLabel: string;
  lumpSumNotePlaceholder: string;
  moveUp: string;
  moveDown: string;
  emptySectionText: string;
  deleteItemTitle: string;
  deleteItemMsg: string;
  deleteItemToast: string;

  // Summary bar
  labourSubtotalLabel: string;
  materialSubtotalLabel: string;
  subTotalLabel: string;
  grandTotalLabel: string;
  amountInWordsLabel: string;
  expandSummary: string;
  hideSummary: string;

  // Preview view
  previewTitle: string;
  pdfEnglishBanner: string;
  pdfFilenameLabel: string;
  pdfBlankFooterNote: string;
  pdfGenerating: string;
  pdfSavedToast: string;
  pdfSharedToast: string;
  pdfFallbackToast: string;
  pdfErrorToast: string;
  devanagariWarnTitle: string;
  devanagariWarnBody: string;
  autoFixEnglishBtn: string;
  zoomFit: string;
  zoomFull: string;
  editThisDocBtn: string;

  // Settings view
  settingsTitle: string;
  appLanguageSetting: string;
  voiceLanguageSetting: string;
  companySectionTitle: string;
  companyNameLabel: string;
  companySubtitleLabel: string;
  companyPhoneLabel: string;
  companyAddressLabel: string;
  defaultsSectionTitle: string;
  docPrefixQuoteLabel: string;
  docPrefixBillLabel: string;
  unitsSectionTitle: string;
  unitsHint: string;
  unitInputPlaceholder: string;
  deleteUnitTitle: string;
  deleteUnitMsg: string;
  resetUnitsDefaultsBtn: string;
  presetsSectionTitle: string;
  addPresetBtn: string;
  editPresetTitle: string;
  presetNameEnLabel: string;
  presetNameHiLabel: string;
  presetDescPdfLabel: string;
  presetSectionLabel: string;
  presetModeLabel: string;
  presetRateLabel: string;
  presetAmountLabel: string;
  deletePresetTitle: string;
  deletePresetMsg: string;
  resetPresetsDefaultsBtn: string;
  dictionarySectionTitle: string;
  dictionaryHint: string;
  dictPatternPlaceholder: string;
  dictReplacementPlaceholder: string;
  addDictRuleBtn: string;
  deleteDictTitle: string;
  deleteDictMsg: string;
  resetDictDefaultsBtn: string;
  backupSectionTitle: string;
  backupHint: string;
  exportBackupBtn: string;
  importBackupBtn: string;
  backupExportedToast: string;
  backupImportedToast: string;
  backupErrorToast: string;
  settingsSavedToast: string;
  resetDemoBtn: string;
  resetDemoConfirmTitle: string;
  resetDemoConfirmMsg: string;

  // Help Guide
  guideTitle: string;
  guideSubtitle: string;
  guideSections: GuideSection[];

  // OCR Upload / Note Scanner
  uploadNoteBtn: string;
  uploadNoteSub: string;
  ocrModalTitle: string;
  ocrFreeLocalBadge: string;
  ocrTipText: string;
  ocrTakePhotoBtn: string;
  ocrChoosePhotoBtn: string;
  ocrDropHint: string;
  ocrEnhanceLabel: string;
  ocrScanningTitle: string;
  ocrStagePreprocessing: string;
  ocrStageLoading: string;
  ocrStageRecognizing: string;
  ocrStageParsing: string;
  ocrImagePreviewTitle: string;
  ocrZoomFit: string;
  ocrConfidenceLabel: string;
  ocrRawTextToggle: string;
  ocrReparseBtn: string;
  ocrRescanEnhancedBtn: string;
  ocrRescanRawBtn: string;
  ocrTargetDocLabel: string;
  ocrTargetNewDocOption: string;
  ocrAssignAllLabel: string;
  ocrApplyAllBtn: string;
  ocrAddBlankRowBtn: string;
  ocrReviewTitle: string;
  ocrNoRowsTitle: string;
  ocrNoRowsDesc: string;
  ocrVerifyHint: string;
  ocrAddToQuoteBtn: string;
  ocrScanAnotherBtn: string;
  ocrAddedToast: string;
  ocrErrorTitle: string;
  ocrErrorMsg: string;
  ocrRetryBtn: string;
  ocrRowLowConfidence: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  en: {
    appName: "SARANG ENTERPRISES",
    appTagline: "Quotations & Bills",
    langToggleNote:
      "Note: Changing the app language to Hindi only changes the app menus for easy use. Your final PDF quotation will always be generated in English.",
    offlineBadge: "Offline Mode",
    onlineReadyBadge: "Offline Ready",
    updateAvailable: "New app version available",
    updateBtn: "Update Now",

    navQuotes: "Quotes",
    navCreate: "New / Edit",
    navPreview: "PDF View",
    navGuide: "Guide",
    navSettings: "Settings",

    newQuoteBtn: "+ New Quote",
    saveBtn: "Save",
    savedToast: "Saved on this device",
    previewPdfBtn: "View PDF",
    shareWhatsappBtn: "Share on WhatsApp",
    printBtn: "Print / Save A4",
    editBtn: "Edit",
    duplicateBtn: "Duplicate",
    deleteBtn: "Delete",
    cancelBtn: "Cancel",
    confirmBtn: "Confirm",
    undoBtn: "Undo",
    closeBtn: "Close",
    cleanFormatBtn: "Clean & Format",
    formattedToast: "Text cleaned & formatted in English",
    addBtn: "Add",
    resetBtn: "Reset",
    backBtn: "Back",
    saveChangesBtn: "Save Changes",

    allFilter: "All",
    quotationsFilter: "Quotations",
    billsFilter: "Bills",
    searchPlaceholder: "Search client, location, subject, or number...",
    noDocsTitle: "No quotations or bills yet",
    noDocsDesc: "Tap '+ New Quote' to create your first professional English PDF for any type of work.",
    totalQuotesStat: "Quotations",
    totalBillsStat: "Bills",
    totalValueStat: "Total Value",
    itemsCountSuffix: "items",
    sampleBadge: "Sample",
    deleteDocTitle: "Delete this document?",
    deleteDocMsg: "This will permanently remove this quotation/bill from your phone. You can tap Undo right after if needed.",
    duplicatedToast: "Duplicated as a new draft",
    deletedDocToast: "Document deleted",
    gstIncludedBadge: "GST",
    noGstBadge: "No GST",
    withLetterheadBadge: "Letterhead",
    plainPaperBadge: "Plain",

    docTypeLabel: "Document Type & Custom Heading",
    customDocTitleLabel: "Custom PDF Heading (Type anything)",
    customDocTitlePlaceholder: "e.g. QUOTATION, ESTIMATE, TAX INVOICE, WORK ORDER",
    infoBoxLabelField: "Client Box Label (Optional)",
    infoBoxLabelPlaceholder: "e.g. QUOTED TO, BILLED TO, PREPARED FOR",
    quotationLabel: "QUOTATION",
    billLabel: "BILL",
    estimateLabel: "ESTIMATE",
    letterheadLabel: "Letterhead & Company Name",
    letterheadOn: "With Letterhead",
    letterheadOff: "Plain Paper",
    letterheadOnDesc: "Shows company name in bold red on header & signature",
    letterheadOffDesc: "Hides company name for pre-printed letterhead paper",
    docCompanyOverrideLabel: "Company Name on This PDF",
    gstLabel: "GST Option",
    gstOff: "Without GST",
    gstOn: "Include GST",
    gstRateLabel: "GST Rate (%)",
    gstCustomLabel: "Custom %",
    gstSplitLabel: "Tax Format",
    gstSplitOption: "CGST + SGST (50/50)",
    gstSingleOption: "Single GST / IGST",
    paymentNoteLabel: "Cheque Payment Note",
    paymentNoteOn: "Show Note",
    paymentNoteOff: "Hide Note",
    chequePayeeLabel: "Cheque Payee Name",
    chequePayeePlaceholder: "e.g. ANITA RAMAVATAR KUMAVAT",
    customPaymentNoteLabel: "Custom Payment Note Text (Optional Override)",
    customPaymentNotePlaceholder: "Leave blank for default cheque note text",

    detailsSectionTitle: "Client & Job Details",
    docNumberLabel: "Document No.",
    clientNameLabel: "Client Name",
    clientNamePlaceholder: "Type any client or company name",
    clientAddressLabel: "Client Address (Optional)",
    clientAddressPlaceholder: "Type street, building, city, PIN...",
    clientPhoneLabel: "Client WhatsApp No. (Optional)",
    clientPhonePlaceholder: "10-digit mobile number",
    locationLabel: "Location / Area (Free text)",
    locationPlaceholder: "Type any site location, flat, floor, or area...",
    dateLabel: "Date",
    subjectLabel: "Subject (Free text)",
    subjectPlaceholder: "e.g. Waterproofing, Plumbing, Electrical, Painting, Civil Work...",
    notesSectionTitle: "Notes & Terms (Bullet Points)",
    addNoteBtn: "+ Add Note Bullet",
    notePlaceholder: "Type any term, payment schedule, or site note...",
    emptyNotesText: "No extra notes added yet. Tap '+ Add Note Bullet' or pick a suggestion below.",
    deleteNoteTitle: "Delete this note?",
    deleteNoteMsg: "Are you sure you want to remove this note bullet point?",
    deletedNoteToast: "Note removed",
    suggestionsLabel: "Optional quick-fill:",
    englishPdfHint: "Type or speak anything — Hinglish auto-cleans to English.",

    wordsAndSignSectionTitle: "Amount in Words & Signatures",
    amountWordsOverrideLabel: "Amount in Words (Auto-calculated — editable)",
    amountWordsOverridePlaceholder: "Leave blank to auto-calculate",
    resetAutoWordsBtn: "Reset to Auto",
    autoWordsBadge: "Auto",
    manualWordsBadge: "Manual Override",
    authorizedSignatoryLabel: "Authorized Signatory Label",
    clientSignatureLabel: "Client Signature Label",

    speakButtonTitle: "Speak to Add Item / Edit",
    speakButtonSub: "Any trade — Hindi, Hinglish, or English",
    voiceModalTitle: "Voice Assistant",
    voiceLangLabel: "Voice Language",
    voiceHindiOption: "Hindi / Hinglish (hi-IN)",
    voiceEnglishOption: "English India (en-IN)",
    voiceTapToStart: "Tap Mic & Speak",
    voiceListening: "Listening... Speak clearly",
    voiceStopBtn: "Stop",
    voiceOfflineWarning:
      "You appear to be offline. On some Android phones, Voice Mic needs internet. Typing, presets, saving, and PDF export all work 100% offline.",
    voiceUnsupportedWarning:
      "Voice recognition is not supported in this browser. Please use Google Chrome on Android, or type any phrase below to parse it.",
    voiceMicDenied: "Microphone permission blocked. Allow mic access in Chrome site settings.",
    voiceNoSpeech: "No speech heard. Please tap the mic and speak clearly.",
    voiceNetworkError: "Voice service needs an internet connection right now. Try typing below.",
    voiceTryExamples: "Tap any example phrase to test instantly:",
    voiceTypeTestLabel: "Or type / paste any phrase to parse:",
    voiceTypeTestPlaceholder: "e.g. Painting 2 room 500 sq ft rate 25 OR Plumbing 12 point rate 450",
    voiceRunPhraseBtn: "Parse & Apply",
    voiceClearItemNotFound: "Could not find that item number in this quote.",
    voiceSectionUpdated: "Updated section lump sum item.",
    voiceNeedMoreInfo: "Heard phrase — edit Qty/Rate or Amount on the card.",
    voiceAddAsNoteBtn: "Add as Item",
    voiceFieldListening: "Listening...",

    labourSectionTitle: "Labour & Cleaning / Debris Work",
    materialSectionTitle: "Material & Transportation",
    addSectionBtn: "+ Add Custom Section",
    newSectionPlaceholder: "e.g. Waterproofing Work, Electrical Work, Plumbing...",
    sectionTitleLabel: "Section Heading (Editable)",
    sectionColorLabel: "Color",
    renameSectionHint: "Rename freely for any trade (e.g. Painting, Plumbing, Electrical)",
    deleteSectionBtn: "Delete Section",
    deleteSectionTitle: "Delete entire section?",
    deleteSectionMsg: "This will delete the section heading and all line items inside it. Are you sure?",
    deletedSectionToast: "Section deleted",
    emptySectionsText: "No sections yet. Tap '+ Add Custom Section' to add your first work category.",
    addItemToSectionBtn: "+ Add Line Item",
    sectionSelectLabel: "Section",
    dragToReorderHint: "Drag handle or use ↑↓ to reorder",
    quickPresetsTitle: "Optional Quick-Fill Work Presets",
    quickPresetsHint: "Tap to insert — or type any custom work inside sections",
    calculatedMode: "Qty × Rate",
    lumpSumMode: "Lump Sum",
    descriptionLabel: "Description of Work (Free text — English PDF)",
    descriptionPlaceholder: "Type any work (e.g. Waterproofing, Wiring, Painting, Marble...)",
    unitLabel: "Unit (Free text)",
    unitPlaceholder: "Sq. Ft., Job, Point, Lot...",
    qtyLabel: "Qty",
    rateLabel: "Rate (₹)",
    amountLabel: "Amount (₹)",
    amountDirectEditHint: "Editable (updates Rate if Qty > 0)",
    lumpSumNoteLabel: "Optional Note (e.g. 3 pcs / 2 coats)",
    lumpSumNotePlaceholder: "e.g. 3 pcs, 2 coats...",
    moveUp: "Move up",
    moveDown: "Move down",
    emptySectionText: "No items in this section yet. Tap '+ Add Line Item' or speak to add.",
    deleteItemTitle: "Delete this line item?",
    deleteItemMsg: "Are you sure you want to remove this item?",
    deleteItemToast: "Item removed",

    labourSubtotalLabel: "Labour / Sec 1",
    materialSubtotalLabel: "Material / Sec 2",
    subTotalLabel: "Sub-Total",
    grandTotalLabel: "Grand Total",
    amountInWordsLabel: "Amount in Words",
    expandSummary: "Details",
    hideSummary: "Hide",

    previewTitle: "PDF Preview (A4 Portrait)",
    pdfEnglishBanner:
      "Note: Changing the app language to Hindi only changes the app menus for easy use. Your final PDF quotation will always be generated in English.",
    pdfFilenameLabel: "File name",
    pdfBlankFooterNote: "Clean blank footer — no page numbers, URLs, or app watermark.",
    pdfGenerating: "Creating PDF...",
    pdfSavedToast: "PDF saved!",
    pdfSharedToast: "Shared successfully!",
    pdfFallbackToast: "PDF downloaded! Attach it in the opened WhatsApp chat.",
    pdfErrorToast: "Could not generate PDF. Try 'Print / Save A4'.",
    devanagariWarnTitle: "Hindi script detected in PDF fields",
    devanagariWarnBody:
      "Your PDF must be strictly in English. Tap 'Auto-Convert to English' to clean Hindi words before exporting.",
    autoFixEnglishBtn: "Auto-Convert to English",
    zoomFit: "Fit Screen",
    zoomFull: "100%",
    editThisDocBtn: "Back to Edit",

    settingsTitle: "Settings",
    appLanguageSetting: "App Menu Language",
    voiceLanguageSetting: "Default Voice Mic Language",
    companySectionTitle: "Default Company Branding & Signatures",
    companyNameLabel: "Company Name",
    companySubtitleLabel: "Work Tagline (Optional)",
    companyPhoneLabel: "Phone Number (Optional)",
    companyAddressLabel: "Address (Optional)",
    defaultsSectionTitle: "Defaults & Numbering",
    docPrefixQuoteLabel: "Quotation Prefix",
    docPrefixBillLabel: "Bill Prefix",
    unitsSectionTitle: "Quick-Fill Units (Editable)",
    unitsHint: "These appear as suggestions only. On any item you can also type ANY custom unit directly.",
    unitInputPlaceholder: "e.g. Brass, CBM, Sq. Mtr., Shift...",
    deleteUnitTitle: "Delete this unit suggestion?",
    deleteUnitMsg: "Are you sure you want to remove this unit from quick-fill suggestions?",
    resetUnitsDefaultsBtn: "Reset Units",
    presetsSectionTitle: "Optional Preset Work Items",
    addPresetBtn: "+ Add Preset",
    editPresetTitle: "Edit Preset",
    presetNameEnLabel: "Button Name (English)",
    presetNameHiLabel: "Button Name (Hindi)",
    presetDescPdfLabel: "PDF Description (Always English)",
    presetSectionLabel: "Preferred Section",
    presetModeLabel: "Type",
    presetRateLabel: "Default Rate (₹)",
    presetAmountLabel: "Default Amount (₹)",
    deletePresetTitle: "Delete this preset?",
    deletePresetMsg: "Are you sure you want to remove this preset work item?",
    resetPresetsDefaultsBtn: "Reset Defaults",
    dictionarySectionTitle: "Hindi / Hinglish → English Dictionary",
    dictionaryHint:
      "Add, edit, or delete rules to convert spoken Hindi/Hinglish and fix typos into clean English for your PDF.",
    dictPatternPlaceholder: "Hinglish word / typo (e.g. patti)",
    dictReplacementPlaceholder: "English output (e.g. Border patti)",
    addDictRuleBtn: "+ Add Rule",
    deleteDictTitle: "Delete this dictionary rule?",
    deleteDictMsg: "Are you sure you want to remove this translation rule?",
    resetDictDefaultsBtn: "Reset Defaults",
    backupSectionTitle: "Local Backup & Restore (No Cloud)",
    backupHint:
      "All quotations are saved only on this device. Export a backup file anytime to keep a safe copy or move to a new phone.",
    exportBackupBtn: "Download Backup (.json)",
    importBackupBtn: "Restore Backup (.json)",
    backupExportedToast: "Backup file downloaded!",
    backupImportedToast: "Backup restored!",
    backupErrorToast: "Invalid backup file.",
    settingsSavedToast: "Settings saved",
    resetDemoBtn: "Add Sample Quote",
    resetDemoConfirmTitle: "Add sample Elite Square quotation?",
    resetDemoConfirmMsg: "This adds the sample quotation alongside your existing quotes.",

    guideTitle: "User Guide / Help",
    guideSubtitle: "Build quotations & bills for ANY type of work on Android",
    guideSections: [
      {
        id: "install",
        icon: "smartphone",
        title: "1. How to Install on Android Phone",
        summary: "Install on your phone home screen like a real app — free, no Play Store needed.",
        steps: [
          "Open the app link in Google Chrome on your Android phone.",
          "Tap the three-dot menu (⋮) at the top-right corner of Chrome.",
          "Tap 'Add to Home Screen' or 'Install App', then tap 'Install'.",
          "The red 'SE' Sarang Quotes icon appears on your home screen.",
          "Tap 'Allow' when asked for Microphone permission the first time.",
        ],
        tip: "Once opened once with internet, the app works offline inside basements and sites.",
      },
      {
        id: "language",
        icon: "languages",
        title: "2. How to Switch App Language (EN | हिंदी)",
        summary: "Use Hindi menus comfortably while keeping every client PDF strictly in English.",
        steps: [
          "Tap 'EN | हिंदी' at the top-right header anytime.",
          "All menus, buttons, labels, presets, alerts, and this guide switch immediately.",
          "You can also pick the default language in Settings.",
        ],
        tip: "Note: Changing the app language to Hindi only changes the app menus for easy use. Your final PDF quotation will always be generated in English.",
      },
      {
        id: "create",
        icon: "file-text",
        title: "3. Unrestricted Custom Sections & Document Details",
        summary: "Use it for ANY work: civil, marble, tiling, waterproofing, plumbing, painting, electrical, or POP.",
        steps: [
          "Tap '+ New Quote' on the Home screen.",
          "Pick QUOTATION, BILL, ESTIMATE — or type ANY custom heading (e.g. TAX INVOICE, WORK ORDER).",
          "Customize Letterhead ON/OFF, Company Name override, Client Name, Address, Phone, Date, Location/Area, and Subject freely.",
          "Toggle GST OFF (default — zero GST lines) or ON (5%, 12%, 18%, 28%, custom %, CGST+SGST or single GST/IGST).",
          "Rename any section heading directly (e.g. 'Waterproofing Work'), add extra sections ('Electrical Work'), reorder them, or delete any unused section (e.g. remove Material for labour-only jobs).",
          "Add multiple custom Note bullet points (payment terms, advance %, site water/power), edit the Amount in Words manually if needed, and customize the Authorized Signatory label.",
        ],
      },
      {
        id: "voice",
        icon: "mic",
        title: "4. How to Add Items Using Voice (Hindi / Hinglish / English)",
        summary: "Speak naturally for any trade — auto-formats into clean English line items.",
        steps: [
          "Tap the big red 'Speak to Add Item / Edit' button or any small mic icon next to a text field.",
          "Pick Hindi / Hinglish (hi-IN) or English India (en-IN).",
          "Speak any work phrase or edit command (e.g. 'change item 2 quantity to 160' or 'delete item 4').",
          "Review the toast and tap 'Undo' immediately if needed.",
        ],
        examples: [
          { say: "Breaking flooring 60 square foot rate 50", result: "Breaking flooring | Sq. Ft. | 60 × 50 = ₹3,000.00" },
          { say: "Electrical wiring 12 point rate 450", result: "Electrical wiring | Point | 12 × 450 = ₹5,400.00" },
          { say: "Waterproofing terrace 1 job lump sum 25000", result: "Waterproofing terrace (1 job) | Lump Sum | ₹25,000.00" },
          { say: "Rapat bahar nikalna 6000", result: "Rapat / Debris out loading charges | Lump Sum | ₹6,000.00" },
          { say: "Change item 2 quantity to 160", result: "Updates Item #2 Qty to 160" },
          { say: "Delete item 4", result: "Deletes Item #4 (with Undo)" },
        ],
      },
      {
        id: "manual",
        icon: "list-plus",
        title: "5. Free-Text Items, Custom Units & Drag Reordering",
        summary: "Nothing is locked to presets — type anything you need, anytime.",
        steps: [
          "Presets are optional quick-fill suggestions. Tap one to add fast, or tap '+ Add Line Item' to type completely custom work.",
          "Unit is a FREE-TEXT field with suggestions (Sq. Ft., R. Ft., Pcs., Nos., Kg, Bags, Job, Point, Lot, Ltr., Mtr., Brass, Trip, Day, Set). Type ANY custom unit directly!",
          "Switch any item between 'Qty × Rate' and 'Lump Sum'. In Qty × Rate mode, editing Amount directly updates the Rate automatically.",
          "Use the drag handle (⋮⋮) or ↑ / ↓ arrows to reorder items, or choose any section from the item's Section dropdown.",
          "Manage your own default Units, Presets (add/edit/delete), and Dictionary rules (add/edit/delete) in Settings.",
        ],
      },
      {
        id: "pdf",
        icon: "share-2",
        title: "6. How to Preview, Save PDF & Share on WhatsApp",
        summary: "Generate crisp A4 portrait English PDFs with blank footers.",
        steps: [
          "Tap 'PDF View' to inspect every custom section, subtotal, note bullet, amount in words, and signature block.",
          "Tap 'Save PDF' to download automatically named like Quotation_Client_21-12-2026.pdf (or Estimate_... for custom headings).",
          "Tap 'Share on WhatsApp' to send directly via Android share sheet (or download + open WhatsApp Web on desktop).",
          "Use 'Print / Save A4' for direct vector printing.",
        ],
      },
      {
        id: "manage",
        icon: "copy",
        title: "7. Duplicate, Edit & Complete Delete Controls",
        summary: "Full control with confirmation prompts and Undo safety.",
        steps: [
          "Search & filter all saved documents on the Quotes screen.",
          "Duplicate any past quotation/bill to reuse its sections and rates in seconds.",
          "Every delete button (🗑️) — saved quote, line item, entire section, note bullet, preset, unit, or dictionary rule — asks 'Are you sure?' first and offers Undo.",
        ],
      },
      {
        id: "offline",
        icon: "wifi-off",
        title: "8. Offline Usage & Troubleshooting",
        summary: "Works reliably even without mobile signal on site.",
        steps: [
          "Works 100% OFFLINE: viewing, creating, editing custom sections/items/notes, presets, dictionary cleanup, calculations, PDF generation, and JSON backups.",
          "Voice Mic may need internet on some Android phones; manual typing and presets always work offline.",
          "Export a monthly backup in Settings → 'Download Backup (.json)' to safeguard all quotes without any cloud.",
        ],
      },
    ],

    uploadNoteBtn: "Upload Note / Photo",
    uploadNoteSub: "Convert handwritten note or photo into items (Free OCR)",
    ocrModalTitle: "Scan Note / Photo to Quotation",
    ocrFreeLocalBadge: "100% Free & Local — Runs in Browser",
    ocrTipText:
      "Clear, well-lit photos work best. Always verify handwritten numbers before clicking Add.",
    ocrTakePhotoBtn: "Take Photo (Camera)",
    ocrChoosePhotoBtn: "Choose Photo / Gallery",
    ocrDropHint: "Supports JPG, PNG, WebP — drag & drop a photo here or tap a button above.",
    ocrEnhanceLabel: "Auto-enhance contrast for paper notes",
    ocrScanningTitle: "Reading photo locally...",
    ocrStagePreprocessing: "Sharpening photo contrast...",
    ocrStageLoading: "Loading local OCR engine (first time may take a few seconds)...",
    ocrStageRecognizing: "Extracting text from photo...",
    ocrStageParsing: "Formatting & parsing line items...",
    ocrImagePreviewTitle: "Uploaded Photo (Verify Numbers)",
    ocrZoomFit: "Fit",
    ocrConfidenceLabel: "OCR Confidence",
    ocrRawTextToggle: "Show / Edit Extracted Raw Text",
    ocrReparseBtn: "Re-parse Lines",
    ocrRescanEnhancedBtn: "Re-scan (Enhanced)",
    ocrRescanRawBtn: "Re-scan (Original)",
    ocrTargetDocLabel: "Add items into:",
    ocrTargetNewDocOption: "+ New Quotation Draft",
    ocrAssignAllLabel: "Move all rows to:",
    ocrApplyAllBtn: "Apply",
    ocrAddBlankRowBtn: "+ Add Row",
    ocrReviewTitle: "Review & Edit Parsed Items",
    ocrNoRowsTitle: "No line items detected automatically",
    ocrNoRowsDesc:
      "Handwriting or lighting may have affected OCR. Open 'Raw Text' above to fix text and re-parse, or tap '+ Add Row' to type items while viewing the photo.",
    ocrVerifyHint: "Edit any misread digit below — totals recalculate instantly.",
    ocrAddToQuoteBtn: "Add to Quotation",
    ocrScanAnotherBtn: "Scan Another",
    ocrAddedToast: "Added OCR items to quotation",
    ocrErrorTitle: "Could not read photo",
    ocrErrorMsg:
      "Please try a clearer, brighter photo. Note: the very first scan needs the local OCR files to load.",
    ocrRetryBtn: "Try Again",
    ocrRowLowConfidence: "Check digits",
  },

  hi: {
    appName: "SARANG ENTERPRISES",
    appTagline: "कोटेशन और बिल",
    langToggleNote:
      "नोट: ऐप की भाषा हिंदी करने पर केवल ऐप के मेन्यू आसान उपयोग के लिए हिंदी में दिखते हैं। आपका अंतिम PDF कोटेशन हमेशा अंग्रेज़ी में ही बनेगा।",
    offlineBadge: "ऑफ़लाइन मोड",
    onlineReadyBadge: "ऑफ़लाइन तैयार",
    updateAvailable: "ऐप का नया वर्ज़न उपलब्ध है",
    updateBtn: "अपडेट करें",

    navQuotes: "कोटेशन",
    navCreate: "बनाएँ / बदलें",
    navPreview: "PDF देखें",
    navGuide: "मदद गाइड",
    navSettings: "सेटिंग्स",

    newQuoteBtn: "+ नया बनाएँ",
    saveBtn: "सहेजें",
    savedToast: "इस फ़ोन में सहेजा गया",
    previewPdfBtn: "PDF देखें",
    shareWhatsappBtn: "व्हाट्सएप पर शेयर करें",
    printBtn: "प्रिंट / A4 सेव",
    editBtn: "बदलें",
    duplicateBtn: "कॉपी बनाएँ",
    deleteBtn: "हटाएँ",
    cancelBtn: "रद्द करें",
    confirmBtn: "पक्का करें",
    undoBtn: "वापस लाएँ",
    closeBtn: "बंद करें",
    cleanFormatBtn: "साफ़ व अंग्रेज़ी करें",
    formattedToast: "टेक्स्ट साफ़ कर अंग्रेज़ी में तैयार किया गया",
    addBtn: "जोड़ें",
    resetBtn: "रीसेट",
    backBtn: "पीछे",
    saveChangesBtn: "बदलाव सेव करें",

    allFilter: "सभी",
    quotationsFilter: "कोटेशन",
    billsFilter: "बिल",
    searchPlaceholder: "ग्राहक, जगह, विषय या नंबर खोजें...",
    noDocsTitle: "अभी कोई कोटेशन या बिल नहीं है",
    noDocsDesc: "किसी भी काम का पहला अंग्रेज़ी PDF बनाने के लिए '+ नया बनाएँ' दबाएँ।",
    totalQuotesStat: "कोटेशन",
    totalBillsStat: "बिल",
    totalValueStat: "कुल राशि",
    itemsCountSuffix: "आइटम",
    sampleBadge: "उदाहरण",
    deleteDocTitle: "क्या यह कोटेशन/बिल हटा दें?",
    deleteDocMsg: "क्या आप वाकई इसे फ़ोन से हटाना चाहते हैं? ज़रूरत हो तो तुरंत 'वापस लाएँ' दबा सकते हैं।",
    duplicatedToast: "नई कॉपी तैयार हो गई",
    deletedDocToast: "दस्तावेज़ हटाया गया",
    gstIncludedBadge: "GST सहित",
    noGstBadge: "बिना GST",
    withLetterheadBadge: "लेटरहेड सहित",
    plainPaperBadge: "सादा पेपर",

    docTypeLabel: "दस्तावेज़ का प्रकार और शीर्षक",
    customDocTitleLabel: "PDF का शीर्षक (अपनी पसंद से लिखें)",
    customDocTitlePlaceholder: "जैसे: QUOTATION, ESTIMATE, TAX INVOICE, WORK ORDER",
    infoBoxLabelField: "ग्राहक बॉक्स हेडिंग (वैकल्पिक)",
    infoBoxLabelPlaceholder: "जैसे: QUOTED TO, BILLED TO, PREPARED FOR",
    quotationLabel: "QUOTATION",
    billLabel: "BILL",
    estimateLabel: "ESTIMATE",
    letterheadLabel: "लेटरहेड और कंपनी का नाम",
    letterheadOn: "लेटरहेड सहित",
    letterheadOff: "बिना लेटरहेड",
    letterheadOnDesc: "ऊपर और हस्ताक्षर में लाल रंग से कंपनी का नाम दिखेगा",
    letterheadOffDesc: "छपे हुए लेटरहेड पेपर पर प्रिंट करने के लिए नाम छुप जाएगा",
    docCompanyOverrideLabel: "इस PDF के लिए कंपनी का नाम",
    gstLabel: "GST विकल्प",
    gstOff: "बिना GST",
    gstOn: "GST जोड़ें",
    gstRateLabel: "GST दर (%)",
    gstCustomLabel: "अन्य %",
    gstSplitLabel: "टैक्स प्रकार",
    gstSplitOption: "CGST + SGST (50/50)",
    gstSingleOption: "एकल GST / IGST",
    paymentNoteLabel: "चेक भुगतान नोट",
    paymentNoteOn: "नोट दिखाएँ",
    paymentNoteOff: "नोट छुपाएँ",
    chequePayeeLabel: "चेक प्राप्तकर्ता का नाम",
    chequePayeePlaceholder: "जैसे: ANITA RAMAVATAR KUMAVAT",
    customPaymentNoteLabel: "कस्टम भुगतान नोट (वैकल्पिक)",
    customPaymentNotePlaceholder: "डिफ़ॉल्ट चेक नोट के लिए खाली छोड़ें",

    detailsSectionTitle: "ग्राहक और काम का विवरण",
    docNumberLabel: "दस्तावेज़ नंबर",
    clientNameLabel: "ग्राहक का नाम",
    clientNamePlaceholder: "कोई भी ग्राहक या कंपनी का नाम लिखें",
    clientAddressLabel: "ग्राहक का पता (वैकल्पिक)",
    clientAddressPlaceholder: "गली, बिल्डिंग, शहर, पिन कोड...",
    clientPhoneLabel: "ग्राहक का व्हाट्सएप नंबर (वैकल्पिक)",
    clientPhonePlaceholder: "10 अंकों का मोबाइल नंबर",
    locationLabel: "जगह / एरिया (कोई भी नाम लिखें)",
    locationPlaceholder: "कोई भी साइट, फ़्लैट, फ़्लोर या एरिया लिखें...",
    dateLabel: "तारीख",
    subjectLabel: "विषय / Subject (कुछ भी लिखें)",
    subjectPlaceholder: "जैसे: Waterproofing, Plumbing, Painting, Electrical, Civil Work...",
    notesSectionTitle: "नोट्स और शर्तें (बुलेट पॉइंट्स)",
    addNoteBtn: "+ नया नोट जोड़ें",
    notePlaceholder: "भुगतान शर्त, एडवांस %, पानी/बिजली या कोई भी नोट लिखें...",
    emptyNotesText: "अभी कोई अतिरिक्त नोट नहीं है। '+ नया नोट जोड़ें' दबाएँ या नीचे सुझाव चुनें।",
    deleteNoteTitle: "क्या यह नोट हटा दें?",
    deleteNoteMsg: "क्या आप वाकई इस नोट को हटाना चाहते हैं?",
    deletedNoteToast: "नोट हटाया गया",
    suggestionsLabel: "वैकल्पिक सुझाव:",
    englishPdfHint: "कुछ भी टाइप करें या बोलें — हिंग्लिश अपने-आप अंग्रेज़ी बनेगी।",

    wordsAndSignSectionTitle: "शब्दों में राशि और हस्ताक्षर",
    amountWordsOverrideLabel: "शब्दों में राशि (अपने-आप बनती है — बदल भी सकते हैं)",
    amountWordsOverridePlaceholder: "ऑटो-कैल्क्युलेशन के लिए खाली छोड़ें",
    resetAutoWordsBtn: "ऑटो पर वापस करें",
    autoWordsBadge: "ऑटो",
    manualWordsBadge: "हाथ से बदला",
    authorizedSignatoryLabel: "Authorized Signatory लेबल",
    clientSignatureLabel: "ग्राहक हस्ताक्षर लेबल",

    speakButtonTitle: "बोलकर आइटम जोड़ें / बदलें",
    speakButtonSub: "कोई भी काम — हिंदी, हिंग्लिश या अंग्रेज़ी",
    voiceModalTitle: "वॉइस असिस्टेंट (माइक)",
    voiceLangLabel: "बोलने की भाषा",
    voiceHindiOption: "हिंदी / हिंग्लिश (hi-IN)",
    voiceEnglishOption: "अंग्रेज़ी भारत (en-IN)",
    voiceTapToStart: "माइक दबाएँ और बोलें",
    voiceListening: "सुन रहा है... साफ़ बोलें",
    voiceStopBtn: "रोकें",
    voiceOfflineWarning:
      "अभी इंटरनेट बंद दिख रहा है। कुछ Android फ़ोन में वॉइस माइक को इंटरनेट चाहिए। टाइपिंग, प्रीसेट, सहेजना और PDF बनाना पूरी तरह ऑफ़लाइन चलता है।",
    voiceUnsupportedWarning:
      "इस ब्राउज़र में वॉइस माइक उपलब्ध नहीं है। Android पर Google Chrome इस्तेमाल करें या नीचे कोई भी वाक्य लिखें।",
    voiceMicDenied: "माइक की अनुमति बंद है। Chrome सेटिंग में माइक Allow करें।",
    voiceNoSpeech: "आवाज़ नहीं सुनाई दी। माइक दबाकर दोबारा बोलें।",
    voiceNetworkError: "वॉइस माइक को अभी इंटरनेट चाहिए। आप नीचे टाइप कर सकते हैं।",
    voiceTryExamples: "तुरंत टेस्ट करने के लिए उदाहरण दबाएँ:",
    voiceTypeTestLabel: "या कोई भी वाक्य यहाँ लिखें:",
    voiceTypeTestPlaceholder: "जैसे: Plumbing 12 point rate 450",
    voiceRunPhraseBtn: "समझें और जोड़ें",
    voiceClearItemNotFound: "यह आइटम नंबर कोटेशन में नहीं मिला।",
    voiceSectionUpdated: "सेक्शन की राशि अपडेट हो गई।",
    voiceNeedMoreInfo: "वाक्य समझ गया — कार्ड में मात्रा/दर या राशि भरें।",
    voiceAddAsNoteBtn: "आइटम में जोड़ें",
    voiceFieldListening: "सुन रहा है...",

    labourSectionTitle: "मज़दूरी और सफाई का काम",
    materialSectionTitle: "मटेरियल और ट्रांसपोर्ट",
    addSectionBtn: "+ नया कस्टम सेक्शन जोड़ें",
    newSectionPlaceholder: "जैसे: Waterproofing Work, Electrical Work, Plumbing...",
    sectionTitleLabel: "सेक्शन का नाम (बदल सकते हैं)",
    sectionColorLabel: "रंग",
    renameSectionHint: "किसी भी काम के अनुसार नाम बदलें (पेंटिंग, प्लंबिंग, इलेक्ट्रिकल आदि)",
    deleteSectionBtn: "सेक्शन हटाएँ",
    deleteSectionTitle: "क्या पूरा सेक्शन हटा दें?",
    deleteSectionMsg: "यह सेक्शन हेडिंग और इसके अंदर के सभी आइटम हटा देगा। क्या आप पक्का हटाना चाहते हैं?",
    deletedSectionToast: "सेक्शन हटाया गया",
    emptySectionsText: "अभी कोई सेक्शन नहीं है। नया काम जोड़ने के लिए '+ नया कस्टम सेक्शन जोड़ें' दबाएँ।",
    addItemToSectionBtn: "+ आइटम जोड़ें",
    sectionSelectLabel: "सेक्शन",
    dragToReorderHint: "क्रम बदलने के लिए पकड़कर खींचें या ↑↓ दबाएँ",
    quickPresetsTitle: "वैकल्पिक प्रीसेट सुझाव",
    quickPresetsHint: "जल्दी जोड़ने के लिए दबाएँ — या कोई भी नया काम खुद लिखें",
    calculatedMode: "मात्रा × दर",
    lumpSumMode: "लम सम (एकमुश्त)",
    descriptionLabel: "काम का विवरण (PDF में अंग्रेज़ी — कुछ भी लिखें)",
    descriptionPlaceholder: "कोई भी काम लिखें (वॉटरप्रूफ़िंग, वायरिंग, पेंटिंग, मार्बल...)",
    unitLabel: "इकाई (खुद भी लिखें)",
    unitPlaceholder: "Sq. Ft., Job, Point, Lot...",
    qtyLabel: "मात्रा (Qty)",
    rateLabel: "दर (₹)",
    amountLabel: "राशि (₹)",
    amountDirectEditHint: "सीधे बदल सकते हैं (दर अपने-आप अपडेट होगी)",
    lumpSumNoteLabel: "वैकल्पिक नोट (जैसे 3 pcs / 2 coats)",
    lumpSumNotePlaceholder: "जैसे: 3 pcs, 2 coats...",
    moveUp: "ऊपर करें",
    moveDown: "नीचे करें",
    emptySectionText: "इस सेक्शन में अभी कोई आइटम नहीं है। '+ आइटम जोड़ें' दबाएँ या बोलकर जोड़ें।",
    deleteItemTitle: "क्या यह आइटम हटा दें?",
    deleteItemMsg: "क्या आप वाकई इस आइटम को हटाना चाहते हैं?",
    deleteItemToast: "आइटम हटाया गया",

    labourSubtotalLabel: "सेक्शन 1 / मज़दूरी",
    materialSubtotalLabel: "सेक्शन 2 / मटेरियल",
    subTotalLabel: "उप-योग",
    grandTotalLabel: "कुल योग (Grand Total)",
    amountInWordsLabel: "शब्दों में राशि",
    expandSummary: "विवरण",
    hideSummary: "छुपाएँ",

    previewTitle: "PDF प्रीव्यू (A4 साइज़)",
    pdfEnglishBanner:
      "नोट: ऐप की भाषा हिंदी करने पर केवल ऐप के मेन्यू आसान उपयोग के लिए हिंदी में दिखते हैं। आपका अंतिम PDF कोटेशन हमेशा अंग्रेज़ी में ही बनेगा।",
    pdfFilenameLabel: "फ़ाइल का नाम",
    pdfBlankFooterNote: "बिल्कुल साफ़ फुटर — कोई पेज नंबर, लिंक या वॉटरमार्क नहीं।",
    pdfGenerating: "PDF बन रहा है...",
    pdfSavedToast: "PDF सेव हो गया!",
    pdfSharedToast: "सफलतापूर्वक शेयर हुआ!",
    pdfFallbackToast: "PDF डाउनलोड हो गया! अब व्हाट्सएप चैट में अटैच करें।",
    pdfErrorToast: "PDF नहीं बन पाया। कृपया 'प्रिंट / A4 सेव' दबाएँ।",
    devanagariWarnTitle: "PDF में हिंदी अक्षर मिले हैं",
    devanagariWarnBody:
      "PDF हमेशा सिर्फ़ अंग्रेज़ी में होना चाहिए। हिंदी शब्दों को अंग्रेज़ी में बदलने के लिए नीचे दबाएँ।",
    autoFixEnglishBtn: "अंग्रेज़ी में बदलें",
    zoomFit: "फ़िट स्क्रीन",
    zoomFull: "100%",
    editThisDocBtn: "बदलाव करने जाएँ",

    settingsTitle: "सेटिंग्स",
    appLanguageSetting: "ऐप मेन्यू की भाषा",
    voiceLanguageSetting: "वॉइस माइक की भाषा",
    companySectionTitle: "डिफ़ॉल्ट कंपनी जानकारी व हस्ताक्षर",
    companyNameLabel: "कंपनी का नाम",
    companySubtitleLabel: "काम की लाइन (वैकल्पिक)",
    companyPhoneLabel: "फ़ोन नंबर (वैकल्पिक)",
    companyAddressLabel: "पता (वैकल्पिक)",
    defaultsSectionTitle: "डिफ़ॉल्ट और नंबरिंग",
    docPrefixQuoteLabel: "कोटेशन प्रीफ़िक्स",
    docPrefixBillLabel: "बिल प्रीफ़िक्स",
    unitsSectionTitle: "इकाई सुझाव (Units — बदल व हटा सकते हैं)",
    unitsHint: "ये केवल जल्दी चुनने के लिए सुझाव हैं। किसी भी आइटम में आप खुद की नई इकाई लिख सकते हैं।",
    unitInputPlaceholder: "जैसे: Brass, CBM, Sq. Mtr., Shift...",
    deleteUnitTitle: "क्या यह इकाई हटा दें?",
    deleteUnitMsg: "क्या आप इस इकाई को सुझाव सूची से हटाना चाहते हैं?",
    resetUnitsDefaultsBtn: "डिफ़ॉल्ट यूनिट्स",
    presetsSectionTitle: "वैकल्पिक प्रीसेट काम",
    addPresetBtn: "+ नया प्रीसेट जोड़ें",
    editPresetTitle: "प्रीसेट बदलें",
    presetNameEnLabel: "बटन का नाम (अंग्रेज़ी)",
    presetNameHiLabel: "बटन का नाम (हिंदी)",
    presetDescPdfLabel: "PDF विवरण (हमेशा अंग्रेज़ी)",
    presetSectionLabel: "पसंदीदा सेक्शन",
    presetModeLabel: "प्रकार",
    presetRateLabel: "डिफ़ॉल्ट दर (₹)",
    presetAmountLabel: "डिफ़ॉल्ट राशि (₹)",
    deletePresetTitle: "क्या यह प्रीसेट हटा दें?",
    deletePresetMsg: "क्या आप वाकई इस प्रीसेट को हटाना चाहते हैं?",
    resetPresetsDefaultsBtn: "डिफ़ॉल्ट प्रीसेट",
    dictionarySectionTitle: "हिंदी / हिंग्लिश → अंग्रेज़ी डिक्शनरी",
    dictionaryHint:
      "अपनी बोली हुई हिंदी/हिंग्लिश और स्पेलिंग सुधारने के लिए नियम जोड़ें, बदलें या हटाएँ।",
    dictPatternPlaceholder: "हिंग्लिश शब्द (जैसे patti)",
    dictReplacementPlaceholder: "अंग्रेज़ी अर्थ (जैसे Border patti)",
    addDictRuleBtn: "+ नियम जोड़ें",
    deleteDictTitle: "क्या यह नियम हटा दें?",
    deleteDictMsg: "क्या आप वाकई इस डिक्शनरी नियम को हटाना चाहते हैं?",
    resetDictDefaultsBtn: "डिफ़ॉल्ट वापस लाएँ",
    backupSectionTitle: "लोकल बैकअप और रीस्टोर (बिना क्लाउड)",
    backupHint:
      "सारे कोटेशन सिर्फ़ आपके फ़ोन में सेव हैं। नया फ़ोन बदलने या सुरक्षा के लिए बैकअप फ़ाइल डाउनलोड कर रखें।",
    exportBackupBtn: "बैकअप डाउनलोड करें (.json)",
    importBackupBtn: "बैकअप वापस लाएँ (.json)",
    backupExportedToast: "बैकअप फ़ाइल डाउनलोड हो गई!",
    backupImportedToast: "बैकअप वापस आ गया!",
    backupErrorToast: "बैकअप फ़ाइल सही नहीं है।",
    settingsSavedToast: "सेटिंग्स सहेजी गईं",
    resetDemoBtn: "उदाहरण कोटेशन जोड़ें",
    resetDemoConfirmTitle: "क्या Elite Square उदाहरण कोटेशन जोड़ें?",
    resetDemoConfirmMsg: "यह आपके मौजूदा कोटेशन के साथ एक उदाहरण कोटेशन जोड़ देगा।",

    guideTitle: "मदद गाइड (User Guide)",
    guideSubtitle: "किसी भी काम का कोटेशन और बिल Android फ़ोन पर आसानी से बनाएँ",
    guideSections: [
      {
        id: "install",
        icon: "smartphone",
        title: "1. Android फ़ोन में ऐप कैसे इंस्टॉल करें",
        summary: "बिना Play Store के फ़ोन की होम स्क्रीन पर लगाएँ — बिल्कुल मुफ़्त।",
        steps: [
          "Android फ़ोन में Google Chrome से ऐप लिंक खोलें।",
          "ऊपर दाएँ कोने में तीन डॉट (⋮) दबाएँ।",
          "'Add to Home Screen' या 'Install App' चुनें और 'Install' दबाएँ।",
          "लाल 'SE' आइकन होम स्क्रीन पर आ जाएगा।",
          "पहली बार माइक दबाने पर Microphone को 'Allow' करें।",
        ],
      },
      {
        id: "language",
        icon: "languages",
        title: "2. ऐप की भाषा कैसे बदलें (EN | हिंदी)",
        summary: "मेन्यू हिंदी में पढ़ें — ग्राहक का PDF हमेशा अंग्रेज़ी में बनेगा।",
        steps: [
          "ऊपर हेडर में कभी भी 'EN | हिंदी' दबाएँ।",
          "सभी मेन्यू, बटन, प्रीसेट, संदेश और गाइड तुरंत बदल जाएँगे।",
        ],
        tip: "नोट: ऐप की भाषा हिंदी करने पर केवल ऐप के मेन्यू आसान उपयोग के लिए हिंदी में दिखते हैं। आपका अंतिम PDF कोटेशन हमेशा अंग्रेज़ी में ही बनेगा।",
      },
      {
        id: "create",
        icon: "file-text",
        title: "3. किसी भी काम के लिए कस्टम सेक्शन व विवरण",
        summary: "सिविल, मार्बल, टाइल्स, वॉटरप्रूफ़िंग, प्लंबिंग, पेंटिंग, इलेक्ट्रिकल या POP — कुछ भी बनाएँ।",
        steps: [
          "'+ नया बनाएँ' दबाएँ।",
          "QUOTATION, BILL, ESTIMATE चुनें — या अपनी पसंद का कोई भी शीर्षक लिखें।",
          "लेटरहेड चालू/बंद करें, कंपनी नाम, ग्राहक का नाम, पता, फ़ोन, तारीख, जगह और विषय अपनी मर्ज़ी से लिखें।",
          "GST बंद (डिफ़ॉल्ट) या चालू (5%, 12%, 18%, 28%, अन्य %) करें।",
          "किसी भी सेक्शन का नाम बदलें, नया कस्टम सेक्शन जोड़ें, क्रम बदलें या पूरा सेक्शन हटाएँ (जैसे मज़दूरी वाले बिल में मटेरियल सेक्शन हटा दें)।",
          "कई कस्टम नोट बुलेट पॉइंट जोड़ें, शब्दों में राशि खुद बदलें और Authorized Signatory का नाम भी बदलें।",
        ],
      },
      {
        id: "voice",
        icon: "mic",
        title: "4. बोलकर आइटम जोड़ें (हिंदी / हिंग्लिश / अंग्रेज़ी)",
        summary: "किसी भी काम का नाम बोलें — अपने-आप अंग्रेज़ी आइटम बनेगा।",
        steps: [
          "लाल 'बोलकर आइटम जोड़ें / बदलें' बटन या किसी बॉक्स का छोटा माइक दबाएँ।",
          "हिंदी / हिंग्लिश या अंग्रेज़ी चुनें और साफ़ बोलें।",
          "कुछ गलत होने पर तुरंत 'वापस लाएँ' दबाएँ।",
        ],
        examples: [
          { say: "Breaking flooring 60 square foot rate 50", result: "Breaking flooring | Sq. Ft. | 60 × 50 = ₹3,000.00" },
          { say: "Electrical wiring 12 point rate 450", result: "Electrical wiring | Point | 12 × 450 = ₹5,400.00" },
          { say: "Waterproofing terrace 1 job lump sum 25000", result: "Waterproofing terrace (1 job) | Lump Sum | ₹25,000.00" },
          { say: "Delete item 4", result: "आइटम #4 हटाता है (Undo सहित)" },
        ],
      },
      {
        id: "manual",
        icon: "list-plus",
        title: "5. फ्री-टेक्स्ट आइटम, कस्टम यूनिट और ड्रैग ऑर्डर",
        summary: "कोई भी फ़ील्ड लॉक नहीं है — कुछ भी खुद टाइप करें।",
        steps: [
          "प्रीसेट केवल वैकल्पिक सुझाव हैं। '+ आइटम जोड़ें' दबाकर कुछ भी लिख सकते हैं।",
          "यूनिट फ़ील्ड फ्री-टेक्स्ट है — सुझाव चुनें या खुद लिखें (Sq. Ft., Job, Point, Lot, Brass आदि)।",
          "'मात्रा × दर' में सीधे कुल राशि भी बदल सकते हैं — दर अपने-आप अपडेट होगी।",
          "आइटम के हैंडल (⋮⋮) से खींचकर या ↑/↓ दबाकर क्रम बदलें।",
          "सेटिंग्स में यूनिट्स, प्रीसेट और डिक्शनरी नियम जोड़ें, बदलें या हटाएँ।",
        ],
      },
      {
        id: "pdf",
        icon: "share-2",
        title: "6. PDF प्रीव्यू, सेव और व्हाट्सएप शेयर",
        summary: "साफ़ A4 अंग्रेज़ी PDF बिना फुटर/वॉटरमार्क के बनाएँ।",
        steps: [
          "'PDF देखें' दबाकर सभी कस्टम सेक्शन, नोट्स और हस्ताक्षर जाँचें।",
          "'PDF सेव करें' दबाकर फ़ोन में डाउनलोड करें और 'व्हाट्सएप पर शेयर करें' दबाएँ।",
        ],
      },
      {
        id: "manage",
        icon: "copy",
        title: "7. कॉपी, बदलाव और सुरक्षित डिलीट",
        summary: "हर डिलीट बटन पर पक्का करने वाला बॉक्स और Undo मिलता है।",
        steps: [
          "पुराना कोटेशन/बिल, आइटम, पूरा सेक्शन, नोट, प्रीसेट, यूनिट या नियम — सब कुछ डिलीट बटन (🗑️) से हटाया जा सकता है।",
        ],
      },
      {
        id: "offline",
        icon: "wifi-off",
        title: "8. ऑफ़लाइन उपयोग और बैकअप",
        summary: "बिना इंटरनेट भी पूरा काम करें।",
        steps: [
          "कोटेशन बनाना, बदलना, PDF सेव करना और डिक्शनरी सुधार — सब 100% ऑफ़लाइन चलता है।",
          "सेटिंग्स → 'बैकअप डाउनलोड करें (.json)' से सुरक्षित कॉपी रखें।",
        ],
      },
    ],

    uploadNoteBtn: "पर्ची / फ़ोटो अपलोड करें",
    uploadNoteSub: "हाथ से लिखी पर्ची को कोटेशन में बदलें (मुफ़्त OCR)",
    ocrModalTitle: "पर्ची / फ़ोटो से कोटेशन बनाएँ",
    ocrFreeLocalBadge: "100% मुफ़्त व लोकल — आपके फ़ोन में ही चलता है",
    ocrTipText:
      "साफ़ और अच्छी रोशनी वाली फ़ोटो सबसे अच्छा काम करती है। 'जोड़ें' दबाने से पहले हाथ से लिखे नंबर ज़रूर जाँच लें।",
    ocrTakePhotoBtn: "कैमरे से फ़ोटो लें",
    ocrChoosePhotoBtn: "गैलरी से फ़ोटो चुनें",
    ocrDropHint: "JPG, PNG, WebP फ़ोटो चुनें या ऊपर के बटन दबाएँ।",
    ocrEnhanceLabel: "काग़ज़ की पर्ची के लिए अपने-आप साफ़ करें",
    ocrScanningTitle: "फ़ोटो पढ़ा जा रहा है...",
    ocrStagePreprocessing: "फ़ोटो की साफ़-सफ़ाई और कंट्रास्ट बढ़ा रहे हैं...",
    ocrStageLoading: "लोकल OCR इंजन चालू हो रहा है (पहली बार कुछ सेकंड लग सकते हैं)...",
    ocrStageRecognizing: "फ़ोटो से टेक्स्ट पढ़ा जा रहा है...",
    ocrStageParsing: "आइटम और रेट अलग किए जा रहे हैं...",
    ocrImagePreviewTitle: "अपलोड की गई फ़ोटो (नंबर मिलाएँ)",
    ocrZoomFit: "फ़िट",
    ocrConfidenceLabel: "OCR सटीकता",
    ocrRawTextToggle: "निकला हुआ कच्चा टेक्स्ट देखें / बदलें",
    ocrReparseBtn: "फिर से आइटम बनाएँ",
    ocrRescanEnhancedBtn: "साफ़ करके फिर पढ़ें",
    ocrRescanRawBtn: "मूल फ़ोटो फिर पढ़ें",
    ocrTargetDocLabel: "किस कोटेशन में जोड़ें:",
    ocrTargetNewDocOption: "+ नया कोटेशन ड्राफ्ट",
    ocrAssignAllLabel: "सभी आइटम भेजें:",
    ocrApplyAllBtn: "लागू करें",
    ocrAddBlankRowBtn: "+ नई लाइन जोड़ें",
    ocrReviewTitle: "मिले हुए आइटम जाँचें और बदलें",
    ocrNoRowsTitle: "कोई आइटम अपने-आप नहीं मिला",
    ocrNoRowsDesc:
      "लिखावट या रोशनी के कारण शब्द ठीक से नहीं पढ़े गए। ऊपर 'कच्चा टेक्स्ट' खोलकर सुधारें या '+ नई लाइन जोड़ें' दबाकर फ़ोटो देखकर लिख लें।",
    ocrVerifyHint: "कोई भी ग़लत अंक यहाँ सुधारें — कुल राशि तुरंत बदलती है।",
    ocrAddToQuoteBtn: "कोटेशन में जोड़ें",
    ocrScanAnotherBtn: "दूसरी फ़ोटो स्कैन करें",
    ocrAddedToast: "फ़ोटो से आइटम कोटेशन में जोड़े गए",
    ocrErrorTitle: "फ़ोटो पढ़ने में दिक्कत आई",
    ocrErrorMsg: "कृपया साफ़ और रोशनी वाली फ़ोटो के साथ फिर से कोशिश करें।",
    ocrRetryBtn: "फिर से कोशिश करें",
    ocrRowLowConfidence: "नंबर जाँचें",
  },
};
