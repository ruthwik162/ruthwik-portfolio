import { z } from "zod";

export const LEAD_STAGES = [
  "LEAD",
  "CONTACTED",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;

export const CLIENT_STATUSES = ["ACTIVE", "PROSPECT", "PAUSED", "ARCHIVED"] as const;

export const PROJECT_STAGES = [
  "DISCOVERY",
  "PROPOSAL",
  "CONTRACT",
  "KICKOFF",
  "DESIGN",
  "DEVELOPMENT",
  "REVIEW",
  "LAUNCH",
  "MAINTENANCE",
] as const;

export const PROJECT_STATUSES = ["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"] as const;
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const BILLING_TYPES = ["FIXED", "HOURLY", "RETAINER"] as const;
export const MILESTONE_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED", "INVOICED"] as const;
export const SCOPE_CHANGE_STATUSES = ["PROPOSED", "APPROVED", "INVOICED", "REJECTED"] as const;
export const FILE_PROVIDERS = ["DRIVE", "FIGMA", "GITHUB", "NOTION", "OTHER"] as const;
export const TASK_STATUSES = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"] as const;
export const RECURRENCE_TYPES = ["NONE", "WEEKLY", "MONTHLY"] as const;
export const CALENDAR_EVENT_TYPES = [
  "MEETING",
  "DEADLINE",
  "MILESTONE",
  "INVOICE_DUE",
  "FOLLOW_UP",
  "PERSONAL",
] as const;
export const INVOICE_KINDS = ["INVOICE", "QUOTE"] as const;
export const TAX_MODES = ["NONE", "CGST_SGST", "IGST"] as const;
export const INVOICE_RECURRENCES = ["NONE", "MONTHLY", "QUARTERLY"] as const;
export const PAYMENT_METHODS = ["UPI", "BANK_TRANSFER", "CARD", "CASH", "RAZORPAY"] as const;

export const CreateClientSchema = z.object({
  name: z.string().trim().min(1, "Contact name is required").max(120),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  email: z.string().trim().email("Valid email required").optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  gstin: z.string().trim().max(30).optional().or(z.literal("")),
  currency: z.string().trim().min(3).max(5).default("INR"),
  paymentTermsDays: z.coerce.number().int().min(0).max(180).default(14),
  source: z.string().trim().max(80).optional().or(z.literal("")),
  leadStage: z.enum(LEAD_STAGES).default("LEAD"),
  status: z.enum(CLIENT_STATUSES).default("PROSPECT"),
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
  nextFollowUpAt: z.string().trim().optional().or(z.literal("")),
  tags: z.string().trim().max(300).optional().or(z.literal("")),
});

export const UpdateClientSchema = CreateClientSchema.extend({
  id: z.string().cuid(),
});

export const CreateContactSchema = z.object({
  clientId: z.string().cuid(),
  name: z.string().trim().min(1, "Name is required").max(120),
  role: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email("Valid email required").optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  isPrimary: z.boolean().optional().default(false),
});

export const CreateNoteSchema = z.object({
  clientId: z.string().cuid().optional(),
  projectId: z.string().cuid().optional(),
  title: z.string().trim().min(1, "Title is required").max(160),
  content: z.string().trim().min(1, "Note content is required").max(8000),
});

export const CreateFileLinkSchema = z.object({
  clientId: z.string().cuid().optional(),
  projectId: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Name is required").max(160),
  provider: z.enum(FILE_PROVIDERS).default("OTHER"),
  url: z.string().trim().url("Must be a valid URL"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const CreateCommentSchema = z.object({
  entityType: z.enum(["CLIENT", "PROJECT", "TASK", "INVOICE", "PAYMENT", "EXPENSE", "MILESTONE"]),
  entityId: z.string().cuid(),
  body: z.string().trim().min(1, "Comment cannot be empty").max(2000),
});

export const MilestoneDraftSchema = z.object({
  title: z.string().trim().min(1).max(160),
  dueDate: z.string().trim().optional().or(z.literal("")),
  amountMajor: z.coerce.number().min(0).optional(),
});

export const CreateProjectSchema = z.object({
  clientId: z.string().cuid("Client is required"),
  name: z.string().trim().min(1, "Project name is required").max(160),
  code: z.string().trim().max(20).optional().or(z.literal("")),
  type: z.string().trim().min(1).max(80).default("Web Platform"),
  stage: z.enum(PROJECT_STAGES).default("DISCOVERY"),
  status: z.enum(PROJECT_STATUSES).default("ACTIVE"),
  priority: z.enum(PRIORITIES).default("MEDIUM"),
  billingType: z.enum(BILLING_TYPES).default("FIXED"),
  budgetMajor: z.coerce.number().min(0).default(0),
  hourlyRateMajor: z.coerce.number().min(0).optional(),
  currency: z.string().trim().min(3).max(5).default("INR"),
  color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#252525"),
  startDate: z.string().trim().optional().or(z.literal("")),
  deadline: z.string().trim().optional().or(z.literal("")),
  repoUrl: z.string().trim().url().optional().or(z.literal("")),
  liveUrl: z.string().trim().url().optional().or(z.literal("")),
  techStack: z.string().trim().max(300).optional().or(z.literal("")),
  includeDefaultChecklist: z.boolean().optional().default(true),
  milestones: z.array(MilestoneDraftSchema).optional().default([]),
});

export const UpdateProjectSchema = z.object({
  id: z.string().cuid(),
  name: z.string().trim().min(1).max(160),
  code: z.string().trim().max(20).optional().or(z.literal("")),
  type: z.string().trim().min(1).max(80),
  status: z.enum(PROJECT_STATUSES),
  priority: z.enum(PRIORITIES),
  billingType: z.enum(BILLING_TYPES),
  budgetMajor: z.coerce.number().min(0),
  hourlyRateMajor: z.coerce.number().min(0).optional(),
  color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/),
  startDate: z.string().trim().optional().or(z.literal("")),
  deadline: z.string().trim().optional().or(z.literal("")),
  repoUrl: z.string().trim().url().optional().or(z.literal("")),
  liveUrl: z.string().trim().url().optional().or(z.literal("")),
  techStack: z.string().trim().max(300).optional().or(z.literal("")),
});

export const CreateMilestoneSchema = z.object({
  projectId: z.string().cuid(),
  title: z.string().trim().min(1, "Milestone title is required").max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  dueDate: z.string().trim().optional().or(z.literal("")),
  amountMajor: z.coerce.number().min(0).optional(),
});

export const CreateScopeChangeSchema = z.object({
  projectId: z.string().cuid(),
  title: z.string().trim().min(1, "Title is required").max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  amountMajor: z.coerce.number().min(0),
});

export const CreateTaskSchema = z.object({
  projectId: z.string().cuid("Project is required"),
  title: z.string().trim().min(1, "Task title is required").max(200),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  status: z.enum(TASK_STATUSES).default("TODO"),
  priority: z.enum(PRIORITIES).default("MEDIUM"),
  dueDate: z.string().trim().optional().or(z.literal("")),
  estimateMinutes: z.coerce.number().int().min(0).max(100_000).optional(),
  recurrence: z.enum(RECURRENCE_TYPES).default("NONE"),
  labels: z.string().trim().max(300).optional().or(z.literal("")),
  attachmentLinks: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const UpdateTaskSchema = CreateTaskSchema.extend({
  id: z.string().cuid(),
});

export const MoveTaskSchema = z.object({
  taskId: z.string().cuid(),
  status: z.enum(TASK_STATUSES),
});

export const ManualTimeEntrySchema = z.object({
  projectId: z.string().cuid(),
  taskId: z.string().cuid().optional(),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  durationMinutes: z.coerce.number().int().min(1, "Minutes must be >= 1").max(1440),
  billable: z.boolean().default(true),
  startedAt: z.string().trim().optional().or(z.literal("")),
});

export const CreateCalendarEventSchema = z.object({
  title: z.string().trim().min(1, "Event title is required").max(160),
  type: z.enum(CALENDAR_EVENT_TYPES).default("MEETING"),
  projectId: z.string().cuid().optional().or(z.literal("")),
  clientId: z.string().cuid().optional().or(z.literal("")),
  startsAt: z.string().trim().min(1, "Start date/time is required"),
  endsAt: z.string().trim().optional().or(z.literal("")),
  allDay: z.boolean().default(false),
  locationOrLink: z.string().trim().max(300).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const UpdateCalendarEventSchema = CreateCalendarEventSchema.extend({
  id: z.string().cuid(),
});

export const RescheduleMilestoneSchema = z.object({
  milestoneId: z.string().cuid(),
  dueDate: z.string().trim().min(1),
});

export const InvoiceLineSchema = z.object({
  description: z.string().trim().min(1, "Item description is required").max(300),
  hsnSac: z.string().trim().max(20).optional().or(z.literal("")),
  quantity: z.coerce.number().positive("Quantity must be > 0"),
  unitRateMajor: z.coerce.number().min(0),
  taxRateBps: z.coerce.number().int().min(0).max(5000).default(1800),
  discountMajor: z.coerce.number().min(0).default(0),
  sourceType: z.string().trim().max(40).optional().or(z.literal("")),
  sourceId: z.string().trim().max(64).optional().or(z.literal("")),
});

export const SaveInvoiceSchema = z.object({
  id: z.string().cuid().optional(),
  clientId: z.string().cuid("Client is required"),
  projectId: z.string().cuid().optional().or(z.literal("")),
  kind: z.enum(INVOICE_KINDS).default("INVOICE"),
  issueDate: z.string().trim().min(1),
  dueDate: z.string().trim().min(1),
  currency: z.string().trim().min(3).max(5).default("INR"),
  taxMode: z.enum(TAX_MODES).default("CGST_SGST"),
  invoiceDiscountMajor: z.coerce.number().min(0).default(0),
  tdsBps: z.coerce.number().int().min(0).max(3000).default(0),
  recurrence: z.enum(INVOICE_RECURRENCES).default("NONE"),
  notes: z.string().trim().max(3000).optional().or(z.literal("")),
  terms: z.string().trim().max(3000).optional().or(z.literal("")),
  items: z.array(InvoiceLineSchema).min(1, "Add at least one line item"),
  revisionReason: z.string().trim().max(300).optional().or(z.literal("")),
});

export const RecordPaymentSchema = z.object({
  clientId: z.string().cuid().optional().or(z.literal("")),
  invoiceId: z.string().cuid().optional().or(z.literal("")),
  amountMajor: z.coerce.number().positive("Amount must be greater than 0"),
  currency: z.string().trim().min(3).max(5).default("INR"),
  paidAt: z.string().trim().min(1),
  method: z.enum(PAYMENT_METHODS).default("BANK_TRANSFER"),
  reference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  receiptUrl: z.string().trim().url().optional().or(z.literal("")),
});

export const AllocatePaymentSchema = z.object({
  paymentId: z.string().cuid(),
  invoiceId: z.string().cuid(),
  amountMajor: z.coerce.number().positive(),
});

export const CreateExpenseSchema = z.object({
  projectId: z.string().cuid().optional().or(z.literal("")),
  date: z.string().trim().min(1),
  category: z.string().trim().min(1).max(80),
  vendor: z.string().trim().min(1).max(120),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  amountMajor: z.coerce.number().positive("Amount must be > 0"),
  taxMajor: z.coerce.number().min(0).default(0),
  currency: z.string().trim().min(3).max(5).default("INR"),
  receiptUrl: z.string().trim().url().optional().or(z.literal("")),
});
