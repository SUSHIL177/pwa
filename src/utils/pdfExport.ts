import html2pdf from "html2pdf.js";
import type { QuoteDocument } from "../types";
import { buildPdfFilename, computeTotals, formatIndianCurrency, formatDateDDMMYYYY } from "./formatters";

/**
 * Generates an A4 Portrait PDF Blob directly from the clean HTML/CSS PDF template element.
 * Runs 100% locally offline via html2pdf.js (html2canvas + jsPDF) with ZERO footer/URL/page numbers.
 */
export async function generatePdfBlob(element: HTMLElement, doc: QuoteDocument): Promise<Blob> {
  const filename = buildPdfFilename(doc);

  const worker = html2pdf()
    .set({
      margin: [0, 0, 0, 0],
      filename,
      image: { type: "jpeg", quality: 0.98 },
      enableLinks: false,
      html2canvas: {
        scale: 2.2,
        useCORS: true,
        backgroundColor: "#FFFFFF",
        logging: false,
        windowWidth: 794,
        scrollX: 0,
        scrollY: 0,
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      },
      pagebreak: {
        mode: ["css", "legacy"],
        avoid: ["tr", ".pdf-keep-together"],
      },
    } as Record<string, unknown>)
    .from(element)
    .toPdf();

  const pdfBlob = (await worker.outputPdf("blob")) as Blob;
  return pdfBlob;
}

/**
 * Triggers a direct download of the auto-named A4 PDF file.
 */
export async function downloadPdf(
  element: HTMLElement,
  doc: QuoteDocument
): Promise<{ filename: string; blob: Blob }> {
  const filename = buildPdfFilename(doc);
  const blob = await generatePdfBlob(element, doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return { filename, blob };
}

/**
 * Shares the actual PDF file on WhatsApp using Android/mobile Web Share API when available.
 * If file sharing is not supported (e.g. desktop browser), downloads the PDF and opens WhatsApp Web/App
 * with a clean English message summary so the user can simply attach the downloaded PDF.
 */
export async function sharePdfOnWhatsApp(
  element: HTMLElement,
  doc: QuoteDocument,
  companyName: string
): Promise<"shared" | "fallback" | "cancelled"> {
  const filename = buildPdfFilename(doc);
  const blob = await generatePdfBlob(element, doc);
  const pdfFile = new File([blob], filename, { type: "application/pdf" });
  const totals = computeTotals(doc);
  const typeLabel = doc.docType === "BILL" ? "Bill" : "Quotation";
  const headerLine = doc.includeLetterhead && companyName ? `*${companyName}*\n` : "";
  const message = `${headerLine}${typeLabel}: ${doc.docNumber}\nClient: ${doc.clientName || "Client"}\nDate: ${formatDateDDMMYYYY(doc.date)}\nGrand Total: Rs. ${formatIndianCurrency(totals.grandTotal)}\n\nPlease find the ${typeLabel.toLowerCase()} PDF attached.`;

  // Try native Web Share API with actual PDF file (works great on Android Chrome -> WhatsApp!)
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
    share?: (data?: ShareData) => Promise<void>;
  };

  if (typeof nav.share === "function") {
    const shareDataWithFile: ShareData = {
      title: `${typeLabel} - ${doc.clientName || companyName}`,
      text: message,
      files: [pdfFile],
    };

    const canShareFile =
      typeof nav.canShare === "function" ? nav.canShare({ files: [pdfFile] }) : true;

    if (canShareFile) {
      try {
        await nav.share(shareDataWithFile);
        return "shared";
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return "cancelled";
        }
        // Otherwise fall through to download + wa.me fallback
      }
    }
  }

  // Fallback: download PDF directly + open WhatsApp with pre-filled English summary
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  const phoneClean = (doc.clientPhone || "").replace(/[^\d]/g, "");
  const waTarget = phoneClean
    ? `https://wa.me/${phoneClean.length === 10 ? `91${phoneClean}` : phoneClean}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(waTarget, "_blank", "noopener,noreferrer");
  return "fallback";
}

/**
 * Fallback crisp vector A4 print using browser @media print (with @page margin: 0 so no footer/URL).
 */
export function printDocument(): void {
  window.print();
}
