import React from 'react';
import {
  BookmarkPlus,
  FileSpreadsheet,
  FileText,
  RotateCcw,
  Share2,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import { ComputedFinance, ScenarioKey, SimulationState } from '../types/finance';
import { SCENARIO_PRESETS } from '../data/defaults';
import { formatCompactRupiah, formatNumber, formatPercent, formatRupiah } from '../utils/formatters';

interface ExecutiveDashboardProps {
  state: SimulationState;
  metrics: ComputedFinance;
  onSelectScenario: (key: ScenarioKey) => void;
  onReset: () => void;
  onOpenSaveModal: () => void;
  onOpenShareModal: () => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  state,
  metrics,
  onSelectScenario,
  onReset,
  onOpenSaveModal,
  onOpenShareModal,
  onExportExcel,
  onExportCsv,
}) => {
  const statusStyles =
    metrics.status === 'Surplus'
      ? {
          text: 'text-emerald-700',
          bg: 'bg-emerald-50 border-emerald-200',
          Icon: TrendingUp,
        }
      : metrics.status === 'Defisit'
        ? {
            text: 'text-red-700',
            bg: 'bg-red-50 border-red-200',
            Icon: TrendingDown,
          }
        : {
            text: 'text-blue-700',
            bg: 'bg-blue-50 border-blue-200',
            Icon: Minus,
          };

  const StatusIcon = statusStyles.Icon;
  const progressBarPct = Math.min(100, Math.max(0, metrics.persentaseTerpenuhi));
  const fullPotentialPct = Math.min(100, Math.max(0, metrics.persentaseProyeksiPenuh));

  return (
    <div id="dasbor" className="space-y-5 scroll-mt-20">
      {/* Compact Hero Navy Header & Quick Toolbar */}
      <section className="rounded-2xl bg-[#0B1F3A] px-6 py-5 text-white sm:px-7 sm:py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#F5C451]">
              <span>SUPM N Kotaagung</span>
              <span aria-hidden="true">·</span>
              <span>Angkatan 1–19</span>
              <span aria-hidden="true">·</span>
              <span>Divisi Keuangan</span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-white text-balance sm:text-2xl">
              Simulasi Pembiayaan Reuni Akbar JALASKA
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenSaveModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B3C] px-3 py-2 text-xs font-semibold text-[#071529] transition-colors hover:bg-[#dfb354] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simpan</span>
            </button>

            <button
              type="button"
              onClick={onOpenShareModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-[#F5C451]" aria-hidden="true" />
              <span>Bagikan</span>
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-2.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-white/15 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Excel</span>
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-2.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-white/15 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Scenario Mode Selector */}
        <div className="mt-4 flex flex-col gap-2 border-t border-white/15 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-medium text-slate-300">Skenario:</span>
            <div
              role="group"
              aria-label="Pilihan skenario simulasi"
              className="inline-flex rounded-lg bg-[#071529] p-1"
            >
              {(['konservatif', 'moderat', 'optimistis'] as ScenarioKey[]).map((key) => {
                const active = state.activeScenario === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectScenario(key)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'bg-[#C89B3C] text-[#071529]' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {SCENARIO_PRESETS[key].label}
                  </button>
                );
              })}
            </div>
            {state.activeScenario === 'kustom' && (
              <span className="text-xs text-[#F5C451]">Diedit Manual</span>
            )}
          </div>

          <p className="text-xs text-slate-300">
            Ubah langsung angka peserta, sponsor, atau donasi di bawah untuk melihat hasil secara otomatis.
          </p>
        </div>
      </section>

      {/* 4-Column Executive KPI Strip */}
      <section aria-label="Ringkasan indikator keuangan" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Total Estimasi Pengeluaran</p>
          <p className="font-mono-num mt-1.5 text-2xl font-bold tracking-tight text-[#0B1F3A]">
            {formatRupiah(metrics.totalPengeluaran)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {formatNumber(state.budgetCategories.length)} kategori biaya ·{' '}
            <a href="#anggaran" className="font-medium text-[#0B1F3A] underline decoration-[#C89B3C] underline-offset-2">
              Ubah anggaran
            </a>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Total Dana Tunai Tersedia</p>
          <p className="font-mono-num mt-1.5 text-2xl font-bold tracking-tight text-[#0B1F3A]">
            {formatRupiah(metrics.totalPemasukanTunai)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Iuran terkumpul + sponsor + donasi
          </p>
        </div>

        <div className={`rounded-xl border p-4 sm:p-5 ${statusStyles.bg}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-600">Saldo Akhir Kas</p>
            <span className={`inline-flex items-center gap-1 text-xs font-bold ${statusStyles.text}`}>
              <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{metrics.status}</span>
            </span>
          </div>
          <p className={`font-mono-num mt-1.5 text-2xl font-bold tracking-tight ${statusStyles.text}`}>
            {metrics.saldoAkhir > 0 ? `+${formatRupiah(metrics.saldoAkhir)}` : formatRupiah(metrics.saldoAkhir)}
          </p>
          <p className="mt-1.5 text-xs text-slate-600">
            Jika 100% iuran lunas:{' '}
            <span className="font-mono-num font-semibold">
              {metrics.saldoProyeksiPenuh >= 0 ? '+' : ''}
              {formatCompactRupiah(metrics.saldoProyeksiPenuh)}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Kebutuhan Terpenuhi</p>
            <span className="font-mono-num text-xs font-semibold text-[#A67C22]">
              Potensi {formatPercent(metrics.persentaseProyeksiPenuh, 0)}
            </span>
          </div>
          <p className="font-mono-num mt-1.5 text-2xl font-bold tracking-tight text-[#0B1F3A]">
            {formatPercent(metrics.persentaseTerpenuhi)}
          </p>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="relative h-full w-full">
              <div
                className="absolute inset-y-0 left-0 bg-[#C89B3C]/35 transition-all duration-200"
                style={{ width: `${fullPotentialPct}%` }}
              />
              <div
                className={`relative h-full transition-all duration-200 ${
                  metrics.status === 'Defisit' ? 'bg-[#0B1F3A]' : 'bg-emerald-600'
                }`}
                style={{ width: `${progressBarPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
