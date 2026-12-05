import { NextResponse } from "next/server";
import { db } from "@/lib/manage/db";
import { buildPdfPayloadForInvoice } from "@/app/manage/invoices/actions";
import { renderInvoicePdfBuffer } from "@/lib/manage/pdf";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const invoice = await db.invoice.findFirst({
    where: { publicToken: token, deletedAt: null },
    select: { id: true },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const payload = await buildPdfPayloadForInvoice(invoice.id);
  if (!payload) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const pdfBuffer = await renderInvoicePdfBuffer(payload);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${payload.number}.pdf"`,
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
