import React from 'react';
import { AlertTriangle, CheckCircle2, Scale, ArrowRight } from 'lucide-react';
import { ComputedFinance, FeeSimulation } from '../types/finance';
import { formatNumber, formatPercent, formatRupiah } from '../utils/formatters';

interface DeficitAlertBannerProps {
  metrics: ComputedFinance;
  iuran: FeeSimulation;
  onApplyRecommendedFee: (newFee: number) => void;
}

export const DeficitAlertBanner: React.FC<DeficitAlertBannerProps> = ({
  metrics,
  iuran,
  onApplyRecommendedFee,
}) => {
  const { status, recommendations, saldoAkhir, saldoProyeksiPenuh, sisaTargetIuran } = metrics;

  if (status === 'Defisit') {
    return (
      <section
        role="alert"
        aria-live="polite"
        className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-red-900">
              Anggaran Defisit {formatRupiah(recommendations.kekuranganTunai)} ({formatPercent(metrics.persentaseTerpenuhi)} terpenuhi)
            </p>
            <p className="text-xs leading-relaxed text-red-900/90">
              Untuk menutup kekurangan kas: tambah pelunasan{' '}
              <strong className="font-mono-num">+{formatNumber(recommendations.tambahanPesertaBayar)} peserta</strong>, atau
              tambah <strong className="font-mono-num">+{formatNumber(recommendations.tambahanSponsorGold)} Gold</strong> /{' '}
              <strong className="font-mono-num">+{formatNumber(recommendations.tambahanSponsorSilver)} Silver</strong>, atau
              efisiensi biaya <strong className="font-mono-num">{formatPercent(recommendations.persenEfisiensiAnggaran)}</strong>.
              {saldoProyeksiPenuh >= 0 && (
                <span>
                  {' '}
                  (Sisa tagihan iuran {formatRupiah(sisaTargetIuran)} cukup untuk menutup defisit jika lunas semua).
                </span>
              )}
            </p>
          </div>
        </div>

        {recommendations.iuranIdealUntukTarget > iuran.nominalIuran && (
          <button
            type="button"
            onClick={() => onApplyRecommendedFee(recommendations.iuranIdealUntukTarget)}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 whitespace-nowrap shrink-0 lg:self-center cursor-pointer"
          >
            <span>Coba Iuran {formatRupiah(recommendations.iuranIdealUntukTarget)}/org</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </section>
    );
  }

  if (status === 'Seimbang') {
    return (
      <section
        role="status"
        className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-5 py-3.5 text-blue-900"
      >
        <Scale className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
        <p className="text-xs font-semibold sm:text-sm">
          Status Seimbang (100%): Pemasukan tunai tersedia tepat menutup total rencana pengeluaran.
        </p>
      </section>
    );
  }

  return (
    <section
      role="status"
      className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-5 py-3.5 text-emerald-950"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
      <p className="text-xs font-semibold sm:text-sm">
        Status Surplus +{formatRupiah(saldoAkhir)} ({formatPercent(metrics.persentaseTerpenuhi)} terpenuhi): Dana tunai
        tersedia sudah mencukupi seluruh rencana anggaran.
      </p>
    </section>
  );
};
