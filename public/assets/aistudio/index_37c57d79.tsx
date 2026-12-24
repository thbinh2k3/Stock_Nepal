import { useMemo, useState, type ChangeEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Bell,
  BookOpenCheck,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  CloudOff,
  Eye,
  EyeOff,
  FileImage,
  FileText,
  Filter,
  History,
  Home,
  Info,
  ListChecks,
  MapPin,
  MoreHorizontal,
  Package,
  PackageCheck,
  Plus,
  Route,
  ScanLine,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validateStockMovement, type MovementDirection } from "@/lib/inventory-rules";

export const RouteFile = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fieldstock — Warehouse stock, made simple" },
      {
        name: "description",
        content: "A calm, quick stock desk for warehouse teams: log moves, review evidence, and trace every item.",
      },
      { property: "og:title", content: "Fieldstock — Warehouse stock, made simple" },
      {
        property: "og:description",
        content: "A calm, quick stock desk for warehouse teams: log moves, review evidence, and trace every item.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Screen = "home" | "photo" | "ledger" | "count" | "trace";
type Direction = MovementDirection;

type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  category: string;
  location: string;
  unit: string;
  stock: number;
  reorder: number;
  confidential?: boolean;
};

type Movement = {
  id: string;
  itemId: string;
  direction: Direction;
  quantity: number;
  time: string;
  location: string;
  actor: string;
  source: string;
  reference: string;
};

type EntryLine = { id: string; itemId: string; quantity: string };
type DraftLine = { id: string; itemId: string; quantity: string; confidence: number };

const startingItems: InventoryItem[] = [
  {
    id: "pipe",
    sku: "PL-2048",
    name: "HDPE pipe · 20 mm",
    category: "Plumbing",
    location: "Aisle A · Rack 01",
    unit: "lengths",
    stock: 86,
    reorder: 25,
  },
  {
    id: "gloves",
    sku: "SA-1106",
    name: "Nitrile gloves · M",
    category: "Safety",
    location: "Aisle B · Rack 03",
    unit: "boxes",
    stock: 14,
    reorder: 20,
  },
  {
    id: "driver",
    sku: "EL-0824",
    name: "LED driver · 24V",
    category: "Electrical",
    location: "Aisle C · Rack 02",
    unit: "pieces",
    stock: 8,
    reorder: 12,
  },
  {
    id: "tape",
    sku: "PK-0032",
    name: "Packing tape · 48 mm",
    category: "Packing",
    location: "Aisle D · Bin 08",
    unit: "rolls",
    stock: 142,
    reorder: 30,
  },
  {
    id: "ties",
    sku: "EL-0217",
    name: "Cable ties · 200 mm",
    category: "Electrical",
    location: "Aisle C · Bin 11",
    unit: "packs",
    stock: 27,
    reorder: 30,
  },
  {
    id: "glasses",
    sku: "SA-0309",
    name: "Safety glasses",
    category: "Safety",
    location: "Aisle B · Rack 01",
    unit: "pieces",
    stock: 63,
    reorder: 15,
  },
];

const startingMovements: Movement[] = [
  {
    id: "m-1",
    itemId: "gloves",
    direction: "out",
    quantity: 4,
    time: "10:42 am",
    location: "Aisle B · Rack 03",
    actor: "Shift A",
    source: "Quick log",
    reference: "OUT-1042",
  },
  {
    id: "m-2",
    itemId: "pipe",
    direction: "in",
    quantity: 20,
    time: "10:18 am",
    location: "Aisle A · Rack 01",
    actor: "Shift A",
    source: "Delivery note",
    reference: "IN-1018",
  },
  {
    id: "m-3",
    itemId: "tape",
    direction: "out",
    quantity: 6,
    time: "9:56 am",
    location: "Aisle D · Bin 08",
    actor: "Shift B",
    source: "Quick log",
    reference: "OUT-0956",
  },
  {
    id: "m-4",
    itemId: "driver",
    direction: "in",
    quantity: 12,
    time: "9:21 am",
    location: "Aisle C · Rack 02",
    actor: "Shift A",
    source: "Photo review",
    reference: "IN-0921",
  },
];

const navItems: { key: Screen; label: string; icon: typeof Home }[] = [
  { key: "home", label: "Quick log", icon: Home },
  { key: "photo", label: "Photo logbook", icon: BookOpenCheck },
  { key: "ledger", label: "Items & ledger", icon: Package },
  { key: "count", label: "Cycle count", icon: ListChecks },
  { key: "trace", label: "Traceability", icon: Route },
];

function itemLabel(item: InventoryItem) {
  return `${item.name} · ${item.sku}`;
}

function currentTime() {
  return new Intl.DateTimeFormat("en-NP", { hour: "numeric", minute: "2-digit" }).format(new Date());
}

