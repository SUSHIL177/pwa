import React from "react";
import type { AppSettings, QuoteDocument } from "../types";
import {
  computeTotals,
  formatDateDDMMYYYY,
  formatIndianCurrency,
  formatQty,
  getDocSections,
  getEffectiveDocTitle,
  getItemAmount,
  getSectionLetter,
} from "../utils/formatters";
import { ensureEnglishForPdf } from "../utils/textFormatter";

interface PdfDocumentProps {
  doc: QuoteDocument;
  settings: AppSettings;
  id?: string;
}

/**
 * STRICTLY ENGLISH ONLY A4 PORTRAIT PDF TEMPLATE.
 * Dynamically renders ANY custom sections, document title, units, notes,
 * company override, client address, Amount in Words override, and signatory labels.
 * Uses pure explicit HEX/RGB colors & Arial sans-serif with tabular-nums lining-nums.
 * Zero footer, zero page numbers, zero URLs, zero app branding, zero Hindi text.
 */
export const PdfDocument = React.forwardRef<HTMLDivElement, PdfDocumentProps>(
  ({ doc, settings, id = "sarang-pdf-sheet" }, ref) => {
    const dict = settings.dictionary;
    const totals = computeTotals(doc);
    const sections = getDocSections(doc);

    const docTitle = ensureEnglishForPdf(getEffectiveDocTitle(doc), dict);
    const defaultInfoLabel = doc.docType === "BILL" ? "BILLED TO" : "QUOTED TO";
    const infoLeftLabel = ensureEnglishForPdf(
      (doc.infoBoxLabel || "").trim() || defaultInfoLabel,
      dict
    );

    const companyName = ensureEnglishForPdf(
      (doc.companyName ?? settings.companyName) || "SARANG ENTERPRISES",
      dict,
      true
    );
    const companySubtitle = ensureEnglishForPdf(
      doc.companySubtitle ?? settings.companySubtitle ?? "",
      dict
    );
    const companyAddress = ensureEnglishForPdf(
      doc.companyAddress ?? settings.companyAddress ?? "",
      dict
    );
    const companyPhone = (doc.companyPhone ?? settings.companyPhone ?? "").trim();

    const clientName = ensureEnglishForPdf(doc.clientName || "—", dict, true);
    const clientAddress = ensureEnglishForPdf(doc.clientAddress || "", dict);
    const location = ensureEnglishForPdf(doc.location || "", dict);
    const subject = ensureEnglishForPdf(doc.subject || "", dict);
    const amountInWords = ensureEnglishForPdf(totals.amountInWords, dict);

    const payeeName = ensureEnglishForPdf(
      doc.chequePayeeName || settings.defaultChequePayeeName || "ANITA RAMAVATAR KUMAVAT",
      dict,
      true
    );
    const customPaymentText = ensureEnglishForPdf((doc.paymentNoteText || "").trim(), dict);

    const clientSigLabel = ensureEnglishForPdf(
      (doc.clientSignatureLabel || settings.defaultClientSignatureLabel || "Client's Signature").trim(),
      dict
    );
    const authSigLabel = ensureEnglishForPdf(
      (doc.authorizedSignatoryLabel || settings.defaultSignatoryLabel || "Authorized Signatory").trim(),
      dict
    );

    const activeNotes = (doc.noteItems || [])
      .map((n) => ensureEnglishForPdf(n.text, dict))
      .filter((txt) => txt.trim().length > 0);

    const formattedDate = formatDateDDMMYYYY(doc.date);
    const gstRateLabel = Number.isInteger(doc.gstRate)
      ? `${doc.gstRate}%`
      : `${doc.gstRate.toFixed(2)}%`;
    const halfGstRate = doc.gstRate / 2;
    const halfGstLabel = Number.isInteger(halfGstRate)
      ? `${halfGstRate}%`
      : `${halfGstRate.toFixed(2)}%`;

    const refLabel = docTitle.includes("BILL")
      ? "Bill No.:"
      : docTitle.includes("INVOICE")
        ? "Invoice No.:"
        : docTitle.includes("ESTIMATE")
          ? "Est. No.:"
          : "Quote No.:";

    let srCounter = 0;

    return (
      <div
        ref={ref}
        id={id}
        className="sarang-pdf-sheet"
        style={{
          backgroundColor: "#FFFFFF",
          color: "#1E293B",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontVariantNumeric: "tabular-nums lining-nums",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* TOP & BODY CONTENT */}
        <div>
          {/* HEADER */}
          {doc.includeLetterhead ? (
            <div
              style={{
                borderBottom: "3px solid #C81E1E",
                paddingBottom: "14px",
                marginBottom: "18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "16px",
              }}
            >
              <div>
                <div
                  style={{
                    color: "#C81E1E",
                    fontSize: "26px",
                    fontWeight: 800,
                    letterSpacing: "1px",
                    lineHeight: 1.1,
                    textTransform: "uppercase",
                  }}
                >
                  {companyName}
                </div>
                {companySubtitle && (
                  <div
                    style={{
                      color: "#475569",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      marginTop: "5px",
                    }}
                  >
                    {companySubtitle}
                  </div>
                )}
                {(companyAddress || companyPhone) && (
                  <div
                    style={{
                      color: "#64748B",
                      fontSize: "10.5px",
                      marginTop: "3px",
                      lineHeight: 1.35,
                    }}
                  >
                    {companyAddress}
                    {companyAddress && companyPhone ? "  |  " : ""}
                    {companyPhone ? `Mob: ${companyPhone}` : ""}
                  </div>
                )}
              </div>

              <div
                style={{
                  backgroundColor: "#2D3748",
                  color: "#FFFFFF",
                  padding: "8px 18px",
                  borderRadius: "4px",
                  fontSize: "16px",
                  fontWeight: 800,
                  letterSpacing: "1.8px",
                  whiteSpace: "nowrap",
                  textTransform: "uppercase",
                }}
              >
                {docTitle}
              </div>
            </div>
          ) : (
            <div
              style={{
                marginBottom: "18px",
                paddingTop: "36px",
                borderBottom: "2px solid #2D3748",
                paddingBottom: "10px",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <div
                style={{
                  backgroundColor: "#2D3748",
                  color: "#FFFFFF",
                  padding: "7px 18px",
                  borderRadius: "4px",
                  fontSize: "16px",
                  fontWeight: 800,
                  letterSpacing: "1.8px",
                  textTransform: "uppercase",
                }}
              >
                {docTitle}
              </div>
            </div>
          )}

          {/* INFO CARDS: QUOTED TO & DETAILS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.35fr 1fr",
              gap: "12px",
              marginBottom: "14px",
            }}
          >
            <div
              style={{
                backgroundColor: "#F8FAFC",
                border: "1px solid #CBD5E1",
                borderRadius: "5px",
                padding: "11px 14px",
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  color: "#64748B",
                  letterSpacing: "0.9px",
                  marginBottom: "5px",
                  textTransform: "uppercase",
                }}
              >
                {infoLeftLabel}
              </div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 800,
                  color: "#0F172A",
                  lineHeight: 1.25,
                }}
              >
                {clientName}
              </div>
              {clientAddress && (
                <div
                  style={{
                    fontSize: "11px",
                    color: "#334155",
                    marginTop: "3px",
                    lineHeight: 1.35,
                  }}
                >
                  {clientAddress}
                </div>
              )}
              {location && (
                <div
                  style={{
                    fontSize: "11.5px",
                    color: "#334155",
                    marginTop: "4px",
                    lineHeight: 1.38,
                  }}
                >
                  <span style={{ fontWeight: 700, color: "#475569" }}>Location: </span>
                  {location}
                </div>
              )}
              {doc.clientPhone && (
                <div
                  style={{
                    fontSize: "11px",
                    color: "#475569",
                    marginTop: "3px",
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Contact: </span>
                  {doc.clientPhone}
                </div>
              )}
            </div>

            <div
              style={{
                backgroundColor: "#F8FAFC",
                border: "1px solid #CBD5E1",
                borderRadius: "5px",
                padding: "11px 14px",
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  color: "#64748B",
                  letterSpacing: "0.9px",
                  marginBottom: "5px",
                  textTransform: "uppercase",
                }}
              >
                DETAILS
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11.5px" }}>
                <tbody>
                  <tr>
                    <td style={{ color: "#475569", fontWeight: 700, padding: "2px 0", width: "44%" }}>
                      {refLabel}
                    </td>
                    <td style={{ color: "#0F172A", fontWeight: 700, padding: "2px 0", textAlign: "right" }}>
                      {doc.docNumber || "—"}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ color: "#475569", fontWeight: 700, padding: "2px 0" }}>Date:</td>
                    <td style={{ color: "#0F172A", fontWeight: 700, padding: "2px 0", textAlign: "right" }}>
                      {formattedDate || "—"}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ color: "#475569", fontWeight: 700, padding: "2px 0" }}>Type:</td>
                    <td style={{ color: "#0F172A", fontWeight: 700, padding: "2px 0", textAlign: "right" }}>
                      {docTitle}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* SUBJECT BAR */}
          {subject && (
            <div
              style={{
                borderLeft: "4px solid #2D3748",
                backgroundColor: "#F8FAFC",
                borderTop: "1px solid #E2E8F0",
                borderRight: "1px solid #E2E8F0",
                borderBottom: "1px solid #E2E8F0",
                padding: "8px 12px",
                marginBottom: "14px",
                fontSize: "12px",
                color: "#1E293B",
                lineHeight: 1.35,
              }}
            >
              <span
                style={{
                  fontWeight: 800,
                  color: "#2D3748",
                  textTransform: "uppercase",
                  marginRight: "6px",
                }}
              >
                Subject:
              </span>
              <span style={{ fontWeight: 600 }}>{subject}</span>
            </div>
          )}

          {/* MAIN WORK TABLE */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              border: "1px solid #CBD5E1",
              fontSize: "11.5px",
              marginBottom: "14px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#2D3748", color: "#FFFFFF" }}>
                <th
                  style={{
                    width: "7%",
                    padding: "9px 6px",
                    textAlign: "center",
                    fontWeight: 800,
                    fontSize: "10px",
                    letterSpacing: "0.4px",
                    borderRight: "1px solid #475569",
                  }}
                >
                  SR. NO.
                </th>
                <th
                  style={{
                    width: "43%",
                    padding: "9px 10px",
                    textAlign: "left",
                    fontWeight: 800,
                    fontSize: "10px",
                    letterSpacing: "0.4px",
                    borderRight: "1px solid #475569",
                  }}
                >
                  DESCRIPTION OF WORK
                </th>
                <th
                  style={{
                    width: "12%",
                    padding: "9px 6px",
                    textAlign: "center",
                    fontWeight: 800,
                    fontSize: "10px",
                    letterSpacing: "0.4px",
                    borderRight: "1px solid #475569",
                  }}
                >
                  UNIT
                </th>
                <th
                  style={{
                    width: "9%",
                    padding: "9px 6px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "10px",
                    letterSpacing: "0.4px",
                    borderRight: "1px solid #475569",
                  }}
                >
                  QTY
                </th>
                <th
                  style={{
                    width: "13%",
                    padding: "9px 8px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "10px",
                    letterSpacing: "0.4px",
                    borderRight: "1px solid #475569",
                  }}
                >
                  RATE (₹)
                </th>
                <th
                  style={{
                    width: "16%",
                    padding: "9px 9px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "10px",
                    letterSpacing: "0.4px",
                  }}
                >
                  AMOUNT (₹)
                </th>
              </tr>
            </thead>

            <tbody>
              {/* DYNAMIC SECTIONS (0, 1, 2, 3, ... sections) */}
              {sections.map((section, secIdx) => {
                const secItems = doc.items.filter((i) => i.sectionId === section.id);
                if (secItems.length === 0) return null;
                const secTitle = ensureEnglishForPdf(section.title || "Work Details", dict);
                const secSubtotal =
                  totals.sectionTotals.find((s) => s.sectionId === section.id)?.subtotal ?? 0;
                const prefix = sections.length > 1 ? `${getSectionLetter(secIdx)}. ` : "";

                return (
                  <React.Fragment key={section.id}>
                    <tr style={{ backgroundColor: "#EDF2F7" }}>
                      <td
                        colSpan={6}
                        style={{
                          padding: "7px 10px",
                          fontWeight: 800,
                          fontSize: "10.5px",
                          color: "#2D3748",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          borderTop: "1px solid #CBD5E1",
                          borderBottom: "1px solid #CBD5E1",
                        }}
                      >
                        {prefix}
                        {secTitle}
                      </td>
                    </tr>

                    {secItems.map((item, idx) => {
                      srCounter += 1;
                      const amt = getItemAmount(item);
                      const desc = ensureEnglishForPdf(item.description || "Work item", dict);
                      const unit = ensureEnglishForPdf(item.unit || "", dict);
                      const note = ensureEnglishForPdf(item.note || "", dict);
                      const isLump = item.mode === "lump_sum";

                      return (
                        <tr
                          key={item.id}
                          style={{
                            backgroundColor: idx % 2 === 1 ? "#FAFBFD" : "#FFFFFF",
                            borderBottom: "1px solid #E2E8F0",
                          }}
                        >
                          <td
                            style={{
                              padding: "8px 6px",
                              textAlign: "center",
                              verticalAlign: "top",
                              color: "#334155",
                              fontWeight: 600,
                              borderRight: "1px solid #E2E8F0",
                            }}
                          >
                            {srCounter}
                          </td>
                          <td
                            style={{
                              padding: "8px 10px",
                              verticalAlign: "top",
                              color: "#0F172A",
                              lineHeight: 1.38,
                              borderRight: "1px solid #E2E8F0",
                            }}
                          >
                            <span style={{ fontWeight: 500 }}>{desc}</span>
                          </td>
                          <td
                            style={{
                              padding: "8px 6px",
                              textAlign: "center",
                              verticalAlign: "top",
                              color: "#334155",
                              borderRight: "1px solid #E2E8F0",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isLump ? "Lump Sum" : unit || "—"}
                          </td>
                          <td
                            style={{
                              padding: "8px 6px",
                              textAlign: "right",
                              verticalAlign: "top",
                              color: "#1E293B",
                              borderRight: "1px solid #E2E8F0",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isLump ? (note ? note : "—") : formatQty(item.qty)}
                          </td>
                          <td
                            style={{
                              padding: "8px 8px",
                              textAlign: "right",
                              verticalAlign: "top",
                              color: "#1E293B",
                              borderRight: "1px solid #E2E8F0",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isLump ? "—" : formatIndianCurrency(item.rate)}
                          </td>
                          <td
                            style={{
                              padding: "8px 9px",
                              textAlign: "right",
                              verticalAlign: "top",
                              color: "#0F172A",
                              fontWeight: 600,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatIndianCurrency(amt)}
                          </td>
                        </tr>
                      );
                    })}

                    <tr style={{ backgroundColor: "#F1F5F9", borderBottom: "1px solid #CBD5E1" }}>
                      <td
                        colSpan={5}
                        style={{
                          padding: "7px 10px",
                          textAlign: "right",
                          fontWeight: 700,
                          color: "#334155",
                          fontSize: "11px",
                          borderRight: "1px solid #CBD5E1",
                        }}
                      >
                        Sub-Total ({secTitle})
                      </td>
                      <td
                        style={{
                          padding: "7px 9px",
                          textAlign: "right",
                          fontWeight: 800,
                          color: "#1E293B",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatIndianCurrency(secSubtotal)}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}

              {doc.items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "28px 12px",
                      textAlign: "center",
                      color: "#94A3B8",
                      fontSize: "12px",
                    }}
                  >
                    No line items added yet.
                  </td>
                </tr>
              )}

              {/* OPTIONAL GST ROWS — Completely omitted when includeGst is FALSE! */}
              {doc.includeGst && (
                <>
                  <tr style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid #E2E8F0" }}>
                    <td
                      colSpan={5}
                      style={{
                        padding: "7px 10px",
                        textAlign: "right",
                        fontWeight: 700,
                        color: "#334155",
                        fontSize: "11px",
                        borderRight: "1px solid #CBD5E1",
                      }}
                    >
                      Taxable Sub-Total
                    </td>
                    <td
                      style={{
                        padding: "7px 9px",
                        textAlign: "right",
                        fontWeight: 700,
                        color: "#1E293B",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatIndianCurrency(totals.subtotal)}
                    </td>
                  </tr>

                  {doc.gstMode === "split" ? (
                    <>
                      <tr style={{ backgroundColor: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
                        <td
                          colSpan={5}
                          style={{
                            padding: "6px 10px",
                            textAlign: "right",
                            fontWeight: 600,
                            color: "#475569",
                            fontSize: "11px",
                            borderRight: "1px solid #CBD5E1",
                          }}
                        >
                          CGST @ {halfGstLabel}
                        </td>
                        <td
                          style={{
                            padding: "6px 9px",
                            textAlign: "right",
                            fontWeight: 600,
                            color: "#1E293B",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatIndianCurrency(totals.cgstAmount)}
                        </td>
                      </tr>
                      <tr style={{ backgroundColor: "#F8FAFC", borderBottom: "1px solid #CBD5E1" }}>
                        <td
                          colSpan={5}
                          style={{
                            padding: "6px 10px",
                            textAlign: "right",
                            fontWeight: 600,
                            color: "#475569",
                            fontSize: "11px",
                            borderRight: "1px solid #CBD5E1",
                          }}
                        >
                          SGST @ {halfGstLabel}
                        </td>
                        <td
                          style={{
                            padding: "6px 9px",
                            textAlign: "right",
                            fontWeight: 600,
                            color: "#1E293B",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatIndianCurrency(totals.sgstAmount)}
                        </td>
                      </tr>
                    </>
                  ) : (
                    <tr style={{ backgroundColor: "#F8FAFC", borderBottom: "1px solid #CBD5E1" }}>
                      <td
                        colSpan={5}
                        style={{
                          padding: "6px 10px",
                          textAlign: "right",
                          fontWeight: 600,
                          color: "#475569",
                          fontSize: "11px",
                          borderRight: "1px solid #CBD5E1",
                        }}
                      >
                        GST / IGST @ {gstRateLabel}
                      </td>
                      <td
                        style={{
                          padding: "6px 9px",
                          textAlign: "right",
                          fontWeight: 600,
                          color: "#1E293B",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatIndianCurrency(totals.gstAmount)}
                      </td>
                    </tr>
                  )}
                </>
              )}

              {/* BOLD GRAND TOTAL */}
              <tr style={{ backgroundColor: "#2D3748", color: "#FFFFFF" }}>
                <td
                  colSpan={5}
                  style={{
                    padding: "10px 12px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "12.5px",
                    letterSpacing: "0.6px",
                    borderRight: "1px solid #475569",
                  }}
                >
                  GRAND TOTAL (₹)
                </td>
                <td
                  style={{
                    padding: "10px 9px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "13.5px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatIndianCurrency(totals.grandTotal)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* AMOUNT IN WORDS BAR (Soft Green #F0FDF4, border #BBF7D0, text #166534) */}
          <div
            className="pdf-keep-together"
            style={{
              backgroundColor: "#F0FDF4",
              border: "1px solid #BBF7D0",
              borderRadius: "5px",
              padding: "9px 13px",
              marginBottom: "14px",
              color: "#166534",
              fontSize: "11.5px",
              lineHeight: 1.4,
              breakInside: "avoid",
              pageBreakInside: "avoid",
            }}
          >
            <span
              style={{
                fontWeight: 800,
                textTransform: "uppercase",
                fontSize: "10px",
                letterSpacing: "0.6px",
                marginRight: "8px",
              }}
            >
              Amount in Words:
            </span>
            <span style={{ fontWeight: 700 }}>{amountInWords}</span>
          </div>

          {/* SINGLE PAYMENT NOTE BOX (Cream #FFFBEB, border #FDE68A, text #92400E) */}
          {doc.includePaymentNote && (
            <div
              className="pdf-keep-together"
              style={{
                backgroundColor: "#FFFBEB",
                border: "1px solid #FDE68A",
                borderRadius: "5px",
                padding: "9px 13px",
                marginBottom: "14px",
                color: "#92400E",
                fontSize: "11.5px",
                lineHeight: 1.4,
                breakInside: "avoid",
                pageBreakInside: "avoid",
              }}
            >
              <span style={{ fontWeight: 800, marginRight: "6px" }}>Payment Note:</span>
              {customPaymentText ? (
                <span>{customPaymentText}</span>
              ) : (
                <span>
                  If cheque is issued for payment then cheque to be name by -{" "}
                  <strong style={{ fontWeight: 800 }}>{payeeName}</strong>
                </span>
              )}
            </div>
          )}

          {/* MULTIPLE CUSTOM NOTE BULLET POINTS */}
          {activeNotes.length > 0 && (
            <div
              className="pdf-keep-together"
              style={{
                backgroundColor: "#F8FAFC",
                border: "1px solid #CBD5E1",
                borderRadius: "5px",
                padding: "9px 13px",
                marginBottom: "14px",
                color: "#334155",
                fontSize: "11px",
                lineHeight: 1.45,
                breakInside: "avoid",
                pageBreakInside: "avoid",
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  color: "#2D3748",
                  fontSize: "10px",
                  letterSpacing: "0.7px",
                  textTransform: "uppercase",
                  marginBottom: "4px",
                }}
              >
                Terms &amp; Notes:
              </div>
              <ul style={{ margin: 0, paddingLeft: "16px" }}>
                {activeNotes.map((noteTxt, idx) => (
                  <li key={idx} style={{ marginBottom: idx < activeNotes.length - 1 ? "2px" : 0 }}>
                    {noteTxt}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* SIGNATURE BLOCK (Clean, completely blank footer below!) */}
        <div
          className="pdf-keep-together"
          style={{
            marginTop: "28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            paddingTop: "10px",
            breakInside: "avoid",
            pageBreakInside: "avoid",
          }}
        >
          <div style={{ textAlign: "left", minWidth: "180px" }}>
            <div
              style={{
                borderTop: "1px solid #94A3B8",
                paddingTop: "6px",
                fontSize: "11px",
                fontWeight: 700,
                color: "#475569",
              }}
            >
              {clientSigLabel}
            </div>
          </div>

          <div style={{ textAlign: "right", minWidth: "220px" }}>
            {doc.includeLetterhead && (
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#C81E1E",
                  marginBottom: "38px",
                  letterSpacing: "0.4px",
                }}
              >
                For {companyName}
              </div>
            )}
            {!doc.includeLetterhead && <div style={{ height: "44px" }} />}
            <div
              style={{
                borderTop: "1px solid #94A3B8",
                paddingTop: "6px",
                fontSize: "11px",
                fontWeight: 700,
                color: "#334155",
              }}
            >
              {authSigLabel}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PdfDocument.displayName = "PdfDocument";
