import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BookOpenCheck,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileImage,
  FileText,
  History,
  Home,
  Info,
  ListChecks,
  MapPin,
  Package,
  PackageCheck,
  Plus,
  QrCode,
  Route,
  ScanLine,
  Search,
  Send,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './components/ui/select';
import {
  AddItemDialog,
  ExportTraceDialog,
  itemLabel,
  PhotoConfirmDialog,
  PreviewInfoDialog,
  QuickLogDialog,
  type DraftLine,
  type EntryLine,
} from './components/WarehouseModals';
import { LabelPreviewModal } from './components/LabelPreviewModal';
import { MasterDataScreen } from './components/MasterDataScreen';
import { PublicTraceReport } from './components/PublicTraceReport';
import {
  ITEM_CATEGORIES,
  startingCompany,
  startingCustomers,
  startingDispatches,
  startingEvidence,
  startingItems,
  startingMovements,
  startingSuppliers,
  SUPPLIER_DIRECTORY,
  WAREHOUSE_COORDS,
  WAREHOUSE_NAME,
  type CompanyProfile,
  type CycleCountSubmission,
  type DispatchOrder,
  type EvidenceRecord,
  type InventoryItem,
  type LabelStatus,
  type Movement,
  type PartnerRecord,
} from './data/seed';
import {
  LANGUAGE_LOCALE,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type Language,
  type Translations,
} from './lib/i18n';
import { readCompressedImage } from './lib/image-resize';
import {
  downloadCsv,
  validateStockMovement,
  type MovementDirection,
} from './lib/inventory-rules';
import { decodePortableDispatch, generateTraceCode } from './lib/trace-code';

type Screen = 'home' | 'photo' | 'ledger' | 'count' | 'trace' | 'master';

const STORAGE_KEY = 'fieldstock_preview_state_v1';
const LANG_STORAGE_KEY = 'fieldstock_language_v1';

type PersistedState = {
  items: InventoryItem[];
  movements: Movement[];
  evidence: EvidenceRecord[];
  submissions: CycleCountSubmission[];
  dispatches: DispatchOrder[];
  company: CompanyProfile;
  suppliers: PartnerRecord[];
  customers: PartnerRecord[];
};

function loadLanguage(): Language {
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'en' || raw === 'vi' || raw === 'ne') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        items: startingItems,
        movements: startingMovements,
        evidence: startingEvidence,
        submissions: [],
        dispatches: startingDispatches,
        company: startingCompany,
        suppliers: startingSuppliers,
        customers: startingCustomers,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const normalizedMovements: Movement[] = Array.isArray(parsed.movements)
      ? parsed.movements.map((m) => ({
          ...m,
          counterparty:
            typeof m.counterparty === 'string' && m.counterparty.trim()
              ? m.counterparty
              : m.direction === 'in'
              ? 'Birgunj distribution yard'
              : 'Internal dispatch counter',
        }))
      : startingMovements;
    return {
      items: Array.isArray(parsed.items) && parsed.items.length ? parsed.items : startingItems,
      movements: normalizedMovements,
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence : startingEvidence,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      dispatches:
        Array.isArray(parsed.dispatches) && parsed.dispatches.length
          ? parsed.dispatches
          : startingDispatches,
      company: parsed.company && parsed.company.name ? parsed.company : startingCompany,
      suppliers:
        Array.isArray(parsed.suppliers) && parsed.suppliers.length
          ? parsed.suppliers
          : startingSuppliers,
      customers:
        Array.isArray(parsed.customers) && parsed.customers.length
          ? parsed.customers
          : startingCustomers,
    };
  } catch {
    return {
      items: startingItems,
      movements: startingMovements,
      evidence: startingEvidence,
      submissions: [],
      dispatches: startingDispatches,
      company: startingCompany,
      suppliers: startingSuppliers,
      customers: startingCustomers,
    };
  }
}

function readTraceQueryParam() {
  try {
    return new URLSearchParams(window.location.search).get('d')?.trim() ?? '';
  } catch {
    return '';
  }
}

function currentTimeLabel() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(new Date())
    .toLowerCase();
}

