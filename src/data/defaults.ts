import {
  BudgetCategory,
  InKindItem,
  ScenarioKey,
  ScenarioPreset,
  SimulationState,
  SponsorTier,
} from '../types/finance';

export const DEFAULT_BUDGET_CATEGORIES: BudgetCategory[] = [
  {
    id: 'bud-konsumsi',
    nama: 'Konsumsi & Jamuan',
    nominal: 75_000_000,
    keterangan: 'Makan siang, snack, coffee break & gala dinner alumni',
    items: [
      { id: 'item-k1', nama: 'Snack Pagi & Coffee Break', satuan: 'porsi', biayaPerUnit: 20_000, jumlah: 550 },
      { id: 'item-k2', nama: 'Makan Siang Prasmanan', satuan: 'porsi', biayaPerUnit: 75_000, jumlah: 550 },
      { id: 'item-k3', nama: 'Jamuan Malam / Gala Dinner', satuan: 'porsi', biayaPerUnit: 40_000, jumlah: 500 },
      { id: 'item-k4', nama: 'Air Mineral & Konsumsi Panitia', satuan: 'paket', biayaPerUnit: 50_000, jumlah: 55 },
    ],
  },
  {
    id: 'bud-venue',
    nama: 'Venue & Dekorasi',
    nominal: 35_000_000,
    keterangan: 'Sewa lokasi acara, panggung utama, tenda & backdrop',
    items: [
      { id: 'item-v1', nama: 'Sewa Gedung / Area Utama', satuan: 'paket', biayaPerUnit: 20_000_000, jumlah: 1 },
      { id: 'item-v2', nama: 'Panggung, Tenda & Kursi', satuan: 'paket', biayaPerUnit: 10_000_000, jumlah: 1 },
      { id: 'item-v3', nama: 'Backdrop & Dekorasi Ruangan', satuan: 'paket', biayaPerUnit: 5_000_000, jumlah: 1 },
    ],
  },
  {
    id: 'bud-perlengkapan',
    nama: 'Perlengkapan & Atribut',
    nominal: 28_000_000,
    keterangan: 'Kaos reuni, ID card, plakat angkatan 1–19 & cenderamata',
    items: [
      { id: 'item-p1', nama: 'Kaos Reuni Alumni', satuan: 'pcs', biayaPerUnit: 45_000, jumlah: 500 },
      { id: 'item-p2', nama: 'ID Card & Lanyard Peserta', satuan: 'pcs', biayaPerUnit: 5_000, jumlah: 500 },
      { id: 'item-p3', nama: 'Plakat & Cenderamata Angkatan', satuan: 'buah', biayaPerUnit: 150_000, jumlah: 20 },
    ],
  },
  {
    id: 'bud-hiburan',
    nama: 'Hiburan & Acara',
    nominal: 18_000_000,
    keterangan: 'Sound system, MC, hiburan musik & doorprize',
    items: [
      { id: 'item-h1', nama: 'Sound System & Lighting', satuan: 'paket', biayaPerUnit: 8_000_000, jumlah: 1 },
      { id: 'item-h2', nama: 'MC & Band Akustik / Organ Tunggal', satuan: 'paket', biayaPerUnit: 6_000_000, jumlah: 1 },
      { id: 'item-h3', nama: 'Doorprize & Hadiah Lomba', satuan: 'paket', biayaPerUnit: 200_000, jumlah: 20 },
    ],
  },
  {
    id: 'bud-dokumentasi',
    nama: 'Dokumentasi & Publikasi',
    nominal: 10_000_000,
    keterangan: 'Tim foto/video drone, spanduk & materi publikasi',
    items: [
      { id: 'item-d1', nama: 'Tim Foto, Video & Drone', satuan: 'paket', biayaPerUnit: 7_500_000, jumlah: 1 },
      { id: 'item-d2', nama: 'Spanduk, Baliho & Publikasi', satuan: 'buah', biayaPerUnit: 250_000, jumlah: 10 },
    ],
  },
  {
    id: 'bud-operasional',
    nama: 'Operasional & Keamanan',
    nominal: 9_000_000,
    keterangan: 'Sekretariat, transportasi panitia, kebersihan & P3K',
    items: [
      { id: 'item-o1', nama: 'Sekretariat & ATK Registrasi', satuan: 'paket', biayaPerUnit: 2_500_000, jumlah: 1 },
      { id: 'item-o2', nama: 'Transportasi & Akomodasi Panitia', satuan: 'paket', biayaPerUnit: 3_500_000, jumlah: 1 },
      { id: 'item-o3', nama: 'Kebersihan, Parkir & P3K', satuan: 'paket', biayaPerUnit: 3_000_000, jumlah: 1 },
    ],
  },
  {
    id: 'bud-lainnya',
    nama: 'Cadangan Tak Terduga / Lainnya',
    nominal: 5_000_000,
    keterangan: 'Dana penyangga kebutuhan mendesak saat pelaksanaan',
    items: [
      { id: 'item-l1', nama: 'Dana Penyangga Kebutuhan Mendesak', satuan: 'paket', biayaPerUnit: 5_000_000, jumlah: 1 },
    ],
  },
];

