import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/manage/crypto.ts";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(10, 0, 0, 0);
  return d;
}

async function main() {
  const ownerEmail = (process.env.MANAGE_OWNER_EMAIL || "ruthwik@nagaruthwik.com").toLowerCase();
  const ownerPassword = process.env.MANAGE_OWNER_PASSWORD || "manage-dev-2026!";
  const ownerName = process.env.MANAGE_OWNER_NAME || "M. Nagaruthwik";

  if (ownerEmail !== "ruthwik@nagaruthwik.com") {
    await prisma.user.deleteMany({ where: { email: "ruthwik@nagaruthwik.com" } });
  }

  await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {
      name: ownerName,
      passwordHash: hashPassword(ownerPassword),
    },
    create: {
      email: ownerEmail,
      name: ownerName,
      passwordHash: hashPassword(ownerPassword),
    },
  });

  const existingClients = await prisma.client.count();
  if (existingClients > 0) {
    console.log("Manage database already seeded — skipping fixture creation.");
    return;
  }

  await prisma.businessProfile.create({
    data: {
      businessName: "M. Nagaruthwik Studio",
      ownerName,
      email: ownerEmail,
      phone: "+91 98480 12345",
      address: "Jubilee Hills, Road No. 36, Hyderabad, Telangana 500033",
      gstin: "36ABCDE1234F1Z5",
      pan: "ABCDE1234F",
      defaultCurrency: "INR",
      invoicePrefix: "MN-2026-",
      invoiceNextSeq: 11,
      defaultTerms: "Payment due within 14 days of invoice date. Late balances accrue 1.5% monthly.",
      defaultNotes: "Thank you for building with M. Nagaruthwik Studio.",
      bankName: "HDFC Bank",
      accountName: "M. Nagaruthwik",
      accountNumber: "50100482910482",
      ifscCode: "HDFC0001234",
      upiId: "ruthwik@okhdfcbank",
      gstEnabled: true,
      tdsEnabled: false,
      tdsBps: 1000,
    },
  });

  const maera = await prisma.client.create({
    data: {
      name: "Aarav Mehta",
      company: "Maéra Luxury Group",
      email: "aarav@maeraluxury.com",
      phone: "+91 98201 44120",
      address: "Banjara Hills, Hyderabad 500034",
      gstin: "36AAACM4421B1Z2",
      currency: "INR",
      paymentTermsDays: 14,
      source: "Referral",
      leadStage: "WON",
      status: "ACTIVE",
      nextFollowUpAt: daysFromNow(2),
      notes: "Multi-branch luxury salon & bridal academy. Prefers WhatsApp summaries before weekly calls.",
      contacts: {
        create: [
          { name: "Aarav Mehta", role: "Managing Director", email: "aarav@maeraluxury.com", phone: "+91 98201 44120", isPrimary: true },
          { name: "Divya Krishnan", role: "Operations Head", email: "divya@maeraluxury.com", phone: "+91 98201 44121", isPrimary: false },
        ],
      },
    },
  });

  const okasa = await prisma.client.create({
    data: {
      name: "Kavya Rao",
      company: "Okāsa Architecture Studio",
      email: "kavya@okasadesigns.in",
      phone: "+91 99001 78310",
      address: "Indiranagar, Bengaluru 560038",
      gstin: "29AABCO8821K1Z9",
      currency: "INR",
      paymentTermsDays: 14,
      source: "Portfolio Inquiry",
      leadStage: "WON",
      status: "ACTIVE",
      nextFollowUpAt: daysFromNow(-1),
      notes: "High-touch visual polish; strict typography & spacing QA.",
      contacts: {
        create: [
          { name: "Kavya Rao", role: "Principal Architect", email: "kavya@okasadesigns.in", phone: "+91 99001 78310", isPrimary: true },
        ],
      },
    },
  });

  const jeeva = await prisma.client.create({
    data: {
      name: "Dr. Siddharth Varma",
      company: "Jeeva Healthcare Ltd.",
      email: "siddharth@jeevahospital.com",
      phone: "+91 97045 61209",
      address: "Hanamkonda, Warangal 506001",
      gstin: "36AABCJ9920L1Z4",
      currency: "INR",
      paymentTermsDays: 30,
      source: "Direct",
      leadStage: "WON",
      status: "ACTIVE",
      nextFollowUpAt: daysFromNow(5),
      notes: "Monthly OPD & lab portal retainer. Invoices require PO reference.",
      contacts: {
        create: [
          { name: "Dr. Siddharth Varma", role: "Medical Director", email: "siddharth@jeevahospital.com", phone: "+91 97045 61209", isPrimary: true },
          { name: "Ramesh Naidu", role: "Accounts Manager", email: "accounts@jeevahospital.com", phone: "+91 97045 61215", isPrimary: false },
        ],
      },
    },
  });

  const netha = await prisma.client.create({
    data: {
      name: "Harshavardhan Reddy",
      company: "Netha Heritage & AgroMatrix",
      email: "harsha@nethasilks.com",
      phone: "+91 94401 33098",
      address: "Pochampally & Secunderabad, Telangana 500003",
      gstin: "36AAACN7731P1Z8",
      currency: "INR",
      paymentTermsDays: 14,
      source: "Inbound",
      leadStage: "NEGOTIATION",
      status: "ACTIVE",
      nextFollowUpAt: daysFromNow(0),
      notes: "Running headless silk storefront build; AgroMatrix Phase 2 ERP proposal under negotiation.",
      contacts: {
        create: [
          { name: "Harshavardhan Reddy", role: "Founder", email: "harsha@nethasilks.com", phone: "+91 94401 33098", isPrimary: true },
        ],
      },
    },
  });

  const p1 = await prisma.project.create({
    data: {
      clientId: maera.id,
      name: "Maéra Salon CRM & Booking Engine",
      code: "MAE-CRM",
      type: "SaaS & ERP",
      stage: "DEVELOPMENT",
      status: "ACTIVE",
      priority: "HIGH",
      billingType: "FIXED",
      budgetMinor: 45_000_000,
      currency: "INR",
      color: "#6B8E78",
      startDate: daysFromNow(-38),
      deadline: daysFromNow(18),
      repoUrl: "https://github.com/ruthwik/maera-crm",
      liveUrl: "https://maeraacademy.com",
      techStack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
    },
  });

  const p2 = await prisma.project.create({
    data: {
      clientId: maera.id,
      name: "Maéra Bridal Microsite",
      code: "MAE-WEB",
      type: "Web Experience",
      stage: "REVIEW",
      status: "ACTIVE",
      priority: "MEDIUM",
      billingType: "FIXED",
      budgetMinor: 12_000_000,
      currency: "INR",
      color: "#8D7B9B",
      startDate: daysFromNow(-21),
      deadline: daysFromNow(5),
      liveUrl: "https://bridal.maeraacademy.com",
      techStack: ["Next.js", "GSAP", "Tailwind CSS"],
    },
  });

  const p3 = await prisma.project.create({
    data: {
      clientId: okasa.id,
      name: "Okāsa Spatial Exhibition",
      code: "OKA-WEB",
      type: "Spatial Design",
      stage: "LAUNCH",
      status: "ACTIVE",
      priority: "HIGH",
      billingType: "FIXED",
      budgetMinor: 28_000_000,
      currency: "INR",
      color: "#9A7D65",
      startDate: daysFromNow(-45),
      deadline: daysFromNow(3),
      liveUrl: "https://okasadesigns.vercel.app",
      techStack: ["Next.js", "Lenis", "GSAP"],
    },
  });

  const p4 = await prisma.project.create({
    data: {
      clientId: jeeva.id,
      name: "Jeeva OPD & Portal Retainer",
      code: "JEE-RET",
      type: "Healthcare Retainer",
      stage: "MAINTENANCE",
      status: "ACTIVE",
      priority: "MEDIUM",
      billingType: "RETAINER",
      budgetMinor: 7_500_000,
      currency: "INR",
      color: "#5E7C94",
      startDate: daysFromNow(-90),
      deadline: daysFromNow(28),
      liveUrl: "https://www.jeevamultispecialityhospital.com",
      techStack: ["Next.js", "Prisma", "Docker"],
    },
  });

  const p5 = await prisma.project.create({
    data: {
      clientId: netha.id,
      name: "Netha Silks Headless Commerce",
      code: "NET-COM",
      type: "E-Commerce",
      stage: "DESIGN",
      status: "ACTIVE",
      priority: "HIGH",
      billingType: "FIXED",
      budgetMinor: 36_000_000,
      currency: "INR",
      color: "#A26D6D",
      startDate: daysFromNow(-14),
      deadline: daysFromNow(34),
      liveUrl: "https://www.nethasilksandco.com",
      techStack: ["Next.js", "Shopify API", "Redis"],
    },
  });

  const p6 = await prisma.project.create({
    data: {
      clientId: netha.id,
      name: "AgroMatrix Dispatch ERP",
      code: "AGR-ERP",
      type: "ERP Platform",
      stage: "PROPOSAL",
      status: "PAUSED",
      priority: "LOW",
      billingType: "FIXED",
      budgetMinor: 52_000_000,
      currency: "INR",
      color: "#6B6B68",
      startDate: daysFromNow(10),
      deadline: daysFromNow(75),
      techStack: ["Next.js", "PostgreSQL"],
    },
  });

  // Setup checklist & milestones on Maera CRM
  await prisma.checklistItem.createMany({
    data: [
      { projectId: p1.id, title: "Contract signed", category: "Setup", completed: true, orderIndex: 0 },
      { projectId: p1.id, title: "Advance payment received", category: "Setup", completed: true, orderIndex: 1 },
      { projectId: p1.id, title: "Brand & salon assets received", category: "Setup", completed: true, orderIndex: 2 },
      { projectId: p1.id, title: "Domain & DNS access verified", category: "Setup", completed: false, orderIndex: 3 },
      { projectId: p1.id, title: "Kickoff walkthrough done", category: "Setup", completed: true, orderIndex: 4 },
    ],
  });

  await prisma.milestone.createMany({
    data: [
      { projectId: p1.id, title: "Discovery & Booking Schema", dueDate: daysFromNow(-24), amountMinor: 15_000_000, status: "INVOICED", orderIndex: 0 },
      { projectId: p1.id, title: "Stylist Roster & Slot Engine", dueDate: daysFromNow(2), amountMinor: 15_000_000, status: "IN_PROGRESS", orderIndex: 1 },
      { projectId: p1.id, title: "WhatsApp Automation & QA Launch", dueDate: daysFromNow(18), amountMinor: 15_000_000, status: "PENDING", orderIndex: 2 },
      { projectId: p3.id, title: "Final Production Cutover", dueDate: daysFromNow(3), amountMinor: 14_000_000, status: "COMPLETED", orderIndex: 0 },
      { projectId: p5.id, title: "Fabric Zoom Prototype", dueDate: daysFromNow(9), amountMinor: 12_000_000, status: "IN_PROGRESS", orderIndex: 0 },
    ],
  });

  await prisma.scopeChange.create({
    data: {
      projectId: p1.id,
      title: "Branch Inventory Barcode Scanner",
      description: "Extra PWA view for front-desk stock check-ins.",
      amountMinor: 3_500_000,
      status: "APPROVED",
    },
  });

  // Tasks across Workflow columns
  await prisma.task.createMany({
    data: [
      { projectId: p1.id, title: "Implement conflict-free slot locking", status: "IN_PROGRESS", priority: "URGENT", dueDate: daysFromNow(0), estimateMinutes: 180, orderIndex: 0 },
      { projectId: p1.id, title: "Configure WhatsApp template webhook", status: "TODO", priority: "HIGH", dueDate: daysFromNow(1), estimateMinutes: 120, orderIndex: 1 },
      { projectId: p2.id, title: "Compress bridal lookbook WebP frames", status: "IN_REVIEW", priority: "MEDIUM", dueDate: daysFromNow(0), estimateMinutes: 60, orderIndex: 0 },
      { projectId: p3.id, title: "Verify custom domain SSL & OG tags", status: "TODO", priority: "HIGH", dueDate: daysFromNow(-1), estimateMinutes: 45, orderIndex: 0 },
      { projectId: p4.id, title: "Monthly OPD roster audit & backup", status: "TODO", priority: "MEDIUM", dueDate: daysFromNow(0), estimateMinutes: 90, recurrence: "MONTHLY", orderIndex: 0 },
      { projectId: p5.id, title: "Design weave provenance card grid", status: "BACKLOG", priority: "MEDIUM", dueDate: daysFromNow(6), estimateMinutes: 240, orderIndex: 0 },
      { projectId: p3.id, title: "Lenis smooth scroll inertia tuning", status: "DONE", priority: "LOW", dueDate: daysFromNow(-4), estimateMinutes: 90, completedAt: daysFromNow(-4), orderIndex: 0 },
    ],
  });

  // 10 Invoices in mixed statuses
  const inv1 = await prisma.invoice.create({
    data: {
      clientId: maera.id,
      projectId: p1.id,
      number: "MN-2026-0001",
      kind: "INVOICE",
      status: "PAID",
      issueDate: daysFromNow(-60),
      dueDate: daysFromNow(-46),
      currency: "INR",
      subtotalMinor: 15_000_000,
      taxMode: "CGST_SGST",
      taxMinor: 2_700_000,
      totalMinor: 17_700_000,
      paidMinor: 17_700_000,
      balanceMinor: 0,
      sentAt: daysFromNow(-60),
      viewedAt: daysFromNow(-59),
      viewCount: 3,
      items: {
        create: [{ description: "Maéra CRM — Phase 1 Advance & Architecture", hsnSac: "998314", quantity: 1, unitRateMinor: 15_000_000, taxRateBps: 1800, lineTotalMinor: 15_000_000 }],
      },
    },
  });

  const inv2 = await prisma.invoice.create({
    data: {
      clientId: okasa.id,
      projectId: p3.id,
      number: "MN-2026-0002",
      kind: "INVOICE",
      status: "PAID",
      issueDate: daysFromNow(-52),
      dueDate: daysFromNow(-38),
      currency: "INR",
      subtotalMinor: 14_000_000,
      taxMode: "IGST",
      taxMinor: 2_520_000,
      totalMinor: 16_520_000,
      paidMinor: 16_520_000,
      balanceMinor: 0,
      sentAt: daysFromNow(-52),
      viewedAt: daysFromNow(-51),
      viewCount: 2,
      items: {
        create: [{ description: "Okāsa Spatial Exhibition — Kickoff Milestone", hsnSac: "998314", quantity: 1, unitRateMinor: 14_000_000, taxRateBps: 1800, lineTotalMinor: 14_000_000 }],
      },
    },
  });

  const inv3 = await prisma.invoice.create({
    data: {
      clientId: jeeva.id,
      projectId: p4.id,
      number: "MN-2026-0003",
      kind: "INVOICE",
      status: "PAID",
      issueDate: daysFromNow(-40),
      dueDate: daysFromNow(-10),
      currency: "INR",
      subtotalMinor: 7_500_000,
      taxMode: "CGST_SGST",
      taxMinor: 1_350_000,
      totalMinor: 8_850_000,
      paidMinor: 8_850_000,
      balanceMinor: 0,
      sentAt: daysFromNow(-40),
      viewedAt: daysFromNow(-39),
      viewCount: 4,
      recurrence: "MONTHLY",
      items: {
        create: [{ description: "Jeeva Hospital — October Retainer", hsnSac: "998313", quantity: 1, unitRateMinor: 7_500_000, taxRateBps: 1800, lineTotalMinor: 7_500_000 }],
      },
    },
  });

  const inv4 = await prisma.invoice.create({
    data: {
      clientId: netha.id,
      projectId: p5.id,
      number: "MN-2026-0004",
      kind: "INVOICE",
      status: "PARTIALLY_PAID",
      issueDate: daysFromNow(-25),
      dueDate: daysFromNow(-11),
      currency: "INR",
      subtotalMinor: 18_000_000,
      taxMode: "CGST_SGST",
      taxMinor: 3_240_000,
      totalMinor: 21_240_000,
      paidMinor: 10_000_000,
      balanceMinor: 11_240_000,
      sentAt: daysFromNow(-25),
      viewedAt: daysFromNow(-24),
      viewCount: 5,
      items: {
        create: [{ description: "Netha Silks — 50% Kickoff & Discovery", hsnSac: "998314", quantity: 1, unitRateMinor: 18_000_000, taxRateBps: 1800, lineTotalMinor: 18_000_000 }],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      clientId: maera.id,
      projectId: p2.id,
      number: "MN-2026-0005",
      kind: "INVOICE",
      status: "OVERDUE",
      issueDate: daysFromNow(-22),
      dueDate: daysFromNow(-8),
      currency: "INR",
      subtotalMinor: 6_000_000,
      taxMode: "CGST_SGST",
      taxMinor: 1_080_000,
      totalMinor: 7_080_000,
      paidMinor: 0,
      balanceMinor: 7_080_000,
      sentAt: daysFromNow(-22),
      viewedAt: daysFromNow(-20),
      viewCount: 2,
      items: {
        create: [{ description: "Maéra Bridal Microsite — Design & Motion Build", hsnSac: "998314", quantity: 1, unitRateMinor: 6_000_000, taxRateBps: 1800, lineTotalMinor: 6_000_000 }],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      clientId: okasa.id,
      projectId: p3.id,
      number: "MN-2026-0006",
      kind: "INVOICE",
      status: "VIEWED",
      issueDate: daysFromNow(-5),
      dueDate: daysFromNow(9),
      currency: "INR",
      subtotalMinor: 14_000_000,
      taxMode: "IGST",
      taxMinor: 2_520_000,
      totalMinor: 16_520_000,
      paidMinor: 0,
      balanceMinor: 16_520_000,
      sentAt: daysFromNow(-5),
      viewedAt: daysFromNow(-4),
      viewCount: 3,
      items: {
        create: [{ description: "Okāsa Spatial Exhibition — Final Launch Milestone", hsnSac: "998314", quantity: 1, unitRateMinor: 14_000_000, taxRateBps: 1800, lineTotalMinor: 14_000_000 }],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      clientId: jeeva.id,
      projectId: p4.id,
      number: "MN-2026-0007",
      kind: "INVOICE",
      status: "SENT",
      issueDate: daysFromNow(-2),
      dueDate: daysFromNow(0),
      currency: "INR",
      subtotalMinor: 7_500_000,
      taxMode: "CGST_SGST",
      taxMinor: 1_350_000,
      totalMinor: 8_850_000,
      paidMinor: 0,
      balanceMinor: 8_850_000,
      sentAt: daysFromNow(-2),
      recurrence: "MONTHLY",
      items: {
        create: [{ description: "Jeeva Hospital — November Retainer", hsnSac: "998313", quantity: 1, unitRateMinor: 7_500_000, taxRateBps: 1800, lineTotalMinor: 7_500_000 }],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      clientId: maera.id,
      projectId: p1.id,
      number: "MN-2026-0008",
      kind: "INVOICE",
      status: "DRAFT",
      issueDate: daysFromNow(0),
      dueDate: daysFromNow(14),
      currency: "INR",
      subtotalMinor: 18_500_000,
      taxMode: "CGST_SGST",
      taxMinor: 3_330_000,
      totalMinor: 21_830_000,
      paidMinor: 0,
      balanceMinor: 21_830_000,
      items: {
        create: [
          { description: "Stylist Roster & Slot Engine Milestone", hsnSac: "998314", quantity: 1, unitRateMinor: 15_000_000, taxRateBps: 1800, lineTotalMinor: 15_000_000 },
          { description: "Scope Change — Branch Inventory Barcode Scanner", hsnSac: "998314", quantity: 1, unitRateMinor: 3_500_000, taxRateBps: 1800, lineTotalMinor: 3_500_000 },
        ],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      clientId: netha.id,
      projectId: p6.id,
      number: "MN-2026-0009",
      kind: "QUOTE",
      status: "SENT",
      issueDate: daysFromNow(-4),
      dueDate: daysFromNow(10),
      currency: "INR",
      subtotalMinor: 52_000_000,
      taxMode: "CGST_SGST",
      taxMinor: 9_360_000,
      totalMinor: 61_360_000,
      paidMinor: 0,
      balanceMinor: 61_360_000,
      sentAt: daysFromNow(-4),
      items: {
        create: [{ description: "AgroMatrix Dispatch & Inventory ERP — Full Build Proposal", hsnSac: "998314", quantity: 1, unitRateMinor: 52_000_000, taxRateBps: 1800, lineTotalMinor: 52_000_000 }],
      },
    },
  });

  await prisma.invoice.create({
    data: {
      clientId: maera.id,
      projectId: p2.id,
      number: "MN-2026-0010",
      kind: "INVOICE",
      status: "VOID",
      issueDate: daysFromNow(-30),
      dueDate: daysFromNow(-16),
      currency: "INR",
      subtotalMinor: 6_000_000,
      taxMode: "CGST_SGST",
      taxMinor: 1_080_000,
      totalMinor: 7_080_000,
      paidMinor: 0,
      balanceMinor: 0,
      voidedAt: daysFromNow(-23),
      voidReason: "Re-issued with updated GST billing address.",
      items: {
        create: [{ description: "Maéra Bridal Microsite (Superseded)", hsnSac: "998314", quantity: 1, unitRateMinor: 6_000_000, taxRateBps: 1800, lineTotalMinor: 6_000_000 }],
      },
    },
  });

  // Payments & allocations
  const pay1 = await prisma.payment.create({
    data: {
      clientId: maera.id,
      amountMinor: 17_700_000,
      currency: "INR",
      paidAt: daysFromNow(-47),
      method: "BANK_TRANSFER",
      reference: "NEFT-HDFC-992014",
      allocations: { create: [{ invoiceId: inv1.id, amountMinor: 17_700_000 }] },
    },
  });

  await prisma.payment.create({
    data: {
      clientId: okasa.id,
      amountMinor: 16_520_000,
      currency: "INR",
      paidAt: daysFromNow(-36),
      method: "BANK_TRANSFER",
      reference: "IMPS-ICICI-44102",
      allocations: { create: [{ invoiceId: inv2.id, amountMinor: 16_520_000 }] },
    },
  });

  await prisma.payment.create({
    data: {
      clientId: jeeva.id,
      amountMinor: 8_850_000,
      currency: "INR",
      paidAt: daysFromNow(-9),
      method: "BANK_TRANSFER",
      reference: "RTGS-SBI-71829",
      allocations: { create: [{ invoiceId: inv3.id, amountMinor: 8_850_000 }] },
    },
  });

  await prisma.payment.create({
    data: {
      clientId: netha.id,
      amountMinor: 10_000_000,
      currency: "INR",
      paidAt: daysFromNow(-12),
      method: "UPI",
      reference: "UPI-4319820192",
      allocations: { create: [{ invoiceId: inv4.id, amountMinor: 10_000_000 }] },
    },
  });

  // Expenses
  await prisma.expense.createMany({
    data: [
      { projectId: p1.id, date: daysFromNow(-20), category: "Infrastructure", vendor: "Neon PostgreSQL", description: "Pro database cluster", amountMinor: 165_000, taxMinor: 0, currency: "INR" },
      { projectId: p3.id, date: daysFromNow(-15), category: "Software", vendor: "Vercel", description: "Pro team seat allocation", amountMinor: 170_000, taxMinor: 0, currency: "INR" },
      { projectId: p5.id, date: daysFromNow(-6), category: "Assets", vendor: "Fontshare / Type Foundry", description: "Commercial webfont license", amountMinor: 450_000, taxMinor: 81_000, currency: "INR" },
    ],
  });

  // Calendar events
  await prisma.calendarEvent.createMany({
    data: [
      { projectId: p1.id, clientId: maera.id, title: "Maéra Slot Engine Demo", type: "MEETING", startsAt: daysFromNow(0), endsAt: new Date(daysFromNow(0).getTime() + 45 * 60_000), locationOrLink: "https://meet.google.com/abc-defg-hij" },
      { projectId: p3.id, clientId: okasa.id, title: "Okāsa Production Launch", type: "DEADLINE", startsAt: daysFromNow(3), allDay: true },
      { projectId: netha.id ? p5.id : null, clientId: netha.id, title: "AgroMatrix Proposal Follow-up", type: "FOLLOW_UP", startsAt: daysFromNow(0), allDay: true },
    ],
  });

  // Templates
  await prisma.template.createMany({
    data: [
      {
        kind: "CHECKLIST",
        name: "Standard Web Platform Onboarding",
        bodyOrJson: ["Contract signed", "Advance received", "Brand & copy assets received", "Domain & DNS access", "Kickoff walkthrough done"],
      },
      {
        kind: "EMAIL_REMINDER",
        name: "Polite Overdue Follow-up (+3 days)",
        subject: "Gentle reminder: Invoice {{invoice_number}} due {{due_date}}",
        bodyOrJson: {
          body: "Hi {{client_name}}, sharing a quick reminder that invoice {{invoice_number}} for {{amount}} is now past due. You can view and download the PDF anytime at {{public_link}}.",
        },
      },
      {
        kind: "INVOICE_NOTE",
        name: "Standard Indian Studio Terms",
        bodyOrJson: {
          terms: "Payment due within 14 days via NEFT/IMPS or UPI. Please share TDS certificate if applicable.",
        },
      },
    ],
  });

  // File links
  await prisma.fileLink.createMany({
    data: [
      { clientId: maera.id, projectId: p1.id, name: "Maéra CRM System Architecture", provider: "FIGMA", url: "https://figma.com/file/maera-crm-ui" },
      { clientId: maera.id, projectId: p1.id, name: "maera-crm repository", provider: "GITHUB", url: "https://github.com/ruthwik/maera-crm" },
      { clientId: okasa.id, projectId: p3.id, name: "Okāsa Brand & Architectural Photography", provider: "DRIVE", url: "https://drive.google.com/drive/folders/okasa-assets" },
    ],
  });

  // Activity & Notifications
  await prisma.activityLog.createMany({
    data: [
      { entityType: "PAYMENT", entityId: pay1.id, action: "PAYMENT_RECORDED", summary: "Recorded ₹1,77,000 payment from Maéra Luxury Group (MN-2026-0001)" },
      { entityType: "PROJECT", entityId: p1.id, action: "STAGE_CHANGED", summary: "Moved Maéra Salon CRM & Booking Engine to Development" },
      { entityType: "INVOICE", entityId: inv4.id, action: "INVOICE_VIEWED", summary: "Harshavardhan Reddy viewed invoice MN-2026-0004" },
      { entityType: "CLIENT", entityId: okasa.id, action: "FOLLOWUP_SCHEDULED", summary: "Follow-up scheduled with Kavya Rao for launch sign-off" },
    ],
  });

  await prisma.notification.createMany({
    data: [
      { type: "INVOICE_OVERDUE", title: "Invoice MN-2026-0005 is overdue", body: "Maéra Bridal Microsite (₹70,800) was due 8 days ago.", entityType: "INVOICE", linkHref: "/manage/invoices" },
      { type: "INVOICE_DUE", title: "Invoice MN-2026-0007 due today", body: "Jeeva Healthcare Ltd. November retainer (₹88,500).", entityType: "INVOICE", linkHref: "/manage/invoices" },
      { type: "FOLLOW_UP", title: "Follow-up due today: Harshavardhan Reddy", body: "AgroMatrix Dispatch ERP proposal check-in.", entityType: "CLIENT", entityId: netha.id, linkHref: `/manage/clients/${netha.id}` },
    ],
  });

  console.log("Seeded Manage workspace successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
