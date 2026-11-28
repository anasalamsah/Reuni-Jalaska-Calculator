import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BudgetCategory,
  BudgetLineItem,
  FeeSimulation,
  InKindItem,
  OtherFunding,
  SavedScenario,
  ScenarioKey,
  SimulationState,
  SponsorTier,
} from './types/finance';
import {
  createInitialSimulationState,
  DEFAULT_BUDGET_CATEGORIES,
  SCENARIO_PRESETS,
} from './data/defaults';
import { computeFromSimulationState } from './utils/calculations';
import { exportToCSV, exportToExcel, exportToPDF } from './utils/exporters';
import { formatRupiah } from './utils/formatters';
import { TopBar } from './components/TopBar';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { DeficitAlertBanner } from './components/DeficitAlertBanner';
import { CashflowChart } from './components/CashflowChart';
import { BudgetEditor } from './components/BudgetEditor';
import { FundingSimulator } from './components/FundingSimulator';
import { ScenarioComparison } from './components/ScenarioComparison';
import { SaveScenarioModal, ShareReportModal } from './components/ShareReportModal';

const STORAGE_STATE_KEY = 'jalaska_reuni_sim_state_v1';
const STORAGE_SAVED_KEY = 'jalaska_reuni_saved_scenarios_v1';

function hydrateBudgetCategories(cats: BudgetCategory[]): BudgetCategory[] {
  return cats.map((cat) => {
    if (Array.isArray(cat.items)) return cat;
    const defaultMatch = DEFAULT_BUDGET_CATEGORIES.find((d) => d.id === cat.id);
    // Preserve user's custom nominal if they already modified it away from default
    if (defaultMatch && defaultMatch.nominal === cat.nominal && defaultMatch.items) {
      return { ...cat, items: defaultMatch.items.map((sub) => ({ ...sub })) };
    }
    return { ...cat, items: [] };
  });
}

function loadInitialState(): SimulationState {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return createInitialSimulationState('moderat');
    const parsed = JSON.parse(raw) as SimulationState;
    if (
      parsed &&
      Array.isArray(parsed.budgetCategories) &&
      parsed.iuran &&
      Array.isArray(parsed.sponsors) &&
      parsed.otherFunding
    ) {
      return {
        ...parsed,
        budgetCategories: hydrateBudgetCategories(parsed.budgetCategories),
        inKindItems: Array.isArray(parsed.inKindItems) ? parsed.inKindItems : [],
      };
    }
  } catch {
    // Ignore storage error and fallback to defaults
  }
  return createInitialSimulationState('moderat');
}

function loadSavedScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedScenario[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sumLineItems(items: BudgetLineItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, item.biayaPerUnit) * Math.max(0, item.jumlah), 0);
}

