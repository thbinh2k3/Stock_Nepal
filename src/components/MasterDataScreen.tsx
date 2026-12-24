import { useState, type ChangeEvent } from 'react';
import {
  Building2,
  Camera,
  Check,
  CheckCircle2,
  CircleAlert,
  Database,
  Factory,
  MapPin,
  Package,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import type { CompanyProfile, InventoryItem, PartnerRecord } from '../data/seed';
import type { Translations } from '../lib/i18n';
import { readCompressedImage } from '../lib/image-resize';
import { formatCoords } from '../lib/trace-code';

type MasterTab = 'company' | 'suppliers' | 'customers' | 'products';

interface MasterDataScreenProps {
  t: Translations;
  company: CompanyProfile;
  onSaveCompany: (next: CompanyProfile) => void;
  suppliers: PartnerRecord[];
  onSaveSupplier: (record: PartnerRecord, isNew: boolean) => void;
  onToggleSupplierActive: (id: string) => void;
  customers: PartnerRecord[];
  onSaveCustomer: (record: PartnerRecord, isNew: boolean) => void;
  onToggleCustomerActive: (id: string) => void;
  items: InventoryItem[];
  onUpdateItemImage: (itemId: string, imageUrl: string | undefined) => void;
  onOpenAddItem: () => void;
}

type PartnerFormState = {
  id: string;
  code: string;
  name: string;
  siteDetail: string;
  address: string;
  contact: string;
  lat: string;
  lng: string;
  active: boolean;
  imageUrl?: string;
};

export function MasterDataScreen({
  t,
  company,
  onSaveCompany,
  suppliers,
  onSaveSupplier,
  onToggleSupplierActive,
  customers,
  onSaveCustomer,
  onToggleCustomerActive,
  items,
  onUpdateItemImage,
  onOpenAddItem,
}: MasterDataScreenProps) {
  const [tab, setTab] = useState<MasterTab>('company');
  const [notice, setNotice] = useState('');
  const [productQuery, setProductQuery] = useState('');
  const [partnerQuery, setPartnerQuery] = useState('');

  // Company edit form
  const [companyDraft, setCompanyDraft] = useState({
    name: company.name,
    siteDetail: company.siteDetail,
    address: company.address,
    phone: company.phone,
    lat: String(company.lat),
    lng: String(company.lng),
    imageUrl: company.imageUrl,
  });
  const [companyError, setCompanyError] = useState('');

  // Partner CRUD modal
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerKind, setPartnerKind] = useState<'supplier' | 'customer'>('customer');
  const [partnerIsNew, setPartnerIsNew] = useState(true);
  const [partnerError, setPartnerError] = useState('');
  const [partnerForm, setPartnerForm] = useState<PartnerFormState>({
    id: '',
    code: '',
    name: '',
    siteDetail: '',
    address: '',
    contact: '',
    lat: '27.7172',
    lng: '85.3240',
    active: true,
  });

  function openNewPartner(kind: 'supplier' | 'customer') {
    const list = kind === 'supplier' ? suppliers : customers;
    const prefix = kind === 'supplier' ? 'SUP' : 'CUS';
    const nextNum = String(list.length + 1).padStart(2, '0');
    setPartnerKind(kind);
    setPartnerIsNew(true);
    setPartnerError('');
    setPartnerForm({
      id: `${kind === 'supplier' ? 'sup' : 'cus'}-${Date.now()}`,
      code: `${prefix}-${nextNum}`,
      name: '',
      siteDetail: '',
      address: '',
      contact: '',
      lat: kind === 'supplier' ? '27.0104' : '27.6588',
      lng: kind === 'supplier' ? '84.8772' : '85.3247',
      active: true,
      imageUrl: undefined,
    });
    setPartnerModalOpen(true);
  }

  function openEditPartner(kind: 'supplier' | 'customer', record: PartnerRecord) {
    setPartnerKind(kind);
    setPartnerIsNew(false);
    setPartnerError('');
    setPartnerForm({
      id: record.id,
      code: record.code,
      name: record.name,
      siteDetail: record.siteDetail,
      address: record.address,
      contact: record.contact,
      lat: String(record.lat),
      lng: String(record.lng),
      active: record.active,
      imageUrl: record.imageUrl,
    });
    setPartnerModalOpen(true);
  }

  async function handleCompanyImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await readCompressedImage(file, 640, 0.8);
      setCompanyDraft((prev) => ({ ...prev, imageUrl: url }));
    } catch {
      setCompanyError(t.imageUploadError);
    }
  }

  async function handlePartnerImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await readCompressedImage(file, 640, 0.8);
      setPartnerForm((prev) => ({ ...prev, imageUrl: url }));
    } catch {
      setPartnerError(t.imageUploadError);
    }
  }

  async function handleProductImageUpload(itemId: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await readCompressedImage(file, 520, 0.8);
      onUpdateItemImage(itemId, url);
      setNotice(t.masterSavedNotice);
    } catch {
      setNotice(t.imageUploadError);
    }
  }

  function submitCompany() {
    const name = companyDraft.name.trim();
    const lat = Number(companyDraft.lat);
    const lng = Number(companyDraft.lng);
    if (!name) {
      setCompanyError(t.nameRequiredError);
      return;
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setCompanyError(t.invalidCoordsError);
      return;
    }
    setCompanyError('');
    onSaveCompany({
      name,
      siteDetail: companyDraft.siteDetail.trim(),
      address: companyDraft.address.trim(),
      phone: companyDraft.phone.trim(),
      lat,
      lng,
      imageUrl: companyDraft.imageUrl,
    });
    setNotice(t.masterSavedNotice);
  }

  function submitPartner() {
    const name = partnerForm.name.trim();
    const code = partnerForm.code.trim().toUpperCase();
    const lat = Number(partnerForm.lat);
    const lng = Number(partnerForm.lng);
    if (!name || !code) {
      setPartnerError(t.nameRequiredError);
      return;
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setPartnerError(t.invalidCoordsError);
      return;
    }
    const record: PartnerRecord = {
      id: partnerForm.id,
      code,
      name,
      siteDetail: partnerForm.siteDetail.trim(),
      address: partnerForm.address.trim(),
      contact: partnerForm.contact.trim(),
      lat,
      lng,
      active: partnerForm.active,
      imageUrl: partnerForm.imageUrl,
    };
    if (partnerKind === 'supplier') {
      onSaveSupplier(record, partnerIsNew);
    } else {
      onSaveCustomer(record, partnerIsNew);
    }
    setPartnerModalOpen(false);
    setNotice(t.masterSavedNotice);
  }

  const activePartners = (tab === 'suppliers' ? suppliers : customers).filter((entry) => {
    const q = partnerQuery.trim().toLowerCase();
    if (!q) return true;
    return `${entry.code} ${entry.name} ${entry.siteDetail} ${entry.address}`
      .toLowerCase()
      .includes(q);
  });

  const filteredProducts = items.filter((item) => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return true;
    return `${item.name} ${item.sku} ${item.category} ${item.location}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="fs-page">
      <div className="fs-page-header">
        <div>
          <div className="fs-kicker">
            <Database size={13} /> {t.masterKicker}
          </div>
          <h1>{t.masterTitle}</h1>
          <p>{t.masterDesc}</p>
        </div>
        <div className="fs-header-actions">
          {tab === 'suppliers' && (
            <Button onClick={() => openNewPartner('supplier')}>
              <Plus size={15} /> {t.addSupplier}
            </Button>
          )}
          {tab === 'customers' && (
            <Button onClick={() => openNewPartner('customer')}>
              <Plus size={15} /> {t.addCustomer}
            </Button>
          )}
          {tab === 'products' && (
            <Button onClick={onOpenAddItem}>
              <Plus size={15} /> {t.addItem}
            </Button>
          )}
        </div>
      </div>

      <div className="fs-segmented fs-master-tabs" role="tablist" aria-label={t.masterTitle}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'company'}
          className={tab === 'company' ? 'is-selected' : ''}
          onClick={() => setTab('company')}
        >
          <Building2 size={14} /> {t.tabCompany}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'suppliers'}
          className={tab === 'suppliers' ? 'is-selected' : ''}
          onClick={() => setTab('suppliers')}
        >
          <Factory size={14} /> {t.tabSuppliers} ({suppliers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'customers'}
          className={tab === 'customers' ? 'is-selected' : ''}
          onClick={() => setTab('customers')}
        >
          <Users size={14} /> {t.tabCustomers} ({customers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'products'}
          className={tab === 'products' ? 'is-selected' : ''}
          onClick={() => setTab('products')}
        >
          <Package size={14} /> {t.tabProducts} ({items.length})
        </button>
      </div>

      {notice && (
        <div className="inline-notice inline-notice--success" role="status">
          <CheckCircle2 size={16} />
          <span>{notice}</span>
          <button
            type="button"
            className="notice-close"
            onClick={() => setNotice('')}
            aria-label={t.dismiss}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {tab === 'company' && (
        <section className="fs-panel">
          <div className="fs-panel-header">
            <div>
              <h2>{t.companyProfileTitle}</h2>
              <p>{t.companyProfileDesc}</p>
            </div>
          </div>

          <div className="fs-master-company-grid">
            <div className="fs-media-upload-card">
              <div className="fs-media-preview">
                {companyDraft.imageUrl ? (
                  <img src={companyDraft.imageUrl} alt={companyDraft.name} />
                ) : (
                  <div className="fs-media-empty">
                    <Building2 size={32} />
                    <span>{t.noImageYet}</span>
                  </div>
                )}
              </div>
              <div className="fs-media-actions">
                <label className="attach-label">
                  <Camera size={15} />
                  <span>{companyDraft.imageUrl ? t.replacePhoto : t.uploadFacilityImage}</span>
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    onChange={handleCompanyImageUpload}
                  />
                </label>
                {companyDraft.imageUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCompanyDraft((prev) => ({ ...prev, imageUrl: undefined }))}
                  >
                    <Trash2 size={14} /> {t.removeImage}
                  </Button>
                )}
              </div>
            </div>

            <div className="fs-master-form">
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="company-name">
                    {t.companyNameLabel}
                  </label>
                  <Input
                    id="company-name"
                    value={companyDraft.name}
                    onChange={(e) => setCompanyDraft((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="company-site">
                    {t.siteDetailLabel}
                  </label>
                  <Input
                    id="company-site"
                    value={companyDraft.siteDetail}
                    onChange={(e) => setCompanyDraft((p) => ({ ...p, siteDetail: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="company-address">
                    {t.addressLabel}
                  </label>
                  <Input
                    id="company-address"
                    value={companyDraft.address}
                    onChange={(e) => setCompanyDraft((p) => ({ ...p, address: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="company-phone">
                    {t.contactLabel}
                  </label>
                  <Input
                    id="company-phone"
                    value={companyDraft.phone}
                    onChange={(e) => setCompanyDraft((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="trace-coords-block">
                <div className="trace-coords-head">
                  <span className="field-label">
                    <MapPin size={13} className="inline-icon" /> {t.configuredCoordsTitle}
                  </span>
                  <span className="inline-meta">{t.coordsHiddenPublicNote}</span>
                </div>
                <div className="form-grid-2">
                  <div>
                    <label className="field-label" htmlFor="company-lat">
                      {t.latLabel}
                    </label>
                    <Input
                      id="company-lat"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={companyDraft.lat}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, lat: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="company-lng">
                      {t.lngLabel}
                    </label>
                    <Input
                      id="company-lng"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={companyDraft.lng}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, lng: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {companyError && (
                <div className="inline-warning" role="alert">
                  <CircleAlert size={15} /> {companyError}
                </div>
              )}

              <div className="fs-master-save-row">
                <Button onClick={submitCompany}>
                  <Check size={15} /> {t.saveChanges}
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {(tab === 'suppliers' || tab === 'customers') && (
        <section className="fs-panel">
          <div className="fs-toolbar">
            <div className="fs-toolbar-search">
              <Search size={15} />
              <Input
                placeholder={t.searchPartnerPlaceholder}
                value={partnerQuery}
                onChange={(e) => setPartnerQuery(e.target.value)}
              />
            </div>
            <span className="inline-meta">{t.coordsHiddenPublicNote}</span>
          </div>

          <div className="fs-table-scroll">
            <table className="fs-table">
              <thead>
                <tr>
                  <th>{tab === 'suppliers' ? t.tabSuppliers : t.tabCustomers}</th>
                  <th>{t.siteDetailLabel}</th>
                  <th>{t.configuredCoordsTitle}</th>
                  <th>{t.status}</th>
                  <th className="text-right">{t.actionsCol}</th>
                </tr>
              </thead>
              <tbody>
                {activePartners.map((record) => (
                  <tr key={record.id} className={!record.active ? 'is-inactive-row' : ''}>
                    <td>
                      <div className="fs-partner-cell">
                        <div className="fs-thumb">
                          {record.imageUrl ? (
                            <img src={record.imageUrl} alt={record.name} />
                          ) : tab === 'suppliers' ? (
                            <Factory size={16} />
                          ) : (
                            <Users size={16} />
                          )}
                        </div>
                        <div className="fs-cell-primary">
                          <strong>{record.name}</strong>
                          <span className="mono-inline">{record.code}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="fs-cell-primary">
                        <span>{record.siteDetail || '—'}</span>
                        <span>{record.address || record.contact || '—'}</span>
                      </div>
                    </td>
                    <td className="mono-inline fs-cell-muted">
                      {formatCoords(record.lat, record.lng)}
                    </td>
                    <td>
                      <span
                        className={`fs-status-text${
                          record.active ? ' fs-status-text--ok' : ''
                        }`}
                      >
                        {record.active ? t.activeStatus : t.inactiveStatus}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="fs-dispatch-actions">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openEditPartner(tab === 'suppliers' ? 'supplier' : 'customer', record)
                          }
                        >
                          <Pencil size={13} /> {t.editBtn}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            tab === 'suppliers'
                              ? onToggleSupplierActive(record.id)
                              : onToggleCustomerActive(record.id)
                          }
                        >
                          <Power size={13} /> {record.active ? t.deactivateBtn : t.activateBtn}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'products' && (
        <section className="fs-panel">
          <div className="fs-toolbar">
            <div className="fs-toolbar-search">
              <Search size={15} />
              <Input
                placeholder={t.filterPlaceholder}
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
              />
            </div>
            <span className="inline-meta">{t.productImageHint}</span>
          </div>

          <div className="fs-product-media-grid">
            {filteredProducts.map((item) => (
              <div className="fs-product-media-card" key={item.id}>
                <div className="fs-product-media-thumb">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} />
                  ) : (
                    <Package size={26} />
                  )}
                </div>
                <div className="fs-product-media-info">
                  <span className="mono-inline">{item.sku}</span>
                  <strong>{item.name}</strong>
                  <span className="fs-cell-muted">
                    {item.category} · {item.stock} {item.unit}
                  </span>
                </div>
                <div className="fs-product-media-actions">
                  <label className="attach-label fs-attach-sm">
                    <Camera size={14} />
                    <span>{item.imageUrl ? t.replacePhoto : t.uploadProductImage}</span>
                    <input
                      className="sr-only"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleProductImageUpload(item.id, e)}
                    />
                  </label>
                  {item.imageUrl && (
                    <button
                      type="button"
                      className="icon-btn icon-btn--muted"
                      aria-label={t.removeImage}
                      onClick={() => onUpdateItemImage(item.id, undefined)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Dialog open={partnerModalOpen} onOpenChange={setPartnerModalOpen}>
        <DialogContent className="quick-dialog">
          <DialogHeader className="quick-dialog-header">
            <div className={`dialog-mark ${partnerKind === 'supplier' ? 'dialog-mark--in' : 'dialog-mark--out'}`}>
              {partnerKind === 'supplier' ? <Factory size={19} /> : <Users size={19} />}
            </div>
            <div>
              <DialogTitle>
                {partnerIsNew
                  ? partnerKind === 'supplier'
                    ? t.addSupplier
                    : t.addCustomer
                  : t.editBtn}
              </DialogTitle>
              <DialogDescription>{t.coordsHiddenPublicNote}</DialogDescription>
            </div>
          </DialogHeader>

          <div className="quick-dialog-body">
            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="partner-code">
                  {t.partnerCodeLabel}
                </label>
                <Input
                  id="partner-code"
                  value={partnerForm.code}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, code: e.target.value }))}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="partner-name">
                  {t.partnerNameLabel}
                </label>
                <Input
                  id="partner-name"
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label" htmlFor="partner-site">
                  {t.siteDetailLabel}
                </label>
                <Input
                  id="partner-site"
                  value={partnerForm.siteDetail}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, siteDetail: e.target.value }))}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="partner-contact">
                  {t.contactLabel}
                </label>
                <Input
                  id="partner-contact"
                  value={partnerForm.contact}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, contact: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="partner-address">
                {t.addressLabel}
              </label>
              <Input
                id="partner-address"
                value={partnerForm.address}
                onChange={(e) => setPartnerForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>

            <div className="trace-coords-block">
              <div className="trace-coords-head">
                <span className="field-label">{t.configuredCoordsTitle}</span>
                <span className="inline-meta">{t.regionCoordsHint}</span>
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="field-label" htmlFor="partner-lat">
                    {t.latLabel}
                  </label>
                  <Input
                    id="partner-lat"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={partnerForm.lat}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, lat: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="partner-lng">
                    {t.lngLabel}
                  </label>
                  <Input
                    id="partner-lng"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={partnerForm.lng}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, lng: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="fs-modal-media-row">
              <div className="fs-thumb fs-thumb--lg">
                {partnerForm.imageUrl ? (
                  <img src={partnerForm.imageUrl} alt={partnerForm.name || 'Facility'} />
                ) : partnerKind === 'supplier' ? (
                  <Factory size={22} />
                ) : (
                  <Users size={22} />
                )}
              </div>
              <div className="fs-media-actions">
                <label className="attach-label">
                  <Camera size={15} />
                  <span>{partnerForm.imageUrl ? t.replacePhoto : t.uploadFacilityImage}</span>
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    onChange={handlePartnerImageUpload}
                  />
                </label>
                {partnerForm.imageUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPartnerForm((p) => ({ ...p, imageUrl: undefined }))}
                  >
                    <Trash2 size={14} /> {t.removeImage}
                  </Button>
                )}
              </div>
            </div>

            {partnerError && (
              <div className="inline-warning" role="alert">
                <CircleAlert size={15} /> {partnerError}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setPartnerModalOpen(false)}>
              {t.cancel}
            </Button>
            <Button onClick={submitPartner}>
              <Check size={15} /> {t.saveChanges}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
