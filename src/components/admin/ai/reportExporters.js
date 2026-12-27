import { jsPDF } from 'jspdf';

const sanitizeFilename = (name = 'mero-restro-ai-report') =>
  String(name)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'mero-restro-ai-report';

const stripMarkdown = (text = '') =>
  String(text)
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .replace(/^>\s?/gm, '');

const xmlEscape = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * Generates a formatted multi-page PDF report from the AI response & grounded reportData.
 */
export const exportReportToPdf = (message) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = 46;

  const reportData = message?.reportData || {};
  const meta = message?.meta || {};
  const title = reportData.title || `AI Report — ${meta.branchName || 'Restaurant'}`;
  const subtitle = `${reportData.organization || 'Mero Restro'}  •  Scope: ${
    reportData.scopeLabel || meta.branchName || 'Active Branch'
  }  •  Period: ${reportData.periodLabel || 'All Time'}`;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 44) {
      doc.addPage();
      y = 44;
    }
  };

  // Branded orange header band
  doc.setFillColor(249, 115, 22);
  doc.roundedRect(margin, y - 16, maxWidth, 56, 8, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(title, margin + 16, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(subtitle, margin + 16, y + 26);
  y += 60;

  // KPI strip
  const kpis = Array.isArray(reportData.kpis) ? reportData.kpis : [];
  if (kpis.length) {
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Key Financial Metrics', margin, y);
    y += 14;

    const cols = 4;
    const gap = 8;
    const cardW = (maxWidth - gap * (cols - 1)) / cols;
    const cardH = 44;
    kpis.slice(0, 8).forEach((kpi, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = margin + col * (cardW + gap);
      const cy = y + row * (cardH + gap);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(x, cy, cardW, cardH, 6, 6, 'FD');
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(String(kpi.label || '').toUpperCase(), x + 8, cy + 15);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(String(kpi.formatted ?? kpi.value ?? '0'), x + 8, cy + 33);
    });
    y += Math.ceil(Math.min(kpis.length, 8) / cols) * (cardH + gap) + 12;
  }

  // Structured data tables
  const tables = Array.isArray(reportData.tables) ? reportData.tables : [];
  tables.forEach((tbl) => {
    ensureSpace(80);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(tbl.name || 'Report Table', margin, y);
    y += 12;

    const headers = tbl.headers || [];
    const colW = maxWidth / Math.max(headers.length, 1);

    doc.setFillColor(255, 247, 237);
    doc.rect(margin, y, maxWidth, 20, 'F');
    doc.setFontSize(8);
    doc.setTextColor(154, 52, 18);
    headers.forEach((h, i) => {
      doc.text(String(h).slice(0, 22), margin + i * colW + 4, y + 13);
    });
    y += 20;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    (tbl.rows || []).forEach((row, rIdx) => {
      ensureSpace(18);
      if (rIdx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, maxWidth, 17, 'F');
      }
      row.forEach((cell, i) => {
        doc.text(String(cell ?? '').slice(0, 24), margin + i * colW + 4, y + 12);
      });
      y += 17;
    });
    y += 14;
  });

  // AI Narrative Analysis
  ensureSpace(40);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('AI Analysis & Recommendations', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const cleanText = stripMarkdown(message?.content || '');
  const wrapped = doc.splitTextToSize(cleanText, maxWidth);
  wrapped.forEach((line) => {
    ensureSpace(14);
    doc.text(line, margin, y);
    y += 13;
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Generated by Mero Restro AI Advisor  •  ${new Date().toLocaleString()}  •  Page ${i}/${pageCount}`,
      margin,
      pageHeight - 20
    );
  }

  doc.save(`${sanitizeFilename(title)}.pdf`);
};

/**
 * Generates a multi-sheet Excel XML workbook (.xls) that opens cleanly in Excel & Google Sheets.
 */
export const exportReportToExcel = (message) => {
  const reportData = message?.reportData || {};
  const meta = message?.meta || {};
  const title = reportData.title || `AI Report — ${meta.branchName || 'Restaurant'}`;

  const renderWorksheet = (name, rows) => {
    const safeName = xmlEscape(String(name || 'Sheet').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
    const xmlRows = rows
      .map(
        (row) =>
          `<Row>${row
            .map((cell) => {
              const isNum = typeof cell === 'number' && Number.isFinite(cell);
              return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${xmlEscape(cell)}</Data></Cell>`;
            })
            .join('')}</Row>`
      )
      .join('');
    return `<Worksheet ss:Name="${safeName}"><Table>${xmlRows}</Table></Worksheet>`;
  };

  const sheets = [];
  const summaryRows = [
    ['Report Title', title],
    ['Organization', reportData.organization || 'Mero Restro'],
    ['Scope', reportData.scopeLabel || meta.branchName || 'Active Branch'],
    ['Period', reportData.periodLabel || 'All Time'],
    ['Generated At', new Date().toLocaleString()],
    [],
    ['Metric', 'Value']
  ];
  (reportData.kpis || []).forEach((kpi) => {
    summaryRows.push([kpi.label, kpi.value ?? kpi.formatted]);
  });
  summaryRows.push([], ['AI Analysis'], [stripMarkdown(message?.content || '')]);
  sheets.push(renderWorksheet('Summary', summaryRows));

  (reportData.tables || []).forEach((tbl) => {
    sheets.push(renderWorksheet(tbl.name, [tbl.headers || [], ...(tbl.rows || [])]));
  });

  const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 ${sheets.join('')}
</Workbook>`;

  const blob = new Blob([workbook], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  triggerDownload(blob, `${sanitizeFilename(title)}.xls`);
};

/**
 * Generates a UTF-8 CSV download of KPIs + structured tables.
 */
export const exportReportToCsv = (message) => {
  const reportData = message?.reportData || {};
  const meta = message?.meta || {};
  const title = reportData.title || `AI Report — ${meta.branchName || 'Restaurant'}`;

  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    [esc('Report'), esc(title)].join(','),
    [esc('Organization'), esc(reportData.organization || 'Mero Restro')].join(','),
    [esc('Scope'), esc(reportData.scopeLabel || meta.branchName || 'Active Branch')].join(','),
    [esc('Period'), esc(reportData.periodLabel || 'All Time')].join(','),
    '',
    [esc('KPI Metric'), esc('Value')].join(',')
  ];

  (reportData.kpis || []).forEach((k) => {
    lines.push([esc(k.label), esc(k.value ?? k.formatted)].join(','));
  });

  (reportData.tables || []).forEach((tbl) => {
    lines.push('', esc(tbl.name));
    lines.push((tbl.headers || []).map(esc).join(','));
    (tbl.rows || []).forEach((row) => lines.push(row.map(esc).join(',')));
  });

  const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `${sanitizeFilename(title)}.csv`);
};
