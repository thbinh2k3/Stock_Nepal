import { useEffect, useState } from 'react';
import bwipjs from 'bwip-js';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Printer,
  QrCode,
  Tag,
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
import type { DispatchOrder, LabelStatus } from '../data/seed';
import type { Translations } from '../lib/i18n';
import { buildDisplayTraceUrl, buildQrTraceUrl } from '../lib/trace-code';

type BarcodeFormat = 'datamatrix' | 'qr';

interface LabelPreviewModalProps {
  t: Translations;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dispatch: DispatchOrder | null;
  onUpdateLabelStatus: (dispatchId: string, status: LabelStatus) => void;
  onOpenPublicReport: (dispatch: DispatchOrder) => void;
}

export function LabelPreviewModal({
  t,
  open,
  onOpenChange,
  dispatch,
  onUpdateLabelStatus,
  onOpenPublicReport,
}: LabelPreviewModalProps) {
  const [format, setFormat] = useState<BarcodeFormat>('datamatrix');
  const [codeDataUrl, setCodeDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const displayUrl = dispatch ? buildDisplayTraceUrl(dispatch.traceCode) : '';
  const qrUrl = dispatch ? buildQrTraceUrl(dispatch) : '';

  useEffect(() => {
    if (!open || !dispatch) return;
    let active = true;

    if (format === 'datamatrix') {
      try {
        const canvas = document.createElement('canvas');
        bwipjs.toCanvas(canvas, {
          bcid: 'datamatrix',
          text: displayUrl,
          scale: 6,
          padding: 4,
          backgroundcolor: 'FFFFFF',
          barcolor: '0B1614',
        });
        if (active) setCodeDataUrl(canvas.toDataURL('image/png'));
      } catch {
        if (active) setCodeDataUrl('');
      }
      return () => {
        active = false;
      };
    }

    QRCode.toDataURL(qrUrl, {
      width: 360,
      margin: 4,
      errorCorrectionLevel: 'H',
      color: { dark: '#0b1614', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setCodeDataUrl(url);
      })
      .catch(() => {
        if (active) setCodeDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [open, dispatch, format, displayUrl, qrUrl]);

  useEffect(() => {
    setCopied(false);
  }, [open, dispatch?.id]);

  if (!dispatch) return null;

  const totalQty = dispatch.lines.reduce((sum, l) => sum + l.quantity, 0);

  function handlePrint() {
    if (dispatch && dispatch.labelStatus === 'pending') {
      onUpdateLabelStatus(dispatch.id, 'printed');
    }
    window.print();
  }

  function handleDownloadCode() {
    if (!codeDataUrl || !dispatch) return;
    const link = document.createElement('a');
    link.href = codeDataUrl;
    link.download = `fieldstock-${format}-${dispatch.traceCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="label-dialog">
        <DialogHeader className="quick-dialog-header">
          <div className="dialog-mark dialog-mark--in">
            <QrCode size={20} />
          </div>
          <div>
            <DialogTitle>{t.labelPreviewTitle}</DialogTitle>
            <DialogDescription>
              {t.labelPreviewDesc} · <span className="mono-inline">{dispatch.traceCode}</span>
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="fs-label-format-bar">
          <span className="inline-meta">{t.codeFormatLabel}:</span>
          <div className="fs-segmented" role="group" aria-label={t.codeFormatLabel}>
            <button
              type="button"
              className={format === 'datamatrix' ? 'is-selected' : ''}
              onClick={() => setFormat('datamatrix')}
            >
              DataMatrix ECC200
            </button>
            <button
              type="button"
              className={format === 'qr' ? 'is-selected' : ''}
              onClick={() => setFormat('qr')}
            >
              3D QR · High Contrast
            </button>
          </div>
        </div>

        <div className="fs-print-label-sheet" id="fieldstock-printable-label">
          <div className="fs-label-head">
            <div>
              <span className="fs-label-brand">FIELDSTOCK VERIFIED</span>
              <strong>{dispatch.reference}</strong>
            </div>
            <span className="fs-label-date">
              {dispatch.dateLabel} · {dispatch.time}
            </span>
          </div>

          <div className="fs-label-body">
            <div className="fs-label-qr">
              <div className="fs-code-quiet-zone">
                {codeDataUrl ? (
                  <img
                    src={codeDataUrl}
                    alt={`${format === 'datamatrix' ? 'DataMatrix' : 'QR'} code for ${dispatch.traceCode}`}
                  />
                ) : (
                  <div className="fs-qr-fallback">
                    <QrCode size={36} />
                  </div>
                )}
              </div>
              <span className="fs-code-type-tag">
                {format === 'datamatrix' ? 'ECC200 DATAMATRIX' : 'HIGH-CONTRAST QR-H'}
              </span>
              <span className="mono-inline fs-label-code">{dispatch.traceCode}</span>
            </div>

            <div className="fs-label-details">
              {dispatch.origin && (
                <div className="fs-label-field">
                  <span>{t.stageOrigin}</span>
                  <strong>{dispatch.origin.label}</strong>
                </div>
              )}
              <div className="fs-label-field">
                <span>{t.stageCompany}</span>
                <strong>{dispatch.warehouse.label}</strong>
              </div>
              <div className="fs-label-field">
                <span>{t.stageCustomer}</span>
                <strong>{dispatch.customer.label}</strong>
                {dispatch.customer.siteDetail && <small>{dispatch.customer.siteDetail}</small>}
              </div>
              <div className="fs-label-field">
                <span>
                  {t.dispatchedItemsTitle} ({totalQty})
                </span>
                {dispatch.lines.map((line, i) => (
                  <div className="fs-label-line" key={`${line.sku}-${i}`}>
                    <strong>
                      {line.sku} · {line.quantity} {line.unit}
                    </strong>
                    <span>{line.batchCode ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="fs-label-foot">
            <span className="mono-inline">{displayUrl}</span>
          </div>
        </div>

        <div className="fs-label-status-bar">
          <span className="inline-meta">
            <Tag size={14} /> {t.qrStatusLabel}:
          </span>
          <div className="fs-segmented" role="group" aria-label={t.qrStatusLabel}>
            {(['pending', 'printed', 'attached'] as LabelStatus[]).map((status) => (
              <button
                key={status}
                type="button"
                className={dispatch.labelStatus === status ? 'is-selected' : ''}
                onClick={() => onUpdateLabelStatus(dispatch.id, status)}
              >
                {status === 'pending'
                  ? t.statusNotPrinted
                  : status === 'printed'
                  ? t.statusPrinted
                  : t.statusAttached}
              </button>
            ))}
          </div>
        </div>

        <div className="fs-label-utility-row">
          <button type="button" className="text-action" onClick={handleCopyLink}>
            {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
            {copied ? t.linkCopied : t.copyTraceLink}
          </button>
          <button
            type="button"
            className="text-action"
            onClick={() => {
              onOpenChange(false);
              onOpenPublicReport(dispatch);
            }}
          >
            <ExternalLink size={14} /> {t.openPublicReport}
          </button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleDownloadCode} disabled={!codeDataUrl}>
            <Download size={15} /> {t.downloadQr}
          </Button>
          <Button onClick={handlePrint}>
            <Printer size={15} /> {t.printLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
