import { createElement } from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { requireSession } from "@/lib/auth/session";
import { getFullState } from "@/lib/sync/apply-changes";
import { ReportDocument } from "@/lib/pdf/report-document";

export async function GET() {
  const session = await requireSession();
  if (!session) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const { categories, items } = await getFullState();
  const generatedAt = new Date();

  const buffer = await renderToBuffer(
    createElement(ReportDocument, { categories, items, generatedAt }) as Parameters<
      typeof renderToBuffer
    >[0]
  );

  const filename = `stock-cafeteria-${generatedAt.toISOString().slice(0, 10)}.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
