export type InvoiceState =
  | "DRAFT"
  | "SENT"
  | "VIEWED"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE"
  | "VOID";

const ALLOWED_TRANSITIONS: Record<InvoiceState, ReadonlyArray<InvoiceState>> = {
  DRAFT: ["SENT", "VOID"],
  SENT: ["VIEWED", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"],
  VIEWED: ["PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"],
  PARTIALLY_PAID: ["PAID", "OVERDUE", "VOID"],
  OVERDUE: ["PARTIALLY_PAID", "PAID", "VOID"],
  PAID: ["VOID"],
  VOID: [],
};

export function canTransitionInvoiceStatus(from: InvoiceState, to: InvoiceState): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function formatInvoiceNumber(prefix: string, sequence: number, padLength = 4): string {
  const safeSeq = Math.max(1, Math.floor(sequence));
  return `${prefix}${String(safeSeq).padStart(padLength, "0")}`;
}

export function resolveInvoicePaymentStatus(params: {
  currentStatus: InvoiceState;
  totalMinor: number;
  paidMinor: number;
  dueDate: Date;
  now?: Date;
}): InvoiceState {
  if (params.currentStatus === "VOID" || params.currentStatus === "DRAFT") {
    return params.currentStatus;
  }
  const balance = Math.max(0, params.totalMinor - params.paidMinor);
  if (balance === 0 && params.totalMinor > 0) {
    return "PAID";
  }
  if (params.paidMinor > 0 && balance > 0) {
    return "PARTIALLY_PAID";
  }
  const now = params.now ?? new Date();
  if (params.dueDate.getTime() < now.getTime()) {
    return "OVERDUE";
  }
  return params.currentStatus === "VIEWED" ? "VIEWED" : "SENT";
}
