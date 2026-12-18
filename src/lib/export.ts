import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { brl } from '@/lib/format';
import type { ReportData } from '@/lib/api';

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCsv(report: ReportData) {
  const header = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Conta', 'Valor'];
  const lines = report.transactions.map((t) =>
    [t.date, `"${t.description.replace(/"/g, '""')}"`, t.kind, t.categoryName, t.accountName, String(t.amount).replace('.', ',')].join(';'),
  );
  const csv = '\uFEFF' + [header.join(';'), ...lines].join('\n');
  download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `financeflow-${report.period}.csv`);
}

export function exportPdf(report: ReportData) {
  const doc = new jsPDF();
  const periodLabel =
    report.scope === 'year'
      ? report.period
      : new Date(report.period + '-01T00:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  doc.setFontSize(18);
  doc.text('FinanceFlow', 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(120);
  doc.text(`Relatório ${report.scope === 'year' ? 'anual' : 'mensal'} — ${periodLabel}`, 14, 25);

  doc.setTextColor(20);
  doc.setFontSize(12);
  doc.text(`Receitas: ${brl(report.income)}`, 14, 38);
  doc.text(`Despesas: ${brl(report.expense)}`, 80, 38);
  doc.text(`Saldo: ${brl(report.balance)}`, 150, 38);

  autoTable(doc, {
    startY: 46,
    head: [['Categoria', 'Tipo', 'Total']],
    body: report.byCategory.map((c) => [c.category, c.kind === 'income' ? 'Receita' : 'Despesa', brl(c.total)]),
    theme: 'striped',
    headStyles: { fillColor: [5, 150, 105] },
  });

  const y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  autoTable(doc, {
    startY: y,
    head: [['Data', 'Descrição', 'Categoria', 'Conta', 'Valor']],
    body: report.transactions.slice(0, 60).map((t) => [t.date, t.description, t.categoryName, t.accountName, brl(t.amount)]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 37] },
    styles: { fontSize: 8 },
  });

  doc.save(`financeflow-${report.period}.pdf`);
}
