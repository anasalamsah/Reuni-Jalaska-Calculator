import React, { useState } from 'react';
import { ComputedFinance } from '../types/finance';
import { formatCompactRupiah, formatPercent, formatRupiah } from '../utils/formatters';

interface CashflowChartProps {
  metrics: ComputedFinance;
}

export const CashflowChart: React.FC<CashflowChartProps> = ({ metrics }) => {
  const [hoveredPhaseIdx, setHoveredPhaseIdx] = useState<number | null>(null);

  const phases = metrics.cashflowPhases;
  const maxVal = Math.max(
    1,
    ...phases.map((p) =>
      Math.max(p.pengeluaranKumulatif, p.kasMasukKumulatif, p.potensiMasukKumulatif)
    )
  );

  // SVG coordinate system
  const svgW = 540;
  const svgH = 230;
  const padL = 68;
  const padR = 20;
  const padT = 18;
  const padB = 36;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const yTicks = [0, 0.5, 1];
  const getX = (idx: number) => padL + (idx / Math.max(1, phases.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const buildPolyline = (getter: (p: (typeof phases)[0]) => number) =>
    phases.map((p, idx) => `${getX(idx)},${getY(getter(p))}`).join(' ');

  const totalBudgetSafe = Math.max(1, metrics.totalPengeluaran);
  const compBase = Math.max(totalBudgetSafe, metrics.totalPotensiPemasukan, metrics.totalPemasukanTunai);

  const pctIuranTerkumpul = (metrics.iuranTerkumpul / compBase) * 100;
  const pctSponsor = (metrics.totalSponsorship / compBase) * 100;
  const pctDonasi = (metrics.totalDonasiTunai / compBase) * 100;
  const pctSisaPotensi = (metrics.sisaTargetIuran / compBase) * 100;
  const pctBudgetLine = (metrics.totalPengeluaran / compBase) * 100;

  return (
    <aside className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="space-y-6">
        {/* 1. Ringkasan Komposisi Dana Real-Time */}
        <div>
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-[#0B1F3A]">Hasil &amp; Proyeksi Arus Kas</h2>
            <p className="text-xs text-slate-500">
              Rincian realisasi kas tunai dan posisi arus kas dari H-90 sampai Hari-H.
            </p>
          </div>

          {/* Stacked Comparison Bar */}
          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Kebutuhan Anggaran</span>
                <span className="font-mono-num font-bold text-[#0B1F3A]">
                  {formatRupiah(metrics.totalPengeluaran)}
                </span>
              </div>
              <div className="h-4 w-full overflow-hidden rounded bg-slate-100">
                <div
                  className="h-full bg-[#0B1F3A] transition-all duration-200"
                  style={{ width: `${Math.min(100, pctBudgetLine)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Dana Tunai + Potensi Iuran</span>
                <span className="font-mono-num font-bold text-[#0B1F3A]">
                  {formatRupiah(metrics.totalPotensiPemasukan)}
                </span>
              </div>
              <div className="flex h-4 w-full overflow-hidden rounded bg-slate-100">
                <div
                  title={`Iuran Terkumpul: ${formatRupiah(metrics.iuranTerkumpul)}`}
                  className="h-full bg-[#C89B3C] transition-all duration-200"
                  style={{ width: `${pctIuranTerkumpul}%` }}
                />
                <div
                  title={`Sponsorship: ${formatRupiah(metrics.totalSponsorship)}`}
                  className="h-full bg-[#1E40AF] transition-all duration-200"
                  style={{ width: `${pctSponsor}%` }}
                />
                <div
                  title={`Donasi & Kontribusi: ${formatRupiah(metrics.totalDonasiTunai)}`}
                  className="h-full bg-emerald-600 transition-all duration-200"
                  style={{ width: `${pctDonasi}%` }}
                />
                <div
                  title={`Sisa Potensi Iuran: ${formatRupiah(metrics.sisaTargetIuran)}`}
                  className="h-full bg-amber-200 transition-all duration-200"
                  style={{ width: `${pctSisaPotensi}%` }}
                />
              </div>
            </div>
          </div>

          {/* Clean Breakdown Rows */}
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {[
              { label: 'Iuran Terkumpul (Kas)', dot: 'bg-[#C89B3C]', val: metrics.iuranTerkumpul },
              { label: 'Sponsorship (Kas)', dot: 'bg-[#1E40AF]', val: metrics.totalSponsorship },
              { label: 'Donasi & Kontribusi (Kas)', dot: 'bg-emerald-600', val: metrics.totalDonasiTunai },
              {
                label: 'Sisa Target Iuran (Potensi)',
                dot: 'bg-amber-200 border border-amber-300',
                val: metrics.sisaTargetIuran,
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <span className={`h-2.5 w-2.5 rounded-sm ${row.dot}`} aria-hidden="true" />
                  <span>{row.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num font-semibold text-slate-900">
                    {formatRupiah(row.val)}
                  </span>
                  <span className="font-mono-num w-10 text-right text-slate-400">
                    {metrics.totalPengeluaran > 0
                      ? formatPercent((row.val / metrics.totalPengeluaran) * 100, 0)
                      : '0%'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Grafik Proyeksi Arus Kas Bertahap */}
        <div className="border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0B1F3A]">Proyeksi Arus Kas (H-90 → Hari-H)</h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-[#0B1F3A]" aria-hidden="true" />
                <span>Biaya</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-[#C89B3C]" aria-hidden="true" />
                <span>Kas</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-emerald-600" aria-hidden="true" />
                <span>Potensi</span>
              </span>
            </div>
          </div>

          <div className="mt-3 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full min-w-[360px] select-none"
              role="img"
              aria-label="Grafik proyeksi arus kas kumulatif Reuni Akbar JALASKA"
            >
              {yTicks.map((t) => {
                const val = maxVal * t;
                const y = getY(val);
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      x2={svgW - padR}
                      y1={y}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray={t === 0 ? undefined : '4 4'}
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {formatCompactRupiah(val)}
                    </text>
                  </g>
                );
              })}

              <polygon
                points={`${getX(0)},${getY(0)} ${buildPolyline((p) => p.kasMasukKumulatif)} ${getX(
                  phases.length - 1
                )},${getY(0)}`}
                fill="#C89B3C"
                fillOpacity={0.12}
              />

              <polyline
                fill="none"
                stroke="#15803D"
                strokeWidth={2}
                strokeDasharray="5 4"
                points={buildPolyline((p) => p.potensiMasukKumulatif)}
              />
              <polyline
                fill="none"
                stroke="#0B1F3A"
                strokeWidth={2.5}
                points={buildPolyline((p) => p.pengeluaranKumulatif)}
              />
              <polyline
                fill="none"
                stroke="#C89B3C"
                strokeWidth={2.75}
                points={buildPolyline((p) => p.kasMasukKumulatif)}
              />

              {phases.map((p, idx) => {
                const x = getX(idx);
                const isHovered = hoveredPhaseIdx === idx;
                return (
                  <g
                    key={p.tahap}
                    onMouseEnter={() => setHoveredPhaseIdx(idx)}
                    onMouseLeave={() => setHoveredPhaseIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x - 32}
                      y={padT}
                      width={64}
                      height={plotH}
                      fill={isHovered ? '#0B1F3A' : 'transparent'}
                      fillOpacity={isHovered ? 0.05 : 0}
                      rx={4}
                    />
                    <circle cx={x} cy={getY(p.potensiMasukKumulatif)} r={3.5} fill="#15803D" stroke="#FFF" strokeWidth={1.5} />
                    <circle cx={x} cy={getY(p.pengeluaranKumulatif)} r={4} fill="#0B1F3A" stroke="#FFF" strokeWidth={1.5} />
                    <circle cx={x} cy={getY(p.kasMasukKumulatif)} r={4.5} fill="#C89B3C" stroke="#FFF" strokeWidth={1.5} />
                    <text x={x} y={svgH - 12} textAnchor="middle" className="fill-slate-700 text-[10.5px] font-semibold">
                      {p.labelSingkat}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Concise Phase Table */}
          <div className="mt-2 overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1.5 text-left font-medium">Tahap</th>
                  <th className="py-1.5 text-right font-medium">Kas Masuk</th>
                  <th className="py-1.5 text-right font-medium">Biaya</th>
                  <th className="py-1.5 text-right font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {phases.map((p, idx) => (
                  <tr
                    key={p.tahap}
                    onMouseEnter={() => setHoveredPhaseIdx(idx)}
                    onMouseLeave={() => setHoveredPhaseIdx(null)}
                    className={hoveredPhaseIdx === idx ? 'bg-slate-50' : ''}
                  >
                    <td className="py-1.5 font-medium text-slate-700">{p.labelSingkat}</td>
                    <td className="font-mono-num py-1.5 text-right text-[#A67C22]">
                      {formatCompactRupiah(p.kasMasukKumulatif)}
                    </td>
                    <td className="font-mono-num py-1.5 text-right text-slate-700">
                      {formatCompactRupiah(p.pengeluaranKumulatif)}
                    </td>
                    <td
                      className={`font-mono-num py-1.5 text-right font-semibold ${
                        p.saldoKumulatif < 0 ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      {p.saldoKumulatif > 0 ? '+' : ''}
                      {formatCompactRupiah(p.saldoKumulatif)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </aside>
  );
};
