export type ScenarioKey = 'konservatif' | 'moderat' | 'optimistis';

export type FinancialStatus = 'Surplus' | 'Defisit' | 'Seimbang';

export interface BudgetLineItem {
  id: string;
  nama: string;
  satuan: string;
  biayaPerUnit: number;
  jumlah: number;
}

export interface BudgetCategory {
  id: string;
  nama: string;
  nominal: number;
  keterangan: string;
  items?: BudgetLineItem[];
}

export interface FeeSimulation {
  targetPeserta: number;
  nominalIuran: number;
  pesertaSudahBayar: number;
  pesertaBelumBayar: number;
}

export interface SponsorTier {
  id: string;
  nama: string;
  nominal: number;
  jumlah: number;
}

export interface OtherFunding {
  donasiAlumni: number;
  kontribusiTambahan: number;
}

export interface InKindItem {
  id: string;
  nama: string;
  pemberi: string;
  estimasiNilai: number;
  keterangan: string;
}

export interface SimulationState {
  activeScenario: ScenarioKey | 'kustom';
  budgetCategories: BudgetCategory[];
  iuran: FeeSimulation;
  sponsors: SponsorTier[];
  otherFunding: OtherFunding;
  inKindItems: InKindItem[];
}

export interface ScenarioPreset {
  key: ScenarioKey;
  label: string;
  deskripsi: string;
  iuran: FeeSimulation;
  sponsors: SponsorTier[];
  otherFunding: OtherFunding;
}

export interface SavedScenario {
  id: string;
  nama: string;
  createdAt: string;
  state: SimulationState;
}

export interface CashflowPhase {
  tahap: string;
  labelSingkat: string;
  kasMasukPeriode: number;
  pengeluaranPeriode: number;
  kasMasukKumulatif: number;
  potensiMasukKumulatif: number;
  pengeluaranKumulatif: number;
  saldoKumulatif: number;
  catatan: string;
}

export interface DeficitRecommendations {
  kekuranganTunai: number;
  tambahanPesertaBayar: number;
  iuranIdealUntukTarget: number;
  tambahanSponsorGold: number;
  tambahanSponsorSilver: number;
  persenEfisiensiAnggaran: number;
  selisihJikaPotensiPenuh: number;
}

export interface ComputedFinance {
  totalPengeluaran: number;
  totalPotensiIuran: number;
  iuranTerkumpul: number;
  sisaTargetIuran: number;
  tingkatPelunasanIuran: number;
  totalSponsorship: number;
  totalSponsorCount: number;
  totalDonasiTunai: number;
  totalPemasukanTunai: number;
  totalPotensiPemasukan: number;
  saldoAkhir: number;
  saldoProyeksiPenuh: number;
  persentaseTerpenuhi: number;
  persentaseProyeksiPenuh: number;
  status: FinancialStatus;
  statusProyeksiPenuh: FinancialStatus;
  totalInKind: number;
  cashflowPhases: CashflowPhase[];
  recommendations: DeficitRecommendations;
}
