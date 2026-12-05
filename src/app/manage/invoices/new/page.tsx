import { requireOwner } from "@/lib/manage/auth";
import { getInvoiceBuilderData } from "@/lib/manage/invoice-builder-data";
import { InvoiceBuilder } from "@/components/manage/invoices/InvoiceBuilder";

export const dynamic = "force-dynamic";

export default async function ManageNewInvoicePage() {
  await requireOwner();
  const data = await getInvoiceBuilderData();

  return (
    <InvoiceBuilder
      clients={data.clients}
      projects={data.projects}
      business={data.business}
      todayIso={data.todayIso}
      defaultDueIso={data.defaultDueIso}
    />
  );
}
