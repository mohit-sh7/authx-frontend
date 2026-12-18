import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ActivityExportRow {
  id: string;
  event: string;
  userId: string | null;
  projectId?: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatMetadataText(metadata?: Record<string, unknown> | null): string {
  if (!metadata || typeof metadata !== 'object') return '—';
  const entries = Object.entries(metadata).filter(([, v]) => v !== undefined && v !== null);
  if (entries.length === 0) return '—';
  return entries.map(([k, v]) => `${k}: ${String(v)}`).join(' | ');
}

export function exportActivityCsv(rows: ActivityExportRow[], filename = 'authx-activity-logs.csv') {
  const headers = ['Event', 'Actor / User ID', 'Project ID', 'IP Address', 'Metadata', 'Timestamp'];
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) =>
      [
        row.event,
        row.userId || 'System',
        row.projectId || '—',
        String(row.metadata?.ip || '—'),
        formatMetadataText(row.metadata),
        row.createdAt ? new Date(row.createdAt).toISOString() : '—',
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportActivityPdf(
  rows: ActivityExportRow[],
  options: { title?: string; subtitle?: string; filename?: string } = {}
) {
  const {
    title = 'AuthX Activity & Audit Report',
    subtitle = 'Comprehensive identity, session, and security event log',
    filename = 'authx-activity-report.pdf',
  } = options;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header banner (black + emerald accent)
  doc.setFillColor(10, 15, 13);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setFillColor(16, 185, 129);
  doc.rect(0, 81, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title, 36, 38);

  doc.setTextColor(167, 243, 208);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(subtitle, 36, 56);

  const generatedAt = new Date().toLocaleString();
  doc.setTextColor(209, 213, 219);
  doc.setFontSize(9);
  doc.text(`Generated: ${generatedAt}  |  Total Events: ${rows.length}`, pageWidth - 36, 38, {
    align: 'right',
  });

  autoTable(doc, {
    startY: 102,
    head: [['Event', 'Actor / User ID', 'IP Address', 'Details / Metadata', 'Timestamp']],
    body: rows.map((row) => [
      row.event,
      row.userId || 'System',
      String(row.metadata?.ip || '—'),
      formatMetadataText(row.metadata),
      row.createdAt ? new Date(row.createdAt).toLocaleString() : '—',
    ]),
    styles: {
      fontSize: 8.5,
      cellPadding: 7,
      textColor: [31, 41, 55],
      lineColor: [229, 231, 235],
      lineWidth: 0.5,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [17, 24, 39],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [243, 250, 247],
    },
    columnStyles: {
      0: { cellWidth: 125, fontStyle: 'bold' },
      1: { cellWidth: 175 },
      2: { cellWidth: 95 },
      3: { cellWidth: 235 },
      4: { cellWidth: 130 },
    },
    didDrawPage: () => {
      const pageCount = doc.getNumberOfPages();
      const pageSize = doc.internal.pageSize;
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text(
        `AuthX Identity Platform  •  Page ${doc.getCurrentPageInfo().pageNumber} of ${pageCount}`,
        36,
        pageSize.getHeight() - 20
      );
    },
  });

  doc.save(filename);
}
