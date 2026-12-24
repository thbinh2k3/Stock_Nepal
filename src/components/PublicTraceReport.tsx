import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Copy,
  Factory,
  FileImage,
  MapPin,
  Package,
  PackageCheck,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from './ui/button';
import { RouteMap, type RouteStop } from './RouteMap';
import type {
  CompanyProfile,
  DispatchOrder,
  InventoryItem,
  PartnerRecord,
} from '../data/seed';
import { LANGUAGE_OPTIONS, type Language, type Translations } from '../lib/i18n';
import { buildQrTraceUrl } from '../lib/trace-code';

type ReportTab = 'info' | 'products';

interface PublicTraceReportProps {
  t: Translations;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  traceCode: string;
  dispatch: DispatchOrder | null;
  company: CompanyProfile;
  suppliers: PartnerRecord[];
  customers: PartnerRecord[];
  items: InventoryItem[];
  onBackToApp: () => void;
}

export function PublicTraceReport({
  t,
  lang,
  onLanguageChange,
  traceCode,
  dispatch,
  company,
  suppliers,
  customers,
  items,
  onBackToApp,
}: PublicTraceReportProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<ReportTab>('info');

  const resolvedOrigin = useMemo(() => {
    if (!dispatch?.origin) return undefined;
    const match = suppliers.find(
      (s) => s.name.toLowerCase() === dispatch.origin!.label.toLowerCase(),
    );
    if (!match) return dispatch.origin;
    return {
      ...dispatch.origin,
      siteDetail: match.siteDetail || dispatch.origin.siteDetail,
      address: match.address || dispatch.origin.address,
      contact: match.contact || dispatch.origin.contact,
      imageUrl: match.imageUrl ?? dispatch.origin.imageUrl,
    };
  }, [dispatch, suppliers]);

  const resolvedWarehouse = useMemo(() => {
    if (!dispatch) return null;
    const sameName = company.name.toLowerCase() === dispatch.warehouse.label.toLowerCase();
    return {
      ...dispatch.warehouse,
      label: sameName ? company.name : dispatch.warehouse.label,
      siteDetail: company.siteDetail || dispatch.warehouse.siteDetail,
      address: company.address || dispatch.warehouse.address,
      contact: company.phone || dispatch.warehouse.contact,
      imageUrl: company.imageUrl ?? dispatch.warehouse.imageUrl,
    };
  }, [dispatch, company]);

  const resolvedCustomer = useMemo(() => {
    if (!dispatch) return null;
    const match = customers.find(
      (c) => c.name.toLowerCase() === dispatch.customer.label.toLowerCase(),
    );
    if (!match) return dispatch.customer;
    return {
      ...dispatch.customer,
      siteDetail: match.siteDetail || dispatch.customer.siteDetail,
      address: match.address || dispatch.customer.address,
      contact: match.contact || dispatch.customer.contact,
      imageUrl: match.imageUrl ?? dispatch.customer.imageUrl,
    };
  }, [dispatch, customers]);

  const stops: RouteStop[] = useMemo(() => {
    if (!dispatch || !resolvedWarehouse || !resolvedCustomer) return [];
    const list: RouteStop[] = [];
    if (resolvedOrigin) {
      list.push({
        step: '01',
        role: t.stageOrigin,
        point: resolvedOrigin,
        tone: 'origin',
      });
    }
    list.push({
      step: resolvedOrigin ? '02' : '01',
      role: t.stageCompany,
      point: resolvedWarehouse,
      tone: 'warehouse',
    });
    list.push({
      step: resolvedOrigin ? '03' : '02',
      role: t.stageCustomer,
      point: resolvedCustomer,
      tone: 'customer',
    });
    return list;
  }, [dispatch, resolvedOrigin, resolvedWarehouse, resolvedCustomer, t]);

  async function handleCopyLink() {
    if (!dispatch) return;
    try {
      await navigator.clipboard.writeText(buildQrTraceUrl(dispatch));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="fs-public-page">
      <header className="fs-public-topbar">
        <div className="fs-public-brand">
          <div className="fs-brand-mark fs-brand-mark--sm" aria-hidden="true">
            <PackageCheck size={16} />
          </div>
          <span>Fieldstock</span>
        </div>

        <div className="fs-public-top-actions">
          <div className="fs-lang-switch" role="group" aria-label="Language">
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option.code}
                type="button"
                title={option.label}
                aria-pressed={lang === option.code}
                className={`fs-lang-btn${lang === option.code ? ' is-active' : ''}`}
                onClick={() => onLanguageChange(option.code)}
              >
                {option.short}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={onBackToApp}>
            <ArrowLeft size={14} /> {t.backToApp}
          </Button>
        </div>
      </header>

      <main className="fs-public-main">
        {!dispatch || !resolvedWarehouse || !resolvedCustomer ? (
          <div className="fs-panel fs-public-notfound">
            <Package size={28} />
            <h1>{t.reportNotFoundTitle}</h1>
            <p className="mono-inline">{traceCode}</p>
            <p>{t.reportNotFoundDesc}</p>
            <Button onClick={onBackToApp}>
              <ArrowLeft size={15} /> {t.backToApp}
            </Button>
          </div>
        ) : (
          <>
            <section className="fs-public-hero">
              <div className="fs-public-hero-copy">
                <div className="fs-public-verified">
                  <ShieldCheck size={15} /> {t.publicVerifiedBadge}
                </div>
                <h1 className="mono-inline">{dispatch.traceCode}</h1>
                <p>
                  {dispatch.reference} · {dispatch.dateLabel} · {dispatch.time} ·{' '}
                  {resolvedCustomer.label}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleCopyLink}>
                {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                {copied ? t.linkCopied : t.copyTraceLink}
              </Button>
            </section>

            <div className="fs-segmented fs-public-tabs" role="tablist" aria-label={t.publicVerifiedBadge}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'info'}
                className={activeTab === 'info' ? 'is-selected' : ''}
                onClick={() => setActiveTab('info')}
              >
                <Building2 size={15} /> {t.reportTabInfo}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'products'}
                className={activeTab === 'products' ? 'is-selected' : ''}
                onClick={() => setActiveTab('products')}
              >
                <Package size={15} /> {t.reportTabProducts} ({dispatch.lines.length})
              </button>
            </div>

            {activeTab === 'info' && (
              <>
                <div className="fs-public-site-cards">
                  <article className="fs-panel fs-site-profile-card">
                    <div className="fs-site-profile-media">
                      {resolvedWarehouse.imageUrl ? (
                        <img src={resolvedWarehouse.imageUrl} alt={resolvedWarehouse.label} />
                      ) : (
                        <div className="fs-site-profile-fallback fs-site-profile-fallback--warehouse">
                          <Building2 size={28} />
                        </div>
                      )}
                    </div>
                    <div className="fs-site-profile-copy">
                      <span className="section-label">{t.stageCompany}</span>
                      <h2>{resolvedWarehouse.label}</h2>
                      {resolvedWarehouse.siteDetail && <p>{resolvedWarehouse.siteDetail}</p>}
                      {resolvedWarehouse.address && <p>{resolvedWarehouse.address}</p>}
                      {resolvedWarehouse.contact && (
                        <span className="mono-inline fs-cell-muted">{resolvedWarehouse.contact}</span>
                      )}
                    </div>
                  </article>

                  <article className="fs-panel fs-site-profile-card">
                    <div className="fs-site-profile-media">
                      {resolvedCustomer.imageUrl ? (
                        <img src={resolvedCustomer.imageUrl} alt={resolvedCustomer.label} />
                      ) : (
                        <div className="fs-site-profile-fallback fs-site-profile-fallback--customer">
                          <Users size={28} />
                        </div>
                      )}
                    </div>
                    <div className="fs-site-profile-copy">
                      <span className="section-label">{t.stageCustomer}</span>
                      <h2>{resolvedCustomer.label}</h2>
                      {resolvedCustomer.siteDetail && <p>{resolvedCustomer.siteDetail}</p>}
                      {resolvedCustomer.address && <p>{resolvedCustomer.address}</p>}
                      {resolvedCustomer.contact && (
                        <span className="mono-inline fs-cell-muted">{resolvedCustomer.contact}</span>
                      )}
                    </div>
                  </article>
                </div>

                {resolvedOrigin && (
                  <section className="fs-panel fs-origin-inline-card">
                    <div className="fs-thumb fs-thumb--lg">
                      {resolvedOrigin.imageUrl ? (
                        <img src={resolvedOrigin.imageUrl} alt={resolvedOrigin.label} />
                      ) : (
                        <Factory size={22} />
                      )}
                    </div>
                    <div className="fs-site-profile-copy">
                      <span className="section-label">{t.stageOrigin}</span>
                      <strong>{resolvedOrigin.label}</strong>
                      {resolvedOrigin.siteDetail && <span>{resolvedOrigin.siteDetail}</span>}
                    </div>
                  </section>
                )}

                <section className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{t.routeMapTitle}</h2>
                      <p>{t.routeMapNoCoordsDesc}</p>
                    </div>
                    <span className="inline-meta">
                      <MapPin size={14} /> {stops.length} points
                    </span>
                  </div>
                  <RouteMap stops={stops} showCoords={false} />
                </section>

                <section className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{t.timelineTitle}</h2>
                      <p>
                        <CalendarDays size={13} /> {dispatch.dateLabel} · {dispatch.time}
                      </p>
                    </div>
                  </div>
                  <div className="fs-timeline">
                    {stops.map((stop, idx) => (
                      <div
                        className={`fs-trace-step${idx === stops.length - 1 ? ' is-last' : ''}`}
                        key={stop.step}
                      >
                        <div className="fs-trace-rail">
                          <span className={`fs-trace-num fs-trace-num--${stop.tone}`}>
                            {stop.step}
                          </span>
                          {idx < stops.length - 1 && <span className="fs-trace-line" />}
                        </div>
                        <div className="fs-trace-card">
                          <div className="fs-trace-body">
                            <span className="fs-trace-stage">{stop.role}</span>
                            <strong>{stop.point.label}</strong>
                            {stop.point.siteDetail && <span>{stop.point.siteDetail}</span>}
                            {stop.point.address && <small>{stop.point.address}</small>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="fs-panel">
                  <div className="fs-panel-header">
                    <div>
                      <h2>{t.attachedEvidenceTitle}</h2>
                      <p>{dispatch.note || t.readOnlyNotice}</p>
                    </div>
                  </div>
                  {dispatch.evidencePhotoUrl ? (
                    <div className="fs-public-evidence-img">
                      <img
                        src={dispatch.evidencePhotoUrl}
                        alt={dispatch.evidencePhotoName ?? 'Dispatch evidence'}
                      />
                      {dispatch.evidencePhotoName && <span>{dispatch.evidencePhotoName}</span>}
                    </div>
                  ) : (
                    <div className="fs-empty-compact">
                      <FileImage size={18} />
                      <span>
                        {dispatch.evidencePhotoName
                          ? `${dispatch.evidencePhotoName} (${t.evidenceLabel})`
                          : t.noEvidenceAttached}
                      </span>
                    </div>
                  )}
                </section>
              </>
            )}

            {activeTab === 'products' && (
              <section className="fs-panel">
                <div className="fs-panel-header">
                  <div>
                    <h2>{t.dispatchedItemsTitle}</h2>
                    <p>
                      {dispatch.lines.length} SKU · {resolvedCustomer.label} · {dispatch.reference}
                    </p>
                  </div>
                </div>

                <div className="fs-public-products-grid">
                  {dispatch.lines.map((line, index) => {
                    const liveItem = items.find(
                      (candidate) =>
                        candidate.id === line.itemId ||
                        candidate.sku.toLowerCase() === line.sku.toLowerCase(),
                    );
                    const productImg = liveItem?.imageUrl ?? line.imageUrl;
                    return (
                      <article className="fs-public-product-card" key={`${line.sku}-${index}`}>
                        <div className="fs-public-product-media">
                          {productImg ? (
                            <img src={productImg} alt={line.name} />
                          ) : (
                            <Package size={32} />
                          )}
                        </div>
                        <div className="fs-public-product-copy">
                          <span className="mono-inline fs-detail-sku">{line.sku}</span>
                          <h3>{line.name}</h3>
                          <div className="fs-public-product-meta">
                            <div>
                              <span>{t.quantity}</span>
                              <strong>
                                {line.quantity} {line.unit}
                              </strong>
                            </div>
                            <div>
                              <span>{t.batchLotLabel}</span>
                              <strong className="mono-inline">{line.batchCode ?? '—'}</strong>
                            </div>
                            <div>
                              <span>{t.location}</span>
                              <strong>{line.location}</strong>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        <footer className="fs-footer">
          <span>{t.footerLeft}</span>
          <span>{t.readOnlyNotice}</span>
        </footer>
      </main>
    </div>
  );
}
