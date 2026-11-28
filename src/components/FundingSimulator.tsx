import React, { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import {
  ComputedFinance,
  FeeSimulation,
  InKindItem,
  OtherFunding,
  SponsorTier,
} from '../types/finance';
import { formatNumber, formatPercent, formatRupiah, parseNonNegativeInt } from '../utils/formatters';
import { CurrencyInput } from './CurrencyInput';

interface FundingSimulatorProps {
  iuran: FeeSimulation;
  sponsors: SponsorTier[];
  otherFunding: OtherFunding;
  inKindItems: InKindItem[];
  metrics: ComputedFinance;
  onUpdateIuran: (patch: Partial<FeeSimulation>, changedField: keyof FeeSimulation) => void;
  onUpdateSponsor: (id: string, patch: Partial<SponsorTier>) => void;
  onUpdateOtherFunding: (patch: Partial<OtherFunding>) => void;
  onAddInKind: (item: Omit<InKindItem, 'id'>) => void;
  onUpdateInKind: (id: string, patch: Partial<InKindItem>) => void;
  onDeleteInKind: (id: string) => void;
}

export const FundingSimulator: React.FC<FundingSimulatorProps> = ({
  iuran,
  sponsors,
  otherFunding,
  inKindItems,
  metrics,
  onUpdateIuran,
  onUpdateSponsor,
  onUpdateOtherFunding,
  onAddInKind,
  onUpdateInKind,
  onDeleteInKind,
}) => {
  const [showAddInKind, setShowAddInKind] = useState(false);
  const [inkNama, setInkNama] = useState('');
  const [inkPemberi, setInkPemberi] = useState('');
  const [inkNilai, setInkNilai] = useState(0);

  const handleInKindSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inkNama.trim()) return;
    onAddInKind({
      nama: inkNama.trim(),
      pemberi: inkPemberi.trim() || 'Alumni',
      estimasiNilai: inkNilai,
      keterangan: 'Dukungan non-tunai',
    });
    setInkNama('');
    setInkPemberi('');
    setInkNilai(0);
    setShowAddInKind(false);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-[#0B1F3A]">Simulasi Input Pendanaan</h2>
        <p className="text-xs text-slate-500">
          Ubah angka peserta, iuran, sponsor, dan donasi langsung di sini—semua hasil di samping berubah otomatis.
        </p>
      </div>

      {/* 1. Simulasi Iuran Peserta */}
      <div className="py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0B1F3A]">1. Iuran Peserta</h3>
          <span className="font-mono-num text-xs font-semibold text-emerald-700">
            Terkumpul {formatRupiah(metrics.iuranTerkumpul)} ({formatPercent(metrics.tingkatPelunasanIuran, 0)})
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="inp-target-peserta" className="mb-1 block text-xs font-medium text-slate-600">
              Target Peserta
            </label>
            <input
              id="inp-target-peserta"
              type="text"
              inputMode="numeric"
              value={iuran.targetPeserta}
              onChange={(e) =>
                onUpdateIuran({ targetPeserta: parseNonNegativeInt(e.target.value) }, 'targetPeserta')
              }
              className="font-mono-num w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-right text-sm font-semibold text-slate-900 focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#C89B3C]/30 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="inp-nominal-iuran" className="mb-1 block text-xs font-medium text-slate-600">
              Iuran / Peserta
            </label>
            <CurrencyInput
              id="inp-nominal-iuran"
              value={iuran.nominalIuran}
              onChange={(val) => onUpdateIuran({ nominalIuran: val }, 'nominalIuran')}
              ariaLabel="Nominal iuran per peserta"
            />
          </div>

          <div>
            <label htmlFor="inp-sudah-bayar" className="mb-1 block text-xs font-medium text-emerald-800">
              Sudah Bayar
            </label>
            <input
              id="inp-sudah-bayar"
              type="text"
              inputMode="numeric"
              value={iuran.pesertaSudahBayar}
              onChange={(e) =>
                onUpdateIuran({ pesertaSudahBayar: parseNonNegativeInt(e.target.value) }, 'pesertaSudahBayar')
              }
              className="font-mono-num w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-right text-sm font-semibold text-emerald-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="inp-belum-bayar" className="mb-1 block text-xs font-medium text-amber-800">
              Belum Bayar
            </label>
            <input
              id="inp-belum-bayar"
              type="text"
              inputMode="numeric"
              value={iuran.pesertaBelumBayar}
              onChange={(e) =>
                onUpdateIuran({ pesertaBelumBayar: parseNonNegativeInt(e.target.value) }, 'pesertaBelumBayar')
              }
              className="font-mono-num w-full rounded-lg border border-amber-300 bg-amber-50/40 px-3 py-2 text-right text-sm font-semibold text-amber-950 focus:border-amber-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Potensi Total:{' '}
            <strong className="font-mono-num text-[#0B1F3A]">{formatRupiah(metrics.totalPotensiIuran)}</strong>
          </span>
          <span>
            Sisa Belum Terbayar:{' '}
            <strong className="font-mono-num text-amber-800">{formatRupiah(metrics.sisaTargetIuran)}</strong>
          </span>
        </div>
      </div>

      {/* 2. Simulasi Sponsorship */}
      <div className="border-t border-slate-100 py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0B1F3A]">2. Sponsorship</h3>
          <span className="font-mono-num text-xs font-semibold text-[#0B1F3A]">
            {formatNumber(metrics.totalSponsorCount)} sponsor · {formatRupiah(metrics.totalSponsorship)}
          </span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2 pr-2">Kategori</th>
                <th className="w-40 py-2 px-2 text-right">Nominal / Sponsor</th>
                <th className="w-32 py-2 px-2 text-center">Jumlah</th>
                <th className="w-32 py-2 pl-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sponsors.map((sp) => (
                <tr key={sp.id}>
                  <td className="py-2 pr-2 font-semibold text-slate-800">{sp.nama}</td>
                  <td className="py-2 px-2">
                    <CurrencyInput
                      value={sp.nominal}
                      onChange={(val) => onUpdateSponsor(sp.id, { nominal: val })}
                      ariaLabel={`Nominal sponsor ${sp.nama}`}
                    />
                  </td>
                  <td className="py-2 px-2">
                    <div className="mx-auto flex max-w-[112px] items-center justify-between rounded-lg border border-slate-300 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateSponsor(sp.id, { jumlah: Math.max(0, sp.jumlah - 1) })}
                        aria-label={`Kurangi ${sp.nama}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label={`Jumlah sponsor ${sp.nama}`}
                        value={sp.jumlah}
                        onChange={(e) =>
                          onUpdateSponsor(sp.id, { jumlah: parseNonNegativeInt(e.target.value) })
                        }
                        className="font-mono-num w-8 text-center text-sm font-bold text-slate-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateSponsor(sp.id, { jumlah: sp.jumlah + 1 })}
                        aria-label={`Tambah ${sp.nama}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="font-mono-num py-2 pl-2 text-right font-semibold text-[#0B1F3A]">
                    {formatRupiah(sp.nominal * sp.jumlah)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Sumber Dana Lain & Dukungan In-Kind */}
      <div className="border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0B1F3A]">3. Donasi, Kontribusi &amp; Dukungan In-Kind</h3>
          <span className="font-mono-num text-xs font-semibold text-[#0B1F3A]">
            Tunai Lainnya: {formatRupiah(metrics.totalDonasiTunai)}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="inp-donasi-alumni" className="mb-1 block text-xs font-medium text-slate-600">
              Donasi Alumni (Tunai)
            </label>
            <CurrencyInput
              id="inp-donasi-alumni"
              value={otherFunding.donasiAlumni}
              onChange={(val) => onUpdateOtherFunding({ donasiAlumni: val })}
              ariaLabel="Donasi alumni"
            />
          </div>

          <div>
            <label htmlFor="inp-kontribusi-tambahan" className="mb-1 block text-xs font-medium text-slate-600">
              Kontribusi Tambahan (Tunai)
            </label>
            <CurrencyInput
              id="inp-kontribusi-tambahan"
              value={otherFunding.kontribusiTambahan}
              onChange={(val) => onUpdateOtherFunding({ kontribusiTambahan: val })}
              ariaLabel="Kontribusi tambahan"
            />
          </div>
        </div>

        {/* Compact In-Kind Block */}
        <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Dukungan Barang / Jasa (In-Kind){' '}
                <span className="font-normal text-slate-500">· Tidak dihitung sebagai kas tunai</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddInKind((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>{showAddInKind ? 'Tutup' : 'Tambah'}</span>
            </button>
          </div>

          {showAddInKind && (
            <form
              onSubmit={handleInKindSubmit}
              className="mt-2.5 grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-5">
                <input
                  type="text"
                  required
                  value={inkNama}
                  onChange={(e) => setInkNama(e.target.value)}
                  placeholder="Nama barang / jasa"
                  aria-label="Nama barang atau jasa in-kind"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={inkPemberi}
                  onChange={(e) => setInkPemberi(e.target.value)}
                  placeholder="Pemberi"
                  aria-label="Pemberi in-kind"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-[#0B1F3A] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <CurrencyInput
                  value={inkNilai}
                  onChange={setInkNilai}
                  ariaLabel="Estimasi nilai in-kind"
                />
              </div>
              <div className="sm:col-span-1">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#0B1F3A] px-2 py-2 text-xs font-semibold text-white hover:bg-[#13315C] cursor-pointer"
                >
                  Ok
                </button>
              </div>
            </form>
          )}

          {inKindItems.length > 0 && (
            <div className="mt-2.5 divide-y divide-slate-100 text-xs">
              {inKindItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 py-1.5">
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-slate-800">{item.nama}</span>
                    <span className="text-slate-400"> · {item.pemberi}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-32">
                      <CurrencyInput
                        value={item.estimasiNilai}
                        onChange={(val) => onUpdateInKind(item.id, { estimasiNilai: val })}
                        ariaLabel={`Nilai ${item.nama}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteInKind(item.id)}
                      aria-label={`Hapus ${item.nama}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-semibold text-slate-700">
                <span>Total Nilai Manfaat In-Kind (Non-Tunai)</span>
                <span className="font-mono-num">{formatRupiah(metrics.totalInKind)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