export const BASE_SPONSOR_TIERS: Omit<SponsorTier, 'jumlah'>[] = [
  { id: 'sp-friend', nama: 'Friend', nominal: 500_000 },
  { id: 'sp-supporter', nama: 'Supporter', nominal: 1_000_000 },
  { id: 'sp-silver', nama: 'Silver', nominal: 2_500_000 },
  { id: 'sp-gold', nama: 'Gold', nominal: 5_000_000 },
  { id: 'sp-main', nama: 'Main Partner', nominal: 10_000_000 },
];

function makeSponsors(counts: Record<string, number>): SponsorTier[] {
  return BASE_SPONSOR_TIERS.map((tier) => ({
    ...tier,
    jumlah: counts[tier.id] ?? 0,
  }));
}

export const SCENARIO_PRESETS: Record<ScenarioKey, ScenarioPreset> = {
  konservatif: {
    key: 'konservatif',
    label: 'Konservatif',
    deskripsi: 'Asumsi partisipasi minimal dengan sponsor skala kecil dan donasi terbatas.',
    iuran: {
      targetPeserta: 400,
      nominalIuran: 200_000,
      pesertaSudahBayar: 220,
      pesertaBelumBayar: 180,
    },
    sponsors: makeSponsors({
      'sp-friend': 8,
      'sp-supporter': 5,
      'sp-silver': 2,
      'sp-gold': 1,
      'sp-main': 0,
    }),
    otherFunding: {
      donasiAlumni: 15_000_000,
      kontribusiTambahan: 5_000_000,
    },
  },
  moderat: {
    key: 'moderat',
    label: 'Moderat',
    deskripsi: 'Proyeksi realistis berdasarkan antusiasme alumni dan komitmen sponsor menengah.',
    iuran: {
      targetPeserta: 500,
      nominalIuran: 250_000,
      pesertaSudahBayar: 300,
      pesertaBelumBayar: 200,
    },
    sponsors: makeSponsors({
      'sp-friend': 10,
      'sp-supporter': 6,
      'sp-silver': 4,
      'sp-gold': 2,
      'sp-main': 1,
    }),
    otherFunding: {
      donasiAlumni: 22_000_000,
      kontribusiTambahan: 8_000_000,
    },
  },
  optimistis: {
    key: 'optimistis',
    label: 'Optimistis',
    deskripsi: 'Skenario target tinggi dengan pelunasan mayoritas peserta dan sponsor utama.',
    iuran: {
      targetPeserta: 650,
      nominalIuran: 250_000,
      pesertaSudahBayar: 480,
      pesertaBelumBayar: 170,
    },
    sponsors: makeSponsors({
      'sp-friend': 12,
      'sp-supporter': 8,
      'sp-silver': 6,
      'sp-gold': 4,
      'sp-main': 2,
    }),
    otherFunding: {
      donasiAlumni: 35_000_000,
      kontribusiTambahan: 12_000_000,
    },
  },
};

export const DEFAULT_IN_KIND_ITEMS: InKindItem[] = [
  {
    id: 'ink-1',
    nama: 'Air Mineral & Kopi Kemasan (80 Dus)',
    pemberi: 'Alumni Angkatan 7',
    estimasiNilai: 4_500_000,
    keterangan: 'Dukungan konsumsi non-tunai untuk area registrasi',
  },
  {
    id: 'ink-2',
    nama: 'Jasa Cetak Spanduk & Umbul-umbul',
    pemberi: 'Alumni Angkatan 12',
    estimasiNilai: 3_000_000,
    keterangan: 'Produksi media publikasi lokasi acara',
  },
];

export function createInitialSimulationState(scenarioKey: ScenarioKey = 'moderat'): SimulationState {
  const preset = SCENARIO_PRESETS[scenarioKey];
  return {
    activeScenario: scenarioKey,
    budgetCategories: DEFAULT_BUDGET_CATEGORIES.map((item) => ({
      ...item,
      items: item.items ? item.items.map((sub) => ({ ...sub })) : [],
    })),
    iuran: { ...preset.iuran },
    sponsors: preset.sponsors.map((s) => ({ ...s })),
    otherFunding: { ...preset.otherFunding },
    inKindItems: DEFAULT_IN_KIND_ITEMS.map((item) => ({ ...item })),
  };
}
