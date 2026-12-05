import { NextResponse } from "next/server";
import { getManageSession } from "@/lib/manage/auth";
import { buildPdfPayloadForInvoice } from "@/app/manage/invoices/actions";
import { renderInvoicePdfBuffer } from "@/lib/manage/pdf";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getManageSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const payload = await buildPdfPayloadForInvoice(id);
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
