export type SupportedCurrency = "INR" | "USD" | "EUR" | "GBP" | string;

export type TaxMode = "NONE" | "CGST_SGST" | "IGST";

export interface InvoiceLineInput {
  quantity: number;
  unitRateMinor: number;
  taxRateBps?: number;
  discountMinor?: number;
}

export interface InvoiceComputationInput {
  items: InvoiceLineInput[];
  invoiceDiscountMinor?: number;
  taxMode: TaxMode;
  tdsBps?: number;
}

export interface ComputedInvoiceTotals {
  lineTotalsMinor: number[];
  subtotalMinor: number;
  discountMinor: number;
  taxableMinor: number;
  taxMinor: number;
  cgstMinor: number;
  sgstMinor: number;
  igstMinor: number;
  tdsMinor: number;
  totalMinor: number;
}

const CURRENCY_LOCALE: Record<string, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
};

export function formatMoney(
  minorUnits: number,
  currency: SupportedCurrency = "INR",
  options?: { compact?: boolean; decimals?: number }
): string {
  const safeMinor = Number.isFinite(minorUnits) ? minorUnits : 0;
  const major = safeMinor / 100;
  const locale = CURRENCY_LOCALE[currency] ?? "en-IN";

  if (options?.compact) {
    if (currency === "INR" && Math.abs(major) >= 100_000) {
      const lakhs = major / 100_000;
      return `₹${lakhs.toFixed(lakhs >= 10 ? 1 : 2)}L`;
    }
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(major);
  }

  const hasFraction = safeMinor % 100 !== 0;
  const maxFrac = options?.decimals ?? (hasFraction ? 2 : 0);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: maxFrac,
    maximumFractionDigits: maxFrac,
  }).format(major);
}

export function toMinorUnits(majorAmount: number): number {
  if (!Number.isFinite(majorAmount)) return 0;
  return Math.round(majorAmount * 100);
}

export function computeLineTotalMinor(item: InvoiceLineInput): number {
  const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
  const rate = Math.max(0, Math.round(item.unitRateMinor));
  const discount = Math.max(0, Math.round(item.discountMinor ?? 0));
  const gross = Math.round(qty * rate);
  return Math.max(0, gross - discount);
}

export function computeInvoiceTotals(input: InvoiceComputationInput): ComputedInvoiceTotals {
  const lineTotalsMinor = input.items.map(computeLineTotalMinor);
  const subtotalMinor = lineTotalsMinor.reduce((acc, v) => acc + v, 0);
  const discountMinor = Math.min(
    subtotalMinor,
    Math.max(0, Math.round(input.invoiceDiscountMinor ?? 0))
  );
  const discountRatio = subtotalMinor > 0 ? (subtotalMinor - discountMinor) / subtotalMinor : 1;
  const taxableMinor = Math.max(0, subtotalMinor - discountMinor);

  let taxMinor = 0;
  if (input.taxMode !== "NONE" && subtotalMinor > 0) {
    taxMinor = input.items.reduce((acc, item, index) => {
      const lineBase = lineTotalsMinor[index] ?? 0;
      const discountedBase = Math.round(lineBase * discountRatio);
      const bps = Math.max(0, Math.round(item.taxRateBps ?? 0));
      return acc + Math.round((discountedBase * bps) / 10_000);
    }, 0);
  }

  let cgstMinor = 0;
  let sgstMinor = 0;
  let igstMinor = 0;

  if (input.taxMode === "CGST_SGST") {
    cgstMinor = Math.floor(taxMinor / 2);
    sgstMinor = taxMinor - cgstMinor;
  } else if (input.taxMode === "IGST") {
    igstMinor = taxMinor;
  }

  const tdsBps = Math.max(0, Math.round(input.tdsBps ?? 0));
  const tdsMinor = tdsBps > 0 ? Math.round((taxableMinor * tdsBps) / 10_000) : 0;
  const totalMinor = Math.max(0, taxableMinor + taxMinor - tdsMinor);

  return {
    lineTotalsMinor,
    subtotalMinor,
    discountMinor,
    taxableMinor,
    taxMinor,
    cgstMinor,
    sgstMinor,
    igstMinor,
    tdsMinor,
    totalMinor,
  };
}

export function computeBalanceMinor(totalMinor: number, paidMinor: number): number {
  return Math.max(0, Math.round(totalMinor) - Math.max(0, Math.round(paidMinor)));
}
