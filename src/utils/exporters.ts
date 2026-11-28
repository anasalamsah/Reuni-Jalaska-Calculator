import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { ComputedFinance, ScenarioKey, SimulationState } from '../types/finance';
import { SCENARIO_PRESETS } from '../data/defaults';
import { computeFinanceMetrics } from './calculations';
import { formatDateTimeId, formatNumber, formatPercent, formatRupiah } from './formatters';

function getScenarioLabel(active: ScenarioKey | 'kustom'): string {
  if (active === 'kustom') return 'Kustom (Diedit)';
  return SCENARIO_PRESETS[active].label;
}

export function buildShareableSummaryText(state: SimulationState, metrics: ComputedFinance): string {
  const nowStr = formatDateTimeId(new Date());
  const scenarioLabel = getScenarioLabel(state.activeScenario);
  const statusLine =
    metrics.status === 'Surplus'
      ? `SURPLUS (+${formatRupiah(metrics.saldoAkhir)})`
      : metrics.status === 'Defisit'
        ? `DEFISIT (-${formatRupiah(Math.abs(metrics.saldoAkhir))})`
        : `SEIMBANG (Rp0)`;

  const lines = [
    `*RINGKASAN SIMULASI PEMBIAYAAN REUNI AKBAR*`,
    `*JALASKA SUPM N KOTAAGUNG ANGKATAN 1–19*`,
    `Skenario: ${scenarioLabel} | Dicatat: ${nowStr}`,
    ``,
    `*1. REKAPITULASI ANGGARAN & KAS*`,
    `• Total Kebutuhan Anggaran: ${formatRupiah(metrics.totalPengeluaran)}`,
    `• Total Pemasukan Tunai Saat Ini: ${formatRupiah(metrics.totalPemasukanTunai)} (${formatPercent(metrics.persentaseTerpenuhi)})`,
    `• Saldo Akhir Kas Tunai: ${statusLine}`,
    ``,
    `*2. RINCIAN SUMBER DANA TUNAI*`,
    `• Iuran Terkumpul (${formatNumber(state.iuran.pesertaSudahBayar)}/${formatNumber(state.iuran.targetPeserta)} peserta @ ${formatRupiah(state.iuran.nominalIuran)}): ${formatRupiah(metrics.iuranTerkumpul)}`,
    `• Sisa Target Iuran (${formatNumber(state.iuran.pesertaBelumBayar)} peserta belum bayar): ${formatRupiah(metrics.sisaTargetIuran)}`,
    `• Total Sponsorship (${formatNumber(metrics.totalSponsorCount)} sponsor): ${formatRupiah(metrics.totalSponsorship)}`,
    `• Donasi Alumni & Kontribusi Tambahan: ${formatRupiah(metrics.totalDonasiTunai)}`,
    ``,
    `*3. PROYEKSI POTENSI PENUH (JIKA 100% IURAN TERLUNASI)*`,
    `• Proyeksi Total Pemasukan: ${formatRupiah(metrics.totalPotensiPemasukan)}`,
    `• Proyeksi Saldo Akhir: ${metrics.saldoProyeksiPenuh >= 0 ? '+' : ''}${formatRupiah(metrics.saldoProyeksiPenuh)} (${metrics.statusProyeksiPenuh})`,
    ``,
    `*4. DUKUNGAN NON-TUNAI (IN-KIND)*`,
    `• Estimasi Nilai Barang/Jasa: ${formatRupiah(metrics.totalInKind)} (dicatat terpisah di luar kas tunai)`,
  ];

  if (metrics.status === 'Defisit') {
    lines.push(
      ``,
      `*REKOMENDASI DIVISI KEUANGAN (MENUTUP DEFISIT ${formatRupiah(metrics.recommendations.kekuranganTunai)})*`,
      `• Tambah pelunasan ${formatNumber(metrics.recommendations.tambahanPesertaBayar)} peserta lagi @ ${formatRupiah(state.iuran.nominalIuran)}, ATAU`,
      `• Tambah ${formatNumber(metrics.recommendations.tambahanSponsorGold)} Sponsor Gold / ${formatNumber(metrics.recommendations.tambahanSponsorSilver)} Sponsor Silver, ATAU`,
      `• Efisiensi pos anggaran sebesar ${formatPercent(metrics.recommendations.persenEfisiensiAnggaran)}`
    );
  }

  return lines.join('\n');
}

