import type { ChangeEvent, FormEvent } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Camera,
  Check,
  CheckCircle2,
  CircleAlert,
  Download,
  Eye,
  EyeOff,
  FileImage,
  FileText,
  Info,
  ListChecks,
  Plus,
  QrCode,
  RotateCcw,
  Route,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import type { MovementDirection } from '../lib/inventory-rules';
import type { Translations } from '../lib/i18n';
import {
  ITEM_CATEGORIES,
  WAREHOUSE_COORDS,
  WAREHOUSE_NAME,
  type InventoryItem,
  type Movement,
  type PartnerRecord,
} from '../data/seed';
import { readCompressedImage } from '../lib/image-resize';

export type EntryLine = { id: string; itemId: string; quantity: string };
export type DraftLine = { id: string; itemId: string; quantity: string; confidence: number };

export function itemLabel(item: InventoryItem) {
  return `${item.name} · ${item.sku}`;
}

interface QuickLogDialogProps {
  t: Translations;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  direction: MovementDirection;
  onDirectionChange: (direction: MovementDirection) => void;
  items: InventoryItem[];
  lines: EntryLine[];
  onLineChange: (lineId: string, patch: Partial<EntryLine>) => void;
  onAddLine: () => void;
  onRemoveLine: (lineId: string) => void;
  note: string;
  onNoteChange: (note: string) => void;
  counterparty: string;
  onCounterpartyChange: (value: string) => void;
  partyLocation: string;
  onPartyLocationChange: (value: string) => void;
  batchCode: string;
  onBatchCodeChange: (value: string) => void;
  originName: string;
  onOriginNameChange: (value: string) => void;
  activeSuppliers: PartnerRecord[];
  activeCustomers: PartnerRecord[];
  warehouseName: string;
  availableBatches: string[];
  photoName: string;
  onChoosePhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  issue: { lineId: string; message: string } | null;
  onPost: () => void;
}

