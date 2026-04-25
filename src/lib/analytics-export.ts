import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AnalyticsDashboardData } from '@/hooks/use-analytics-dashboard';

const escapeCsv = (value: string | number | null | undefined) => {
  const text = value == null ? '' : String(value);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

export const exportAnalyticsCsv = (data: AnalyticsDashboardData, filePrefix: string) => {
  const lines: string[] = [];
  lines.push('Section,Metric,Value');
  lines.push(`Lifetime,Total Page Views,${data.lifetime.totalPageViews}`);
  lines.push(`Lifetime,Unique Visitors,${data.lifetime.uniqueVisitors}`);
  lines.push(`Lifetime,Total Earnings,${data.lifetime.totalEarnings.toFixed(2)}`);
  lines.push('');
  lines.push('Date,Visitors,Unique Visitors,Earnings');
  for (const point of data.dailySeries) {
    lines.push(
      [
        escapeCsv(point.date),
        escapeCsv(point.visitors),
        escapeCsv(point.uniqueVisitors),
        escapeCsv(point.earnings.toFixed(2)),
      ].join(',')
    );
  }
  lines.push('');
  lines.push('Earning ID,Sale Date,Amount,Currency,Source,Product Type,Notes');
  for (const item of data.recentEarnings) {
    lines.push(
      [
        escapeCsv(item.id),
        escapeCsv(item.sale_date),
        escapeCsv(item.amount),
        escapeCsv(item.currency),
        escapeCsv(item.source),
        escapeCsv(item.product_type ?? ''),
        escapeCsv(item.notes ?? ''),
      ].join(',')
    );
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${filePrefix}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
};

export const exportAnalyticsPdf = (data: AnalyticsDashboardData, filePrefix: string, rangeLabel: string) => {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Website Analytics & Earnings Report', 14, 16);
  doc.setFontSize(10);
  doc.text(`Range: ${rangeLabel}`, 14, 23);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 29);

  autoTable(doc, {
    startY: 35,
    head: [['Metric', 'Value']],
    body: [
      ['Lifetime Page Views', data.lifetime.totalPageViews.toLocaleString()],
      ['Lifetime Unique Visitors', data.lifetime.uniqueVisitors.toLocaleString()],
      ['Lifetime Earnings', data.lifetime.totalEarnings.toFixed(2)],
    ],
  });

  autoTable(doc, {
    startY: (doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY
      ? ((doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 40) + 8
      : 70,
    head: [['Date', 'Visitors', 'Unique Visitors', 'Earnings']],
    body: data.dailySeries.map((point) => [
      point.date,
      point.visitors.toLocaleString(),
      point.uniqueVisitors.toLocaleString(),
      point.earnings.toFixed(2),
    ]),
  });

  autoTable(doc, {
    startY: (doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY
      ? ((doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 120) + 8
      : 130,
    head: [['Sale Date', 'Amount', 'Currency', 'Source', 'Type', 'Notes']],
    body: data.recentEarnings.slice(0, 15).map((item) => [
      item.sale_date,
      item.amount.toString(),
      item.currency,
      item.source,
      item.product_type ?? '-',
      item.notes ?? '-',
    ]),
  });

  doc.save(`${filePrefix}.pdf`);
};