export default function App() {
  const [state, setState] = useState<SimulationState>(loadInitialState);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(loadSavedScenarios);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; tone: 'info' | 'warn' | 'ok' } | null>(null);

  const metrics = useMemo(() => computeFromSimulationState(state), [state]);
  const prevStatusRef = useRef(metrics.status);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedScenarios));
    } catch {
      // Ignore quota errors
    }
  }, [savedScenarios]);

  useEffect(() => {
    if (prevStatusRef.current !== 'Defisit' && metrics.status === 'Defisit') {
      showToast(
        `Perhatian: Anggaran saat ini defisit ${formatRupiah(metrics.recommendations.kekuranganTunai)}.`,
        'warn'
      );
    }
    prevStatusRef.current = metrics.status;
  }, [metrics.status, metrics.recommendations.kekuranganTunai]);

  const toastTimerRef = useRef<number | null>(null);
  function showToast(text: string, tone: 'info' | 'warn' | 'ok' = 'info') {
    setToastMsg({ text, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3600);
  }

  const handleSelectScenario = (key: ScenarioKey) => {
    const preset = SCENARIO_PRESETS[key];
    setState((prev) => ({
      ...prev,
      activeScenario: key,
      iuran: { ...preset.iuran },
      sponsors: preset.sponsors.map((s) => ({ ...s })),
      otherFunding: { ...preset.otherFunding },
    }));
    showToast(`Skenario ${preset.label} diterapkan.`, 'info');
  };

  const handleReset = () => {
    const fresh = createInitialSimulationState('moderat');
    setState(fresh);
    showToast('Simulasi berhasil dikembalikan ke pengaturan awal (Moderat).', 'info');
  };

  // Budget Category CRUD
  const handleUpdateCategory = (id: string, patch: Partial<BudgetCategory>) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleAddCategory = (cat: Omit<BudgetCategory, 'id'>) => {
    const newItem: BudgetCategory = {
      ...cat,
      id: `bud-${Date.now()}`,
      items: cat.items ?? [],
    };
    setState((prev) => ({
      ...prev,
      budgetCategories: [...prev.budgetCategories, newItem],
    }));
    showToast(`Kategori "${cat.nama}" ditambahkan ke anggaran.`, 'ok');
  };

  const handleDeleteCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.filter((c) => c.id !== id),
    }));
  };

  // Budget Line Items (per-unit) CRUD
  const handleAddLineItem = (categoryId: string, item: Omit<BudgetLineItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.map((cat) => {
        if (cat.id !== categoryId) return cat;
        const nextItems: BudgetLineItem[] = [
          ...(cat.items ?? []),
          { ...item, id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
        ];
        return {
          ...cat,
          items: nextItems,
          nominal: sumLineItems(nextItems),
        };
      }),
    }));
    showToast(`Item "${item.nama}" ditambahkan.`, 'ok');
  };

  const handleUpdateLineItem = (
    categoryId: string,
    itemId: string,
    patch: Partial<BudgetLineItem>
  ) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.map((cat) => {
        if (cat.id !== categoryId) return cat;
        const nextItems = (cat.items ?? []).map((it) => (it.id === itemId ? { ...it, ...patch } : it));
        return {
          ...cat,
          items: nextItems,
          nominal: nextItems.length > 0 ? sumLineItems(nextItems) : cat.nominal,
        };
      }),
    }));
  };

  const handleDeleteLineItem = (categoryId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.map((cat) => {
        if (cat.id !== categoryId) return cat;
        const nextItems = (cat.items ?? []).filter((it) => it.id !== itemId);
        return {
          ...cat,
          items: nextItems,
          nominal: nextItems.length > 0 ? sumLineItems(nextItems) : 0,
        };
      }),
    }));
  };

  // Fee Simulation synchronized updates
  const handleUpdateIuran = (patch: Partial<FeeSimulation>, changedField: keyof FeeSimulation) => {
    setState((prev) => {
      const next = { ...prev.iuran, ...patch };
      if (changedField === 'targetPeserta') {
        const paid = Math.min(next.pesertaSudahBayar, next.targetPeserta);
        next.pesertaSudahBayar = paid;
        next.pesertaBelumBayar = Math.max(0, next.targetPeserta - paid);
      } else if (changedField === 'pesertaSudahBayar') {
        if (next.pesertaSudahBayar > next.targetPeserta) {
          next.targetPeserta = next.pesertaSudahBayar;
          next.pesertaBelumBayar = 0;
        } else {
          next.pesertaBelumBayar = Math.max(0, next.targetPeserta - next.pesertaSudahBayar);
        }
      } else if (changedField === 'pesertaBelumBayar') {
        next.targetPeserta = next.pesertaSudahBayar + next.pesertaBelumBayar;
      }
      return {
        ...prev,
        activeScenario: 'kustom',
        iuran: next,
      };
    });
  };

  // Sponsorship update
  const handleUpdateSponsor = (id: string, patch: Partial<SponsorTier>) => {
    setState((prev) => ({
      ...prev,
      activeScenario: 'kustom',
      sponsors: prev.sponsors.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  // Other Funding & In-Kind
  const handleUpdateOtherFunding = (patch: Partial<OtherFunding>) => {
    setState((prev) => ({
      ...prev,
      activeScenario: 'kustom',
      otherFunding: { ...prev.otherFunding, ...patch },
    }));
  };

  const handleAddInKind = (item: Omit<InKindItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      inKindItems: [...prev.inKindItems, { ...item, id: `ink-${Date.now()}` }],
    }));
    showToast(`Dukungan in-kind "${item.nama}" dicatat terpisah.`, 'ok');
  };

  const handleUpdateInKind = (id: string, patch: Partial<InKindItem>) => {
    setState((prev) => ({
      ...prev,
      inKindItems: prev.inKindItems.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
  };

  const handleDeleteInKind = (id: string) => {
    setState((prev) => ({
      ...prev,
      inKindItems: prev.inKindItems.filter((i) => i.id !== id),
    }));
  };

  // Save & Load Custom Scenarios
  const handleSaveScenario = (name: string) => {
    const snapshot: SavedScenario = {
      id: `sav-${Date.now()}`,
      nama: name,
      createdAt: new Date().toISOString(),
      state: JSON.parse(JSON.stringify(state)) as SimulationState,
    };
    setSavedScenarios((prev) => [snapshot, ...prev]);
    showToast(`Skenario "${name}" berhasil disimpan.`, 'ok');
  };

  const handleLoadSaved = (saved: SavedScenario) => {
    const loaded = JSON.parse(JSON.stringify(saved.state)) as SimulationState;
    setState({
      ...loaded,
      budgetCategories: hydrateBudgetCategories(loaded.budgetCategories),
    });
    showToast(`Skenario "${saved.nama}" dimuat ke simulator.`, 'info');
  };

  const handleDeleteSaved = (id: string) => {
    setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
    showToast('Skenario tersimpan dihapus.', 'info');
  };

  // Exports
  const handleExportPdf = () => {
    exportToPDF(state, metrics);
    showToast('Laporan PDF berhasil diunduh.', 'ok');
  };

  const handleExportExcel = () => {
    exportToExcel(state, metrics);
    showToast('Workbook Excel (.xlsx) berhasil diunduh.', 'ok');
  };

  const handleExportCsv = () => {
    exportToCSV(state, metrics);
    showToast('Berkas CSV berhasil diunduh.', 'ok');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar onExportPdf={handleExportPdf} />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <ExecutiveDashboard
          state={state}
          metrics={metrics}
          onSelectScenario={handleSelectScenario}
          onReset={handleReset}
          onOpenSaveModal={() => setSaveModalOpen(true)}
          onOpenShareModal={() => setShareModalOpen(true)}
          onExportExcel={handleExportExcel}
          onExportCsv={handleExportCsv}
        />

        <DeficitAlertBanner
          metrics={metrics}
          iuran={state.iuran}
          onApplyRecommendedFee={(newFee) => {
            handleUpdateIuran({ nominalIuran: newFee }, 'nominalIuran');
            showToast(`Nominal iuran disimulasikan menjadi ${formatRupiah(newFee)}/peserta.`, 'info');
          }}
        />

        <section
          id="simulasi-utama"
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 scroll-mt-20"
        >
          <div className="lg:col-span-7">
            <FundingSimulator
              iuran={state.iuran}
              sponsors={state.sponsors}
              otherFunding={state.otherFunding}
              inKindItems={state.inKindItems}
              metrics={metrics}
              onUpdateIuran={handleUpdateIuran}
              onUpdateSponsor={handleUpdateSponsor}
              onUpdateOtherFunding={handleUpdateOtherFunding}
              onAddInKind={handleAddInKind}
              onUpdateInKind={handleUpdateInKind}
              onDeleteInKind={handleDeleteInKind}
            />
          </div>

          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <CashflowChart metrics={metrics} />
          </div>
        </section>

        <BudgetEditor
          categories={state.budgetCategories}
          totalPengeluaran={metrics.totalPengeluaran}
          targetPeserta={state.iuran.targetPeserta}
          onUpdateCategory={handleUpdateCategory}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onAddLineItem={handleAddLineItem}
          onUpdateLineItem={handleUpdateLineItem}
          onDeleteLineItem={handleDeleteLineItem}
        />

        <ScenarioComparison
          activeScenario={state.activeScenario}
          budgetCategories={state.budgetCategories}
          inKindItems={state.inKindItems}
          savedScenarios={savedScenarios}
          onApplyPreset={handleSelectScenario}
          onLoadSaved={handleLoadSaved}
          onDeleteSaved={handleDeleteSaved}
          onOpenSaveModal={() => setSaveModalOpen(true)}
        />
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">
            Divisi Keuangan Reuni Akbar JALASKA · SUPM N Kotaagung Angkatan 1–19
          </p>
          <p>
            Rumus Tunai: Iuran Terkumpul + Sponsorship + Donasi · Dukungan in-kind dicatat terpisah.
          </p>
        </div>
      </footer>

      <SaveScenarioModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSaveScenario}
      />

      <ShareReportModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        state={state}
        metrics={metrics}
        onExportPdf={handleExportPdf}
        onExportExcel={handleExportExcel}
        onExportCsv={handleExportCsv}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-4 z-50 max-w-sm rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toastMsg.tone === 'warn'
              ? 'border-red-300 bg-red-50 text-red-900'
              : toastMsg.tone === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-[#0B1F3A]/20 bg-[#0B1F3A] text-white'
          }`}
        >
          {toastMsg.text}
        </div>
      )}
    </div>
  );
}