export function QuickLogDialog({
  t,
  open,
  onOpenChange,
  direction,
  onDirectionChange,
  items,
  lines,
  onLineChange,
  onAddLine,
  onRemoveLine,
  note,
  onNoteChange,
  counterparty,
  onCounterpartyChange,
  partyLocation,
  onPartyLocationChange,
  batchCode,
  onBatchCodeChange,
  originName,
  onOriginNameChange,
  activeSuppliers,
  activeCustomers,
  warehouseName,
  availableBatches,
  photoName,
  onChoosePhoto,
  issue,
  onPost,
}: QuickLogDialogProps) {
  const suggestions =
    direction === 'in'
      ? activeSuppliers.map((s) => s.name)
      : activeCustomers.map((c) => c.name);
  const listId = direction === 'in' ? 'supplier-suggestions' : 'customer-suggestions';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="quick-dialog">
        <DialogHeader className="quick-dialog-header">
          <div className={`dialog-mark${direction === 'out' ? ' dialog-mark--out' : ' dialog-mark--in'}`}>
            {direction === 'in' ? <ArrowDownToLine size={20} /> : <ArrowUpFromLine size={20} />}
          </div>
          <div>
            <DialogTitle>{direction === 'in' ? t.stockIn : t.stockOut}</DialogTitle>
            <DialogDescription>
              {direction === 'in' ? t.quickInDesc : t.quickOutDesc}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="quick-dialog-body">
          <div className="direction-switch" role="group" aria-label="Movement direction">
            <button
              type="button"
              className={direction === 'in' ? 'is-selected is-in' : ''}
              aria-pressed={direction === 'in'}
              onClick={() => onDirectionChange('in')}
            >
              <ArrowDownToLine size={15} /> {t.switchIn}
            </button>
            <button
              type="button"
              className={direction === 'out' ? 'is-selected is-out' : ''}
              aria-pressed={direction === 'out'}
              onClick={() => onDirectionChange('out')}
            >
              <ArrowUpFromLine size={15} /> {t.switchOut}
            </button>
          </div>

          <div className="trace-fields-box">
            <div className="trace-fields-head">
              <span className="section-label">
                <Route size={12} /> {direction === 'in' ? t.traceHeadingIn : t.traceHeadingOut}
              </span>
              <span className="inline-meta">{t.requiredTrace}</span>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="quick-counterparty">
                  {direction === 'in' ? t.receivedFromLabel : t.transferredToLabel}
                </label>
                <Input
                  id="quick-counterparty"
                  list={listId}
                  value={counterparty}
                  onChange={(event) => onCounterpartyChange(event.target.value)}
                  placeholder={
                    direction === 'in'
                      ? 'Birgunj distribution yard'
                      : 'Butwal project site'
                  }
                />
                <datalist id={listId}>
                  {suggestions.map((entry) => (
                    <option key={entry} value={entry} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="field-label" htmlFor="quick-party-loc">
                  {direction === 'in' ? t.originSiteLabel : t.destSiteLabel}
                </label>
                <Input
                  id="quick-party-loc"
                  value={partyLocation}
                  onChange={(event) => onPartyLocationChange(event.target.value)}
                  placeholder={
                    direction === 'in' ? 'Gate 2 · Depot A' : 'Sector 3 · Site B'
                  }
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="quick-batch">
                  {t.batchLotLabel}
                </label>
                <Input
                  id="quick-batch"
                  list="batch-suggestions"
                  value={batchCode}
                  onChange={(event) => onBatchCodeChange(event.target.value)}
                  placeholder="TV2-0824"
                />
                <datalist id="batch-suggestions">
                  {availableBatches.map((code) => (
                    <option key={code} value={code} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="field-label" htmlFor="quick-warehouse-summary">
                  {t.warehouseDeskLabel}
                </label>
                <div id="quick-warehouse-summary" className="readonly-field">
                  {warehouseName} · {lines.length}
                </div>
              </div>
            </div>

            {direction === 'out' && (
              <div className="trace-coords-block">
                <div className="trace-coords-head">
                  <label className="field-label" htmlFor="quick-origin-name">
                    {t.originOptionalLabel}
                  </label>
                  <span className="inline-meta">{t.autoRouteFromMaster}</span>
                </div>
                <Input
                  id="quick-origin-name"
                  list="origin-supplier-suggestions"
                  value={originName}
                  onChange={(event) => onOriginNameChange(event.target.value)}
                  placeholder={t.originPlaceholder}
                />
                <datalist id="origin-supplier-suggestions">
                  {activeSuppliers.map((entry) => (
                    <option key={entry.id} value={entry.name} />
                  ))}
                </datalist>
              </div>
            )}
          </div>

          <div className="quick-lines-header">
            <div>
              <span className="section-label">{t.itemsInMove}</span>
              <span className="quick-line-hint">{t.wholeUnitsHint}</span>
            </div>
            <span className="inline-meta">
              <ListChecks size={14} /> {t.multiLine}
            </span>
          </div>

          <div className="quick-entry-lines">
            {lines.map((line, index) => {
              const selectedItem = items.find((c) => c.id === line.itemId);
              return (
                <div className="quick-entry-line" key={line.id}>
                  <div className="quick-entry-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="quick-entry-item">
                    <label className="field-label" htmlFor={`quick-sku-${line.id}`}>
                      {t.itemSku} {selectedItem ? `(${selectedItem.stock})` : ''}
                    </label>
                    <Select
                      value={line.itemId}
                      onValueChange={(value) => onLineChange(line.id, { itemId: value })}
                    >
                      <SelectTrigger id={`quick-sku-${line.id}`}>
                        <SelectValue placeholder={t.itemSku} />
                      </SelectTrigger>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {itemLabel(item)} ({item.stock} {item.unit})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="quick-entry-qty">
                    <label className="field-label" htmlFor={`quick-qty-${line.id}`}>
                      {t.quantity}
                    </label>
                    <Input
                      id={`quick-qty-${line.id}`}
                      aria-label={`${t.quantity} ${index + 1}`}
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={line.quantity}
                      onChange={(event) => onLineChange(line.id, { quantity: event.target.value })}
                    />
                  </div>
                  <button
                    className="icon-btn icon-btn--muted remove-line-button"
                    type="button"
                    aria-label={`Remove line ${index + 1}`}
                    disabled={lines.length === 1}
                    onClick={() => onRemoveLine(line.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <button className="add-dashed-btn" type="button" onClick={onAddLine}>
            <Plus size={16} /> {t.addAnotherLine} <span className="muted-span">· {t.sameMovement}</span>
          </button>

          <div className="quick-note-field">
            <label className="field-label" htmlFor="quick-move-note">
              {t.refNoteLabel}
            </label>
            <Input
              id="quick-move-note"
              value={note}
              onChange={(event) => onNoteChange(event.target.value)}
              placeholder={direction === 'in' ? t.refNoteInPlaceholder : t.refNoteOutPlaceholder}
            />
          </div>

          {issue && (
            <div className="inline-warning" role="alert">
              <CircleAlert size={16} />
              <span>{issue.message}</span>
            </div>
          )}

          <div className="quick-attachment-row">
            <input
              id="quick-evidence"
              className="sr-only"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={onChoosePhoto}
            />
            <label className="attach-label" htmlFor="quick-evidence">
              <Camera size={16} />
              <span>{photoName ? t.replacePhoto : t.attachPhoto}</span>
              <Upload size={14} />
            </label>
            {photoName ? (
              <span className="attached-file-name">
                <FileImage size={14} /> {photoName}
              </span>
            ) : (
              <span className="inline-meta">{t.optionalEvidence}</span>
            )}
          </div>

          <div className="audit-note-row">
            {direction === 'out' ? <QrCode size={15} /> : <ShieldCheck size={15} />}
            <span>{direction === 'out' ? t.willGenerateQrNote : t.auditNote}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t.cancel}
          </Button>
          <Button
            disabled={Boolean(issue) || lines.length === 0 || !counterparty.trim()}
            onClick={onPost}
          >
            <Check size={16} /> {direction === 'in' ? t.stockIn : t.stockOut}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddItemDialogProps {
  t: Translations;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingSkus: string[];
  onCreate: (item: {
    sku: string;
    name: string;
    category: string;
    location: string;
    unit: string;
    stock: number;
    reorder: number;
    imageUrl?: string;
  }) => void;
  form: {
    sku: string;
    name: string;
    category: string;
    location: string;
    unit: string;
    stock: string;
    reorder: string;
    imageUrl?: string;
  };
  onFormChange: (patch: Partial<AddItemDialogProps['form']>) => void;
  error: string;
  onError: (message: string) => void;
}

export function AddItemDialog({
  t,
  open,
  onOpenChange,
  existingSkus,
  onCreate,
  form,
  onFormChange,
  error,
  onError,
}: AddItemDialogProps) {
  async function handleImagePick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await readCompressedImage(file, 520, 0.8);
      onFormChange({ imageUrl: url });
    } catch {
      onError(t.imageUploadError);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const sku = form.sku.trim().toUpperCase();
    const name = form.name.trim();
    const location = form.location.trim();
    const unit = form.unit.trim() || 'pieces';
    const stock = Number(form.stock);
    const reorder = Number(form.reorder);

    if (!sku || !name || !location) {
      onError('SKU, name, and location are required.');
      return;
    }
    if (existingSkus.some((s) => s.toUpperCase() === sku)) {
      onError(`SKU ${sku} already exists.`);
      return;
    }
    if (!Number.isInteger(stock) || stock < 0 || !Number.isInteger(reorder) || reorder < 0) {
      onError('Opening balance and reorder point must be whole numbers ≥ 0.');
      return;
    }

    onError('');
    onCreate({
      sku,
      name,
      category: form.category,
      location,
      unit,
      stock,
      reorder,
      imageUrl: form.imageUrl,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="add-item-dialog">
        <DialogHeader className="quick-dialog-header">
          <div className="dialog-mark dialog-mark--in">
            <Plus size={20} />
          </div>
          <div>
            <DialogTitle>{t.addSkuTitle}</DialogTitle>
            <DialogDescription>{t.addSkuDesc}</DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="add-item-form">
          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="new-item-sku">
                {t.skuCodeLabel}
              </label>
              <Input
                id="new-item-sku"
                placeholder="EL-0940"
                value={form.sku}
                onChange={(e) => onFormChange({ sku: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="new-item-category">
                {t.categoryLabel}
              </label>
              <Select
                value={form.category}
                onValueChange={(value) => onFormChange({ category: value })}
              >
                <SelectTrigger id="new-item-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="new-item-name">
              {t.itemNameLabel}
            </label>
            <Input
              id="new-item-name"
              placeholder="PVC conduit · 25 mm"
              value={form.name}
              onChange={(e) => onFormChange({ name: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="new-item-location">
                {t.warehouseLocLabel}
              </label>
              <Input
                id="new-item-location"
                placeholder="Aisle C · Rack 04"
                value={form.location}
                onChange={(e) => onFormChange({ location: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="new-item-unit">
                {t.unit}
              </label>
              <Input
                id="new-item-unit"
                placeholder="pieces, boxes, rolls"
                value={form.unit}
                onChange={(e) => onFormChange({ unit: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="new-item-stock">
                {t.openingBalLabel}
              </label>
              <Input
                id="new-item-stock"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.stock}
                onChange={(e) => onFormChange({ stock: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="new-item-reorder">
                {t.reorderPointLabel}
              </label>
              <Input
                id="new-item-reorder"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.reorder}
                onChange={(e) => onFormChange({ reorder: e.target.value })}
              />
            </div>
          </div>

          <div className="fs-modal-media-row">
            <div className="fs-thumb fs-thumb--lg">
              {form.imageUrl ? (
                <img src={form.imageUrl} alt={form.name || 'Product'} />
              ) : (
                <FileImage size={20} />
              )}
            </div>
            <div className="fs-media-actions">
              <label className="attach-label">
                <Camera size={15} />
                <span>{form.imageUrl ? t.replacePhoto : t.uploadProductImage}</span>
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                />
              </label>
              {form.imageUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onFormChange({ imageUrl: undefined })}
                >
                  <Trash2 size={14} /> {t.removeImage}
                </Button>
              )}
            </div>
          </div>

          {error && (
            <div className="inline-warning" role="alert">
              <CircleAlert size={16} />
              <span>{error}</span>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {t.cancel}
            </Button>
            <Button type="submit">
              <Plus size={16} /> {t.saveItem}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface PhotoConfirmDialogProps {
  t: Translations;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: DraftLine[];
  items: InventoryItem[];
  supplier: string;
  batchCode: string;
  disabled: boolean;
  onConfirm: () => void;
}

export function PhotoConfirmDialog({
  t,
  open,
  onOpenChange,
  lines,
  items,
  supplier,
  batchCode,
  disabled,
  onConfirm,
}: PhotoConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="compact-dialog">
        <DialogHeader className="quick-dialog-header">
          <div className="dialog-mark dialog-mark--in">
            <ShieldCheck size={20} />
          </div>
          <div>
            <DialogTitle>{t.confirmPhotoTitle}</DialogTitle>
            <DialogDescription>
              {lines.length} · <strong>{supplier || '—'}</strong>
              {batchCode ? ` (${batchCode})` : ''}. {t.confirmPhotoDesc}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="confirm-movement-list">
          {lines.map((line) => {
            const item = items.find((c) => c.id === line.itemId);
            return (
              <div className="confirm-movement-row" key={line.id}>
                <div>
                  <strong>{item?.name ?? '—'}</strong>
                  <span>
                    {line.quantity} {item?.unit ?? ''} · {item?.sku ?? '—'}
                  </span>
                </div>
                <span className="dir-text dir-text--in">
                  <ArrowDownToLine size={13} /> IN
                </span>
              </div>
            );
          })}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t.goBack}
          </Button>
          <Button disabled={disabled} onClick={onConfirm}>
            <Check size={16} /> {t.confirmPost}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ExportTraceDialogProps {
  t: Translations;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: InventoryItem;
  incomingMovements: Movement[];
  outgoingMovements: Movement[];
  selectedBatch: string;
  coordinatesVisible: boolean;
  onToggleCoordinates: () => void;
  copyNotice: string;
  onCopySummary: () => void;
  onDownloadCsv: () => void;
}

export function ExportTraceDialog({
  t,
  open,
  onOpenChange,
  item,
  incomingMovements,
  outgoingMovements,
  selectedBatch,
  coordinatesVisible,
  onToggleCoordinates,
  copyNotice,
  onCopySummary,
  onDownloadCsv,
}: ExportTraceDialogProps) {
  const latestIn = incomingMovements[0];
  const latestOut = outgoingMovements[0];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="compact-dialog">
        <DialogHeader className="quick-dialog-header">
          <div className="dialog-mark dialog-mark--in">
            <Route size={20} />
          </div>
          <div>
            <DialogTitle>{t.exportTraceTitle}</DialogTitle>
            <DialogDescription>
              {t.exportTraceDesc} {item.sku}
              {selectedBatch !== 'all' ? ` · ${selectedBatch}` : ` · ${t.allBatches}`}.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="export-preview-card">
          <div className="export-preview-heading">
            <div>
              <span className="section-label">{item.sku}</span>
              <strong>{item.name}</strong>
            </div>
            <span className="inline-meta">
              <ShieldCheck size={13} /> {incomingMovements.length} IN · {outgoingMovements.length} OUT
            </span>
          </div>
          <div className="export-route-row">
            <span className="step-num">01</span>
            <div>
              <strong>
                {t.stageOrigin} · {latestIn?.counterparty ?? item.originLocation ?? '—'}
              </strong>
              <span className="coord-text">
                {coordinatesVisible
                  ? item.originCoordinates ?? '27.0104° N · 84.8772° E'
                  : '••.••••° N · ••.••••° E'}
              </span>
            </div>
          </div>
          <div className="export-route-row">
            <span className="step-num">02</span>
            <div>
              <strong>
                {t.stageCompany} · {WAREHOUSE_NAME}
              </strong>
              <span className="coord-text">
                {coordinatesVisible ? WAREHOUSE_COORDS : '••.••••° N · ••.••••° E'}
              </span>
            </div>
          </div>
          <div className="export-route-row">
            <span className="step-num">03</span>
            <div>
              <strong>
                {t.stageCustomer} · {latestOut?.counterparty ?? item.customerLocation ?? '—'}
              </strong>
              <span className="coord-text">
                {coordinatesVisible
                  ? item.customerCoordinates ?? '27.7000° N · 83.4480° E'
                  : '••.••••° N · ••.••••° E'}
              </span>
            </div>
          </div>
        </div>

        <div className="export-dialog-bar">
          <button type="button" className="text-action" onClick={onToggleCoordinates}>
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
          <span className="inline-meta">
            <FileText size={13} /> {t.csvReady}
          </span>
        </div>

        {copyNotice && (
          <div className="inline-notice inline-notice--success" role="status">
            <CheckCircle2 size={15} /> {copyNotice}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onCopySummary}>
            {t.copySummary}
          </Button>
          <Button onClick={onDownloadCsv}>
            <Download size={15} /> {t.downloadCsv}
          </Button>
        </DialogFooter>
        <p className="export-disclaimer">
          <Info size={13} /> {t.maskedDisclaimer}
        </p>
      </DialogContent>
    </Dialog>
  );
}

interface PreviewInfoDialogProps {
  t: Translations;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  totalItems: number;
  totalMovements: number;
  onResetDemo: () => void;
}

export function PreviewInfoDialog({
  t,
  open,
  onOpenChange,
  totalItems,
  totalMovements,
  onResetDemo,
}: PreviewInfoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="compact-dialog">
        <DialogHeader className="quick-dialog-header">
          <div className="dialog-mark dialog-mark--neutral">
            <ShieldCheck size={20} />
          </div>
          <div>
            <DialogTitle>{t.previewTitle}</DialogTitle>
            <DialogDescription>{t.previewDesc}</DialogDescription>
          </div>
        </DialogHeader>

        <div className="info-list">
          <div className="info-list-row">
            <strong>{t.previewInfo1Title}</strong>
            <span>{t.previewInfo1Desc}</span>
          </div>
          <div className="info-list-row">
            <strong>{t.previewInfo2Title}</strong>
            <span>
              {t.previewInfo2Desc} ({totalItems} SKU · {totalMovements})
            </span>
          </div>
          <div className="info-list-row">
            <strong>{t.previewInfo3Title}</strong>
            <span>{t.previewInfo3Desc}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onResetDemo}>
            <RotateCcw size={15} /> {t.resetSampleData}
          </Button>
          <Button onClick={() => onOpenChange(false)}>{t.done}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
