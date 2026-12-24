import type { DispatchOrder } from '../data/seed';

export const TRACE_CODE_PREFIX = '8931234500029';

/**
 * Generates a unique TraceVerified-style traceability code, e.g. 8931234500029-392.
 */
export function generateTraceCode(existingCodes: string[]): string {
  let maxSeq = 391;
  for (const code of existingCodes) {
    const parts = code.split('-');
    const tail = Number(parts[parts.length - 1]);
    if (Number.isInteger(tail) && tail > maxSeq) {
      maxSeq = tail;
    }
  }
  return `${TRACE_CODE_PREFIX}-${maxSeq + 1}`;
}

/**
 * Formats lat/lng neatly for display.
 */
export function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

function encodeBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Builds a clean public display URL matching the ?d=<code> format.
 */
export function buildDisplayTraceUrl(traceCode: string): string {
  if (typeof window === 'undefined') {
    return `https://traceability.traceverified.com/t?d=${encodeURIComponent(traceCode)}`;
  }
  return `${window.location.origin}${window.location.pathname}?d=${encodeURIComponent(traceCode)}`;
}

/**
 * Builds a portable QR URL carrying compact dispatch data in the hash fragment
 * so scanning on a second phone still renders the full read-only report in demo mode.
 * (Omits large inline image blobs to keep the QR code density easy to scan.)
 */
export function buildQrTraceUrl(dispatch: DispatchOrder): string {
  const display = buildDisplayTraceUrl(dispatch.traceCode);
  try {
    const compact: DispatchOrder = {
      ...dispatch,
      // Omit base64 image blobs inside QR payload so cameras scan fast
      evidencePhotoUrl: undefined,
      origin: dispatch.origin ? { ...dispatch.origin, imageUrl: undefined } : undefined,
      warehouse: { ...dispatch.warehouse, imageUrl: undefined },
      customer: { ...dispatch.customer, imageUrl: undefined },
      lines: dispatch.lines.map((line) => ({ ...line, imageUrl: undefined })),
    };
    const encoded = encodeBase64Url(JSON.stringify(compact));
    if (encoded.length <= 1800) {
      return `${display}#p=${encoded}`;
    }
  } catch {
    // Fall back to clean ?d= link
  }
  return display;
}

/**
 * Safely decodes a portable DispatchOrder payload from window.location.hash (#p=...).
 */
export function decodePortableDispatch(hash: string): DispatchOrder | null {
  try {
    if (!hash || !hash.includes('p=')) return null;
    const raw = hash.replace(/^#/, '').split('&').find((part) => part.startsWith('p='));
    if (!raw) return null;
    const encoded = raw.slice(2);
    const json = decodeBase64Url(encoded);
    const parsed = JSON.parse(json) as Partial<DispatchOrder>;
    if (!parsed || typeof parsed.traceCode !== 'string' || !Array.isArray(parsed.lines)) {
      return null;
    }
    return parsed as DispatchOrder;
  } catch {
    return null;
  }
}