function Index() {
  const [activeScreen, setActiveScreen] = useState<Screen>("home");
  const [items, setItems] = useState(startingItems);
  const [movements, setMovements] = useState(startingMovements);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickDirection, setQuickDirection] = useState<Direction>("in");
  const [quickLines, setQuickLines] = useState<EntryLine[]>([]);
  const [quickPhotoName, setQuickPhotoName] = useState("");
  const [quickNotice, setQuickNotice] = useState("");
  const [queueOpen, setQueueOpen] = useState(false);
  const [ledgerQuery, setLedgerQuery] = useState("");
  const [topSearch, setTopSearch] = useState("");
  const [ledgerFilter, setLedgerFilter] = useState<"all" | "low">("all");
  const [selectedItemId, setSelectedItemId] = useState("gloves");
  const [cycleCounts, setCycleCounts] = useState<Record<string, string>>({
    gloves: "12",
    driver: "8",
    tape: "144",
  });
  const [countSubmitted, setCountSubmitted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoNotice, setPhotoNotice] = useState("");
  const [photoConfirmOpen, setPhotoConfirmOpen] = useState(false);
  const [evidenceOnly, setEvidenceOnly] = useState(false);
  const [photoLines, setPhotoLines] = useState<DraftLine[]>([
    { id: "ocr-1", itemId: "gloves", quantity: "6", confidence: 92 },
    { id: "ocr-2", itemId: "tape", quantity: "4", confidence: 64 },
  ]);
  const [coordinatesVisible, setCoordinatesVisible] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [copyNotice, setCopyNotice] = useState("");

  const lowStockItems = items.filter((item) => item.stock <= item.reorder);
  const selectedItem = items.find((item) => item.id === selectedItemId) ?? items[0];

  const quickIssue = useMemo(() => {
    const stagedBalances = new Map<string, number>();
    for (const line of quickLines) {
      const item = items.find((candidate) => candidate.id === line.itemId);
      if (!item) return { lineId: line.id, message: "Choose an item before posting." };
      const available = stagedBalances.get(item.id) ?? item.stock;
      const validation = validateStockMovement(quickDirection, available, Number(line.quantity));
      if (!validation.ok) return { lineId: line.id, message: validation.message };
      stagedBalances.set(item.id, validation.resultingBalance);
    }
    return null;
  }, [items, quickDirection, quickLines]);

  const photoIssue = photoLines.find((line) => {
    const item = items.find((candidate) => candidate.id === line.itemId);
    return !item || !validateStockMovement("in", item.stock, Number(line.quantity)).ok;
  });

  const filteredItems = items.filter((item) => {
    const matchesText = `${item.name} ${item.sku} ${item.category} ${item.location}`
      .toLocaleLowerCase()
      .includes(ledgerQuery.trim().toLocaleLowerCase());
    const matchesFilter = ledgerFilter === "all" || item.stock <= item.reorder;
    return matchesText && matchesFilter;
  });

  function openQuick(direction: Direction, itemId?: string) {
    setQuickDirection(direction);
    setQuickLines([{ id: `line-${Date.now()}`, itemId: itemId ?? items[0]?.id ?? "", quantity: "1" }]);
    setQuickPhotoName("");
    setQuickNotice("");
    setQuickOpen(true);
  }

  function changeQuickLine(lineId: string, patch: Partial<EntryLine>) {
    setQuickLines((current) =>
      current.map((line) => (line.id === lineId ? { ...line, ...patch } : line)),
    );
  }

  function postQuickEntry() {
    if (quickIssue || quickLines.length === 0) return;
    const time = currentTime();
    setItems((current) =>
      current.map((item) => {
        const total = quickLines
          .filter((line) => line.itemId === item.id)
          .reduce((sum, line) => sum + Number(line.quantity), 0);
        if (total === 0) return item;
        return { ...item, stock: item.stock + (quickDirection === "in" ? total : -total) };
      }),
    );
    const nextMovements = quickLines.flatMap((line, index) => {
      const item = items.find((candidate) => candidate.id === line.itemId);
      if (!item) return [];
      return [
        {
          id: `local-${Date.now()}-${index}`,
          itemId: item.id,
          direction: quickDirection,
          quantity: Number(line.quantity),
          time,
          location: item.location,
          actor: "Current shift",
          source: quickPhotoName ? "Photo attached" : "Quick log",
          reference: quickDirection === "in" ? "LOCAL-IN" : "LOCAL-OUT",
        },
      ];
    });
    setMovements((current) => [...nextMovements, ...current]);
    setQuickNotice("Stock movement added to this preview.");
    setQuickOpen(false);
  }

  function changeDraftLine(lineId: string, patch: Partial<DraftLine>) {
    setPhotoLines((current) =>
      current.map((line) => (line.id === lineId ? { ...line, ...patch } : line)),
    );
  }

  function postPhotoDraft() {
    if (photoIssue || evidenceOnly) return;
    setItems((current) =>
      current.map((item) => {
        const total = photoLines
          .filter((line) => line.itemId === item.id)
          .reduce((sum, line) => sum + Number(line.quantity), 0);
        return total === 0 ? item : { ...item, stock: item.stock + total };
      }),
    );
    const time = currentTime();
    const nextMovements = photoLines.flatMap((line, index) => {
      const item = items.find((candidate) => candidate.id === line.itemId);
      if (!item) return [];
      return [
        {
          id: `photo-${Date.now()}-${index}`,
          itemId: item.id,
          direction: "in" as const,
          quantity: Number(line.quantity),
          time,
          location: item.location,
          actor: "Current shift",
          source: "Confirmed photo draft",
          reference: "PHOTO-REVIEW",
        },
      ];
    });
    setMovements((current) => [...nextMovements, ...current]);
    setPhotoConfirmOpen(false);
    setPhotoNotice("Reviewed lines posted. The original evidence is still attached.");
    setEvidenceOnly(false);
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>, destination: "quick" | "logbook") {
    const file = event.target.files?.[0];
    if (!file) return;
    if (destination === "quick") {
      setQuickPhotoName(file.name);
    } else {
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
      setPhotoNotice(`${file.name} is ready for review.`);
      setEvidenceOnly(false);
    }
    event.target.value = "";
  }

  function changeCycleCount(itemId: string, value: string) {
    setCycleCounts((current) => ({ ...current, [itemId]: value }));
    setCountSubmitted(false);
  }

  async function copyRouteSummary() {
    const summary = "Origin → Company → Customer · Fieldstock sample traceability route";
    try {
      await navigator.clipboard.writeText(summary);
      setCopyNotice("Route summary copied.");
    } catch {
      setCopyNotice("Copy is unavailable in this preview. Route summary is ready above.");
    }
  }

  const selectedItemMovements = movements.filter((movement) => movement.itemId === selectedItem?.id);

  return (
    <div className="fieldstock-frame">
      <aside className="fieldstock-sidebar" aria-label="Main navigation">
        <div className="brand-lockup">
          <div className="brand-symbol" aria-hidden="true"><PackageCheck size={22} strokeWidth={2.2} /></div>
          <div className="brand-copy"><span className="brand-name">Fieldstock</span><span className="brand-caption">WAREHOUSE DESK</span></div>
          <button className="sidebar-collapse" aria-label="Collapse navigation" type="button"><ChevronDown size={16} /></button>
        </div>

        <div className="warehouse-switcher">
          <div className="warehouse-avatar"><MapPin size={16} /></div>
          <div className="warehouse-copy"><span className="warehouse-label">YOUR WORKSPACE</span><strong>Kathmandu warehouse</strong><span>Main storeroom</span></div>
          <ChevronDown className="warehouse-chevron" size={15} />
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`side-nav-link${activeScreen === key ? " is-active" : ""}`}
              aria-current={activeScreen === key ? "page" : undefined}
              onClick={() => setActiveScreen(key)}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {key === "photo" && <span className="nav-count">2</span>}
              {key === "ledger" && <span className="nav-count">{lowStockItems.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <div className="sidebar-note-icon"><ShieldCheck size={16} /></div>
          <div><strong>Internal workspace</strong><span>Stock details stay with your team.</span></div>
        </div>

        <div className="sidebar-bottom">
          <button className="side-nav-link" type="button" onClick={() => setQueueOpen(true)}><Info size={18} /><span>About this preview</span></button>
          <div className="profile-row">
            <div className="profile-avatar">WS</div>
            <div className="profile-copy"><strong>Warehouse team</strong><span>Morning shift</span></div>
            <button className="profile-menu" aria-label="More team options" type="button"><MoreHorizontal size={19} /></button>
          </div>
        </div>
      </aside>

      <div className="fieldstock-content">
        <header className="topbar">
          <div className="topbar-mobile-brand">
            <div className="brand-symbol brand-symbol--small" aria-hidden="true"><PackageCheck size={18} /></div>
            <span>Fieldstock</span>
          </div>
          <div className="topbar-location"><MapPin size={16} /><span>Kathmandu warehouse</span><ChevronDown size={14} /></div>
          <div className="topbar-actions">
            <form
              className="global-search"
              onSubmit={(event) => {
                event.preventDefault();
                setLedgerQuery(topSearch);
                setLedgerFilter("all");
                setActiveScreen("ledger");
              }}
            >
              <Search size={16} />
              <Input
                aria-label="Search items and SKUs"
                value={topSearch}
                onChange={(event) => setTopSearch(event.target.value)}
                placeholder="Search items or SKU"
              />
              <kbd>/</kbd>
            </form>
            <button className="queue-pill" type="button" onClick={() => setQueueOpen(true)}><CloudOff size={15} /><span>Offline</span><span className="queue-number">3</span></button>
            <button className="top-icon-button" type="button" aria-label="Notifications" onClick={() => setQueueOpen(true)}><Bell size={18} /><span className="notification-dot" /></button>
            <div className="top-avatar" aria-label="Warehouse team">WS</div>
          </div>
        </header>

        <main className="screen-content">
          <div className="sample-banner"><span className="sample-dot" /> Sample inventory data <span className="banner-separator">·</span> changes in this preview reset when refreshed <button type="button" onClick={() => setQueueOpen(true)} aria-label="About sample data"><Info size={14} /></button></div>

          {activeScreen === "home" && (
            <>
              <div className="page-heading page-heading--home">
                <div>
                  <div className="eyebrow"><CalendarDays size={14} /> MONDAY, 18 AUGUST <span className="eyebrow-dot">·</span> MORNING SHIFT</div>
                  <h1>Good morning, team <span className="heading-sparkle"><Sparkles size={22} /></span></h1>
                  <p>Here’s the stock picture. Let’s keep things moving.</p>
                </div>
                <Button className="multi-line-button" onClick={() => openQuick("in")}><Plus size={17} /> Multi-line log</Button>
              </div>

              <section className="metric-grid" aria-label="Stock summary">
                <SummaryCard icon={Package} label="Items tracked" value="1,248" detail="Across 6 categories" tone="green" />
                <SummaryCard icon={CircleAlert} label="Need a top-up" value={String(lowStockItems.length + 15)} detail="3 need attention today" tone="amber" />
                <SummaryCard icon={Activity} label="Moves today" value={String(42 + movements.length - startingMovements.length)} detail="21 in · 21 out" tone="blue" />
                <SummaryCard icon={CloudOff} label="Waiting to sync" value="3" detail="Saved on this device" tone="sage" />
              </section>

              <section className="action-grid" aria-label="Quick stock actions">
                <button className="stock-action stock-action--in" type="button" onClick={() => openQuick("in")}>
                  <div className="stock-action-copy"><span className="action-kicker">RECEIVING</span><strong>Stock IN</strong><span>Log a delivery, return, or adjustment.</span><span className="action-cta">Start stock IN <ArrowRight size={16} /></span></div>
                  <div className="action-icon"><ArrowDownToLine size={25} /></div>
                  <div className="action-decoration action-decoration--in" aria-hidden="true"><span /><span /><span /></div>
                </button>
                <button className="stock-action stock-action--out" type="button" onClick={() => openQuick("out")}>
                  <div className="stock-action-copy"><span className="action-kicker">DISPATCH</span><strong>Stock OUT</strong><span>Record items heading to a team or customer.</span><span className="action-cta">Start stock OUT <ArrowRight size={16} /></span></div>
                  <div className="action-icon"><ArrowUpFromLine size={25} /></div>
                  <div className="action-decoration action-decoration--out" aria-hidden="true"><span /><span /><span /></div>
                </button>
              </section>

              {quickNotice && <div className="notice notice--success" role="status"><CheckCircle2 size={17} />{quickNotice}<button type="button" onClick={() => setQuickNotice("")} aria-label="Dismiss message"><X size={15} /></button></div>}

              <section className="dashboard-grid dashboard-grid--main">
                <div className="panel pinned-panel">
                  <div className="panel-heading">
                    <div><div className="section-overline">FAST ACCESS</div><h2>Pinned items</h2><p>Things your team reaches for most.</p></div>
                    <button className="text-action" type="button" onClick={() => setActiveScreen("ledger")}>See all items <ChevronRight size={15} /></button>
                  </div>
                  <div className="pinned-list">
                    {[items[0], items[1], items[3]].filter((item): item is InventoryItem => Boolean(item)).map((item, index) => (
                      <div className="pinned-item" key={item.id}>
                        <div className={`item-thumb item-thumb--${index + 1}`}><Package size={19} /></div>
                        <div className="pinned-item-copy"><strong>{item.name}</strong><span>{item.sku} <span className="item-separator">·</span> {item.location.split(" · ")[0]}</span></div>
                        <div className="pinned-stock"><strong>{item.stock}</strong><span>{item.unit}</span></div>
                        <StockState item={item} />
                        <button className="quick-item-action" type="button" aria-label={`Log movement for ${item.name}`} onClick={() => openQuick("in", item.id)}><Plus size={17} /></button>
                      </div>
                    ))}
                  </div>
                  <button className="pinned-footer" type="button" onClick={() => setActiveScreen("ledger")}><span><Search size={16} /> Find another SKU</span><span className="shortcut-hint">1,000+ items <ChevronRight size={14} /></span></button>
                </div>

                <div className="panel attention-panel">
                  <div className="panel-heading panel-heading--compact">
                    <div><div className="section-overline section-overline--warning">KEEP AN EYE ON</div><h2>Running low</h2></div>
                    <span className="attention-count">{lowStockItems.length}</span>
                  </div>
                  {lowStockItems.length > 0 ? <div className="low-stock-list">
                    {lowStockItems.slice(0, 3).map((item) => (
                      <button className="low-stock-item" key={item.id} type="button" onClick={() => { setSelectedItemId(item.id); setActiveScreen("ledger"); }}>
                        <span className="low-stock-mark"><CircleAlert size={16} /></span>
                        <span className="low-stock-copy"><strong>{item.name}</strong><span>{item.stock} {item.unit} <span className="item-separator">·</span> min {item.reorder}</span></span>
                        <ChevronRight size={16} />
                      </button>
                    ))}
                  </div> : <div className="empty-low-stock"><CheckCircle2 size={20} /><span>All items are above their reorder point.</span></div>}
                  <button className="attention-footer" type="button" onClick={() => { setLedgerFilter("low"); setActiveScreen("ledger"); }}>Review low stock <ArrowRight size={15} /></button>
                </div>
              </section>

              <section className="panel activity-panel">
                <div className="panel-heading">
                  <div><div className="section-overline">THE PAPER TRAIL, MADE CLEAR</div><h2>Recent movements</h2><p>Every change stays easy to follow.</p></div>
                  <Button variant="outline" className="small-outline-button" onClick={() => setActiveScreen("ledger")}><History size={15} /> Full ledger</Button>
                </div>
                <MovementTable movements={movements.slice(0, 4)} items={items} compact />
              </section>

              <div className="privacy-footer"><ShieldCheck size={15} /><span>Internal workspace</span><span className="footer-divider">·</span><span>Every stock change leaves a trail</span><span className="footer-spacer" /><span>Sample mode</span></div>
            </>
          )}

          {activeScreen === "photo" && (
            <section className="screen-stack">
              <div className="page-heading">
                <div><div className="eyebrow"><BookOpenCheck size={14} /> EVIDENCE FIRST</div><h1>Photo Logbook</h1><p>Bring the paper book along. You stay in control of every line.</p></div>
                <label className="button-label-primary"><Camera size={17} /> Add ledger photo<input className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => choosePhoto(event, "logbook")} /></label>
              </div>

              <div className="review-safety"><ShieldCheck size={19} /><div><strong>Nothing posts automatically.</strong><span>Check each draft line first. Stock changes only after you confirm.</span></div><span className="review-safety-tag">OPERATOR REVIEW</span></div>

              {photoNotice && <div className="notice notice--success" role="status"><CheckCircle2 size={17} />{photoNotice}<button type="button" onClick={() => setPhotoNotice("")} aria-label="Dismiss message"><X size={15} /></button></div>}

              <div className="photo-review-layout">
                <div className="panel evidence-panel">
                  <div className="panel-heading panel-heading--compact"><div><div className="section-overline">ORIGINAL EVIDENCE</div><h2>{photoPreview ? "Your ledger photo" : "Example ledger photo"}</h2></div><button className="quiet-icon-button" aria-label="More evidence options" type="button"><MoreHorizontal size={20} /></button></div>
                  {photoPreview ? <div className="uploaded-photo-frame"><img src={photoPreview} alt="Uploaded warehouse ledger evidence" /></div> : <div className="paper-photo" aria-label="Illustration of a sample paper stock ledger">
                    <div className="paper-photo-header"><span>STORE BOOK</span><span>PAGE 028</span></div>
                    <div className="paper-photo-date">Date: 18 / 08 <span>Morning</span></div>
                    <div className="paper-table-row paper-table-head"><span>ITEM / DETAILS</span><span>IN</span><span>OUT</span><span>BAL.</span></div>
                    <div className="paper-table-row"><span>Gloves M · B03</span><span>6</span><span>—</span><span>20</span></div>
                    <div className="paper-table-row paper-table-row--marked"><span>Packing tape · D08</span><span>4</span><span>—</span><span>146</span></div>
                    <div className="paper-table-row"><span>Received from: supply run</span><span /><span /><span /></div>
                    <div className="paper-stamp">RECEIVED<br />SHIFT A</div>
                    <div className="paper-photo-foot"><span>2 lines to review</span><span>•••••••</span></div>
                  </div>}
                  <div className="evidence-meta"><span className="evidence-file-icon"><FileImage size={17} /></span><span><strong>{photoPreview ? "Photo attached from this device" : "Demo · receiving ledger, page 28"}</strong><small>Evidence stays alongside the movement.</small></span><span className="private-tag"><ShieldCheck size={13} /> INTERNAL</span></div>
                  <div className="photo-tools"><span><ScanLine size={15} /> Draft scan ready</span><span className="confidence-overall">2 draft lines</span></div>
                </div>

                <div className="panel draft-panel">
                  <div className="panel-heading panel-heading--compact"><div><div className="section-overline">CHECK BEFORE POSTING</div><h2>Draft line items <span className="draft-count">{photoLines.length}</span></h2></div><span className="draft-created"><Clock3 size={14} /> just now</span></div>
                  <div className="draft-intro"><Sparkles size={16} /><span>We read the page. Please confirm the item and quantity in each line.</span></div>
                  <div className="draft-lines">
                    {photoLines.map((line, index) => {
                      const lineItem = items.find((candidate) => candidate.id === line.itemId);
                      return <div className="draft-line" key={line.id}>
                        <div className="draft-line-top"><span className="draft-line-number">0{index + 1}</span><span className={`confidence-tag${line.confidence < 75 ? " confidence-tag--check" : ""}`}>{line.confidence}% read {line.confidence < 75 && <span>· check</span>}</span><button className="quiet-icon-button draft-remove" type="button" aria-label={`Remove draft line ${index + 1}`} onClick={() => setPhotoLines((current) => current.filter((candidate) => candidate.id !== line.id))}><Trash2 size={15} /></button></div>
                        <label className="field-label" htmlFor={`draft-item-${line.id}`}>Item</label>
                        <Select value={line.itemId} onValueChange={(value) => changeDraftLine(line.id, { itemId: value })}>
                          <SelectTrigger id={`draft-item-${line.id}`} aria-label={`Item for draft line ${index + 1}`} className="field-select"><SelectValue placeholder="Choose a stock item" /></SelectTrigger>
                          <SelectContent>{items.map((item) => <SelectItem key={item.id} value={item.id}>{itemLabel(item)}</SelectItem>)}</SelectContent>
                        </Select>
                        <div className="draft-quantity-row"><div><label className="field-label" htmlFor={`draft-qty-${line.id}`}>Quantity in book</label><Input id={`draft-qty-${line.id}`} type="number" min="1" inputMode="numeric" value={line.quantity} onChange={(event) => changeDraftLine(line.id, { quantity: event.target.value })} /></div><div className="draft-unit"><span>Unit</span><strong>{lineItem?.unit ?? "—"}</strong></div><div className="draft-unit"><span>Entry</span><strong className="movement-in-text"><ArrowDownToLine size={13} /> IN</strong></div></div>
                      </div>;
                    })}
                    <button className="add-draft-line" type="button" onClick={() => { const first = items[0]; if (first) setPhotoLines((current) => [...current, { id: `ocr-${Date.now()}`, itemId: first.id, quantity: "1", confidence: 100 }]); }}><Plus size={16} /> Add a line from the photo</button>
                  </div>
                  {photoIssue && !evidenceOnly && <div className="inline-warning" role="alert"><CircleAlert size={16} />Check that every draft quantity is a positive number.</div>}
                  {evidenceOnly ? <div className="evidence-only-state"><FileText size={17} /><span>Saved as evidence only. No stock change was made.</span></div> : <div className="draft-actions"><Button variant="outline" className="evidence-only-button" onClick={() => { setEvidenceOnly(true); setPhotoNotice("Saved as evidence only. No stock change was made."); }}><FileImage size={16} /> Keep as Evidence Only</Button><Button className="confirm-post-button" disabled={Boolean(photoIssue) || photoLines.length === 0} onClick={() => setPhotoConfirmOpen(true)}><Check size={17} /> Confirm &amp; Post</Button></div>}
                  <p className="draft-footnote"><Info size={14} /> Review is required before anything reaches the stock ledger.</p>
                </div>
              </div>

              <div className="panel evidence-history"><div className="panel-heading panel-heading--compact"><div><div className="section-overline">KEPT WITH THE RECORD</div><h2>Recent photo evidence</h2></div><button className="text-action" type="button" onClick={() => setActiveScreen("ledger")}>See movement history <ChevronRight size={15} /></button></div><div className="evidence-history-row"><div className="evidence-history-icon"><FileText size={17} /></div><div><strong>Delivery book · page 27</strong><span>Yesterday, 4:18 pm <span className="item-separator">·</span> 1 line confirmed</span></div><span className="status-chip status-chip--posted"><CheckCircle2 size={13} /> Posted by operator</span></div></div>
            </section>
          )}

          {activeScreen === "ledger" && (
            <section className="screen-stack">
              <div className="page-heading">
                <div><div className="eyebrow"><Package size={14} /> STOCK CATALOGUE</div><h1>Items &amp; ledger</h1><p>Find a SKU, check its balance, and follow every movement.</p></div>
                <Button className="multi-line-button" onClick={() => openQuick("in")}><Plus size={17} /> Log stock</Button>
              </div>
              <div className="ledger-summary-strip"><div><span className="ledger-summary-icon"><Package size={17} /></span><span><strong>1,248</strong><small>items in catalogue</small></span></div><div><span className="ledger-summary-icon ledger-summary-icon--warning"><CircleAlert size={17} /></span><span><strong>{lowStockItems.length + 15}</strong><small>below reorder point</small></span></div><div><span className="ledger-summary-icon ledger-summary-icon--blue"><History size={17} /></span><span><strong>{movements.length + 38}</strong><small>movements this week</small></span></div><div className="ledger-summary-note"><ShieldCheck size={16} /> Append-only movement history</div></div>
              <div className="ledger-layout">
                <div className="panel ledger-table-panel">
                  <div className="ledger-toolbar"><div className="ledger-search"><Search size={16} /><Input aria-label="Search ledger items" placeholder="Name, SKU, or shelf" value={ledgerQuery} onChange={(event) => setLedgerQuery(event.target.value)} /></div><div className="filter-tabs" role="group" aria-label="Filter stock items"><button type="button" aria-pressed={ledgerFilter === "all"} className={ledgerFilter === "all" ? "is-selected" : ""} onClick={() => setLedgerFilter("all")}>All items</button><button type="button" aria-pressed={ledgerFilter === "low"} className={ledgerFilter === "low" ? "is-selected" : ""} onClick={() => setLedgerFilter("low")}><CircleAlert size={14} /> Low stock</button></div><button className="filter-icon-button" type="button" onClick={() => setLedgerFilter((current) => current === "all" ? "low" : "all")} aria-label="Toggle low stock filter"><Filter size={16} /></button></div>
                  <div className="table-scroll"><table className="data-table ledger-table"><thead><tr><th>ITEM / SKU</th><th>LOCATION</th><th>ON HAND</th><th>REORDER AT</th><th>STATUS</th><th><span className="sr-only">Select item</span></th></tr></thead><tbody>
                    {filteredItems.map((item) => <tr key={item.id} className={selectedItemId === item.id ? "is-row-selected" : ""} onClick={() => setSelectedItemId(item.id)}>
                      <td><button className="table-item-button" type="button" onClick={() => setSelectedItemId(item.id)}><span className="table-item-icon"><Package size={17} /></span><span><strong>{item.name}</strong><small>{item.sku} <span className="item-separator">·</span> {item.category}</small></span></button></td>
                      <td><span className="location-cell"><MapPin size={13} />{item.location}</span></td><td><strong className="table-quantity">{item.stock}</strong><span className="table-unit"> {item.unit}</span></td><td>{item.reorder} <span className="table-unit">{item.unit}</span></td><td><StockState item={item} /></td><td><button className="row-more-button" type="button" aria-label={`Open ${item.name} history`} onClick={(event) => { event.stopPropagation(); setSelectedItemId(item.id); }}><ChevronRight size={17} /></button></td>
                    </tr>)}
                  </tbody></table>{filteredItems.length === 0 && <div className="ledger-empty"><Search size={22} /><strong>No matching stock items</strong><span>Try a shorter name or another SKU.</span></div>}</div>
                  <div className="table-footer"><span>Showing {filteredItems.length} sample items</span><span>Catalogue preview <ChevronDown size={14} /></span></div>
                </div>

                {selectedItem && <aside className="panel item-detail-panel" aria-label={`${selectedItem.name} stock details`}>
                  <div className="item-detail-top"><div className="item-detail-icon"><Package size={21} /></div><button className="quiet-icon-button" aria-label="More item options" type="button"><MoreHorizontal size={19} /></button></div>
                  <div className="item-detail-title"><span className="section-overline">{selectedItem.sku}</span><h2>{selectedItem.name}</h2><span className="item-category-tag">{selectedItem.category}</span></div>
                  {selectedItem.confidential && <span className="private-tag"><ShieldCheck size={13} /> INTERNAL</span>}
                  <div className="on-hand-card"><span>Current balance</span><strong>{selectedItem.stock}<small> {selectedItem.unit}</small></strong><div><span>{selectedItem.location}</span><StockState item={selectedItem} /></div></div>
                  <div className="detail-actions"><Button onClick={() => openQuick("in", selectedItem.id)}><ArrowDownToLine size={15} /> Stock IN</Button><Button variant="outline" onClick={() => openQuick("out", selectedItem.id)}><ArrowUpFromLine size={15} /> Stock OUT</Button></div>
                  <div className="detail-ledger-heading"><div><span className="section-overline">AUDIT TRAIL</span><h3>Recent movements</h3></div><History size={16} /></div>
                  <div className="mini-history">{selectedItemMovements.length ? selectedItemMovements.slice(0, 4).map((movement) => <div className="mini-history-row" key={movement.id}><span className={`history-dot history-dot--${movement.direction}`} /><span><strong>{movement.direction === "in" ? "Stock IN" : "Stock OUT"} <small>· {movement.quantity} {selectedItem.unit}</small></strong><span>{movement.time} · {movement.actor}</span><span className="history-reference">{movement.reference} · {movement.source}</span></span><ChevronRight size={14} /></div>) : <div className="mini-history-empty">No movement has been recorded for this item yet.</div>}</div>
                  <div className="confidential-note"><ShieldCheck size={15} /><span>Internal stock record</span><span className="footer-spacer" /><EyeOff size={14} /></div>
                </aside>}
              </div>
            </section>
          )}

          {activeScreen === "count" && (
            <section className="screen-stack">
              <div className="page-heading">
                <div><div className="eyebrow"><ClipboardCheck size={14} /> STOCK CHECK</div><h1>Cycle count</h1><p>Count what’s on the shelf. Differences wait for approval.</p></div>
                <Button variant="outline" className="small-outline-button"><CalendarDays size={15} /> Today’s count</Button>
              </div>
              <div className="count-intro-card"><div className="count-intro-icon"><ListChecks size={20} /></div><div><strong>Count first, reconcile second.</strong><span>System balances stay untouched until a supervisor approves the variance.</span></div><span className="status-chip status-chip--review"><Clock3 size={13} /> Draft count</span></div>
              {countSubmitted && <div className="notice notice--success" role="status"><CheckCircle2 size={17} />Count submitted for supervisor review. System stock has not changed.</div>}
              <div className="panel count-panel"><div className="count-panel-heading"><div><div className="section-overline">AISLE B · SAFETY &amp; AISLE C · ELECTRICAL</div><h2>Count sheet <span className="draft-count">3</span></h2><p>Compare the shelf with the system balance.</p></div><span className="count-date"><CalendarDays size={15} /> 18 Aug · Shift A</span></div>
                <div className="table-scroll"><table className="data-table count-table"><thead><tr><th>ITEM</th><th>SYSTEM QTY</th><th>COUNTED QTY</th><th>VARIANCE</th><th>REASON</th><th>APPROVAL</th></tr></thead><tbody>
                  {[items[1], items[2], items[3]].filter((item): item is InventoryItem => Boolean(item)).map((item) => {
                    const countedText = cycleCounts[item.id] ?? String(item.stock);
                    const counted = Number(countedText);
                    const difference = Number.isFinite(counted) ? counted - item.stock : 0;
                    return <tr key={item.id}><td><span className="count-item"><span className="table-item-icon"><Package size={16} /></span><span><strong>{item.name}</strong><small>{item.sku} · {item.location.split(" · ")[0]}</small></span></span></td><td><strong>{item.stock}</strong><span className="table-unit"> {item.unit}</span></td><td><Input className="count-input" aria-label={`Count for ${item.name}`} type="number" min="0" inputMode="numeric" value={countedText} onChange={(event) => changeCycleCount(item.id, event.target.value)} /></td><td><span className={`variance-badge${difference === 0 ? " variance-badge--zero" : difference < 0 ? " variance-badge--negative" : " variance-badge--positive"}`}>{difference > 0 ? "+" : ""}{difference}</span></td><td><Select defaultValue={difference === 0 ? "matched" : difference < 0 ? "shelf" : "receiving"}><SelectTrigger className="reason-select" aria-label={`Reason for ${item.name} variance`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="matched">Matches shelf</SelectItem><SelectItem value="shelf">Shelf count differs</SelectItem><SelectItem value="receiving">Unlogged delivery</SelectItem><SelectItem value="damaged">Damaged / lost</SelectItem><SelectItem value="other">Other · add note</SelectItem></SelectContent></Select></td><td><span className={`status-chip${difference === 0 ? " status-chip--posted" : " status-chip--review"}`}>{difference === 0 ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}{difference === 0 ? "Matched" : "Needs approval"}</span></td></tr>;
                  })}
                </tbody></table></div>
                <div className="count-panel-footer"><div className="count-variance-note"><CircleAlert size={16} /><span>Variances are saved for review — never applied without approval.</span></div><Button className="confirm-post-button" onClick={() => setCountSubmitted(true)}><Send size={16} /> Submit for approval</Button></div>
              </div>
              <div className="count-approval-note"><ShieldCheck size={16} /><span>Approval trail</span><span className="footer-divider">·</span><span>Supervisor approval is required before balances can change.</span></div>
            </section>
          )}

          {activeScreen === "trace" && (
            <section className="screen-stack">
              <div className="page-heading">
                <div><div className="eyebrow"><Route size={14} /> SECONDARY WORKSPACE</div><h1>Traceability</h1><p>Follow an item’s journey when you need the full picture.</p></div>
                <Button variant="outline" className="small-outline-button" onClick={() => { setExportOpen(true); setCopyNotice(""); }}><FileText size={15} /> Preview export</Button>
              </div>
              <div className="trace-intro"><div className="trace-intro-mark"><Route size={19} /></div><div><strong>Origin → Company → Customer</strong><span>TV2 lineage is kept here, out of the daily stock log.</span></div><span className="trace-mode-label">PRIVATE BY DEFAULT</span></div>
              <div className="trace-layout">
                <div className="panel trace-route-panel"><div className="panel-heading"><div><div className="section-overline">SAMPLE ITEM · EL-0824</div><h2>LED driver · 24V</h2><p>Route preview · replace these sample locations.</p></div><button className="route-export-icon" type="button" aria-label="Preview traceability export" onClick={() => setExportOpen(true)}><ArrowRight size={17} /></button></div>
                  <div className="route-summary-strip"><div><span>ROUTE POINTS</span><strong>03</strong></div><div><span>TRACE STATUS</span><strong className="trace-active-status"><span /> Ready to preview</strong></div><div><span>LAST CHECKED</span><strong>Today · 10:18 am</strong></div></div>
                  <div className="route-timeline">
                    <TracePoint step="01" label="Origin" title="Birgunj distribution yard" detail="Goods received · batch TV2-0824" icon={Package} coordinatesVisible={coordinatesVisible} coordinates="27.0104° N  ·  84.8772° E" />
                    <TracePoint step="02" label="Company" title="Kathmandu warehouse" detail="Current holder · main storeroom" icon={Users} coordinatesVisible={coordinatesVisible} coordinates="27.7172° N  ·  85.3240° E" />
                    <TracePoint step="03" label="Customer" title="Butwal project site" detail="Planned destination · delivery pending" icon={MapPin} coordinatesVisible={coordinatesVisible} coordinates="27.7000° N  ·  83.4480° E" last />
                  </div>
                  <div className="route-privacy-note"><ShieldCheck size={16} /><span>Location coordinates are masked until you reveal them.</span><button type="button" className="text-action" onClick={() => setCoordinatesVisible((current) => !current)}>{coordinatesVisible ? <><EyeOff size={14} /> Hide coordinates</> : <><Eye size={14} /> Show coordinates</>}</button></div>
                </div>
                <aside className="trace-side-column">
                  <div className="panel trace-item-card"><div className="section-overline">ITEM IN FOCUS</div><div className="trace-item-illustration"><Package size={29} /></div><h3>LED driver · 24V</h3><span className="trace-sku">EL-0824 <span className="item-separator">·</span> Electrical</span><div className="trace-item-balance"><span>System balance</span><strong>{items.find((item) => item.id === "driver")?.stock ?? 0} <small>pieces</small></strong></div><div className="trace-item-private"><ShieldCheck size={14} /> Internal · limited view</div></div>
                  <div className="panel trace-export-card"><div className="trace-export-icon"><FileText size={18} /></div><h3>Need a hand-off record?</h3><p>Preview the Origin → Company → Customer route before sharing with your team.</p><Button variant="outline" onClick={() => { setExportOpen(true); setCopyNotice(""); }}>Open export preview <ArrowRight size={15} /></Button><span className="trace-export-lock"><ShieldCheck size={13} /> Internal use</span></div>
                </aside>
              </div>
              <div className="trace-footer-note"><Info size={15} /><span>Traceability is an optional deeper view. Daily IN / OUT activity remains on Quick log.</span></div>
            </section>
          )}

          <footer className="screen-footer"><span>Fieldstock</span><span className="footer-divider">·</span><span>Made for the warehouse floor</span><span className="footer-spacer" /><span className="sample-footer-dot" /> Sample preview</footer>
        </main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map(({ key, label, icon: Icon }) => <button key={key} type="button" className={activeScreen === key ? "is-active" : ""} aria-current={activeScreen === key ? "page" : undefined} onClick={() => setActiveScreen(key)}><Icon size={19} /><span>{label.replace("Items & ledger", "Items")}</span></button>)}
      </nav>

      <Dialog open={quickOpen} onOpenChange={setQuickOpen}>
        <DialogContent className="quick-dialog">
          <DialogHeader className="quick-dialog-header"><div className={`quick-dialog-mark${quickDirection === "out" ? " quick-dialog-mark--out" : ""}`}>{quickDirection === "in" ? <ArrowDownToLine size={20} /> : <ArrowUpFromLine size={20} />}</div><div><DialogTitle>Log stock {quickDirection.toUpperCase()}</DialogTitle><DialogDescription>Quick, clear, and attached to the movement trail.</DialogDescription></div></DialogHeader>
          <div className="quick-dialog-body">
            <div className="transaction-summary"><div><span>DATE &amp; TIME</span><strong>Today · now</strong></div><div><span>LOCATION</span><strong>Kathmandu warehouse <ChevronDown size={13} /></strong></div><div><span>RECORDED BY</span><strong>Current shift</strong></div></div>
            <div className="quick-lines-header"><div><span className="section-overline">ITEMS IN THIS MOVE</span><span className="quick-line-hint">Scan, search, or choose from recent SKUs.</span></div><span className="multi-entry-label"><ListChecks size={14} /> MULTI-LINE</span></div>
            <div className="quick-entry-lines">{quickLines.map((line, index) => <div className="quick-entry-line" key={line.id}>
              <div className="quick-entry-index">{String(index + 1).padStart(2, "0")}</div>
              <div className="quick-entry-item"><label className="field-label" htmlFor={`quick-sku-${line.id}`}>Item / SKU</label><Select value={line.itemId} onValueChange={(value) => changeQuickLine(line.id, { itemId: value })}><SelectTrigger id={`quick-sku-${line.id}`} className="field-select"><SelectValue placeholder="Find item or SKU" /></SelectTrigger><SelectContent>{items.map((item) => <SelectItem key={item.id} value={item.id}>{itemLabel(item)}</SelectItem>)}</SelectContent></Select></div>
              <div className="quick-entry-qty"><label className="field-label" htmlFor={`quick-qty-${line.id}`}>Quantity</label><Input id={`quick-qty-${line.id}`} aria-label={`Quantity for line ${index + 1}`} type="number" min="1" inputMode="numeric" value={line.quantity} onChange={(event) => changeQuickLine(line.id, { quantity: event.target.value })} /></div>
              <button className="quiet-icon-button remove-line-button" type="button" aria-label={`Remove line ${index + 1}`} disabled={quickLines.length === 1} onClick={() => setQuickLines((current) => current.filter((candidate) => candidate.id !== line.id))}><Trash2 size={16} /></button>
            </div>)}</div>
            <button className="add-quick-line" type="button" onClick={() => setQuickLines((current) => [...current, { id: `line-${Date.now()}`, itemId: items[0]?.id ?? "", quantity: "1" }])}><Plus size={16} /> Add another line <span>· another SKU, same movement</span></button>
            {quickIssue && <div className="inline-warning" role="alert"><CircleAlert size={16} /><span>{quickIssue.message}</span></div>}
            <div className="quick-attachment-row"><input id="quick-evidence" className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event) => choosePhoto(event, "quick")} /><label className="quick-attach-button" htmlFor="quick-evidence"><Camera size={17} /><span>{quickPhotoName ? "Replace photo" : "Attach paper or receipt photo"}</span><Upload size={14} /></label>{quickPhotoName && <span className="attached-file-name"><FileImage size={14} />{quickPhotoName}</span>}<span className="quick-attach-note">Optional evidence</span></div>
            <div className="quick-audit-note"><ShieldCheck size={15} /><span>This creates a new movement. Past stock records are never overwritten.</span></div>
          </div>
          <DialogFooter className="quick-dialog-footer"><Button variant="outline" onClick={() => setQuickOpen(false)}>Cancel</Button><Button className="confirm-post-button" disabled={Boolean(quickIssue) || quickLines.length === 0} onClick={postQuickEntry}><Check size={17} /> Post {quickDirection.toUpperCase()}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={photoConfirmOpen} onOpenChange={setPhotoConfirmOpen}>
        <DialogContent className="confirmation-dialog">
          <DialogHeader><div className="confirm-dialog-mark"><ShieldCheck size={21} /></div><DialogTitle>Post these reviewed lines?</DialogTitle><DialogDescription>This adds {photoLines.length} new stock IN movement{photoLines.length === 1 ? "" : "s"}. The original photo remains attached as evidence.</DialogDescription></DialogHeader>
          <div className="confirm-movement-list">{photoLines.map((line) => { const item = items.find((candidate) => candidate.id === line.itemId); return <div key={line.id}><span className="history-dot history-dot--in" /><span><strong>{item?.name ?? "Unknown item"}</strong><small>{line.quantity} {item?.unit ?? "units"} · {item?.sku ?? "—"}</small></span><span className="movement-in-text">IN</span></div>; })}</div>
          <DialogFooter className="confirmation-footer"><Button variant="outline" onClick={() => setPhotoConfirmOpen(false)}>Go back</Button><Button className="confirm-post-button" disabled={Boolean(photoIssue)} onClick={postPhotoDraft}><Check size={16} /> Confirm &amp; Post</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="export-dialog">
          <DialogHeader><div className="confirm-dialog-mark"><Route size={20} /></div><DialogTitle>Traceability export preview</DialogTitle><DialogDescription>Internal sample route · Origin → Company → Customer.</DialogDescription></DialogHeader>
          <div className="export-preview-card"><div className="export-preview-heading"><div><span className="section-overline">ITEM EL-0824</span><strong>LED driver · 24V</strong></div><span className="private-tag"><ShieldCheck size={12} /> INTERNAL</span></div><div className="export-route-row"><span>01</span><div><strong>Origin · Birgunj distribution yard</strong><small>{coordinatesVisible ? "27.0104° N · 84.8772° E" : "••.••••° N · ••.••••° E · masked"}</small></div></div><div className="export-route-row"><span>02</span><div><strong>Company · Kathmandu warehouse</strong><small>{coordinatesVisible ? "27.7172° N · 85.3240° E" : "••.••••° N · ••.••••° E · masked"}</small></div></div><div className="export-route-row"><span>03</span><div><strong>Customer · Butwal project site</strong><small>{coordinatesVisible ? "27.7000° N · 83.4480° E" : "••.••••° N · ••.••••° E · masked"}</small></div></div></div>
          <div className="export-dialog-actions"><button className="text-action" type="button" onClick={() => setCoordinatesVisible((current) => !current)}>{coordinatesVisible ? <><EyeOff size={14} /> Mask coordinates</> : <><Eye size={14} /> Reveal coordinates</>}</button><span className="footer-spacer" /><span className="export-format-pill"><FileText size={13} /> CSV preview</span></div>
          {copyNotice && <div className="notice notice--success" role="status"><CheckCircle2 size={15} />{copyNotice}</div>}
          <DialogFooter className="confirmation-footer"><Button variant="outline" onClick={() => setExportOpen(false)}>Close preview</Button><Button className="confirm-post-button" onClick={copyRouteSummary}><FileText size={16} /> Copy route summary</Button></DialogFooter>
          <p className="export-disclaimer"><Info size={13} /> Preview only. This sample is not a live warehouse export.</p>
        </DialogContent>
      </Dialog>

      <Dialog open={queueOpen} onOpenChange={setQueueOpen}>
        <DialogContent className="queue-dialog">
          <DialogHeader><div className="queue-dialog-mark"><CloudOff size={19} /></div><DialogTitle>Offline queue · 3 sample entries</DialogTitle><DialogDescription>This status is shown as a design preview. No warehouse service is connected yet.</DialogDescription></DialogHeader>
          <div className="queue-demo-list"><div><span className="queue-demo-dot" /><span><strong>Stock OUT · Safety glasses</strong><small>Waiting for a connection · 10:42 am</small></span></div><div><span className="queue-demo-dot" /><span><strong>Stock IN · HDPE pipe</strong><small>Waiting for a connection · 10:18 am</small></span></div><div><span className="queue-demo-dot" /><span><strong>Photo evidence · page 28</strong><small>Waiting for a connection · 9:56 am</small></span></div></div>
          <DialogFooter><Button className="confirm-post-button" onClick={() => setQueueOpen(false)}>Got it</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail, tone }: { icon: typeof Package; label: string; value: string; detail: string; tone: string }) {
  return <div className="summary-card"><div className={`summary-icon summary-icon--${tone}`}><Icon size={18} /></div><div className="summary-value">{value}</div><div className="summary-label">{label}</div><div className="summary-detail">{detail}</div><div className="summary-sparkline" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div></div>;
}

