import {
  CashflowPhase,
  ComputedFinance,
  FinancialStatus,
  FeeSimulation,
  OtherFunding,
  SimulationState,
  SponsorTier,
  BudgetCategory,
  InKindItem,
} from '../types/finance';

export function resolveStatus(saldo: number): FinancialStatus {
  if (saldo > 0) return 'Surplus';
  if (saldo < 0) return 'Defisit';
  return 'Seimbang';
}

export function computeFinanceMetrics(params: {
  budgetCategories: BudgetCategory[];
  iuran: FeeSimulation;
  sponsors: SponsorTier[];
  otherFunding: OtherFunding;
  inKindItems: InKindItem[];
}): ComputedFinance {
  const { budgetCategories, iuran, sponsors, otherFunding, inKindItems } = params;

  const totalPengeluaran = budgetCategories.reduce((sum, cat) => sum + Math.max(0, cat.nominal), 0);

  // Total Iuran = Jumlah Peserta x Nominal Iuran
  const totalPotensiIuran = Math.max(0, iuran.targetPeserta) * Math.max(0, iuran.nominalIuran);
  const iuranTerkumpul = Math.max(0, iuran.pesertaSudahBayar) * Math.max(0, iuran.nominalIuran);
  const sisaTargetIuran = Math.max(0, iuran.pesertaBelumBayar) * Math.max(0, iuran.nominalIuran);
  const tingkatPelunasanIuran =
    iuran.targetPeserta > 0 ? Math.min(100, (iuran.pesertaSudahBayar / iuran.targetPeserta) * 100) : 0;

  // Total Sponsorship = sum(Jumlah Sponsor x Nominal Sponsor per Kategori)
  const totalSponsorship = sponsors.reduce(
    (sum, s) => sum + Math.max(0, s.jumlah) * Math.max(0, s.nominal),
    0
  );
  const totalSponsorCount = sponsors.reduce((sum, s) => sum + Math.max(0, s.jumlah), 0);

  const totalDonasiTunai =
    Math.max(0, otherFunding.donasiAlumni) + Math.max(0, otherFunding.kontribusiTambahan);

  // Total Pemasukan Tunai = Iuran Terkumpul + Sponsorship + Donasi (strictly no double-counting)
  const totalPemasukanTunai = iuranTerkumpul + totalSponsorship + totalDonasiTunai;

  // Proyeksi penuh bila seluruh sisa target iuran terbayar (menggantikan iuranTerkumpul dengan totalPotensiIuran, bukan menjumlahkan)
  const totalPotensiPemasukan = totalPotensiIuran + totalSponsorship + totalDonasiTunai;

  // Saldo Akhir = Total Pemasukan Tunai - Total Pengeluaran
  const saldoAkhir = totalPemasukanTunai - totalPengeluaran;
  const saldoProyeksiPenuh = totalPotensiPemasukan - totalPengeluaran;

  // Persentase Kebutuhan Terpenuhi = Total Pemasukan Tunai / Total Pengeluaran * 100%
  const persentaseTerpenuhi =
    totalPengeluaran > 0 ? (totalPemasukanTunai / totalPengeluaran) * 100 : totalPemasukanTunai > 0 ? 100 : 0;

  const persentaseProyeksiPenuh =
    totalPengeluaran > 0 ? (totalPotensiPemasukan / totalPengeluaran) * 100 : totalPotensiPemasukan > 0 ? 100 : 0;

  const status = resolveStatus(saldoAkhir);
  const statusProyeksiPenuh = resolveStatus(saldoProyeksiPenuh);

  // In-kind support tracked separately and NOT included in cash totals
  const totalInKind = inKindItems.reduce((sum, item) => sum + Math.max(0, item.estimasiNilai), 0);

  // Build 4-phase Cashflow Projection from Pre-Event to Event Day
  const cashflowPhases = buildCashflowPhases({
    totalPengeluaran,
    iuranTerkumpul,
    sisaTargetIuran,
    totalSponsorship,
    totalDonasiTunai,
  });

  // Deficit action levers
  const kekuranganTunai = saldoAkhir < 0 ? Math.abs(saldoAkhir) : 0;
  const nominalIuranSafe = Math.max(1, iuran.nominalIuran);
  const tambahanPesertaBayar =
    kekuranganTunai > 0 ? Math.ceil(kekuranganTunai / nominalIuranSafe) : 0;

  const targetPesertaSafe = Math.max(1, iuran.targetPeserta);
  const kebutuhanDariIuran = Math.max(0, totalPengeluaran - totalSponsorship - totalDonasiTunai);
  const iuranIdealUntukTarget = Math.ceil(kebutuhanDariIuran / targetPesertaSafe / 5000) * 5000;

  const goldNominal = sponsors.find((s) => s.id === 'sp-gold')?.nominal || 5_000_000;
  const silverNominal = sponsors.find((s) => s.id === 'sp-silver')?.nominal || 2_500_000;

  const tambahanSponsorGold = kekuranganTunai > 0 ? Math.ceil(kekuranganTunai / Math.max(1, goldNominal)) : 0;
  const tambahanSponsorSilver =
    kekuranganTunai > 0 ? Math.ceil(kekuranganTunai / Math.max(1, silverNominal)) : 0;

  const persenEfisiensiAnggaran =
    kekuranganTunai > 0 && totalPengeluaran > 0 ? (kekuranganTunai / totalPengeluaran) * 100 : 0;

  return {
    totalPengeluaran,
    totalPotensiIuran,
    iuranTerkumpul,
    sisaTargetIuran,
    tingkatPelunasanIuran,
    totalSponsorship,
    totalSponsorCount,
    totalDonasiTunai,
    totalPemasukanTunai,
    totalPotensiPemasukan,
    saldoAkhir,
    saldoProyeksiPenuh,
    persentaseTerpenuhi,
    persentaseProyeksiPenuh,
    status,
    statusProyeksiPenuh,
    totalInKind,
    cashflowPhases,
    recommendations: {
      kekuranganTunai,
      tambahanPesertaBayar,
      iuranIdealUntukTarget,
      tambahanSponsorGold,
      tambahanSponsorSilver,
      persenEfisiensiAnggaran,
      selisihJikaPotensiPenuh: saldoProyeksiPenuh,
    },
  };
}

