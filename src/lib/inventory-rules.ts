export type MovementDirection = 'in' | 'out';

export type ValidationResult =
  | { ok: true; resultingBalance: number }
  | { ok: false; message: string };

/**
 * Validates a single stock movement line against the currently available balance.
 * Prevents negative balances on dispatch, non-integer or non-positive quantities.
 */
export function validateStockMovement(
  direction: MovementDirection,
  availableBalance: number,
  quantity: number,
): ValidationResult {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return {
      ok: false,
      message: 'Enter a quantity greater than zero before posting.',
    };
  }

  if (!Number.isInteger(quantity)) {
    return {
      ok: false,
      message: 'Quantities must be whole numbers.',
    };
  }

  if (direction === 'out' && quantity > availableBalance) {
    return {
      ok: false,
      message: `Only ${availableBalance} available in stock. Reduce the OUT quantity to continue.`,
    };
  }

  const resultingBalance =
    direction === 'in' ? availableBalance + quantity : availableBalance - quantity;

  return { ok: true, resultingBalance };
}

/**
 * Builds a CSV string from rows and triggers a safe browser download.
 */
export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\r\n',
  );

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
