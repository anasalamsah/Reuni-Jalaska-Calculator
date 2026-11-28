import React, { useState } from 'react';
import { Check, Copy, FileDown, FileSpreadsheet, FileText, X } from 'lucide-react';
import { ComputedFinance, SimulationState } from '../types/finance';
import { buildShareableSummaryText } from '../utils/exporters';

interface SaveScenarioModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

export const SaveScenarioModal: React.FC<SaveScenarioModalProps> = ({ open, onClose, onSave }) => {
  const [name, setName] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
    setName('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071529]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 id="save-modal-title" className="text-base font-bold text-[#0B1F3A]">
            Simpan Skenario Simulasi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal simpan"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="saved-scenario-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Skenario / Catatan Rapat
            </label>
            <input
              id="saved-scenario-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Opsi Rapat Pleno 2 · Iuran Rp250rb"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#C89B3C]/30 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13315C] cursor-pointer"
            >
              Simpan Skenario
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ShareReportModalProps {
  open: boolean;
  onClose: () => void;
  state: SimulationState;
  metrics: ComputedFinance;
  onExportPdf: () => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
}

export const ShareReportModal: React.FC<ShareReportModalProps> = ({
  open,
  onClose,
  state,
  metrics,
  onExportPdf,
  onExportExcel,
  onExportCsv,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const summaryText = buildShareableSummaryText(state, metrics);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy via textarea
      const el = document.createElement('textarea');
      el.value = summaryText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071529]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 id="share-modal-title" className="text-base font-bold text-[#0B1F3A]">
              Ringkasan Simulasi untuk Tim &amp; Panitia
            </h2>
            <p className="text-xs text-slate-500">
              Salin ringkasan teks untuk dibagikan ke grup panitia atau unduh laporan resmi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal bagikan"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <textarea
            readOnly
            rows={13}
            value={summaryText}
            aria-label="Teks ringkasan simulasi pembiayaan"
            className="font-mono-num w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportPdf}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5 text-[#A67C22]" aria-hidden="true" />
              <span>Unduh PDF</span>
            </button>
            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>Unduh Excel</span>
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Unduh CSV</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13315C] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Tersalin ke Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
                <span>Salin Ringkasan Tim</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
