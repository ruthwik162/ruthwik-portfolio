import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeLineTotalMinor,
  computeInvoiceTotals,
  computeBalanceMinor,
  formatMoney,
  toMinorUnits,
} from "../src/lib/manage/money.ts";
import {
  canTransitionInvoiceStatus,
  formatInvoiceNumber,
  resolveInvoicePaymentStatus,
} from "../src/lib/manage/invoice-logic.ts";

describe("Manage billing & invoice core logic", () => {
  it("computes line totals accurately in integer minor units", () => {
    assert.equal(
      computeLineTotalMinor({ quantity: 2.5, unitRateMinor: 400_000, discountMinor: 50_000 }),
      950_000
    );
    assert.equal(toMinorUnits(1499.99), 149_999);
  });

  it("computes CGST+SGST split and TDS server-side", () => {
    const totals = computeInvoiceTotals({
      items: [
        { quantity: 1, unitRateMinor: 1_000_000, taxRateBps: 1800 },
        { quantity: 2, unitRateMinor: 250_000, taxRateBps: 1800 },
      ],
      invoiceDiscountMinor: 100_000,
      taxMode: "CGST_SGST",
      tdsBps: 1000,
    });

    assert.equal(totals.subtotalMinor, 1_500_000);
    assert.equal(totals.discountMinor, 100_000);
    assert.equal(totals.taxableMinor, 1_400_000);
    assert.equal(totals.taxMinor, 252_000);
    assert.equal(totals.cgstMinor + totals.sgstMinor, 252_000);
    assert.equal(totals.tdsMinor, 140_000);
    assert.equal(totals.totalMinor, 1_512_000);
  });

  it("computes IGST and zero-tax export invoices accurately", () => {
    const igst = computeInvoiceTotals({
      items: [{ quantity: 1, unitRateMinor: 1_000_000, taxRateBps: 1800 }],
      taxMode: "IGST",
    });
    assert.equal(igst.igstMinor, 180_000);
    assert.equal(igst.cgstMinor, 0);
    assert.equal(igst.totalMinor, 1_180_000);

    const exportInv = computeInvoiceTotals({
      items: [{ quantity: 3, unitRateMinor: 500_000, taxRateBps: 1800 }],
      taxMode: "NONE",
    });
    assert.equal(exportInv.taxMinor, 0);
    assert.equal(exportInv.totalMinor, 1_500_000);
  });

  it("formats invoice numbering with zero gaps padding", () => {
    assert.equal(formatInvoiceNumber("MN-2026-", 1), "MN-2026-0001");
    assert.equal(formatInvoiceNumber("MN-2026-", 42), "MN-2026-0042");
  });

  it("enforces immutable invoice status state machine", () => {
    assert.equal(canTransitionInvoiceStatus("DRAFT", "SENT"), true);
    assert.equal(canTransitionInvoiceStatus("SENT", "PAID"), true);
    assert.equal(canTransitionInvoiceStatus("VOID", "PAID"), false);
    assert.equal(canTransitionInvoiceStatus("PAID", "DRAFT"), false);
  });

  it("reconciles balance and payment status transitions including overpayment floor", () => {
    assert.equal(computeBalanceMinor(1_000_000, 400_000), 600_000);
    assert.equal(computeBalanceMinor(1_000_000, 1_200_000), 0);
    assert.equal(
      resolveInvoicePaymentStatus({
        currentStatus: "SENT",
        totalMinor: 1_000_000,
        paidMinor: 400_000,
        dueDate: new Date(Date.now() + 86_400_000),
      }),
      "PARTIALLY_PAID"
    );
    assert.equal(
      resolveInvoicePaymentStatus({
        currentStatus: "PARTIALLY_PAID",
        totalMinor: 1_000_000,
        paidMinor: 1_000_000,
        dueDate: new Date(Date.now() - 86_400_000),
      }),
      "PAID"
    );
    assert.equal(
      resolveInvoicePaymentStatus({
        currentStatus: "SENT",
        totalMinor: 1_000_000,
        paidMinor: 0,
        dueDate: new Date(Date.now() - 86_400_000),
      }),
      "OVERDUE"
    );
  });

  it("formats INR compact and full money strings", () => {
    assert.equal(formatMoney(15_000_000, "INR", { compact: true }), "₹1.50L");
    assert.match(formatMoney(150_000, "INR"), /₹\s?1,500/);
  });
});
