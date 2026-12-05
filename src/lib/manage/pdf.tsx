import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { format } from "date-fns";

export interface PdfInvoiceData {
  number: string;
  kind: "INVOICE" | "QUOTE";
  status: string;
  version: number;
  issueDate: Date;
  dueDate: Date;
  currency: string;
  subtotalMinor: number;
  discountMinor: number;
  taxMode: "NONE" | "CGST_SGST" | "IGST";
  taxMinor: number;
  tdsMinor: number;
  totalMinor: number;
  paidMinor: number;
  balanceMinor: number;
  notes?: string | null;
  terms?: string | null;
  business: {
    businessName: string;
    ownerName: string;
    email: string;
    phone?: string | null;
    address?: string | null;
    gstin?: string | null;
    pan?: string | null;
    bankName?: string | null;
    accountName?: string | null;
    accountNumber?: string | null;
    ifscCode?: string | null;
    upiId?: string | null;
  };
  client: {
    name: string;
    company?: string | null;
    email?: string | null;
    address?: string | null;
    gstin?: string | null;
  };
  projectName?: string | null;
  items: Array<{
    description: string;
    hsnSac?: string | null;
    quantity: number;
    unitRateMinor: number;
    taxRateBps: number;
    lineTotalMinor: number;
  }>;
}