function buildCashflowPhases(input: {
  totalPengeluaran: number;
  iuranTerkumpul: number;
  sisaTargetIuran: number;
  totalSponsorship: number;
  totalDonasiTunai: number;
}): CashflowPhase[] {
  const { totalPengeluaran, iuranTerkumpul, sisaTargetIuran, totalSponsorship, totalDonasiTunai } = input;

  // Phase weights representing typical alumni reunion cashflow timing:
  // Tahap 1 (H-90): DP Venue & Atribut awal (25% biaya), Kas awal: 35% iuran terkumpul + 25% sponsor + 30% donasi
  // Tahap 2 (H-60): Produksi Kaos & Perlengkapan (25% biaya), Kas masuk: 35% iuran terkumpul + 35% sponsor + 30% donasi
  // Tahap 3 (H-30): Pelunasan Konsumsi & Vendor (35% biaya), Kas masuk: 30% iuran terkumpul + 40% sponsor + 40% donasi (plus 60% potensi sisa iuran)
  // Tahap 4 (Hari-H): Operasional & Penutupan (15% biaya), Kas masuk: 0% tambahan tunai realisasi (plus 40% potensi sisa iuran)
  const phases = [
    {
      tahap: 'Tahap 1 · Persiapan (H-90)',
      labelSingkat: 'H-90',
      inWeight: [0.35, 0.25, 0.3],
      potExtraWeight: 0,
      outWeight: 0.25,
      catatan: 'Uang muka venue, sekretariat & publikasi awal',
    },
    {
      tahap: 'Tahap 2 · Produksi (H-60)',
      labelSingkat: 'H-60',
      inWeight: [0.35, 0.35, 0.3],
      potExtraWeight: 0.25,
      outWeight: 0.25,
      catatan: 'Produksi kaos, atribut peserta & pembayaran awal sponsor',
    },
    {
      tahap: 'Tahap 3 · Pelunasan (H-30)',
      labelSingkat: 'H-30',
      inWeight: [0.3, 0.4, 0.4],
      potExtraWeight: 0.45,
      outWeight: 0.35,
      catatan: 'Pelunasan katering, panggung, sound system & hiburan',
    },
    {
      tahap: 'Tahap 4 · Hari-H & Penutupan',
      labelSingkat: 'Hari-H',
      inWeight: [0, 0, 0],
      potExtraWeight: 0.3,
      outWeight: 0.15,
      catatan: 'Operasional hari acara, keamanan & penyelesaian akhir',
    },
  ];

  let cumIn = 0;
  let cumPotExtra = 0;
  let cumOut = 0;

  return phases.map((p) => {
    const inPeriod =
      iuranTerkumpul * p.inWeight[0] +
      totalSponsorship * p.inWeight[1] +
      totalDonasiTunai * p.inWeight[2];
    const outPeriod = totalPengeluaran * p.outWeight;

    cumIn += inPeriod;
    cumPotExtra += sisaTargetIuran * p.potExtraWeight;
    cumOut += outPeriod;

    return {
      tahap: p.tahap,
      labelSingkat: p.labelSingkat,
      kasMasukPeriode: Math.round(inPeriod),
      pengeluaranPeriode: Math.round(outPeriod),
      kasMasukKumulatif: Math.round(cumIn),
      potensiMasukKumulatif: Math.round(cumIn + cumPotExtra),
      pengeluaranKumulatif: Math.round(cumOut),
      saldoKumulatif: Math.round(cumIn - cumOut),
      catatan: p.catatan,
    };
  });
}

export function computeFromSimulationState(state: SimulationState): ComputedFinance {
  return computeFinanceMetrics({
    budgetCategories: state.budgetCategories,
    iuran: state.iuran,
    sponsors: state.sponsors,
    otherFunding: state.otherFunding,
    inKindItems: state.inKindItems,
  });
}