function StockState({ item }: { item: InventoryItem }) {
  if (item.stock <= item.reorder) return <span className="status-chip status-chip--low"><span className="status-dot" />Low stock</span>;
  return <span className="status-chip status-chip--healthy"><span className="status-dot" />In stock</span>;
}

function MovementTable({ movements, items, compact = false }: { movements: Movement[]; items: InventoryItem[]; compact?: boolean }) {
  return <div className="table-scroll"><table className={`data-table movement-table${compact ? " movement-table--compact" : ""}`}><thead><tr><th>TYPE</th><th>ITEM</th><th>QUANTITY</th><th>LOCATION</th><th>RECORDED BY</th><th>TIME / REF</th></tr></thead><tbody>
    {movements.map((movement) => {
      const item = items.find((candidate) => candidate.id === movement.itemId);
      return <tr key={movement.id}><td><span className={`movement-type movement-type--${movement.direction}`}>{movement.direction === "in" ? <ArrowDownToLine size={14} /> : <ArrowUpFromLine size={14} />}{movement.direction.toUpperCase()}</span></td><td><span className="movement-item-name">{item?.name ?? "Stock item"}<small>{item?.sku ?? "—"}</small></span></td><td><strong className="movement-quantity">{movement.direction === "in" ? "+" : "−"}{movement.quantity}</strong><span className="table-unit"> {item?.unit ?? "units"}</span></td><td><span className="location-cell"><MapPin size={13} />{movement.location}</span></td><td><span className="actor-cell"><span className="actor-dot">{movement.actor.slice(-1)}</span>{movement.actor}</span></td><td><span className="movement-time">{movement.time}<small>{movement.reference} · {movement.source}</small></span></td></tr>;
    })}
    {movements.length === 0 && <tr><td colSpan={6}><div className="table-empty-state"><History size={20} /><strong>No movements yet</strong><span>New stock changes will appear here.</span></div></td></tr>}
  </tbody></table></div>;
}

function TracePoint({ step, label, title, detail, icon: Icon, coordinatesVisible, coordinates, last = false }: { step: string; label: string; title: string; detail: string; icon: typeof Package; coordinatesVisible: boolean; coordinates: string; last?: boolean }) {
  return <div className={`trace-point${last ? " trace-point--last" : ""}`}><div className="trace-point-rail"><span className="trace-point-number">{step}</span>{!last && <span className="trace-point-line" />}</div><div className="trace-point-card"><div className="trace-point-icon"><Icon size={18} /></div><div className="trace-point-copy"><span className="trace-point-label">{label}</span><strong>{title}</strong><span>{detail}</span><small>{coordinatesVisible ? coordinates : "••.••••° N · ••.••••° E · masked"}</small></div><span className="trace-point-check"><Check size={14} /></span></div></div>;
}