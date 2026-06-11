import jsPDF from 'jspdf';

export interface PdfMeta {
  surveyNames?: string[];
  responseCount?: number;
  dateRange?: { from: string; to: string } | null;
  filters?: { question: string; values: string[] }[];
}

/** Compute earliest/latest created_at from a response array. */
export function getDateRange(
  responses: { created_at?: string }[],
): { from: string; to: string } | null {
  const dates = responses
    .map((r) => (r.created_at ? new Date(r.created_at).getTime() : NaN))
    .filter((t) => !isNaN(t));
  if (dates.length === 0) return null;
  const fmt = (ts: number) =>
    new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return { from: fmt(Math.min(...dates)), to: fmt(Math.max(...dates)) };
}

/**
 * Renders a metadata header block at the top of the current PDF page.
 * Returns the Y coordinate where the chart image should start.
 */
export function addPdfHeader(
  pdf: jsPDF,
  title: string,
  meta: PdfMeta,
  pageNum?: { current: number; total: number },
): number {
  const margin = 10;
  const pageW = pdf.internal.pageSize.getWidth();
  let y = margin;

  // Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(30, 30, 30);
  const titleText =
    pageNum && pageNum.total > 1
      ? `${title}   (Chart ${pageNum.current} of ${pageNum.total})`
      : title;
  pdf.text(titleText, margin, y + 5);

  // Generated timestamp — right aligned
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(140, 140, 140);
  pdf.text(`Generated: ${new Date().toLocaleString()}`, pageW - margin, y + 5, { align: 'right' });
  y += 9;

  pdf.setFontSize(8.5);
  pdf.setTextColor(70, 70, 70);

  // Survey name(s)
  if (meta.surveyNames && meta.surveyNames.length > 0) {
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Survey: ${meta.surveyNames.join(', ')}`, margin, y + 4);
    y += 5.5;
  }

  // Response count + date range
  if (meta.responseCount !== undefined) {
    let line = `Responses: ${meta.responseCount}`;
    if (meta.dateRange) {
      line += `   •   ${meta.dateRange.from} – ${meta.dateRange.to}`;
    }
    pdf.setFont('helvetica', 'normal');
    pdf.text(line, margin, y + 4);
    y += 5.5;
  }

  // Filters
  if (meta.filters && meta.filters.length > 0) {
    const filterStr =
      'Filters: ' +
      meta.filters.map((f) => `${f.question}: ${f.values.join(', ')}`).join('   |   ');
    pdf.setFontSize(7.5);
    pdf.setTextColor(80, 80, 160);
    const lines = pdf.splitTextToSize(filterStr, pageW - margin * 2);
    pdf.text(lines, margin, y + 4);
    y += lines.length * 4.5 + 1;
    pdf.setTextColor(70, 70, 70);
  }

  // Divider line
  pdf.setDrawColor(210, 210, 210);
  pdf.setLineWidth(0.3);
  pdf.line(margin, y + 3, pageW - margin, y + 3);
  y += 7;

  return y;
}
