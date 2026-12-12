import { requirePermission } from "@/lib/auth";
import { createSalesReportPdf } from "@/lib/admin/informe-ventas";

export const dynamic = "force-dynamic";

// Informe de ventas del período en PDF (?from=AAAA-MM-DD&to=AAAA-MM-DD, hora de Cuba).
export async function GET(request: Request) {
  await requirePermission("reports.view");
  const url = new URL(request.url);
  const { bytes, filename } = await createSalesReportPdf(url.searchParams.get("from"), url.searchParams.get("to"));
  return new Response(bytes, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${url.searchParams.get("download") === "1" ? "attachment" : "inline"}; filename="${filename}"`,
      "cache-control": "no-store"
    }
  });
}