export function exportToExcel(state: SimulationState, metrics: ComputedFinance): void {
  const wb = XLSX.utils.book_new();
  const scenarioLabel = getScenarioLabel(state.activeScenario);

  // Sheet 1: Ringkasan Eksekutif
  const summaryRows = [
    ['LAPORAN SIMULASI PEMBIAYAAN REUNI AKBAR JALASKA SUPM N KOTAAGUNG ANGKATAN 1–19'],
    ['Skenario Aktif', scenarioLabel],
    ['Tanggal Ekspor', formatDateTimeId(new Date())],
    [],
    ['KOMPONEN KEUANGAN', 'NILAI (Rp)', 'KETERANGAN'],
    ['Total Estimasi Pengeluaran', metrics.totalPengeluaran, `${state.budgetCategories.length} kategori biaya`],
    ['Potensi Total Iuran Peserta', metrics.totalPotensiIuran, `${state.iuran.targetPeserta} peserta x ${formatRupiah(state.iuran.nominalIuran)}`],
    ['Iuran Peserta Sudah Terkumpul', metrics.iuranTerkumpul, `${state.iuran.pesertaSudahBayar} peserta sudah membayar`],
    ['Sisa Target Pembayaran Iuran', metrics.sisaTargetIuran, `${state.iuran.pesertaBelumBayar} peserta belum membayar`],
    ['Total Pemasukan Sponsorship', metrics.totalSponsorship, `${metrics.totalSponsorCount} sponsor aktif`],
    ['Donasi Alumni', state.otherFunding.donasiAlumni, 'Dana tunai donasi alumni'],
    ['Kontribusi Tambahan', state.otherFunding.kontribusiTambahan, 'Pemasukan tunai tambahan'],
    ['TOTAL PEMASUKAN TUNAI (KAS TERSEDIA)', metrics.totalPemasukanTunai, 'Iuran Terkumpul + Sponsorship + Donasi'],
    ['SALDO AKHIR (KAS TUNAI - PENGELUARAN)', metrics.saldoAkhir, `Status: ${metrics.status}`],
    ['PERSENTASE KEBUTUHAN TERPENUHI (%)', Number(metrics.persentaseTerpenuhi.toFixed(2)), 'Total Pemasukan Tunai / Total Pengeluaran'],
    [],
    ['PROYEKSI POTENSI PENUH (100% IURAN MASUK)', metrics.totalPotensiPemasukan, `Saldo Proyeksi: ${formatRupiah(metrics.saldoProyeksiPenuh)} (${metrics.statusProyeksiPenuh})`],
    ['DUKUNGAN NON-TUNAI (IN-KIND)', metrics.totalInKind, 'Barang/Jasa — TIDAK dihitung dalam kas tunai'],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 42 }, { wch: 22 }, { wch: 46 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  // Sheet 2: Rencana Anggaran & Rincian Unit
  const budgetRows: (string | number)[][] = [
    ['KATEGORI / ITEM', 'SATUAN', 'BIAYA PER UNIT (Rp)', 'JUMLAH', 'TOTAL BIAYA (Rp)', 'PORSI (%)', 'KETERANGAN'],
  ];
  state.budgetCategories.forEach((cat) => {
    const share =
      metrics.totalPengeluaran > 0
        ? Number(((cat.nominal / metrics.totalPengeluaran) * 100).toFixed(2))
        : 0;
    budgetRows.push([cat.nama.toUpperCase(), '', '', '', cat.nominal, share, cat.keterangan || '-']);
    (cat.items ?? []).forEach((item) => {
      budgetRows.push([
        `   • ${item.nama}`,
        item.satuan,
        item.biayaPerUnit,
        item.jumlah,
        item.biayaPerUnit * item.jumlah,
        '',
        '',
      ]);
    });
  });
  budgetRows.push(['TOTAL ESTIMASI PENGELUARAN', '', '', '', metrics.totalPengeluaran, 100, '']);

  const wsBudget = XLSX.utils.aoa_to_sheet(budgetRows);
  wsBudget['!cols'] = [
    { wch: 36 },
    { wch: 12 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    { wch: 12 },
    { wch: 40 },
  ];
  XLSX.utils.book_append_sheet(wb, wsBudget, 'Rencana Anggaran');

  // Sheet 3: Sponsorship & Sumber Dana
  const sponsorRows = [
    ['KATEGORI SPONSOR', 'NOMINAL PER SPONSOR (Rp)', 'JUMLAH SPONSOR', 'SUBTOTAL (Rp)'],
    ...state.sponsors.map((sp) => [sp.nama, sp.nominal, sp.jumlah, sp.nominal * sp.jumlah]),
    ['TOTAL SPONSORSHIP', '', metrics.totalSponsorCount, metrics.totalSponsorship],
    [],
    ['DUKUNGAN BARANG / JASA (IN-KIND)', 'PEMBERI / SUMBER', 'ESTIMASI NILAI (Rp)', 'KETERANGAN'],
    ...state.inKindItems.map((ink) => [ink.nama, ink.pemberi, ink.estimasiNilai, ink.keterangan]),
    ['TOTAL ESTIMASI IN-KIND (NON-TUNAI)', '', metrics.totalInKind, 'Tidak termasuk kas tunai'],
  ];
  const wsSponsor = XLSX.utils.aoa_to_sheet(sponsorRows);
  wsSponsor['!cols'] = [{ wch: 34 }, { wch: 26 }, { wch: 18 }, { wch: 34 }];
  XLSX.utils.book_append_sheet(wb, wsSponsor, 'Sponsor & In-Kind');

  // Sheet 4: Proyeksi Arus Kas & Perbandingan Skenario
  const scenarioRows = [
    ['PERBANDINGAN 3 SKENARIO TERHADAP ANGGARAN SAAT INI'],
    ['SKENARIO', 'TARGET PESERTA', 'SUDAH BAYAR', 'IURAN TERKUMPUL', 'SPONSORSHIP', 'DONASI', 'TOTAL TUNAI', 'SALDO AKHIR', 'TERPENUHI (%)', 'STATUS'],
    ...(['konservatif', 'moderat', 'optimistis'] as ScenarioKey[]).map((key) => {
      const preset = SCENARIO_PRESETS[key];
      const computed = computeFinanceMetrics({
        budgetCategories: state.budgetCategories,
        iuran: preset.iuran,
        sponsors: preset.sponsors,
        otherFunding: preset.otherFunding,
        inKindItems: state.inKindItems,
      });
      return [
        preset.label,
        preset.iuran.targetPeserta,
        preset.iuran.pesertaSudahBayar,
        computed.iuranTerkumpul,
        computed.totalSponsorship,
        computed.totalDonasiTunai,
        computed.totalPemasukanTunai,
        computed.saldoAkhir,
        Number(computed.persentaseTerpenuhi.toFixed(1)),
        computed.status,
      ];
    }),
    [],
    ['PROYEKSI ARUS KAS BERTAHAP (SKENARIO AKTIF)'],
    ['TAHAP', 'KAS MASUK PERIODE', 'PENGELUARAN PERIODE', 'KAS MASUK KUMULATIF', 'PENGELUARAN KUMULATIF', 'SALDO KUMULATIF', 'CATATAN'],
    ...metrics.cashflowPhases.map((p) => [
      p.tahap,
      p.kasMasukPeriode,
      p.pengeluaranPeriode,
      p.kasMasukKumulatif,
      p.pengeluaranKumulatif,
      p.saldoKumulatif,
      p.catatan,
    ]),
  ];
  const wsScenario = XLSX.utils.aoa_to_sheet(scenarioRows);
  wsScenario['!cols'] = [
    { wch: 28 },
    { wch: 16 },
    { wch: 16 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(wb, wsScenario, 'Arus Kas & Skenario');

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Simulasi-Pembiayaan-JALASKA-${stamp}.xlsx`);
}

export function exportToCSV(state: SimulationState, metrics: ComputedFinance): void {
  const rows: string[][] = [
    ['Bagian', 'Item', 'Detail', 'Nilai (Rp)', 'Persentase / Catatan'],
    ['Ringkasan', 'Skenario Aktif', getScenarioLabel(state.activeScenario), '', formatDateTimeId(new Date())],
    ['Ringkasan', 'Total Pengeluaran', `${state.budgetCategories.length} kategori`, String(metrics.totalPengeluaran), '100%'],
    ['Ringkasan', 'Potensi Total Iuran', `${state.iuran.targetPeserta} x ${state.iuran.nominalIuran}`, String(metrics.totalPotensiIuran), 'Potensi penuh'],
    ['Ringkasan', 'Iuran Terkumpul', `${state.iuran.pesertaSudahBayar} peserta lunas`, String(metrics.iuranTerkumpul), formatPercent(metrics.tingkatPelunasanIuran)],
    ['Ringkasan', 'Sisa Target Iuran', `${state.iuran.pesertaBelumBayar} peserta belum bayar`, String(metrics.sisaTargetIuran), 'Belum masuk kas'],
    ['Ringkasan', 'Total Sponsorship', `${metrics.totalSponsorCount} sponsor`, String(metrics.totalSponsorship), 'Masuk kas tunai'],
    ['Ringkasan', 'Donasi Alumni', 'Donasi tunai alumni', String(state.otherFunding.donasiAlumni), 'Masuk kas tunai'],
    ['Ringkasan', 'Kontribusi Tambahan', 'Kontribusi tunai lainnya', String(state.otherFunding.kontribusiTambahan), 'Masuk kas tunai'],
    ['Ringkasan', 'Total Pemasukan Tunai', 'Iuran Terkumpul + Sponsorship + Donasi', String(metrics.totalPemasukanTunai), formatPercent(metrics.persentaseTerpenuhi)],
    ['Ringkasan', 'Saldo Akhir', metrics.status, String(metrics.saldoAkhir), metrics.status],
    ['Ringkasan', 'Dukungan In-Kind (Non-Tunai)', `${state.inKindItems.length} item`, String(metrics.totalInKind), 'Dicatat terpisah'],
    [],
    ['Anggaran', 'Kategori', 'Keterangan', 'Nominal (Rp)', 'Porsi (%)'],
    ...state.budgetCategories.map((c) => [
      'Anggaran',
      c.nama,
      c.keterangan || '-',
      String(c.nominal),
      metrics.totalPengeluaran > 0 ? formatPercent((c.nominal / metrics.totalPengeluaran) * 100) : '0%',
    ]),
    [],
    ['Sponsorship', 'Kategori Sponsor', 'Jumlah', 'Nominal Satuan (Rp)', 'Subtotal (Rp)'],
    ...state.sponsors.map((s) => [
      'Sponsorship',
      s.nama,
      String(s.jumlah),
      String(s.nominal),
      String(s.jumlah * s.nominal),
    ]),
  ];

  const escapeCsv = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `Simulasi-Pembiayaan-JALASKA-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToPDF(state: SimulationState, metrics: ComputedFinance): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const navy: [number, number, number] = [11, 31, 58];
  const gold: [number, number, number] = [200, 155, 60];
  const slateText: [number, number, number] = [30, 41, 59];

  // Header Banner Navy
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('LAPORAN SIMULASI PEMBIAYAAN REUNI AKBAR', 14, 14);

  doc.setFontSize(10);
  doc.setTextColor(245, 196, 81);
  doc.text('JALASKA SUPM N KOTAAGUNG ANGKATAN 1–19  ·  DIVISI KEUANGAN', 14, 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Skenario Aktif: ${getScenarioLabel(state.activeScenario)}   |   Tanggal Cetak: ${formatDateTimeId(new Date())}`,
    14,
    28
  );

  // Section 1: Ringkasan Eksekutif
  let currentY = 44;
  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Ringkasan Status Pendanaan (Real-Time)', 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    theme: 'grid',
    headStyles: { fillColor: navy, textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: slateText },
    columnStyles: {
      1: { halign: 'right', fontStyle: 'bold' },
      2: { textColor: [71, 85, 105] },
    },
    head: [['Indikator Keuangan', 'Nominal / Nilai', 'Keterangan']],
    body: [
      ['Total Estimasi Kebutuhan Anggaran', formatRupiah(metrics.totalPengeluaran), `${state.budgetCategories.length} kategori pengeluaran`],
      ['Potensi Iuran Peserta (Target Penuh)', formatRupiah(metrics.totalPotensiIuran), `${formatNumber(state.iuran.targetPeserta)} peserta x ${formatRupiah(state.iuran.nominalIuran)}`],
      ['Iuran Peserta Terkumpul (Realisasi)', formatRupiah(metrics.iuranTerkumpul), `${formatNumber(state.iuran.pesertaSudahBayar)} peserta sudah bayar (${formatPercent(metrics.tingkatPelunasanIuran)})`],
      ['Sisa Target Pembayaran Iuran', formatRupiah(metrics.sisaTargetIuran), `${formatNumber(state.iuran.pesertaBelumBayar)} peserta belum bayar`],
      ['Total Pemasukan Sponsorship', formatRupiah(metrics.totalSponsorship), `${formatNumber(metrics.totalSponsorCount)} sponsor aktif`],
      ['Donasi Alumni & Kontribusi Tambahan', formatRupiah(metrics.totalDonasiTunai), `Donasi ${formatRupiah(state.otherFunding.donasiAlumni)} + Tambahan ${formatRupiah(state.otherFunding.kontribusiTambahan)}`],
      ['TOTAL PEMASUKAN TUNAI TERSEDIA', formatRupiah(metrics.totalPemasukanTunai), 'Iuran Terkumpul + Sponsorship + Donasi'],
      ['SALDO AKHIR KAS TUNAI', formatRupiah(metrics.saldoAkhir), `Status: ${metrics.status.toUpperCase()} (${formatPercent(metrics.persentaseTerpenuhi)} terpenuhi)`],
      ['Proyeksi Jika 100% Iuran Lunas', formatRupiah(metrics.totalPotensiPemasukan), `Saldo Proyeksi: ${formatRupiah(metrics.saldoProyeksiPenuh)} (${metrics.statusProyeksiPenuh})`],
      ['Dukungan Barang/Jasa (In-Kind)', formatRupiah(metrics.totalInKind), 'Dicatat terpisah, tidak masuk perhitungan kas tunai'],
    ],
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Deficit Recommendation Box in PDF
  if (metrics.status === 'Defisit') {
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(220, 38, 38);
    doc.roundedRect(14, currentY, pageWidth - 28, 22, 1.5, 1.5, 'FD');
    doc.setTextColor(153, 27, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(
      `PERINGATAN DEFISIT ANGGARAN: KEKURANGAN DANA TUNAI ${formatRupiah(metrics.recommendations.kekuranganTunai)}`,
      18,
      currentY + 6
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(
      `Opsi Penyeimbangan: (1) Kejar pelunasan ${formatNumber(metrics.recommendations.tambahanPesertaBayar)} peserta lagi @ ${formatRupiah(state.iuran.nominalIuran)}, atau`,
      18,
      currentY + 12
    );
    doc.text(
      `(2) Tambah ${formatNumber(metrics.recommendations.tambahanSponsorGold)} Sponsor Gold / ${formatNumber(metrics.recommendations.tambahanSponsorSilver)} Silver, atau (3) Efisiensi anggaran ${formatPercent(metrics.recommendations.persenEfisiensiAnggaran)}.`,
      18,
      currentY + 17
    );
    currentY += 28;
  }

  // Section 2: Rincian Anggaran
  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. Rincian Rencana Anggaran Pengeluaran', 14, currentY);

  const pdfBudgetBody: string[][] = [];
  state.budgetCategories.forEach((cat) => {
    const share =
      metrics.totalPengeluaran > 0
        ? formatPercent((cat.nominal / metrics.totalPengeluaran) * 100)
        : '0%';
    pdfBudgetBody.push([
      cat.nama,
      cat.keterangan || '-',
      formatRupiah(cat.nominal),
      share,
    ]);
    (cat.items ?? []).forEach((item) => {
      pdfBudgetBody.push([
        `   • ${item.nama}`,
        `${formatNumber(item.jumlah)} ${item.satuan} × ${formatRupiah(item.biayaPerUnit)}`,
        formatRupiah(item.biayaPerUnit * item.jumlah),
        '',
      ]);
    });
  });
  pdfBudgetBody.push([
    'TOTAL KEBUTUHAN ANGGARAN',
    '',
    formatRupiah(metrics.totalPengeluaran),
    '100%',
  ]);

  autoTable(doc, {
    startY: currentY + 3,
    theme: 'striped',
    headStyles: { fillColor: navy, textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8, textColor: slateText },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
    },
    head: [['Kategori / Rincian Item', 'Keterangan / Perhitungan Unit', 'Estimasi Biaya', 'Porsi']],
    body: pdfBudgetBody,
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  if (currentY > 235) {
    doc.addPage();
    currentY = 18;
  }

  // Section 3: Rincian Sponsorship & Arus Kas
  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. Rincian Simulasi Sponsorship & Proyeksi Arus Kas', 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    theme: 'striped',
    headStyles: { fillColor: navy, textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: slateText },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'center' },
      3: { halign: 'right', fontStyle: 'bold' },
    },
    head: [['Kategori Sponsor', 'Nominal / Sponsor', 'Jumlah', 'Subtotal']],
    body: [
      ...state.sponsors.map((sp) => [
        sp.nama,
        formatRupiah(sp.nominal),
        formatNumber(sp.jumlah),
        formatRupiah(sp.nominal * sp.jumlah),
      ]),
      ['TOTAL SPONSORSHIP', '', formatNumber(metrics.totalSponsorCount), formatRupiah(metrics.totalSponsorship)],
    ],
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  if (currentY > 225) {
    doc.addPage();
    currentY = 18;
  }

  // Section 4: Perbandingan 3 Skenario
  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('4. Perbandingan Skenario Pendanaan (Konservatif · Moderat · Optimistis)', 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    theme: 'grid',
    headStyles: { fillColor: navy, textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: slateText },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right', fontStyle: 'bold' },
      5: { halign: 'right' },
      6: { halign: 'center', fontStyle: 'bold' },
    },
    head: [['Skenario', 'Iuran Terkumpul', 'Sponsorship', 'Donasi', 'Total Tunai', 'Saldo Akhir', 'Status']],
    body: (['konservatif', 'moderat', 'optimistis'] as ScenarioKey[]).map((key) => {
      const preset = SCENARIO_PRESETS[key];
      const computed = computeFinanceMetrics({
        budgetCategories: state.budgetCategories,
        iuran: preset.iuran,
        sponsors: preset.sponsors,
        otherFunding: preset.otherFunding,
        inKindItems: state.inKindItems,
      });
      return [
        preset.label,
        formatRupiah(computed.iuranTerkumpul),
        formatRupiah(computed.totalSponsorship),
        formatRupiah(computed.totalDonasiTunai),
        formatRupiah(computed.totalPemasukanTunai),
        formatRupiah(computed.saldoAkhir),
        `${computed.status} (${formatPercent(computed.persentaseTerpenuhi)})`,
      ];
    }),
  });

  doc.save(`Laporan-Pembiayaan-Reuni-JALASKA-${new Date().toISOString().slice(0, 10)}.pdf`);
}