function todayHeaderLabel(lang: Language) {
  try {
    return new Intl.DateTimeFormat(LANGUAGE_LOCALE[lang], {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  }
}

function nextRef(direction: MovementDirection, existingCount: number) {
  const num = 1043 + existingCount;
  return `${direction === 'in' ? 'IN' : 'OUT'}-${num}`;
}

export default function App() {
  const initial = useMemo(() => loadState(), []);

  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const t = TRANSLATIONS[lang];

  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [items, setItems] = useState<InventoryItem[]>(initial.items);
  const [movements, setMovements] = useState<Movement[]>(initial.movements);
  const [evidence, setEvidence] = useState<EvidenceRecord[]>(initial.evidence);
  const [submissions, setSubmissions] = useState<CycleCountSubmission[]>(initial.submissions);
  const [dispatches, setDispatches] = useState<DispatchOrder[]>(initial.dispatches);
  const [company, setCompany] = useState<CompanyProfile>(initial.company);
  const [suppliers, setSuppliers] = useState<PartnerRecord[]>(initial.suppliers);
  const [customers, setCustomers] = useState<PartnerRecord[]>(initial.customers);

  const [activePublicCode, setActivePublicCode] = useState<string>(() => readTraceQueryParam());
  const [labelModalDispatchId, setLabelModalDispatchId] = useState<string | null>(null);
  const [labelModalOpen, setLabelModalOpen] = useState(false);

  const [quickOpen, setQuickOpen] = useState(false);
  const [quickDirection, setQuickDirection] = useState<MovementDirection>('in');
  const [quickLines, setQuickLines] = useState<EntryLine[]>([]);
  const [quickNote, setQuickNote] = useState('');
  const [quickCounterparty, setQuickCounterparty] = useState('');
  const [quickPartyLocation, setQuickPartyLocation] = useState('');
  const [quickBatchCode, setQuickBatchCode] = useState('');
  const [quickOriginName, setQuickOriginName] = useState('');
  const [quickPhotoName, setQuickPhotoName] = useState('');
  const [quickPhotoUrl, setQuickPhotoUrl] = useState<string | undefined>(undefined);
  const [quickNotice, setQuickNotice] = useState('');

  const [addItemOpen, setAddItemOpen] = useState(false);
  const [addItemError, setAddItemError] = useState('');
  const [addItemForm, setAddItemForm] = useState<{
    sku: string;
    name: string;
    category: string;
    location: string;
    unit: string;
    stock: string;
    reorder: string;
    imageUrl?: string;
  }>({
    sku: '',
    name: '',
    category: ITEM_CATEGORIES[0] as string,
    location: '',
    unit: 'pieces',
    stock: '0',
    reorder: '10',
    imageUrl: undefined,
  });

  const [previewInfoOpen, setPreviewInfoOpen] = useState(false);
  const [topSearch, setTopSearch] = useState('');
  const [ledgerQuery, setLedgerQuery] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'low'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedItemId, setSelectedItemId] = useState(
    initial.items[1]?.id ?? initial.items[0]?.id ?? '',
  );

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState('');
  const [photoNotice, setPhotoNotice] = useState('');
  const [photoConfirmOpen, setPhotoConfirmOpen] = useState(false);
  const [evidenceOnly, setEvidenceOnly] = useState(false);
  const [photoLines, setPhotoLines] = useState<DraftLine[]>([
    { id: 'ocr-1', itemId: 'gloves', quantity: '6', confidence: 92 },
    { id: 'ocr-2', itemId: 'tape', quantity: '4', confidence: 64 },
  ]);
  const [photoSupplier, setPhotoSupplier] = useState('Birgunj distribution yard');
  const [photoBatchCode, setPhotoBatchCode] = useState('TV2-0828');

  const [cycleScope, setCycleScope] = useState<'focus' | 'low' | 'all'>('focus');
  const [cycleCounts, setCycleCounts] = useState<Record<string, string>>({
    gloves: '12',
    driver: '8',
    tape: '144',
    valve: '11',
  });
  const [cycleReasons, setCycleReasons] = useState<Record<string, string>>({});
  const [countNotice, setCountNotice] = useState('');

  const [traceItemId, setTraceItemId] = useState('driver');
  const [traceBatchFilter, setTraceBatchFilter] = useState('all');
  const [coordinatesVisible, setCoordinatesVisible] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [copyNotice, setCopyNotice] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  const navItems: { key: Screen; label: string; shortLabel: string; icon: typeof Home }[] = useMemo(
    () => [
      { key: 'home', label: t.navHome, shortLabel: t.navHomeShort, icon: Home },
      { key: 'photo', label: t.navPhoto, shortLabel: t.navPhotoShort, icon: BookOpenCheck },
      { key: 'ledger', label: t.navLedger, shortLabel: t.navLedgerShort, icon: Package },
      { key: 'count', label: t.navCount, shortLabel: t.navCountShort, icon: ListChecks },
      { key: 'trace', label: t.navTrace, shortLabel: t.navTraceShort, icon: Route },
      { key: 'master', label: t.navMaster, shortLabel: t.navMasterShort, icon: Database },
    ],
    [t],
  );

  const activeSuppliers = useMemo(() => suppliers.filter((s) => s.active), [suppliers]);
  const activeCustomers = useMemo(() => customers.filter((c) => c.active), [customers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        items,
        movements,
        evidence,
        submissions,
        dispatches,
        company,
        suppliers,
        customers,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in restricted preview browsers
    }
  }, [items, movements, evidence, submissions, dispatches, company, suppliers, customers]);

  useEffect(() => {
    const handlePopState = () => {
      setActivePublicCode(readTraceQueryParam());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key !== '/') return;
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isTyping) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const lowStockItems = useMemo(
    () => items.filter((item) => item.stock <= item.reorder),
    [items],
  );

  const selectedItem = items.find((item) => item.id === selectedItemId) ?? items[0];
  const traceItem = items.find((item) => item.id === traceItemId) ?? items[0];

  const todayInCount = movements.filter(
    (m) => m.dateLabel === 'Today' && m.direction === 'in',
  ).length;
  const todayOutCount = movements.filter(
    (m) => m.dateLabel === 'Today' && m.direction === 'out',
  ).length;
  const pendingApprovals = submissions.filter((s) => s.status === 'pending');

  const quickIssue = useMemo(() => {
    const stagedBalances = new Map<string, number>();
    for (const line of quickLines) {
      const item = items.find((candidate) => candidate.id === line.itemId);
      if (!item) return { lineId: line.id, message: 'Choose an item before posting.' };
      const available = stagedBalances.get(item.id) ?? item.stock;
      const validation = validateStockMovement(quickDirection, available, Number(line.quantity));
      if (!validation.ok) return { lineId: line.id, message: validation.message };
      stagedBalances.set(item.id, validation.resultingBalance);
    }
    return null;
  }, [items, quickDirection, quickLines]);

  const photoIssue = photoLines.find((line) => {
    const item = items.find((candidate) => candidate.id === line.itemId);
    return !item || !validateStockMovement('in', item.stock, Number(line.quantity)).ok;
  });

  const filteredItems = useMemo(() => {
    const q = ledgerQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesText =
        !q ||
        `${item.name} ${item.sku} ${item.category} ${item.location}`.toLowerCase().includes(q);
      const matchesStock = ledgerFilter === 'all' || item.stock <= item.reorder;
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchesText && matchesStock && matchesCategory;
    });
  }, [items, ledgerQuery, ledgerFilter, categoryFilter]);

  const pinnedItems = useMemo(() => {
    const pinned = items.filter((item) => item.pinned);
    return pinned.length >= 3 ? pinned.slice(0, 4) : items.slice(0, 4);
  }, [items]);

  const countSheetItems = useMemo(() => {
    if (cycleScope === 'low') return lowStockItems;
    if (cycleScope === 'all') return items;
    const focusIds = ['gloves', 'driver', 'tape', 'valve'];
    return items.filter((item) => focusIds.includes(item.id));
  }, [cycleScope, items, lowStockItems]);

  const selectedItemMovements = useMemo(
    () => movements.filter((movement) => movement.itemId === selectedItem?.id),
    [movements, selectedItem],
  );

  const traceItemMovements = useMemo(
    () => movements.filter((movement) => movement.itemId === traceItem?.id),
    [movements, traceItem],
  );

  const traceAvailableBatches = useMemo(() => {
    const set = new Set<string>();
    if (traceItem?.batchCode) set.add(traceItem.batchCode);
    for (const m of traceItemMovements) {
      if (m.batchCode) set.add(m.batchCode);
    }
    return Array.from(set);
  }, [traceItem, traceItemMovements]);

  const filteredTraceMovements = useMemo(() => {
    if (traceBatchFilter === 'all') return traceItemMovements;
    return traceItemMovements.filter((m) => m.batchCode === traceBatchFilter);
  }, [traceItemMovements, traceBatchFilter]);

  const traceIncoming = useMemo(
    () => filteredTraceMovements.filter((m) => m.direction === 'in'),
    [filteredTraceMovements],
  );

  const traceOutgoing = useMemo(
    () => filteredTraceMovements.filter((m) => m.direction === 'out'),
    [filteredTraceMovements],
  );

  const allKnownBatches = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.batchCode) set.add(item.batchCode);
    }
    for (const m of movements) {
      if (m.batchCode) set.add(m.batchCode);
    }
    return Array.from(set);
  }, [items, movements]);

  function openPublicReportByCode(code: string) {
    const clean = code.trim();
    if (!clean) return;
    try {
      window.history.pushState({}, '', `${window.location.pathname}?d=${encodeURIComponent(clean)}`);
    } catch {
      // Ignore history restrictions
    }
    setActivePublicCode(clean);
  }

  function openPublicReport(dispatch: DispatchOrder) {
    openPublicReportByCode(dispatch.traceCode);
  }

  function closePublicReport() {
    try {
      window.history.pushState({}, '', window.location.pathname);
    } catch {
      // Ignore history restrictions
    }
    setActivePublicCode('');
  }

  function openLabelModal(dispatchId: string) {
    setLabelModalDispatchId(dispatchId);
    setLabelModalOpen(true);
  }

  function updateDispatchLabelStatus(dispatchId: string, status: LabelStatus) {
    setDispatches((current) =>
      current.map((d) => (d.id === dispatchId ? { ...d, labelStatus: status } : d)),
    );
  }

  function cycleLabelStatus(dispatch: DispatchOrder) {
    const next: LabelStatus =
      dispatch.labelStatus === 'pending'
        ? 'printed'
        : dispatch.labelStatus === 'printed'
        ? 'attached'
        : 'pending';
    updateDispatchLabelStatus(dispatch.id, next);
  }

  function handleQuickCounterpartyChange(value: string) {
    setQuickCounterparty(value);
    const q = value.trim().toLowerCase();
    if (quickDirection === 'out') {
      const preset = activeCustomers.find((c) => c.name.toLowerCase() === q);
      if (preset && !quickPartyLocation.trim()) {
        setQuickPartyLocation(preset.siteDetail);
      }
    } else {
      const preset = activeSuppliers.find((s) => s.name.toLowerCase() === q);
      if (preset && !quickPartyLocation.trim()) {
        setQuickPartyLocation(preset.siteDetail);
      }
    }
  }

  function handleQuickOriginNameChange(value: string) {
    setQuickOriginName(value);
  }

  function saveSupplier(record: PartnerRecord, isNew: boolean) {
    setSuppliers((current) =>
      isNew
        ? [record, ...current]
        : current.map((entry) => (entry.id === record.id ? record : entry)),
    );
  }

  function toggleSupplierActive(id: string) {
    setSuppliers((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, active: !entry.active } : entry)),
    );
  }

  function saveCustomer(record: PartnerRecord, isNew: boolean) {
    setCustomers((current) =>
      isNew
        ? [record, ...current]
        : current.map((entry) => (entry.id === record.id ? record : entry)),
    );
  }

  function toggleCustomerActive(id: string) {
    setCustomers((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, active: !entry.active } : entry)),
    );
  }

  function updateItemImage(itemId: string, imageUrl: string | undefined) {
    setItems((current) =>
      current.map((item) => (item.id === itemId ? { ...item, imageUrl } : item)),
    );
  }

  function openQuick(direction: MovementDirection, itemId?: string) {
    const targetItem = items.find((c) => c.id === itemId) ?? items[0];
    setQuickDirection(direction);
    setQuickLines([
      { id: `line-${Date.now()}`, itemId: targetItem?.id ?? '', quantity: '1' },
    ]);
    setQuickCounterparty('');
    setQuickPartyLocation('');
    setQuickBatchCode(targetItem?.batchCode ?? '');
    if (direction === 'out' && targetItem?.originLocation) {
      setQuickOriginName(targetItem.originLocation);
    } else {
      setQuickOriginName('');
    }
    setQuickNote('');
    setQuickPhotoName('');
    setQuickPhotoUrl(undefined);
    setQuickOpen(true);
  }

  function changeQuickLine(lineId: string, patch: Partial<EntryLine>) {
    setQuickLines((current) =>
      current.map((line) => (line.id === lineId ? { ...line, ...patch } : line)),
    );
  }

  function postQuickEntry() {
    if (quickIssue || quickLines.length === 0 || !quickCounterparty.trim()) return;
    const time = currentTimeLabel();
    const refBase = nextRef(quickDirection, movements.length);
    const party = quickCounterparty.trim();
    const partyLoc = quickPartyLocation.trim() || undefined;
    const batch = quickBatchCode.trim() || undefined;

    let createdDispatch: DispatchOrder | null = null;
    let traceCode: string | undefined;

    if (quickDirection === 'out') {
      traceCode = generateTraceCode(dispatches.map((d) => d.traceCode));
      const customerRecord = customers.find(
        (c) => c.name.toLowerCase() === party.toLowerCase(),
      );
      const originTrimmed = quickOriginName.trim();
      const supplierRecord = originTrimmed
        ? suppliers.find((s) => s.name.toLowerCase() === originTrimmed.toLowerCase())
        : undefined;

      const originPoint = originTrimmed
        ? {
            label: originTrimmed,
            siteDetail: supplierRecord?.siteDetail,
            address: supplierRecord?.address,
            contact: supplierRecord?.contact,
            lat: supplierRecord?.lat ?? 27.0104,
            lng: supplierRecord?.lng ?? 84.8772,
            imageUrl: supplierRecord?.imageUrl,
          }
        : undefined;

      createdDispatch = {
        id: `dsp-${Date.now()}`,
        traceCode,
        reference: refBase,
        createdAt: new Date().toISOString(),
        dateLabel: 'Today',
        time,
        actor: t.morningShift,
        labelStatus: 'pending',
        origin: originPoint,
        warehouse: {
          label: company.name,
          siteDetail: company.siteDetail,
          address: company.address,
          contact: company.phone,
          lat: company.lat,
          lng: company.lng,
          imageUrl: company.imageUrl,
        },
        customer: {
          label: party,
          siteDetail: partyLoc ?? customerRecord?.siteDetail,
          address: customerRecord?.address,
          contact: customerRecord?.contact,
          lat: customerRecord?.lat ?? 27.7,
          lng: customerRecord?.lng ?? 83.448,
          imageUrl: customerRecord?.imageUrl,
        },
        lines: quickLines.flatMap((line) => {
          const item = items.find((candidate) => candidate.id === line.itemId);
          if (!item) return [];
          return [
            {
              itemId: item.id,
              sku: item.sku,
              name: item.name,
              unit: item.unit,
              quantity: Number(line.quantity),
              batchCode: batch ?? item.batchCode,
              location: item.location,
              imageUrl: item.imageUrl,
            },
          ];
        }),
        evidencePhotoName: quickPhotoName || undefined,
        evidencePhotoUrl: quickPhotoUrl,
        note: quickNote.trim() || undefined,
      };
      setDispatches((current) => [createdDispatch!, ...current]);
    }

    setItems((current) =>
      current.map((item) => {
        const total = quickLines
          .filter((line) => line.itemId === item.id)
          .reduce((sum, line) => sum + Number(line.quantity), 0);
        if (total === 0) return item;
        return {
          ...item,
          stock: item.stock + (quickDirection === 'in' ? total : -total),
          batchCode: batch ?? item.batchCode,
          originLocation:
            quickDirection === 'in'
              ? party
              : quickOriginName.trim() || item.originLocation,
          customerLocation: quickDirection === 'out' ? party : item.customerLocation,
          lastChecked: `Today · ${time}`,
        };
      }),
    );

    const nextMovements: Movement[] = quickLines.flatMap((line, index) => {
      const item = items.find((candidate) => candidate.id === line.itemId);
      if (!item) return [];
      return [
        {
          id: `mv-${Date.now()}-${index}`,
          itemId: item.id,
          direction: quickDirection,
          quantity: Number(line.quantity),
          time,
          dateLabel: 'Today',
          location: item.location,
          actor: t.morningShift,
          source: quickPhotoName ? 'Photo' : t.navHome,
          reference: index === 0 ? refBase : `${refBase}-${index + 1}`,
          counterparty: party,
          partyLocation: partyLoc,
          batchCode: batch ?? item.batchCode,
          dispatchTraceCode: traceCode,
          note: quickNote.trim() || undefined,
        },
      ];
    });

    setMovements((current) => [...nextMovements, ...current]);
    setQuickNotice(
      `${quickDirection === 'in' ? t.stockIn : t.stockOut} (${refBase}) · ${
        quickDirection === 'in' ? t.fromPrefix : t.toPrefix
      } ${party}${batch ? ` · ${batch}` : ''}${traceCode ? ` · QR ${traceCode}` : ''}`,
    );
    setQuickOpen(false);
    if (createdDispatch) {
      setLabelModalDispatchId(createdDispatch.id);
      setLabelModalOpen(true);
    }
  }

  function handleCreateItem(payload: {
    sku: string;
    name: string;
    category: string;
    location: string;
    unit: string;
    stock: number;
    reorder: number;
    imageUrl?: string;
  }) {
    const id = `sku-${Date.now()}`;
    const time = currentTimeLabel();
    const newItem: InventoryItem = {
      id,
      ...payload,
      batchCode: `TV2-${payload.sku.slice(-4)}`,
      originLocation: 'Regional supplier yard',
      originCoordinates: '27.0104° N · 84.8772° E',
      customerLocation: 'Assigned project site',
      customerCoordinates: '27.6588° N · 85.3247° E',
      lastChecked: `Today · ${time}`,
    };

    setItems((current) => [newItem, ...current]);
    if (payload.stock > 0) {
      setMovements((current) => [
        {
          id: `mv-open-${Date.now()}`,
          itemId: id,
          direction: 'in',
          quantity: payload.stock,
          time,
          dateLabel: 'Today',
          location: payload.location,
          actor: t.morningShift,
          source: 'Opening',
          reference: nextRef('in', current.length),
          counterparty: 'Opening warehouse count',
          batchCode: newItem.batchCode,
          note: 'Initial SKU registration',
        },
        ...current,
      ]);
    }

    setSelectedItemId(id);
    setAddItemOpen(false);
    setAddItemForm({
      sku: '',
      name: '',
      category: ITEM_CATEGORIES[0],
      location: '',
      unit: 'pieces',
      stock: '0',
      reorder: '10',
      imageUrl: undefined,
    });
    setQuickNotice(`${newItem.name} (${newItem.sku})`);
    setActiveScreen('ledger');
  }

  function changeDraftLine(lineId: string, patch: Partial<DraftLine>) {
    setPhotoLines((current) =>
      current.map((line) => (line.id === lineId ? { ...line, ...patch } : line)),
    );
  }

  function postPhotoDraft() {
    if (photoIssue || evidenceOnly) return;
    const time = currentTimeLabel();
    const ref = nextRef('in', movements.length);

    setItems((current) =>
      current.map((item) => {
        const total = photoLines
          .filter((line) => line.itemId === item.id)
          .reduce((sum, line) => sum + Number(line.quantity), 0);
        return total === 0
          ? item
          : { ...item, stock: item.stock + total, lastChecked: `Today · ${time}` };
      }),
    );

    const nextMovements: Movement[] = photoLines.flatMap((line, index) => {
      const item = items.find((candidate) => candidate.id === line.itemId);
      if (!item) return [];
      return [
        {
          id: `photo-${Date.now()}-${index}`,
          itemId: item.id,
          direction: 'in',
          quantity: Number(line.quantity),
          time,
          dateLabel: 'Today',
          location: item.location,
          actor: t.morningShift,
          source: t.navPhoto,
          reference: index === 0 ? ref : `${ref}-${index + 1}`,
          counterparty: photoSupplier.trim() || 'Supplier',
          batchCode: photoBatchCode.trim() || item.batchCode,
          note: photoFileName ? `${photoFileName}` : 'Store Book page 28',
        },
      ];
    });

    setMovements((current) => [...nextMovements, ...current]);
    setEvidence((current) => [
      {
        id: `ev-${Date.now()}`,
        title: photoFileName || 'Store book · page 28',
        recordedAt: `Today, ${time}`,
        linesCount: photoLines.length,
        status: 'posted',
        previewUrl: photoPreview ?? undefined,
        note: `${t.fromPrefix} ${photoSupplier.trim() || 'Supplier'} · ${photoLines.length}`,
      },
      ...current,
    ]);
    setPhotoConfirmOpen(false);
    setPhotoNotice(`${t.posted}: ${photoLines.length} · ${photoSupplier.trim() || 'Supplier'}`);
    setEvidenceOnly(false);
  }

  function keepEvidenceOnly() {
    const time = currentTimeLabel();
    setEvidenceOnly(true);
    setEvidence((current) => [
      {
        id: `ev-${Date.now()}`,
        title: photoFileName || 'Store book · page 28',
        recordedAt: `Today, ${time}`,
        linesCount: photoLines.length,
        status: 'evidence-only',
        previewUrl: photoPreview ?? undefined,
        note: t.evidenceOnly,
      },
      ...current,
    ]);
    setPhotoNotice(t.evidenceSavedMsg);
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>, destination: 'quick' | 'logbook') {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (destination === 'quick') {
          setQuickPhotoUrl(reader.result);
        } else {
          setPhotoPreview(reader.result);
        }
      }
    };
    reader.readAsDataURL(file);
    if (destination === 'quick') {
      setQuickPhotoName(file.name);
    } else {
      setPhotoFileName(file.name);
      setPhotoNotice(`${file.name} · ${t.awaitingReview}`);
      setEvidenceOnly(false);
    }
    event.target.value = '';
  }

  function submitCycleCount() {
    const entries = countSheetItems.map((item) => {
      const raw = cycleCounts[item.id];
      const countedQty =
        raw !== undefined && raw !== '' && Number.isFinite(Number(raw))
          ? Math.max(0, Math.round(Number(raw)))
          : item.stock;
      const variance = countedQty - item.stock;
      const defaultReason =
        variance === 0
          ? t.reasonMatches
          : variance < 0
          ? t.reasonDiffers
          : t.reasonUnlogged;
      return {
        itemId: item.id,
        systemQty: item.stock,
        countedQty,
        variance,
        reason: cycleReasons[item.id] ?? defaultReason,
      };
    });

    const hasVariance = entries.some((entry) => entry.variance !== 0);
    const submission: CycleCountSubmission = {
      id: `cnt-${Date.now()}`,
      submittedAt: `Today, ${currentTimeLabel()}`,
      actor: t.morningShift,
      status: hasVariance ? 'pending' : 'approved',
      entries,
    };

    setSubmissions((current) => [submission, ...current]);
    setCountNotice(hasVariance ? t.needsApproval : t.matched);
  }

  function approveSubmission(submissionId: string) {
    const sub = submissions.find((s) => s.id === submissionId);
    if (!sub || sub.status === 'approved') return;
    const time = currentTimeLabel();
    const varianceEntries = sub.entries.filter((e) => e.variance !== 0);

    setItems((current) =>
      current.map((item) => {
        const entry = varianceEntries.find((e) => e.itemId === item.id);
        if (!entry) return item;
        return { ...item, stock: entry.countedQty, lastChecked: `Today · ${time}` };
      }),
    );

    const adjustments: Movement[] = varianceEntries.flatMap((entry, idx) => {
      const item = items.find((i) => i.id === entry.itemId);
      if (!item) return [];
      const direction: MovementDirection = entry.variance > 0 ? 'in' : 'out';
      return [
        {
          id: `adj-${Date.now()}-${idx}`,
          itemId: item.id,
          direction,
          quantity: Math.abs(entry.variance),
          time,
          dateLabel: 'Today',
          location: item.location,
          actor: 'Supervisor',
          source: t.navCount,
          reference: `ADJ-${100 + submissions.length + idx}`,
          counterparty: t.navCount,
          batchCode: item.batchCode,
          note: `${entry.reason} (${entry.systemQty} → ${entry.countedQty})`,
        },
      ];
    });

    if (adjustments.length) {
      setMovements((current) => [...adjustments, ...current]);
    }

    setSubmissions((current) =>
      current.map((s) => (s.id === submissionId ? { ...s, status: 'approved' } : s)),
    );
    setCountNotice(`${t.approved}: ${adjustments.length}`);
  }

  function dismissSubmission(submissionId: string) {
    setSubmissions((current) => current.filter((s) => s.id !== submissionId));
    setCountNotice(t.cancel);
  }

  function exportLedgerCsv() {
    downloadCsv(
      'fieldstock-inventory-ledger.csv',
      ['SKU', 'Item', 'Category', 'Location', 'On Hand', 'Unit', 'Reorder Point', 'Status'],
      filteredItems.map((item) => [
        item.sku,
        item.name,
        item.category,
        item.location,
        item.stock,
        item.unit,
        item.reorder,
        item.stock <= item.reorder ? t.lowStock : t.inStock,
      ]),
    );
  }

  function exportTraceCsv() {
    if (!traceItem) return;
    downloadCsv(
      `fieldstock-trace-${traceItem.sku.toLowerCase()}.csv`,
      [
        'Reference',
        'Direction',
        'SKU',
        'Item',
        'Batch',
        'Quantity',
        'Unit',
        'From / To Party',
        'Site / Gate',
        'Warehouse Location',
        'Date',
        'Time',
        'Actor',
        'Source',
      ],
      filteredTraceMovements.map((m) => [
        m.reference,
        m.direction === 'in' ? 'Stock IN (Received)' : 'Stock OUT (Transferred)',
        traceItem.sku,
        traceItem.name,
        m.batchCode ?? traceItem.batchCode ?? '',
        m.direction === 'in' ? `+${m.quantity}` : `-${m.quantity}`,
        traceItem.unit,
        m.counterparty,
        m.partyLocation ?? '',
        m.location,
        m.dateLabel,
        m.time,
        m.actor,
        m.source,
      ]),
    );
  }

  async function copyRouteSummary() {
    if (!traceItem) return;
    const sources =
      Array.from(new Set(traceIncoming.map((m) => m.counterparty))).join(', ') || '—';
    const recipients =
      Array.from(new Set(traceOutgoing.map((m) => m.counterparty))).join(', ') || '—';
    const summary = `${traceItem.sku} ${traceItem.name}${
      traceBatchFilter !== 'all' ? ` [${traceBatchFilter}]` : ''
    } | ${t.fromPrefix}: ${sources} → ${WAREHOUSE_NAME} → ${t.toPrefix}: ${recipients}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopyNotice('Copied');
    } catch {
      setCopyNotice('Use Download CSV');
    }
  }

  function resetSampleData() {
    window.localStorage.removeItem(STORAGE_KEY);
    setItems(startingItems);
    setMovements(startingMovements);
    setEvidence(startingEvidence);
    setSubmissions([]);
    setDispatches(startingDispatches);
    setCompany(startingCompany);
    setSuppliers(startingSuppliers);
    setCustomers(startingCustomers);
    setLabelModalOpen(false);
    setLabelModalDispatchId(null);
    setSelectedItemId('gloves');
    setTraceItemId('driver');
    setTraceBatchFilter('all');
    setPhotoPreview(null);
    setPhotoFileName('');
    setEvidenceOnly(false);
    setPhotoNotice('');
    setCountNotice('');
    setQuickNotice(t.resetSampleData);
    setPreviewInfoOpen(false);
  }

  const labelModalDispatch = labelModalDispatchId
    ? dispatches.find((d) => d.id === labelModalDispatchId) ?? null
    : null;

  if (activePublicCode) {
    const matchedDispatch =
      dispatches.find((d) => d.traceCode === activePublicCode) ??
      decodePortableDispatch(window.location.hash);
    return (
      <PublicTraceReport
        t={t}
        lang={lang}
        onLanguageChange={setLang}
        traceCode={activePublicCode}
        dispatch={matchedDispatch}
        company={company}
        suppliers={suppliers}
        customers={customers}
        items={items}
        onBackToApp={closePublicReport}
      />
    );
  }

  return (
    <div className="fs-shell">
      <aside className="fs-sidebar" aria-label="Main navigation">
        <div className="fs-brand">
          <div className="fs-brand-mark" aria-hidden="true">
            <PackageCheck size={20} strokeWidth={2.2} />
          </div>
          <span className="fs-brand-name">Fieldstock</span>
        </div>

        <div className="fs-location-card">
          <MapPin size={15} className="fs-location-icon" />
          <div className="fs-location-copy">
            <strong>{WAREHOUSE_NAME}</strong>
            <span>{t.warehouseRoom} · 1,000+ SKUs</span>
          </div>
        </div>

        <div className="fs-nav-heading">{t.workspace}</div>
        <nav className="fs-side-nav">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`fs-nav-btn${activeScreen === key ? ' is-active' : ''}`}
              aria-current={activeScreen === key ? 'page' : undefined}
              onClick={() => setActiveScreen(key)}
            >
              <Icon size={18} strokeWidth={1.85} />
              <span>{label}</span>
              {key === 'ledger' && lowStockItems.length > 0 && (
                <span className="fs-nav-meta">{lowStockItems.length}</span>
              )}
              {key === 'count' && pendingApprovals.length > 0 && (
                <span className="fs-nav-meta fs-nav-meta--warn">{pendingApprovals.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="fs-sidebar-footer">
          <div className="fs-confidential-box">
            <ShieldCheck size={15} />
            <div>
              <strong>{t.confidentialTitle}</strong>
              <span>{t.confidentialSub}</span>
            </div>
          </div>
          <button
            type="button"
            className="fs-nav-btn"
            onClick={() => setPreviewInfoOpen(true)}
          >
            <Info size={17} />
            <span>{t.previewReset}</span>
          </button>
          <div className="fs-team-row">
            <div className="fs-avatar">WS</div>
            <div>
              <strong>{t.warehouseTeam}</strong>
              <span>{t.morningShift}</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="fs-main-area">
        <header className="fs-topbar">
          <div className="fs-topbar-left">
            <div className="fs-mobile-brand">
              <div className="fs-brand-mark fs-brand-mark--sm" aria-hidden="true">
                <PackageCheck size={16} />
              </div>
              <span>Fieldstock</span>
            </div>
            <div className="fs-breadcrumb">
              <span>{WAREHOUSE_NAME}</span>
              <span aria-hidden="true">/</span>
              <strong>{navItems.find((n) => n.key === activeScreen)?.label}</strong>
            </div>
          </div>

          <div className="fs-topbar-right">
            <form
              className="fs-global-search"
              onSubmit={(event) => {
                event.preventDefault();
                setLedgerQuery(topSearch);
                setLedgerFilter('all');
                setCategoryFilter('all');
                setActiveScreen('ledger');
              }}
            >
              <Search size={15} />
              <Input
                ref={searchInputRef}
                aria-label={t.searchPlaceholder}
                value={topSearch}
                onChange={(event) => setTopSearch(event.target.value)}
                placeholder={t.searchPlaceholder}
              />
              <kbd>/</kbd>
            </form>

            <div className="fs-lang-switch" role="group" aria-label="Language">
              {LANGUAGE_OPTIONS.map((option) => (
                <button
                  key={option.code}
                  type="button"
                  title={option.label}
                  aria-pressed={lang === option.code}
                  className={`fs-lang-btn${lang === option.code ? ' is-active' : ''}`}
                  onClick={() => setLang(option.code)}
                >
                  {option.short}
                </button>
              ))}
            </div>

            <Button onClick={() => openQuick('in')} className="fs-topbar-cta">
              <Plus size={15} /> {t.logMove}
            </Button>
          </div>
        </header>

        <main className="fs-content">
          {activeScreen === 'home' && (
            <div className="fs-page">
              <div className="fs-page-header">
                <div>
                  <div className="fs-kicker">
                    <CalendarDays size={13} /> {todayHeaderLabel(lang)} · {t.morningShift}
                  </div>
                  <h1>{t.homeTitle}</h1>
                  <p>{t.homeDesc}</p>
                </div>
                <div className="fs-header-actions">
                  <Button variant="outline" onClick={() => setActiveScreen('photo')}>
                    <Camera size={16} /> {t.scanBookPage}
                  </Button>
                  <Button onClick={() => openQuick('in')}>
                    <Plus size={16} /> {t.multiLineLog}
                  </Button>
                </div>
              </div>

              <section className="fs-kpi-grid" aria-label="Stock summary">
                <SummaryCard
                  icon={Package}
                  label={t.kpiActiveSkus}
                  value="600+"
                  detail={`${t.kpiActiveSub} · ${items.length}`}
                  tone="green"
                />
                <SummaryCard
                  icon={CircleAlert}
                  label={t.kpiLowStock}
                  value={String(lowStockItems.length)}
                  detail={t.kpiLowSub}
                  tone="amber"
                />
                <SummaryCard
                  icon={Activity}
                  label={t.kpiMovesToday}
                  value={String(todayInCount + todayOutCount)}
                  detail={`${todayInCount} IN · ${todayOutCount} OUT`}
                  tone="blue"
                />
                <SummaryCard
                  icon={ClipboardCheck}
                  label={t.kpiPendingReview}
                  value={String(pendingApprovals.length + (evidenceOnly ? 0 : 1))}
                  detail={`${pendingApprovals.length} · ${photoLines.length}`}
                  tone="slate"
                />
              </section>

              <section className="fs-action-grid" aria-label="Quick stock actions">
                <button
                  type="button"
                  className="fs-action-card fs-action-card--in"
                  onClick={() => openQuick('in')}
                >
                  <div className="fs-action-copy">
                    <span className="fs-action-kicker">{t.receiving}</span>
                    <strong>{t.stockIn}</strong>
                    <span className="fs-action-desc">{t.stockInCardDesc}</span>
                    <span className="fs-action-cta">
                      {t.startStockIn} <ArrowRight size={15} />
                    </span>
                  </div>
                  <div className="fs-action-icon">
                    <ArrowDownToLine size={24} />
                  </div>
                </button>

                <button
                  type="button"
                  className="fs-action-card fs-action-card--out"
                  onClick={() => openQuick('out')}
                >
                  <div className="fs-action-copy">
                    <span className="fs-action-kicker">{t.dispatch}</span>
                    <strong>{t.stockOut}</strong>
                    <span className="fs-action-desc">{t.stockOutCardDesc}</span>
                    <span className="fs-action-cta">
                      {t.startStockOut} <ArrowRight size={15} />
                    </span>
                  </div>
                  <div className="fs-action-icon">
                    <ArrowUpFromLine size={24} />
                  </div>
                </button>
              </section>

              {quickNotice && (
                <div className="inline-notice inline-notice--success" role="status">
                  <CheckCircle2 size={16} />
                  <span>{quickNotice}</span>
                  <button
                    type="button"
                    className="notice-close"
                    onClick={() => setQuickNotice('')}
                    aria-label={t.dismiss}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <section className="fs-split-grid">
                <div className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{t.pinnedTitle}</h2>
                      <p>{t.pinnedDesc}</p>
                    </div>
                    <button
                      type="button"
                      className="text-action"
                      onClick={() => {
                        setLedgerFilter('all');
                        setCategoryFilter('all');
                        setActiveScreen('ledger');
                      }}
                    >
                      {t.allItems} <ChevronRight size={14} />
                    </button>
                  </div>

                  <div className="fs-pinned-list">
                    {pinnedItems.map((item) => (
                      <div className="fs-pinned-row" key={item.id}>
                        <div className="fs-pinned-info">
                          <button
                            type="button"
                            className="fs-row-link"
                            onClick={() => {
                              setSelectedItemId(item.id);
                              setActiveScreen('ledger');
                            }}
                          >
                            <strong>{item.name}</strong>
                            <span>
                              {item.sku} · {item.location}
                            </span>
                          </button>
                        </div>
                        <div className="fs-pinned-qty">
                          <strong>{item.stock}</strong>
                          <span>{item.unit}</span>
                        </div>
                        <StockStatus item={item} t={t} />
                        <button
                          type="button"
                          className="fs-quick-plus"
                          aria-label={`${t.logMove}: ${item.name}`}
                          onClick={() => openQuick('in', item.id)}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{t.runningLowTitle}</h2>
                      <p>{t.runningLowDesc}</p>
                    </div>
                    <button
                      type="button"
                      className="text-action"
                      onClick={() => {
                        setLedgerFilter('low');
                        setCategoryFilter('all');
                        setActiveScreen('ledger');
                      }}
                    >
                      {t.reviewAll} <ChevronRight size={14} />
                    </button>
                  </div>

                  {lowStockItems.length > 0 ? (
                    <div className="fs-low-list">
                      {lowStockItems.slice(0, 4).map((item) => (
                        <button
                          type="button"
                          className="fs-low-row"
                          key={item.id}
                          onClick={() => {
                            setSelectedItemId(item.id);
                            setActiveScreen('ledger');
                          }}
                        >
                          <div className="fs-low-copy">
                            <strong>{item.name}</strong>
                            <span>
                              {item.sku} · {item.stock} {item.unit} ({t.reorderMin} {item.reorder})
                            </span>
                          </div>
                          <ChevronRight size={15} className="fs-muted-icon" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="fs-empty-compact">
                      <CheckCircle2 size={20} />
                      <span>{t.allAboveReorder}</span>
                    </div>
                  )}
                </div>
              </section>

              <section className="fs-panel">
                <div className="fs-panel-header">
                  <div>
                    <h2>{t.recentMovesTitle}</h2>
                    <p>{t.recentMovesDesc}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setActiveScreen('ledger')}>
                    <History size={14} /> {t.fullLedger}
                  </Button>
                </div>
                <MovementTable
                  movements={movements.slice(0, 6)}
                  items={items}
                  t={t}
                  onOpenTraceCode={openPublicReportByCode}
                />
              </section>

              <section className="fs-panel">
                <div className="fs-panel-header">
                  <div>
                    <h2>{t.recentDispatchesTitle}</h2>
                    <p>{t.dispatchTrackingDesc}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setActiveScreen('trace')}>
                    <QrCode size={14} /> {t.navTrace}
                  </Button>
                </div>
                <DispatchTrackingPanel
                  t={t}
                  dispatches={dispatches.slice(0, 3)}
                  onOpenLabel={openLabelModal}
                  onOpenReport={openPublicReport}
                  onCycleStatus={cycleLabelStatus}
                />
              </section>
            </div>
          )}

          {activeScreen === 'photo' && (
            <div className="fs-page">
              <div className="fs-page-header">
                <div>
                  <div className="fs-kicker">
                    <BookOpenCheck size={13} /> {t.photoKicker}
                  </div>
                  <h1>{t.photoTitle}</h1>
                  <p>{t.photoDesc}</p>
                </div>
                <label className="fs-btn fs-btn--default fs-btn--size-default fs-file-btn">
                  <Camera size={16} /> {t.uploadLedgerPhoto}
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(event) => choosePhoto(event, 'logbook')}
                  />
                </label>
              </div>

              <div className="fs-safety-bar">
                <ShieldCheck size={18} />
                <div>
                  <strong>{t.safetyTitle}</strong>
                  <span>{t.safetyDesc}</span>
                </div>
              </div>

              {photoNotice && (
                <div className="inline-notice inline-notice--success" role="status">
                  <CheckCircle2 size={16} />
                  <span>{photoNotice}</span>
                  <button
                    type="button"
                    className="notice-close"
                    onClick={() => setPhotoNotice('')}
                    aria-label={t.dismiss}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <div className="fs-photo-grid">
                <div className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{photoPreview ? t.uploadedPhotoTitle : t.sampleBookTitle}</h2>
                      <p>{photoFileName || 'Store book · page 28'}</p>
                    </div>
                    <span className="inline-meta">
                      <ScanLine size={14} /> {t.evidenceLabel}
                    </span>
                  </div>

                  {photoPreview ? (
                    <div className="fs-photo-frame">
                      <img src={photoPreview} alt="Uploaded warehouse paper ledger page" />
                    </div>
                  ) : (
                    <div className="fs-paper-sheet" aria-label="Sample handwritten warehouse ledger page">
                      <div className="paper-head">
                        <strong>STORE LEDGER BOOK</strong>
                        <span>PAGE 028</span>
                      </div>
                      <div className="paper-date">24 / 12 · {t.morningShift}</div>
                      <div className="paper-row paper-row--head">
                        <span>{t.itemSku}</span>
                        <span>IN</span>
                        <span>OUT</span>
                        <span>BAL.</span>
                      </div>
                      <div className="paper-row">
                        <span>Nitrile gloves M · B03</span>
                        <span>6</span>
                        <span>—</span>
                        <span>20</span>
                      </div>
                      <div className="paper-row paper-row--highlight">
                        <span>Packing tape 48 mm · D08</span>
                        <span>4</span>
                        <span>—</span>
                        <span>146</span>
                      </div>
                      <div className="paper-row">
                        <span>Gate 2 morning supply</span>
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className="paper-stamp">RECEIVED · SHIFT A</div>
                    </div>
                  )}

                  <div className="fs-evidence-caption">
                    <FileImage size={15} />
                    <span>{t.evidenceCaption}</span>
                  </div>
                </div>

                <div className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>
                        {t.draftLinesTitle} ({photoLines.length})
                      </h2>
                      <p>{t.draftLinesDesc}</p>
                    </div>
                    <span className="inline-meta">
                      <Clock3 size={14} /> {t.awaitingReview}
                    </span>
                  </div>

                  <div className="fs-draft-list">
                    {photoLines.map((line, index) => {
                      const lineItem = items.find((c) => c.id === line.itemId);
                      return (
                        <div className="fs-draft-item" key={line.id}>
                          <div className="fs-draft-top">
                            <span className="mono-inline fs-draft-idx">
                              #{String(index + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`fs-confidence${
                                line.confidence < 75 ? ' fs-confidence--warn' : ''
                              }`}
                            >
                              {line.confidence}% {t.matchLabel}
                              {line.confidence < 75 ? ` · ${t.verifyCarefully}` : ''}
                            </span>
                            <button
                              type="button"
                              className="icon-btn icon-btn--muted"
                              aria-label={`Remove line ${index + 1}`}
                              onClick={() =>
                                setPhotoLines((current) => current.filter((c) => c.id !== line.id))
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>

                          <label className="field-label" htmlFor={`draft-item-${line.id}`}>
                            {t.matchedSkuLabel}
                          </label>
                          <Select
                            value={line.itemId}
                            onValueChange={(value) => changeDraftLine(line.id, { itemId: value })}
                          >
                            <SelectTrigger id={`draft-item-${line.id}`}>
                              <SelectValue placeholder={t.itemSku} />
                            </SelectTrigger>
                            <SelectContent>
                              {items.map((item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {itemLabel(item)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <div className="fs-draft-qty-grid">
                            <div>
                              <label className="field-label" htmlFor={`draft-qty-${line.id}`}>
                                {t.qtyInBookLabel}
                              </label>
                              <Input
                                id={`draft-qty-${line.id}`}
                                type="number"
                                min="1"
                                step="1"
                                inputMode="numeric"
                                value={line.quantity}
                                onChange={(e) =>
                                  changeDraftLine(line.id, { quantity: e.target.value })
                                }
                              />
                            </div>
                            <div className="fs-draft-meta">
                              <span>{t.unit}</span>
                              <strong>{lineItem?.unit ?? '—'}</strong>
                            </div>
                            <div className="fs-draft-meta">
                              <span>{t.actionLabel}</span>
                              <strong className="dir-text dir-text--in">
                                <ArrowDownToLine size={13} /> IN
                              </strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      className="add-dashed-btn"
                      onClick={() => {
                        const first = items[0];
                        if (!first) return;
                        setEvidenceOnly(false);
                        setPhotoLines((current) => [
                          ...current,
                          {
                            id: `ocr-${Date.now()}`,
                            itemId: first.id,
                            quantity: '1',
                            confidence: 100,
                          },
                        ]);
                      }}
                    >
                      <Plus size={15} /> {t.addLineFromPhoto}
                    </button>
                  </div>

                  {photoIssue && !evidenceOnly && (
                    <div className="inline-warning" role="alert">
                      <CircleAlert size={15} /> {t.wholeUnitsHint}
                    </div>
                  )}

                  {!evidenceOnly && (
                    <div className="trace-fields-box">
                      <div className="trace-fields-head">
                        <span className="section-label">
                          <Route size={12} /> {t.sourceTraceLabel}
                        </span>
                      </div>
                      <div className="form-grid-2">
                        <div>
                          <label className="field-label" htmlFor="photo-supplier">
                            {t.receivedFromLabel}
                          </label>
                          <Input
                            id="photo-supplier"
                            list="photo-supplier-list"
                            value={photoSupplier}
                            onChange={(e) => setPhotoSupplier(e.target.value)}
                            placeholder="Birgunj distribution yard"
                          />
                          <datalist id="photo-supplier-list">
                            {SUPPLIER_DIRECTORY.map((s) => (
                              <option key={s} value={s} />
                            ))}
                          </datalist>
                        </div>
                        <div>
                          <label className="field-label" htmlFor="photo-batch">
                            {t.batchLotLabel}
                          </label>
                          <Input
                            id="photo-batch"
                            value={photoBatchCode}
                            onChange={(e) => setPhotoBatchCode(e.target.value)}
                            placeholder="TV2-0828"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {evidenceOnly ? (
                    <div className="fs-evidence-saved">
                      <FileText size={16} />
                      <span>{t.evidenceSavedMsg}</span>
                    </div>
                  ) : (
                    <div className="fs-draft-actions">
                      <Button variant="outline" onClick={keepEvidenceOnly}>
                        <FileImage size={15} /> {t.keepEvidenceOnly}
                      </Button>
                      <Button
                        disabled={Boolean(photoIssue) || photoLines.length === 0}
                        onClick={() => setPhotoConfirmOpen(true)}
                      >
                        <Check size={15} /> {t.confirmPost}
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <section className="fs-panel">
                <div className="fs-panel-header">
                  <div>
                    <h2>{t.evidenceArchiveTitle}</h2>
                    <p>{t.evidenceArchiveDesc}</p>
                  </div>
                </div>
                <div className="fs-evidence-list">
                  {evidence.map((rec) => (
                    <div className="fs-evidence-row" key={rec.id}>
                      <div className="fs-evidence-icon">
                        <FileText size={16} />
                      </div>
                      <div className="fs-evidence-copy">
                        <strong>{rec.title}</strong>
                        <span>
                          {rec.recordedAt} · {rec.linesCount}
                          {rec.note ? ` · ${rec.note}` : ''}
                        </span>
                      </div>
                      <span
                        className={`fs-status-text${
                          rec.status === 'posted' ? ' fs-status-text--ok' : ''
                        }`}
                      >
                        {rec.status === 'posted' ? (
                          <>
                            <CheckCircle2 size={14} /> {t.posted}
                          </>
                        ) : (
                          <>
                            <FileImage size={14} /> {t.evidenceOnly}
                          </>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeScreen === 'ledger' && (
            <div className="fs-page">
              <div className="fs-page-header">
                <div>
                  <div className="fs-kicker">
                    <Package size={13} /> {t.ledgerKicker}
                  </div>
                  <h1>{t.ledgerTitle}</h1>
                  <p>{t.ledgerDesc}</p>
                </div>
                <div className="fs-header-actions">
                  <Button variant="outline" onClick={exportLedgerCsv}>
                    <Download size={15} /> {t.exportCsv}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAddItemError('');
                      setAddItemOpen(true);
                    }}
                  >
                    <Plus size={15} /> {t.addItem}
                  </Button>
                  <Button onClick={() => openQuick('in')}>
                    <Plus size={15} /> {t.logMove}
                  </Button>
                </div>
              </div>

              {quickNotice && (
                <div className="inline-notice inline-notice--success" role="status">
                  <CheckCircle2 size={16} />
                  <span>{quickNotice}</span>
                  <button
                    type="button"
                    className="notice-close"
                    onClick={() => setQuickNotice('')}
                    aria-label={t.dismiss}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <div className="fs-ledger-grid">
                <div className="fs-panel fs-ledger-main">
                  <div className="fs-toolbar">
                    <div className="fs-toolbar-search">
                      <Search size={15} />
                      <Input
                        aria-label={t.filterPlaceholder}
                        placeholder={t.filterPlaceholder}
                        value={ledgerQuery}
                        onChange={(e) => setLedgerQuery(e.target.value)}
                      />
                    </div>
                    <div className="fs-segmented" role="group" aria-label="Stock filter">
                      <button
                        type="button"
                        aria-pressed={ledgerFilter === 'all'}
                        className={ledgerFilter === 'all' ? 'is-selected' : ''}
                        onClick={() => setLedgerFilter('all')}
                      >
                        {t.allItems} ({items.length})
                      </button>
                      <button
                        type="button"
                        aria-pressed={ledgerFilter === 'low'}
                        className={ledgerFilter === 'low' ? 'is-selected' : ''}
                        onClick={() => setLedgerFilter('low')}
                      >
                        {t.lowStock} ({lowStockItems.length})
                      </button>
                    </div>
                  </div>

                  <div className="fs-category-bar" role="group" aria-label="Filter by category">
                    <button
                      type="button"
                      className={categoryFilter === 'all' ? 'is-selected' : ''}
                      onClick={() => setCategoryFilter('all')}
                    >
                      {t.allCategories}
                    </button>
                    {ITEM_CATEGORIES.map((category) => (
                      <button
                        key={category}
                        type="button"
                        className={categoryFilter === category ? 'is-selected' : ''}
                        onClick={() => setCategoryFilter(category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  <div className="fs-table-scroll">
                    <table className="fs-table">
                      <thead>
                        <tr>
                          <th>{t.itemSku}</th>
                          <th>{t.location}</th>
                          <th className="text-right">{t.onHand}</th>
                          <th className="text-right">{t.reorderAt}</th>
                          <th>{t.status}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredItems.map((item) => (
                          <tr
                            key={item.id}
                            className={selectedItem?.id === item.id ? 'is-selected' : ''}
                            onClick={() => setSelectedItemId(item.id)}
                          >
                            <td>
                              <div className="fs-cell-primary">
                                <strong>{item.name}</strong>
                                <span>
                                  {item.sku} · {item.category}
                                </span>
                              </div>
                            </td>
                            <td className="fs-cell-muted">{item.location}</td>
                            <td className="text-right tabular">
                              <strong>{item.stock}</strong>{' '}
                              <span className="fs-unit">{item.unit}</span>
                            </td>
                            <td className="text-right tabular fs-cell-muted">
                              {item.reorder} {item.unit}
                            </td>
                            <td>
                              <StockStatus item={item} t={t} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {filteredItems.length === 0 && (
                      <div className="fs-empty-state">
                        <Search size={22} />
                        <strong>{t.noMatchingItems}</strong>
                        <span>{t.noMatchingDesc}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setLedgerQuery('');
                            setLedgerFilter('all');
                            setCategoryFilter('all');
                          }}
                        >
                          {t.clearFilters}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {selectedItem && (
                  <aside
                    className="fs-panel fs-detail-panel"
                    aria-label={`${selectedItem.name} details`}
                  >
                    <div className="fs-detail-header">
                      <div className="fs-partner-cell">
                        <div className="fs-thumb fs-thumb--lg">
                          {selectedItem.imageUrl ? (
                            <img src={selectedItem.imageUrl} alt={selectedItem.name} />
                          ) : (
                            <Package size={22} />
                          )}
                        </div>
                        <div className="fs-cell-primary">
                          <span className="mono-inline fs-detail-sku">
                            {selectedItem.sku} · {selectedItem.category}
                          </span>
                          <h2>{selectedItem.name}</h2>
                          <span className="fs-detail-location">
                            <MapPin size={13} /> {selectedItem.location}
                          </span>
                        </div>
                      </div>
                      <label className="attach-label fs-attach-sm" style={{ width: 'fit-content', marginTop: 8 }}>
                        <Camera size={13} />
                        <span>{selectedItem.imageUrl ? t.replacePhoto : t.uploadProductImage}</span>
                        <input
                          className="sr-only"
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const url = await readCompressedImage(file, 520, 0.8);
                              updateItemImage(selectedItem.id, url);
                            } catch {
                              // Ignore read errors
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="fs-balance-block">
                      <span>{t.currentBalance}</span>
                      <div className="fs-balance-value">
                        <strong>{selectedItem.stock}</strong>
                        <span>{selectedItem.unit}</span>
                      </div>
                      <div className="fs-balance-foot">
                        <span>
                          {t.reorderMin} {selectedItem.reorder}
                        </span>
                        <StockStatus item={selectedItem} t={t} />
                      </div>
                    </div>

                    <div className="fs-detail-actions">
                      <Button onClick={() => openQuick('in', selectedItem.id)}>
                        <ArrowDownToLine size={15} /> {t.stockIn}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => openQuick('out', selectedItem.id)}
                      >
                        <ArrowUpFromLine size={15} /> {t.stockOut}
                      </Button>
                    </div>

                    <div className="fs-detail-audit">
                      <div className="fs-detail-audit-head">
                        <h3>{t.movementTrail}</h3>
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => {
                            setTraceItemId(selectedItem.id);
                            setTraceBatchFilter('all');
                            setActiveScreen('trace');
                          }}
                        >
                          {t.traceAction} <ChevronRight size={13} />
                        </button>
                      </div>

                      {selectedItemMovements.length > 0 ? (
                        <div className="fs-mini-history">
                          {selectedItemMovements.slice(0, 6).map((m) => (
                            <div className="fs-mini-row" key={m.id}>
                              <div className="fs-mini-top">
                                <strong className={`dir-text dir-text--${m.direction}`}>
                                  {m.direction === 'in' ? '+' : '−'}
                                  {m.quantity} {selectedItem.unit}
                                </strong>
                                <span className="mono-inline fs-cell-muted">
                                  {m.dateLabel} · {m.time}
                                </span>
                              </div>
                              <span className="fs-mini-party">
                                {m.direction === 'in' ? `← ${t.fromPrefix}` : `→ ${t.toPrefix}`}:{' '}
                                <strong>{m.counterparty}</strong>
                                {m.batchCode ? ` · ${m.batchCode}` : ''}
                              </span>
                              <span className="fs-mini-sub">
                                {m.reference} · {m.source} · {m.actor}
                              </span>
                              {m.note && <span className="fs-mini-note">{m.note}</span>}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="fs-empty-line">{t.noSkuMoves}</p>
                      )}
                    </div>

                    <div className="fs-detail-foot">
                      <ShieldCheck size={14} />
                      <span>{t.internalRecord}</span>
                    </div>
                  </aside>
                )}
              </div>
            </div>
          )}

          {activeScreen === 'count' && (
            <div className="fs-page">
              <div className="fs-page-header">
                <div>
                  <div className="fs-kicker">
                    <ClipboardCheck size={13} /> {t.countKicker}
                  </div>
                  <h1>{t.countTitle}</h1>
                  <p>{t.countDesc}</p>
                </div>
                <div className="fs-segmented" role="group" aria-label="Count sheet scope">
                  <button
                    type="button"
                    aria-pressed={cycleScope === 'focus'}
                    className={cycleScope === 'focus' ? 'is-selected' : ''}
                    onClick={() => setCycleScope('focus')}
                  >
                    {t.scopeFocus}
                  </button>
                  <button
                    type="button"
                    aria-pressed={cycleScope === 'low'}
                    className={cycleScope === 'low' ? 'is-selected' : ''}
                    onClick={() => setCycleScope('low')}
                  >
                    {t.scopeLow}
                  </button>
                  <button
                    type="button"
                    aria-pressed={cycleScope === 'all'}
                    className={cycleScope === 'all' ? 'is-selected' : ''}
                    onClick={() => setCycleScope('all')}
                  >
                    {t.scopeAll}
                  </button>
                </div>
              </div>

              <div className="fs-safety-bar">
                <ListChecks size={18} />
                <div>
                  <strong>{t.countSafetyTitle}</strong>
                  <span>{t.countSafetyDesc}</span>
                </div>
              </div>

              {countNotice && (
                <div className="inline-notice inline-notice--success" role="status">
                  <CheckCircle2 size={16} />
                  <span>{countNotice}</span>
                  <button
                    type="button"
                    className="notice-close"
                    onClick={() => setCountNotice('')}
                    aria-label={t.dismiss}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <section className="fs-panel">
                <div className="fs-panel-header">
                  <div>
                    <h2>
                      {t.countSheetTitle} · {countSheetItems.length}
                    </h2>
                    <p>{t.countSheetDesc}</p>
                  </div>
                  <span className="inline-meta">
                    <CalendarDays size={14} /> {todayHeaderLabel(lang)}
                  </span>
                </div>

                <div className="fs-table-scroll">
                  <table className="fs-table">
                    <thead>
                      <tr>
                        <th>{t.itemSku}</th>
                        <th className="text-right">{t.systemQty}</th>
                        <th className="text-right">{t.countedQty}</th>
                        <th className="text-right">{t.variance}</th>
                        <th>{t.reason}</th>
                        <th>{t.status}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {countSheetItems.map((item) => {
                        const raw = cycleCounts[item.id] ?? String(item.stock);
                        const counted = raw === '' ? item.stock : Number(raw);
                        const variance = Number.isFinite(counted)
                          ? Math.round(counted) - item.stock
                          : 0;
                        const defaultReason =
                          variance === 0
                            ? t.reasonMatches
                            : variance < 0
                            ? t.reasonDiffers
                            : t.reasonUnlogged;
                        return (
                          <tr key={item.id}>
                            <td>
                              <div className="fs-cell-primary">
                                <strong>{item.name}</strong>
                                <span>
                                  {item.sku} · {item.location}
                                </span>
                              </div>
                            </td>
                            <td className="text-right tabular">
                              <strong>{item.stock}</strong>{' '}
                              <span className="fs-unit">{item.unit}</span>
                            </td>
                            <td className="text-right">
                              <Input
                                className="fs-count-input"
                                aria-label={`${t.countedQty}: ${item.name}`}
                                type="number"
                                min="0"
                                step="1"
                                inputMode="numeric"
                                value={raw}
                                onChange={(e) =>
                                  setCycleCounts((current) => ({
                                    ...current,
                                    [item.id]: e.target.value,
                                  }))
                                }
                              />
                            </td>
                            <td className="text-right tabular">
                              <span
                                className={`fs-variance${
                                  variance === 0
                                    ? ''
                                    : variance < 0
                                    ? ' fs-variance--neg'
                                    : ' fs-variance--pos'
                                }`}
                              >
                                {variance > 0 ? `+${variance}` : variance}
                              </span>
                            </td>
                            <td>
                              <Select
                                value={cycleReasons[item.id] ?? defaultReason}
                                onValueChange={(value) =>
                                  setCycleReasons((current) => ({ ...current, [item.id]: value }))
                                }
                              >
                                <SelectTrigger aria-label={`${t.reason}: ${item.name}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value={t.reasonMatches}>{t.reasonMatches}</SelectItem>
                                  <SelectItem value={t.reasonDiffers}>{t.reasonDiffers}</SelectItem>
                                  <SelectItem value={t.reasonUnlogged}>{t.reasonUnlogged}</SelectItem>
                                  <SelectItem value={t.reasonDamaged}>{t.reasonDamaged}</SelectItem>
                                  <SelectItem value={t.reasonWrongRack}>{t.reasonWrongRack}</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td>
                              <span
                                className={`fs-status-text${
                                  variance === 0 ? ' fs-status-text--ok' : ' fs-status-text--warn'
                                }`}
                              >
                                {variance === 0 ? (
                                  <>
                                    <CheckCircle2 size={14} /> {t.matched}
                                  </>
                                ) : (
                                  <>
                                    <Clock3 size={14} /> {t.needsApproval}
                                  </>
                                )}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="fs-panel-footer">
                  <span className="inline-meta">
                    <ShieldCheck size={14} /> {t.countFooterNote}
                  </span>
                  <Button onClick={submitCycleCount}>
                    <Send size={15} /> {t.submitApproval}
                  </Button>
                </div>
              </section>

              {submissions.length > 0 && (
                <section className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{t.submittedCountsTitle}</h2>
                      <p>{t.submittedCountsDesc}</p>
                    </div>
                  </div>
                  <div className="fs-submission-list">
                    {submissions.map((sub) => {
                      const diffCount = sub.entries.filter((e) => e.variance !== 0).length;
                      return (
                        <div className="fs-submission-row" key={sub.id}>
                          <div>
                            <strong>
                              {sub.submittedAt} · {sub.actor}
                            </strong>
                            <span>
                              {sub.entries.length} SKU · {diffCount} {t.variance}
                            </span>
                            {diffCount > 0 && (
                              <div className="fs-sub-diffs">
                                {sub.entries
                                  .filter((e) => e.variance !== 0)
                                  .map((e) => {
                                    const item = items.find((i) => i.id === e.itemId);
                                    return (
                                      <span key={e.itemId} className="mono-inline">
                                        {item?.sku ?? e.itemId}: {e.systemQty}→{e.countedQty} (
                                        {e.variance > 0 ? `+${e.variance}` : e.variance}, {e.reason}
                                        )
                                      </span>
                                    );
                                  })}
                              </div>
                            )}
                          </div>
                          <div className="fs-submission-actions">
                            {sub.status === 'pending' ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => dismissSubmission(sub.id)}
                                >
                                  {t.dismiss}
                                </Button>
                                <Button size="sm" onClick={() => approveSubmission(sub.id)}>
                                  <Check size={14} /> {t.approveAdjust}
                                </Button>
                              </>
                            ) : (
                              <span className="fs-status-text fs-status-text--ok">
                                <CheckCircle2 size={14} /> {t.approved}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeScreen === 'trace' && traceItem && (
            <div className="fs-page">
              <div className="fs-page-header">
                <div>
                  <div className="fs-kicker">
                    <Route size={13} /> {t.traceKicker}
                  </div>
                  <h1>{t.traceTitle}</h1>
                  <p>{t.traceDesc}</p>
                </div>
                <div className="fs-header-actions">
                  <div className="fs-trace-picker">
                    <Select
                      value={traceItemId}
                      onValueChange={(value) => {
                        setTraceItemId(value);
                        setTraceBatchFilter('all');
                      }}
                    >
                      <SelectTrigger aria-label={t.itemSku}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {itemLabel(item)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCopyNotice('');
                      setExportOpen(true);
                    }}
                  >
                    <FileText size={15} /> {t.exportChain}
                  </Button>
                </div>
              </div>

              <section className="fs-panel">
                <div className="fs-panel-header">
                  <div>
                    <h2>{t.dispatchTrackingTitle}</h2>
                    <p>{t.dispatchTrackingDesc}</p>
                  </div>
                  <Button size="sm" onClick={() => openQuick('out')}>
                    <ArrowUpFromLine size={14} /> {t.stockOut}
                  </Button>
                </div>
                <DispatchTrackingPanel
                  t={t}
                  dispatches={dispatches}
                  onOpenLabel={openLabelModal}
                  onOpenReport={openPublicReport}
                  onCycleStatus={cycleLabelStatus}
                />
              </section>

              {traceAvailableBatches.length > 0 && (
                <div className="fs-batch-bar" role="group" aria-label={t.batchFilterLabel}>
                  <span className="inline-meta">{t.batchFilterLabel}:</span>
                  <button
                    type="button"
                    className={traceBatchFilter === 'all' ? 'is-selected' : ''}
                    onClick={() => setTraceBatchFilter('all')}
                  >
                    {t.allBatches} ({traceItemMovements.length})
                  </button>
                  {traceAvailableBatches.map((code) => (
                    <button
                      key={code}
                      type="button"
                      className={traceBatchFilter === code ? 'is-selected' : ''}
                      onClick={() => setTraceBatchFilter(code)}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}

              <div className="fs-trace-grid">
                <div className="fs-trace-main-col">
                  <div className="fs-panel">
                    <div className="fs-panel-header">
                      <div>
                        <span className="mono-inline fs-detail-sku">
                          {traceItem.sku}
                          {traceBatchFilter !== 'all'
                            ? ` · ${traceBatchFilter}`
                            : ` · ${t.allBatches}`}
                        </span>
                        <h2>{traceItem.name}</h2>
                        <p>{t.liveChainDesc}</p>
                      </div>
                      <button
                        type="button"
                        className="text-action"
                        onClick={() => setCoordinatesVisible((v) => !v)}
                      >
                        {coordinatesVisible ? (
                          <>
                            <EyeOff size={14} /> {t.hideCoords}
                          </>
                        ) : (
                          <>
                            <Eye size={14} /> {t.showCoords}
                          </>
                        )}
                      </button>
                    </div>

                    <div className="fs-timeline">
                      <TraceStep
                        step="01"
                        stage={`${t.stageOrigin} (${traceIncoming.length})`}
                        title={
                          traceIncoming.length > 0
                            ? Array.from(new Set(traceIncoming.map((m) => m.counterparty))).join(
                                ' · ',
                              )
                            : traceItem.originLocation ?? t.noInYet
                        }
                        detail={
                          traceIncoming[0]
                            ? `+${traceIncoming[0].quantity} ${traceItem.unit} · ${traceIncoming[0].reference}${
                                traceIncoming[0].batchCode ? ` · ${traceIncoming[0].batchCode}` : ''
                              }`
                            : t.noInYet
                        }
                        coords={traceItem.originCoordinates ?? '27.0104° N · 84.8772° E'}
                        visible={coordinatesVisible}
                        icon={ArrowDownToLine}
                      />
                      <TraceStep
                        step="02"
                        stage={t.stageCompany}
                        title={WAREHOUSE_NAME}
                        detail={`${traceItem.stock} ${traceItem.unit} · ${traceItem.location}`}
                        coords={WAREHOUSE_COORDS}
                        visible={coordinatesVisible}
                        icon={Users}
                      />
                      <TraceStep
                        step="03"
                        stage={`${t.stageCustomer} (${traceOutgoing.length})`}
                        title={
                          traceOutgoing.length > 0
                            ? Array.from(new Set(traceOutgoing.map((m) => m.counterparty))).join(
                                ' · ',
                              )
                            : traceItem.customerLocation ?? t.noOutYet
                        }
                        detail={
                          traceOutgoing[0]
                            ? `−${traceOutgoing[0].quantity} ${traceItem.unit} · ${traceOutgoing[0].reference}${
                                traceOutgoing[0].batchCode ? ` · ${traceOutgoing[0].batchCode}` : ''
                              }`
                            : t.noOutYet
                        }
                        coords={traceItem.customerCoordinates ?? '27.7000° N · 83.4480° E'}
                        visible={coordinatesVisible}
                        icon={ArrowUpFromLine}
                        last
                      />
                    </div>
                  </div>

                  <div className="fs-split-grid">
                    <div className="fs-panel">
                      <div className="fs-panel-header">
                        <div>
                          <h2>{t.receivedFromTitle}</h2>
                          <p>
                            {traceIncoming.length} {t.recordedReceipts}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => openQuick('in', traceItem.id)}
                        >
                          + {t.stockIn}
                        </button>
                      </div>
                      {traceIncoming.length > 0 ? (
                        <div className="fs-mini-history">
                          {traceIncoming.map((m) => (
                            <div className="fs-mini-row" key={m.id}>
                              <div className="fs-mini-top">
                                <strong>{m.counterparty}</strong>
                                <span className="dir-text dir-text--in">
                                  +{m.quantity} {traceItem.unit}
                                </span>
                              </div>
                              <span className="fs-mini-sub">
                                {m.reference}
                                {m.batchCode ? ` · ${m.batchCode}` : ''}
                                {m.partyLocation ? ` · ${m.partyLocation}` : ''} · {m.dateLabel}{' '}
                                {m.time}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="fs-empty-line">{t.noInYet}</p>
                      )}
                    </div>

                    <div className="fs-panel">
                      <div className="fs-panel-header">
                        <div>
                          <h2>{t.transferredToTitle}</h2>
                          <p>
                            {traceOutgoing.length} {t.recordedTransfers}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => openQuick('out', traceItem.id)}
                        >
                          + {t.stockOut}
                        </button>
                      </div>
                      {traceOutgoing.length > 0 ? (
                        <div className="fs-mini-history">
                          {traceOutgoing.map((m) => (
                            <div className="fs-mini-row" key={m.id}>
                              <div className="fs-mini-top">
                                <strong>{m.counterparty}</strong>
                                <span className="dir-text dir-text--out">
                                  −{m.quantity} {traceItem.unit}
                                </span>
                              </div>
                              <span className="fs-mini-sub">
                                {m.reference}
                                {m.batchCode ? ` · ${m.batchCode}` : ''}
                                {m.partyLocation ? ` · ${m.partyLocation}` : ''} · {m.dateLabel}{' '}
                                {m.time}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="fs-empty-line">{t.noOutYet}</p>
                      )}
                    </div>
                  </div>
                </div>

                <aside className="fs-trace-side">
                  <div className="fs-panel">
                    <span className="section-label">{t.itemInFocus}</span>
                    <h3 className="fs-trace-title">{traceItem.name}</h3>
                    <p className="fs-trace-sub">
                      {traceItem.sku} · {traceItem.category}
                    </p>
                    <div className="fs-balance-block">
                      <span>{t.currentBalance}</span>
                      <div className="fs-balance-value">
                        <strong>{traceItem.stock}</strong>
                        <span>{traceItem.unit}</span>
                      </div>
                      <div className="fs-balance-foot">
                        <span>
                          {t.lastChecked} {traceItem.lastChecked ?? 'Today'}
                        </span>
                      </div>
                    </div>
                    <div className="fs-detail-actions">
                      <Button onClick={() => openQuick('in', traceItem.id)}>
                        <ArrowDownToLine size={14} /> {t.stockIn}
                      </Button>
                      <Button variant="outline" onClick={() => openQuick('out', traceItem.id)}>
                        <ArrowUpFromLine size={14} /> {t.stockOut}
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      className="w-full"
                      onClick={() => {
                        setSelectedItemId(traceItem.id);
                        setActiveScreen('ledger');
                      }}
                    >
                      {t.openItemLedger} <ArrowRight size={14} />
                    </Button>
                  </div>

                  <div className="fs-panel">
                    <span className="section-label">{t.handoffRecord}</span>
                    <p className="fs-trace-desc">{t.handoffDesc}</p>
                    <Button
                      className="w-full"
                      onClick={() => {
                        setCopyNotice('');
                        setExportOpen(true);
                      }}
                    >
                      <Download size={15} /> {t.exportChainCsv}
                    </Button>
                  </div>
                </aside>
              </div>
            </div>
          )}

          {activeScreen === 'master' && (
            <MasterDataScreen
              t={t}
              company={company}
              onSaveCompany={setCompany}
              suppliers={suppliers}
              onSaveSupplier={saveSupplier}
              onToggleSupplierActive={toggleSupplierActive}
              customers={customers}
              onSaveCustomer={saveCustomer}
              onToggleCustomerActive={toggleCustomerActive}
              items={items}
              onUpdateItemImage={updateItemImage}
              onOpenAddItem={() => {
                setAddItemError('');
                setAddItemOpen(true);
              }}
            />
          )}

          <footer className="fs-footer">
            <span>{t.footerLeft}</span>
            <span>{t.footerRight}</span>
          </footer>
        </main>
      </div>

      <nav className="fs-mobile-nav" aria-label="Mobile navigation">
        {navItems.map(({ key, shortLabel, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={activeScreen === key ? 'is-active' : ''}
            aria-current={activeScreen === key ? 'page' : undefined}
            onClick={() => setActiveScreen(key)}
          >
            <Icon size={18} />
            <span>{shortLabel}</span>
          </button>
        ))}
      </nav>

      <QuickLogDialog
        t={t}
        open={quickOpen}
        onOpenChange={setQuickOpen}
        direction={quickDirection}
        onDirectionChange={setQuickDirection}
        items={items}
        lines={quickLines}
        onLineChange={changeQuickLine}
        onAddLine={() =>
          setQuickLines((current) => [
            ...current,
            { id: `line-${Date.now()}`, itemId: items[0]?.id ?? '', quantity: '1' },
          ])
        }
        onRemoveLine={(lineId) =>
          setQuickLines((current) => current.filter((line) => line.id !== lineId))
        }
        note={quickNote}
        onNoteChange={setQuickNote}
        counterparty={quickCounterparty}
        onCounterpartyChange={handleQuickCounterpartyChange}
        partyLocation={quickPartyLocation}
        onPartyLocationChange={setQuickPartyLocation}
        batchCode={quickBatchCode}
        onBatchCodeChange={setQuickBatchCode}
        originName={quickOriginName}
        onOriginNameChange={handleQuickOriginNameChange}
        activeSuppliers={activeSuppliers}
        activeCustomers={activeCustomers}
        warehouseName={company.name}
        availableBatches={allKnownBatches}
        photoName={quickPhotoName}
        onChoosePhoto={(event) => choosePhoto(event, 'quick')}
        issue={quickIssue}
        onPost={postQuickEntry}
      />

      <LabelPreviewModal
        t={t}
        open={labelModalOpen}
        onOpenChange={setLabelModalOpen}
        dispatch={labelModalDispatch}
        onUpdateLabelStatus={updateDispatchLabelStatus}
        onOpenPublicReport={openPublicReport}
      />

      <AddItemDialog
        t={t}
        open={addItemOpen}
        onOpenChange={setAddItemOpen}
        existingSkus={items.map((item) => item.sku)}
        form={addItemForm}
        onFormChange={(patch) => setAddItemForm((current) => ({ ...current, ...patch }))}
        error={addItemError}
        onError={setAddItemError}
        onCreate={handleCreateItem}
      />

      <PhotoConfirmDialog
        t={t}
        open={photoConfirmOpen}
        onOpenChange={setPhotoConfirmOpen}
        lines={photoLines}
        items={items}
        supplier={photoSupplier}
        batchCode={photoBatchCode}
        disabled={Boolean(photoIssue)}
        onConfirm={postPhotoDraft}
      />

      {traceItem && (
        <ExportTraceDialog
          t={t}
          open={exportOpen}
          onOpenChange={setExportOpen}
          item={traceItem}
          incomingMovements={traceIncoming}
          outgoingMovements={traceOutgoing}
          selectedBatch={traceBatchFilter}
          coordinatesVisible={coordinatesVisible}
          onToggleCoordinates={() => setCoordinatesVisible((v) => !v)}
          copyNotice={copyNotice}
          onCopySummary={copyRouteSummary}
          onDownloadCsv={exportTraceCsv}
        />
      )}

      <PreviewInfoDialog
        t={t}
        open={previewInfoOpen}
        onOpenChange={setPreviewInfoOpen}
        totalItems={items.length}
        totalMovements={movements.length}
        onResetDemo={resetSampleData}
      />
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  detail: string;
  tone: 'green' | 'amber' | 'blue' | 'slate';
}) {
  return (
    <div className="fs-kpi-card">
      <div className="fs-kpi-top">
        <span className="fs-kpi-label">{label}</span>
        <span className={`fs-kpi-icon fs-kpi-icon--${tone}`}>
          <Icon size={16} />
        </span>
      </div>
      <div className="fs-kpi-value">{value}</div>
      <div className="fs-kpi-detail">{detail}</div>
    </div>
  );
}

function StockStatus({ item, t }: { item: InventoryItem; t: Translations }) {
  if (item.stock <= item.reorder) {
    return (
      <span className="fs-status-text fs-status-text--warn">
        <CircleAlert size={13} /> {t.lowStock}
      </span>
    );
  }
  return (
    <span className="fs-status-text fs-status-text--ok">
      <CheckCircle2 size={13} /> {t.inStock}
    </span>
  );
}

function MovementTable({
  movements,
  items,
  t,
  onOpenTraceCode,
}: {
  movements: Movement[];
  items: InventoryItem[];
  t: Translations;
  onOpenTraceCode?: (code: string) => void;
}) {
  if (movements.length === 0) {
    return (
      <div className="fs-empty-compact">
        <History size={18} />
        <span>{t.noMovementsYet}</span>
      </div>
    );
  }

  return (
    <div className="fs-table-scroll">
      <table className="fs-table">
        <thead>
          <tr>
            <th>{t.type}</th>
            <th>{t.itemSku}</th>
            <th className="text-right">{t.quantity}</th>
            <th>{t.fromToTrace}</th>
            <th>{t.batchLocation}</th>
            <th className="text-right">{t.timeRef}</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => {
            const item = items.find((c) => c.id === m.itemId);
            return (
              <tr key={m.id}>
                <td>
                  <span className={`dir-text dir-text--${m.direction}`}>
                    {m.direction === 'in' ? (
                      <ArrowDownToLine size={14} />
                    ) : (
                      <ArrowUpFromLine size={14} />
                    )}
                    {m.direction.toUpperCase()}
                  </span>
                </td>
                <td>
                  <div className="fs-cell-primary">
                    <strong>{item?.name ?? '—'}</strong>
                    <span>{item?.sku ?? '—'}</span>
                  </div>
                </td>
                <td className="text-right tabular">
                  <strong className={`dir-text dir-text--${m.direction}`}>
                    {m.direction === 'in' ? '+' : '−'}
                    {m.quantity}
                  </strong>{' '}
                  <span className="fs-unit">{item?.unit ?? ''}</span>
                </td>
                <td>
                  <div className="fs-cell-primary">
                    <strong>
                      {m.direction === 'in' ? '← ' : '→ '}
                      {m.counterparty}
                    </strong>
                    <span>{m.partyLocation ?? `${m.source} · ${m.actor}`}</span>
                  </div>
                </td>
                <td>
                  <div className="fs-cell-primary">
                    <span className="mono-inline">{m.batchCode ?? '—'}</span>
                    <span>{m.location}</span>
                  </div>
                </td>
                <td className="text-right">
                  <div className="fs-cell-primary fs-cell-right">
                    <span className="mono-inline">{m.time}</span>
                    <span>
                      {m.dateLabel} · {m.reference}
                    </span>
                    {m.dispatchTraceCode && onOpenTraceCode && (
                      <button
                        type="button"
                        className="fs-trace-code-link"
                        onClick={() => onOpenTraceCode(m.dispatchTraceCode!)}
                      >
                        <QrCode size={12} /> {m.dispatchTraceCode}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function labelStatusText(status: LabelStatus, t: Translations) {
  if (status === 'printed') return t.statusPrinted;
  if (status === 'attached') return t.statusAttached;
  return t.statusNotPrinted;
}

function DispatchTrackingPanel({
  t,
  dispatches,
  onOpenLabel,
  onOpenReport,
  onCycleStatus,
}: {
  t: Translations;
  dispatches: DispatchOrder[];
  onOpenLabel: (dispatchId: string) => void;
  onOpenReport: (dispatch: DispatchOrder) => void;
  onCycleStatus: (dispatch: DispatchOrder) => void;
}) {
  if (dispatches.length === 0) {
    return (
      <div className="fs-empty-compact">
        <QrCode size={18} />
        <span>{t.noDispatchesYet}</span>
      </div>
    );
  }

  return (
    <>
      <div className="fs-table-scroll fs-dispatch-table-desktop">
        <table className="fs-table">
          <thead>
            <tr>
              <th>{t.traceCodeCol}</th>
              <th>{t.routeCol}</th>
              <th>{t.dispatchedItemsTitle}</th>
              <th>{t.qrLabelCol}</th>
              <th className="text-right">{t.actionsCol}</th>
            </tr>
          </thead>
          <tbody>
            {dispatches.map((d) => (
              <tr key={d.id}>
                <td>
                  <div className="fs-cell-primary">
                    <button
                      type="button"
                      className="fs-trace-code-link"
                      onClick={() => onOpenReport(d)}
                    >
                      <QrCode size={13} /> {d.traceCode}
                    </button>
                    <span>
                      {d.reference} · {d.dateLabel} · {d.time}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="fs-dispatch-route">
                    <strong>{d.customer.label}</strong>
                    <span>
                      {d.origin ? `${d.origin.label} → ` : ''}
                      {d.warehouse.label}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="fs-dispatch-items">
                    {d.lines.map((line, i) => (
                      <div className="fs-dispatch-line" key={`${line.sku}-${i}`}>
                        <strong>
                          {line.sku} × {line.quantity}
                        </strong>
                        <span className="fs-unit">
                          {line.unit}
                          {line.batchCode ? ` · ${line.batchCode}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className={`fs-label-state-btn fs-label-state-btn--${d.labelStatus}`}
                    onClick={() => onCycleStatus(d)}
                    title={t.qrStatusLabel}
                  >
                    <Tag size={12} /> {labelStatusText(d.labelStatus, t)}
                  </button>
                </td>
                <td className="text-right">
                  <div className="fs-dispatch-actions">
                    <Button variant="outline" size="sm" onClick={() => onOpenLabel(d.id)}>
                      <QrCode size={14} /> {t.viewQrLabel}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onOpenReport(d)}>
                      <ExternalLink size={14} /> {t.openTraceReport}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="fs-dispatch-cards-mobile">
        {dispatches.map((d) => (
          <div className="fs-dispatch-mobile-card" key={d.id}>
            <div className="fs-dispatch-mobile-top">
              <button
                type="button"
                className="fs-trace-code-link"
                onClick={() => onOpenReport(d)}
              >
                <QrCode size={13} /> {d.traceCode}
              </button>
              <button
                type="button"
                className={`fs-label-state-btn fs-label-state-btn--${d.labelStatus}`}
                onClick={() => onCycleStatus(d)}
              >
                <Tag size={12} /> {labelStatusText(d.labelStatus, t)}
              </button>
            </div>
            <div className="fs-dispatch-route">
              <strong>{d.customer.label}</strong>
              <span>
                {d.reference} · {d.dateLabel} · {d.time}
              </span>
              {d.origin && <span>{d.origin.label} → {d.warehouse.label}</span>}
            </div>
            <div className="fs-dispatch-items">
              {d.lines.map((line, i) => (
                <div className="fs-dispatch-line" key={`${line.sku}-${i}`}>
                  <strong>
                    {line.sku} × {line.quantity}
                  </strong>
                  <span className="fs-unit">
                    {line.unit}
                    {line.batchCode ? ` · ${line.batchCode}` : ''}
                  </span>
                </div>
              ))}
            </div>
            <div className="fs-dispatch-mobile-actions">
              <Button variant="outline" size="sm" onClick={() => onOpenLabel(d.id)}>
                <QrCode size={14} /> {t.viewQrLabel}
              </Button>
              <Button variant="outline" size="sm" onClick={() => onOpenReport(d)}>
                <ExternalLink size={14} /> {t.openTraceReport}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function TraceStep({
  step,
  stage,
  title,
  detail,
  coords,
  visible,
  icon: Icon,
  last = false,
}: {
  step: string;
  stage: string;
  title: string;
  detail: string;
  coords: string;
  visible: boolean;
  icon: typeof Package;
  last?: boolean;
}) {
  return (
    <div className={`fs-trace-step${last ? ' is-last' : ''}`}>
      <div className="fs-trace-rail">
        <span className="fs-trace-num">{step}</span>
        {!last && <span className="fs-trace-line" />}
      </div>
      <div className="fs-trace-card">
        <div className="fs-trace-icon">
          <Icon size={17} />
        </div>
        <div className="fs-trace-body">
          <span className="fs-trace-stage">{stage}</span>
          <strong>{title}</strong>
          <span>{detail}</span>
          <small className="coord-text">
            {visible ? coords : '••.••••° N · ••.••••° E'}
          </small>
        </div>
      </div>
    </div>
  );
}
