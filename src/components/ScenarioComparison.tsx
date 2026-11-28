import React from 'react';
import { ArrowUpRight, Bookmark, Trash2, Upload } from 'lucide-react';
import {
  BudgetCategory,
  InKindItem,
  SavedScenario,
  ScenarioKey,
} from '../types/finance';
import { SCENARIO_PRESETS } from '../data/defaults';
import { computeFinanceMetrics } from '../utils/calculations';
import {
  formatCompactRupiah,
  formatDateTimeId,
  formatNumber,
  formatPercent,
  formatRupiah,
} from '../utils/formatters';

interface ScenarioComparisonProps {
  activeScenario: ScenarioKey | 'kustom';
  budgetCategories: BudgetCategory[];
  inKindItems: InKindItem[];
  savedScenarios: SavedScenario[];
  onApplyPreset: (key: ScenarioKey) => void;
  onLoadSaved: (saved: SavedScenario) => void;
  onDeleteSaved: (id: string) => void;
  onOpenSaveModal: () => void;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({
  activeScenario,
  budgetCategories,
  inKindItems,
  savedScenarios,
  onApplyPreset,
  onLoadSaved,
  onDeleteSaved,
  onOpenSaveModal,
}) => {
  const scenarios = (['konservatif', 'moderat', 'optimistis'] as ScenarioKey[]).map((key) => {
    const preset = SCENARIO_PRESETS[key];
    const metrics = computeFinanceMetrics({
      budgetCategories,
      iuran: preset.iuran,
      sponsors: preset.sponsors,
      otherFunding: preset.otherFunding,
      inKindItems,
    });
    return { preset, metrics };
  });

  return (
    <section id="skenario" className="rounded-xl border border-slate-200 bg-white p-6 scroll-mt-20">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#0B1F3A]">Perbandingan 3 Skenario</h2>
          <p className="text-xs text-slate-500">
            Bandingkan hasil Konservatif, Moderat, dan Optimistis terhadap rencana anggaran saat ini (
            {formatRupiah(scenarios[0]?.metrics.totalPengeluaran ?? 0)}).
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSaveModal}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Bookmark className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
          <span>Simpan Skenario</span>
        </button>
      </div>

      {/* Clean 3-column comparison */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {scenarios.map(({ preset, metrics }) => {
          const isActive = activeScenario === preset.key;
          const statusColor =
            metrics.status === 'Surplus'
              ? 'text-emerald-700'
              : metrics.status === 'Defisit'
                ? 'text-red-700'
                : 'text-blue-700';

          return (
            <div
              key={preset.key}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                isActive
                  ? 'border-[#0B1F3A] bg-slate-50/70 ring-1 ring-[#0B1F3A]'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0B1F3A]">{preset.label}</h3>
                  <span className={`text-xs font-bold ${statusColor}`}>
                    {metrics.status} · {formatPercent(metrics.persentaseTerpenuhi, 0)}
                  </span>
                </div>

                <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Peserta Lunas / Target</dt>
                    <dd className="font-mono-num font-semibold text-slate-800">
                      {formatNumber(preset.iuran.pesertaSudahBayar)} / {formatNumber(preset.iuran.targetPeserta)} (
                      {formatCompactRupiah(preset.iuran.nominalIuran)})
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Total Kas Tunai</dt>
                    <dd className="font-mono-num font-semibold text-[#0B1F3A]">
                      {formatRupiah(metrics.totalPemasukanTunai)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Sponsorship + Donasi</dt>
                    <dd className="font-mono-num text-slate-700">
                      {formatCompactRupiah(metrics.totalSponsorship + metrics.totalDonasiTunai)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-1.5">
                    <dt className="font-semibold text-slate-700">Saldo Akhir</dt>
                    <dd className={`font-mono-num font-bold ${statusColor}`}>
                      {metrics.saldoAkhir > 0 ? `+${formatRupiah(metrics.saldoAkhir)}` : formatRupiah(metrics.saldoAkhir)}
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => onApplyPreset(preset.key)}
                className={`mt-4 inline-flex w-full items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1F3A] text-white'
                    : 'border border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50'
                }`}
              >
                <span>{isActive ? 'Aktif' : `Terapkan ${preset.label}`}</span>
                {!isActive && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            </div>
          );
        })}
      </div>

      {/* Saved Custom Scenarios (shown cleanly only when saved scenarios exist) */}
      {savedScenarios.length > 0 && (
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="text-sm font-bold text-[#0B1F3A]">
            Skenario Tersimpan ({formatNumber(savedScenarios.length)})
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Nama Skenario</th>
                  <th className="py-2 px-3">Disimpan</th>
                  <th className="py-2 px-3 text-right">Kas Tunai</th>
                  <th className="py-2 px-3 text-right">Saldo Akhir</th>
                  <th className="py-2 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {savedScenarios.map((item) => {
                  const m = computeFinanceMetrics({
                    budgetCategories: item.state.budgetCategories,
                    iuran: item.state.iuran,
                    sponsors: item.state.sponsors,
                    otherFunding: item.state.otherFunding,
                    inKindItems: item.state.inKindItems,
                  });
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-2 pr-3 font-semibold text-[#0B1F3A]">{item.nama}</td>
                      <td className="py-2 px-3 text-slate-500">{formatDateTimeId(item.createdAt)}</td>
                      <td className="font-mono-num py-2 px-3 text-right text-slate-800">
                        {formatRupiah(m.totalPemasukanTunai)}
                      </td>
                      <td
                        className={`font-mono-num py-2 px-3 text-right font-bold ${
                          m.status === 'Surplus'
                            ? 'text-emerald-700'
                            : m.status === 'Defisit'
                              ? 'text-red-700'
                              : 'text-blue-700'
                        }`}
                      >
                        {m.saldoAkhir > 0 ? `+${formatRupiah(m.saldoAkhir)}` : formatRupiah(m.saldoAkhir)} ({m.status})
                      </td>
                      <td className="py-2 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onLoadSaved(item)}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
                          >
                            <Upload className="h-3 w-3" aria-hidden="true" />
                            <span>Muat</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSaved(item.id)}
                            aria-label={`Hapus skenario ${item.nama}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
