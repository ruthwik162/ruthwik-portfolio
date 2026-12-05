import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  ExpensesWorkspace,
  type ExpenseRow,
} from "@/components/manage/expenses/ExpensesWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageExpensesPage() {
  await requireOwner();

  const [rawExpenses, projects] = await Promise.all([
    db.expense.findMany({
      orderBy: { date: "desc" },
      include: { project: { select: { name: true } } },
    }),
    db.project.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonthMinor = rawExpenses
    .filter((e) => e.date >= startOfMonth)
    .reduce((s, e) => s + e.amountMinor, 0);

  const expenses: ExpenseRow[] = rawExpenses.map((e) => ({
    id: e.id,
    date: e.date.toISOString(),
    category: e.category,
    vendor: e.vendor,
    description: e.description,
    amountMinor: e.amountMinor,
    taxMinor: e.taxMinor,
    currency: e.currency,
    projectId: e.projectId,
    projectName: e.project?.name ?? null,
    receiptUrl: e.receiptUrl,
  }));

  return (
    <ExpensesWorkspace
      expenses={expenses}
      projects={projects}
      todayIso={now.toISOString().slice(0, 10)}
      thisMonthMinor={thisMonthMinor}
    />
  );
}