// Helvetica Type1 PDF font does not carry U+20B9 (₹), so format with ISO code prefix cleanly.
function formatPdfMoney(minor: number, currency: string): string {
  const major = (minor / 100).toLocaleString("en-IN", {
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${currency} ${major}`;
}

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: "#252525",
    backgroundColor: "#FFFFFF",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#EDEDEA",
    paddingBottom: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    letterSpacing: -0.3,
  },
  muted: {
    color: "#6B6B68",
    fontSize: 8.5,
    marginTop: 2,
  },
  metaBlock: {
    alignItems: "flex-end",
  },
  badge: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    backgroundColor: "#F5F5F3",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 6,
  },
  twoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 20,
  },
  col: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#9A9A96",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F5F5F3",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#EDEDEA",
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: "#6B6B68",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#EDEDEA",
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  colDesc: { flex: 4 },
  colHsn: { flex: 1.1, textAlign: "right" },
  colQty: { flex: 0.9, textAlign: "right" },
  colRate: { flex: 1.5, textAlign: "right" },
  colTax: { flex: 0.9, textAlign: "right" },
  colAmt: { flex: 1.6, textAlign: "right", fontFamily: "Helvetica-Bold" },
  totalsWrap: {
    marginTop: 14,
    alignItems: "flex-end",
  },
  totalsBox: {
    width: 230,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#252525",
    marginTop: 4,
    paddingTop: 6,
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
  },
  footerGrid: {
    marginTop: 24,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#EDEDEA",
    flexDirection: "row",
    gap: 20,
  },
});

function InvoicePdfDocument({ inv }: { inv: PdfInvoiceData }) {
  const cgst = inv.taxMode === "CGST_SGST" ? Math.floor(inv.taxMinor / 2) : 0;
  const sgst = inv.taxMode === "CGST_SGST" ? inv.taxMinor - cgst : 0;

  return (
    <Document title={`${inv.number} - ${inv.client.company || inv.client.name}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>{inv.business.businessName}</Text>
            <Text style={styles.muted}>{inv.business.ownerName}</Text>
            {inv.business.address ? <Text style={styles.muted}>{inv.business.address}</Text> : null}
            <Text style={styles.muted}>
              {[inv.business.email, inv.business.phone].filter(Boolean).join(" · ")}
            </Text>
            {inv.business.gstin ? (
              <Text style={styles.muted}>GSTIN: {inv.business.gstin}</Text>
            ) : null}
          </View>

          <View style={styles.metaBlock}>
            <Text style={styles.badge}>
              {inv.kind === "QUOTE" ? "PROPOSAL / QUOTE" : "TAX INVOICE"} · {inv.status}
            </Text>
            <Text style={{ fontSize: 13, fontFamily: "Helvetica-Bold" }}>
              {inv.number}
              {inv.version > 1 ? ` (v${inv.version})` : ""}
            </Text>
            <Text style={styles.muted}>Issued: {format(inv.issueDate, "dd MMM yyyy")}</Text>
            <Text style={styles.muted}>Due: {format(inv.dueDate, "dd MMM yyyy")}</Text>
          </View>
        </View>

        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Text style={styles.sectionLabel}>Bill To</Text>
            <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 10.5 }}>
              {inv.client.company || inv.client.name}
            </Text>
            {inv.client.company ? <Text style={styles.muted}>{inv.client.name}</Text> : null}
            {inv.client.address ? <Text style={styles.muted}>{inv.client.address}</Text> : null}
            {inv.client.email ? <Text style={styles.muted}>{inv.client.email}</Text> : null}
            {inv.client.gstin ? <Text style={styles.muted}>GSTIN: {inv.client.gstin}</Text> : null}
          </View>

          <View style={styles.col}>
            <Text style={styles.sectionLabel}>Engagement</Text>
            <Text>{inv.projectName || "Studio Services"}</Text>
            <Text style={styles.muted}>Currency: {inv.currency}</Text>
            <Text style={styles.muted}>
              Tax Mode:{" "}
              {inv.taxMode === "CGST_SGST"
                ? "Intra-state (CGST + SGST)"
                : inv.taxMode === "IGST"
                  ? "Inter-state (IGST)"
                  : "Exempt / No Tax"}
            </Text>
          </View>
        </View>

        <View>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Description</Text>
            <Text style={styles.colHsn}>HSN/SAC</Text>
            <Text style={styles.colQty}>Qty</Text>
            <Text style={styles.colRate}>Rate</Text>
            <Text style={styles.colTax}>Tax</Text>
            <Text style={styles.colAmt}>Amount</Text>
          </View>

          {inv.items.map((item, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colHsn}>{item.hsnSac || "—"}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colRate}>
                {formatPdfMoney(item.unitRateMinor, inv.currency)}
              </Text>
              <Text style={styles.colTax}>{(item.taxRateBps / 100).toFixed(0)}%</Text>
              <Text style={styles.colAmt}>
                {formatPdfMoney(item.lineTotalMinor, inv.currency)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsWrap}>
          <View style={styles.totalsBox}>
            <View style={styles.totalRow}>
              <Text style={styles.muted}>Subtotal</Text>
              <Text>{formatPdfMoney(inv.subtotalMinor, inv.currency)}</Text>
            </View>
            {inv.discountMinor > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.muted}>Discount</Text>
                <Text>-{formatPdfMoney(inv.discountMinor, inv.currency)}</Text>
              </View>
            ) : null}
            {inv.taxMode === "CGST_SGST" && inv.taxMinor > 0 ? (
              <>
                <View style={styles.totalRow}>
                  <Text style={styles.muted}>CGST</Text>
                  <Text>{formatPdfMoney(cgst, inv.currency)}</Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.muted}>SGST</Text>
                  <Text>{formatPdfMoney(sgst, inv.currency)}</Text>
                </View>
              </>
            ) : null}
            {inv.taxMode === "IGST" && inv.taxMinor > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.muted}>IGST</Text>
                <Text>{formatPdfMoney(inv.taxMinor, inv.currency)}</Text>
              </View>
            ) : null}
            {inv.tdsMinor > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.muted}>Less TDS</Text>
                <Text>-{formatPdfMoney(inv.tdsMinor, inv.currency)}</Text>
              </View>
            ) : null}
            <View style={styles.grandTotalRow}>
              <Text>Total</Text>
              <Text>{formatPdfMoney(inv.totalMinor, inv.currency)}</Text>
            </View>
            {inv.paidMinor > 0 ? (
              <View style={styles.totalRow}>
                <Text style={styles.muted}>Paid</Text>
                <Text>-{formatPdfMoney(inv.paidMinor, inv.currency)}</Text>
              </View>
            ) : null}
            <View style={[styles.totalRow, { marginTop: 2 }]}>
              <Text style={{ fontFamily: "Helvetica-Bold" }}>Balance Due</Text>
              <Text style={{ fontFamily: "Helvetica-Bold" }}>
                {formatPdfMoney(inv.balanceMinor, inv.currency)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.footerGrid}>
          <View style={styles.col}>
            <Text style={styles.sectionLabel}>Payment Details</Text>
            {inv.business.bankName ? (
              <Text style={styles.muted}>
                Bank: {inv.business.bankName} ({inv.business.accountName || inv.business.ownerName})
              </Text>
            ) : null}
            {inv.business.accountNumber ? (
              <Text style={styles.muted}>
                A/C: {inv.business.accountNumber} · IFSC: {inv.business.ifscCode || "—"}
              </Text>
            ) : null}
            {inv.business.upiId ? (
              <Text style={styles.muted}>UPI: {inv.business.upiId}</Text>
            ) : null}
          </View>

          <View style={styles.col}>
            <Text style={styles.sectionLabel}>Notes &amp; Terms</Text>
            {inv.notes ? <Text style={styles.muted}>{inv.notes}</Text> : null}
            {inv.terms ? <Text style={styles.muted}>{inv.terms}</Text> : null}
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function renderInvoicePdfBuffer(data: PdfInvoiceData): Promise<Buffer> {
  const buf = await renderToBuffer(<InvoicePdfDocument inv={data} />);
  return Buffer.from(buf);
}
