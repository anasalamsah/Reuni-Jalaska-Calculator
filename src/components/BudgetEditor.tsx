import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ListTree, Plus, Trash2 } from 'lucide-react';
import { BudgetCategory, BudgetLineItem } from '../types/finance';
import { formatNumber, formatPercent, formatRupiah, parseNonNegativeInt } from '../utils/formatters';
import { CurrencyInput } from './CurrencyInput';

interface BudgetEditorProps {
  categories: BudgetCategory[];
  totalPengeluaran: number;
  targetPeserta: number;
  onUpdateCategory: (id: string, patch: Partial<BudgetCategory>) => void;
  onAddCategory: (cat: Omit<BudgetCategory, 'id'>) => void;
  onDeleteCategory: (id: string) => void;
  onAddLineItem: (categoryId: string, item: Omit<BudgetLineItem, 'id'>) => void;
  onUpdateLineItem: (categoryId: string, itemId: string, patch: Partial<BudgetLineItem>) => void;
  onDeleteLineItem: (categoryId: string, itemId: string) => void;
}

export const BudgetEditor: React.FC<BudgetEditorProps> = ({
  categories,
  totalPengeluaran,
  targetPeserta,
  onUpdateCategory,
  onAddCategory,
  onDeleteCategory,
  onAddLineItem,
  onUpdateLineItem,
  onDeleteLineItem,
}) => {
  // Expand Konsumsi by default so per-unit control is immediately discoverable
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'bud-konsumsi': true,
  });

  const [newNama, setNewNama] = useState('');
  const [newNominal, setNewNominal] = useState(0);
  const [newKeterangan, setNewKeterangan] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Per-category inline new item draft state
  const [addingItemForCat, setAddingItemForCat] = useState<string | null>(null);
  const [draftItemName, setDraftItemName] = useState('');
  const [draftItemUnit, setDraftItemUnit] = useState('porsi');
  const [draftItemPrice, setDraftItemPrice] = useState(0);
  const [draftItemQty, setDraftItemQty] = useState(1);

  const allExpanded =
    categories.length > 0 && categories.every((c) => Boolean(expandedIds[c.id]));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      categories.forEach((c) => {
        next[c.id] = true;
      });
      setExpandedIds(next);
    }
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newNama.trim();
    if (!trimmed) return;
    onAddCategory({
      nama: trimmed,
      nominal: newNominal,
      keterangan: newKeterangan.trim() || 'Pos anggaran tambahan',
      items: [],
    });
    setNewNama('');
    setNewNominal(0);
    setNewKeterangan('');
    setShowAddForm(false);
  };

  const openAddItem = (catId: string, defaultUnit = 'paket') => {
    setExpandedIds((prev) => ({ ...prev, [catId]: true }));
    setAddingItemForCat(catId);
    setDraftItemName('');
    setDraftItemUnit(defaultUnit);
    setDraftItemPrice(0);
    setDraftItemQty(catId === 'bud-konsumsi' || catId === 'bud-perlengkapan' ? targetPeserta : 1);
  };

  const handleAddItemSubmit = (e: React.FormEvent, catId: string) => {
    e.preventDefault();
    const trimmed = draftItemName.trim();
    if (!trimmed) return;
    onAddLineItem(catId, {
      nama: trimmed,
      satuan: draftItemUnit.trim() || 'unit',
      biayaPerUnit: draftItemPrice,
      jumlah: Math.max(0, draftItemQty),
    });
    setDraftItemName('');
    setDraftItemPrice(0);
    setDraftItemQty(1);
    setAddingItemForCat(null);
  };

  return (
    <section id="anggaran" className="rounded-xl border border-slate-200 bg-white p-6 scroll-mt-20">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#0B1F3A]">A. Rencana Anggaran Pengeluaran</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Klik <strong>Detail Unit</strong> pada kategori manapun untuk mengisi rincian jenis item, biaya per unit, dan
            jumlah kebutuhan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="mr-2 text-left sm:text-right">
            <span className="block text-[11px] font-medium text-slate-500">Total Kebutuhan Biaya</span>
            <span className="font-mono-num text-base font-bold text-[#0B1F3A]">
              {formatRupiah(totalPengeluaran)}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleExpandAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ListTree className="h-3.5 w-3.5 text-[#C89B3C]" aria-hidden="true" />
            <span>{allExpanded ? 'Tutup Semua Rincian' : 'Buka Semua Rincian'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13315C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
            <span>{showAddForm ? 'Tutup Form' : 'Tambah Kategori'}</span>
          </button>
        </div>
      </div>

      {/* Add new category inline form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCategorySubmit}
          className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-4">
            <label htmlFor="new-cat-name" className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Kategori Biaya
            </label>
            <input
              id="new-cat-name"
              type="text"
              required
              value={newNama}
              onChange={(e) => setNewNama(e.target.value)}
              placeholder="Misal: Sewa Transportasi Alumni"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="new-cat-nominal" className="mb-1 block text-xs font-semibold text-slate-700">
              Estimasi Awal (Opsional)
            </label>
            <CurrencyInput
              id="new-cat-nominal"
              value={newNominal}
              onChange={setNewNominal}
              ariaLabel="Nominal kategori biaya baru"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="new-cat-desc" className="mb-1 block text-xs font-semibold text-slate-700">
              Keterangan Singkat
            </label>
            <input
              id="new-cat-desc"
              type="text"
              value={newKeterangan}
              onChange={(e) => setNewKeterangan(e.target.value)}
              placeholder="Rincian singkat pos"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-[#C89B3C] px-4 py-2 text-xs font-bold text-[#071529] transition-colors hover:bg-[#dfb354] whitespace-nowrap cursor-pointer"
            >
              Simpan Pos
            </button>
          </div>
        </form>
      )}

      {/* Categories Table */}
      {categories.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 py-10 text-center">
          <p className="text-sm font-medium text-slate-600">Belum ada kategori biaya pengeluaran.</p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13315C] cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
            <span>Tambah Kategori Pertama</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-3">Kategori Pengeluaran</th>
                <th className="hidden py-2.5 px-3 md:table-cell">Keterangan</th>
                <th className="w-48 py-2.5 px-3 text-right">Total Biaya</th>
                <th className="w-24 py-2.5 px-3 text-right">Porsi</th>
                <th className="w-36 py-2.5 pl-2 text-right">Rincian / Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => {
                const items = cat.items ?? [];
                const hasItems = items.length > 0;
                const isExpanded = Boolean(expandedIds[cat.id]);
                const share = totalPengeluaran > 0 ? (cat.nominal / totalPengeluaran) * 100 : 0;

                return (
                  <React.Fragment key={cat.id}>
                    <tr
                      className={`transition-colors ${
                        isExpanded ? 'bg-slate-50/90' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleExpand(cat.id)}
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? 'Tutup' : 'Buka'} rincian unit ${cat.nama}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-[#0B1F3A] cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <input
                              type="text"
                              aria-label={`Nama kategori ${cat.nama}`}
                              value={cat.nama}
                              onChange={(e) => onUpdateCategory(cat.id, { nama: e.target.value })}
                              className="w-full rounded-md border border-transparent bg-transparent px-1.5 py-1 font-semibold text-slate-900 transition-colors hover:border-slate-200 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                            />
                            <p className="px-1.5 text-[11px] text-slate-500">
                              {hasItems
                                ? `${items.length} item rincian per unit`
                                : 'Input total langsung (belum dirinci per unit)'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="hidden py-2.5 px-3 md:table-cell">
                        <input
                          type="text"
                          aria-label={`Keterangan untuk ${cat.nama}`}
                          value={cat.keterangan}
                          onChange={(e) => onUpdateCategory(cat.id, { keterangan: e.target.value })}
                          placeholder="Tambahkan keterangan pos..."
                          className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-xs text-slate-600 transition-colors hover:border-slate-200 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                        />
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        {hasItems ? (
                          <button
                            type="button"
                            onClick={() => toggleExpand(cat.id)}
                            title="Dihitung otomatis dari rincian item di bawah"
                            className="inline-flex flex-col items-end rounded-md px-2 py-1 text-right hover:bg-slate-200/50 cursor-pointer"
                          >
                            <span className="font-mono-num text-sm font-bold text-[#0B1F3A]">
                              {formatRupiah(cat.nominal)}
                            </span>
                            <span className="text-[10px] font-medium text-[#A67C22]">
                              Otomatis ({items.length} item)
                            </span>
                          </button>
                        ) : (
                          <CurrencyInput
                            value={cat.nominal}
                            onChange={(val) => onUpdateCategory(cat.id, { nominal: val })}
                            ariaLabel={`Estimasi biaya untuk ${cat.nama}`}
                          />
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-mono-num text-xs font-semibold text-slate-700">
                            {formatPercent(share)}
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full bg-[#C89B3C]"
                              style={{ width: `${Math.min(100, share)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 pl-2 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleExpand(cat.id)}
                            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              isExpanded
                                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                                : 'border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50'
                            }`}
                          >
                            {isExpanded ? 'Tutup' : 'Detail Unit'}
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteCategory(cat.id)}
                            aria-label={`Hapus kategori ${cat.nama}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded Per-Unit Detail Sub-Table */}
                    {isExpanded && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={5} className="px-4 py-4 sm:px-8">
                          <div className="rounded-lg border border-slate-200 bg-white p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                              <div>
                                <h3 className="text-xs font-bold text-[#0B1F3A]">
                                  Rincian Per Unit: {cat.nama}
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                  Total kategori otomatis dihitung dari penjumlahan (Biaya per Unit × Jumlah).
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  openAddItem(
                                    cat.id,
                                    cat.id === 'bud-konsumsi'
                                      ? 'porsi'
                                      : cat.id === 'bud-perlengkapan'
                                        ? 'pcs'
                                        : 'paket'
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-md bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#13315C] whitespace-nowrap cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5 text-[#F5C451]" aria-hidden="true" />
                                <span>Tambah Item</span>
                              </button>
                            </div>

                            {addingItemForCat === cat.id && (
                              <form
                                onSubmit={(e) => handleAddItemSubmit(e, cat.id)}
                                className="mt-3 grid grid-cols-1 gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 sm:items-end"
                              >
                                <div className="sm:col-span-4">
                                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                                    Jenis / Nama Item
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={draftItemName}
                                    onChange={(e) => setDraftItemName(e.target.value)}
                                    placeholder="Contoh: Snack Sore / Teh & Kopi"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
                                  />
                                </div>

                                <div className="sm:col-span-3">
                                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                                    Biaya per Unit
                                  </label>
                                  <CurrencyInput
                                    value={draftItemPrice}
                                    onChange={setDraftItemPrice}
                                    ariaLabel="Biaya per unit item baru"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                                    Jumlah
                                  </label>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={draftItemQty}
                                    onChange={(e) => setDraftItemQty(parseNonNegativeInt(e.target.value))}
                                    className="font-mono-num w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-right text-xs font-semibold text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
                                  />
                                </div>

                                <div className="sm:col-span-1">
                                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                                    Satuan
                                  </label>
                                  <input
                                    type="text"
                                    value={draftItemUnit}
                                    onChange={(e) => setDraftItemUnit(e.target.value)}
                                    placeholder="porsi"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
                                  />
                                </div>

                                <div className="flex gap-1.5 sm:col-span-2">
                                  <button
                                    type="submit"
                                    className="flex-1 rounded-lg bg-[#C89B3C] px-2.5 py-2 text-xs font-bold text-[#071529] hover:bg-[#dfb354] cursor-pointer"
                                  >
                                    Simpan
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setAddingItemForCat(null)}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              </form>
                            )}

                            {items.length === 0 ? (
                              <div className="mt-3 rounded-lg border border-dashed border-slate-200 py-5 text-center text-xs text-slate-500">
                                Belum ada rincian item per unit untuk kategori ini. Klik <strong>+ Tambah Item</strong>{' '}
                                untuk mengontrol biaya per unit.
                              </div>
                            ) : (
                              <div className="mt-3 overflow-x-auto">
                                <table className="w-full border-collapse text-xs">
                                  <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                      <th className="py-2 pr-2 text-left font-semibold">Jenis / Uraian Item</th>
                                      <th className="w-40 py-2 px-2 text-right font-semibold">Biaya per Unit</th>
                                      <th className="w-28 py-2 px-2 text-right font-semibold">Jumlah</th>
                                      <th className="w-24 py-2 px-2 text-left font-semibold">Satuan</th>
                                      <th className="w-36 py-2 px-2 text-right font-semibold">Total Biaya</th>
                                      <th className="w-10 py-2 pl-1 text-right font-semibold">Hapus</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {items.map((item) => {
                                      const rowTotal = item.biayaPerUnit * item.jumlah;
                                      return (
                                        <tr key={item.id} className="hover:bg-slate-50/70">
                                          <td className="py-2 pr-2">
                                            <input
                                              type="text"
                                              aria-label={`Jenis item ${item.nama}`}
                                              value={item.nama}
                                              onChange={(e) =>
                                                onUpdateLineItem(cat.id, item.id, { nama: e.target.value })
                                              }
                                              className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 font-medium text-slate-800 hover:border-slate-200 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
                                            />
                                          </td>
                                          <td className="py-2 px-2">
                                            <CurrencyInput
                                              value={item.biayaPerUnit}
                                              onChange={(val) =>
                                                onUpdateLineItem(cat.id, item.id, { biayaPerUnit: val })
                                              }
                                              ariaLabel={`Biaya per unit ${item.nama}`}
                                            />
                                          </td>
                                          <td className="py-2 px-2">
                                            <input
                                              type="text"
                                              inputMode="numeric"
                                              aria-label={`Jumlah ${item.nama}`}
                                              value={item.jumlah}
                                              onChange={(e) =>
                                                onUpdateLineItem(cat.id, item.id, {
                                                  jumlah: parseNonNegativeInt(e.target.value),
                                                })
                                              }
                                              className="font-mono-num w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-right text-xs font-semibold text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
                                            />
                                          </td>
                                          <td className="py-2 px-2">
                                            <input
                                              type="text"
                                              aria-label={`Satuan ${item.nama}`}
                                              value={item.satuan}
                                              onChange={(e) =>
                                                onUpdateLineItem(cat.id, item.id, { satuan: e.target.value })
                                              }
                                              className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 focus:border-[#0B1F3A] focus:outline-none"
                                            />
                                          </td>
                                          <td className="font-mono-num py-2 px-2 text-right font-bold text-[#0B1F3A]">
                                            {formatRupiah(rowTotal)}
                                          </td>
                                          <td className="py-2 pl-1 text-right">
                                            <button
                                              type="button"
                                              onClick={() => onDeleteLineItem(cat.id, item.id)}
                                              aria-label={`Hapus item ${item.nama}`}
                                              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            </button>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                  <tfoot>
                                    <tr className="border-t border-slate-200 bg-slate-50/70 font-bold text-[#0B1F3A]">
                                      <td colSpan={4} className="py-2 px-2 text-right text-xs">
                                        Subtotal {cat.nama} ({formatNumber(items.length)} item)
                                      </td>
                                      <td className="font-mono-num py-2 px-2 text-right text-sm">
                                        {formatRupiah(cat.nominal)}
                                      </td>
                                      <td />
                                    </tr>
                                  </tfoot>
                                </table>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50/80 font-bold text-[#0B1F3A]">
                <td colSpan={2} className="py-3 px-2 text-sm">
                  Total Estimasi Kebutuhan Anggaran ({categories.length} Kategori)
                </td>
                <td className="font-mono-num py-3 px-3 text-right text-base">
                  {formatRupiah(totalPengeluaran)}
                </td>
                <td className="font-mono-num py-3 px-3 text-right text-xs">100,0%</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
};
