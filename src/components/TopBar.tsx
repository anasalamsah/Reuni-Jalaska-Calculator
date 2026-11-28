import React, { useState } from 'react';
import { FileDown, Menu, X } from 'lucide-react';

interface TopBarProps {
  onExportPdf: () => void;
}

const NAV_LINKS = [
  { href: '#dasbor', label: 'Ringkasan' },
  { href: '#simulasi-utama', label: 'Simulasi Dana' },
  { href: '#anggaran', label: 'Anggaran' },
  { href: '#skenario', label: 'Skenario' },
];

export const TopBar: React.FC<TopBarProps> = ({ onExportPdf }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#dasbor"
          className="text-lg font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C89B3C]"
        >
          JALASKA Keuangan
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 text-slate-600 transition-colors hover:text-[#0B1F3A] hover:underline hover:decoration-[#C89B3C] hover:decoration-2 hover:underline-offset-8 whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#13315C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
            <span>Ekspor PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-slate-700 hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
