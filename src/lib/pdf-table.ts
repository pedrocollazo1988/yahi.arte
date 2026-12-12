import { createReport } from "@/lib/pdf-report";

type Column = { label: string; width: number };

type PdfTableInput = {
  title: string;
  subtitle?: string;
  columns: Column[];
  rows: string[][];
  filename: string;
};

const numeric = /^(-?\$?-?[\d.,]+%?|[\d]+\/[\d∞-]+|-)$/;

/** Listados del panel en PDF (horizontal), con la misma cabecera y estilo que los informes. */
export async function createTablePdf({ title, subtitle, columns, rows, filename }: PdfTableInput) {
  const report = await createReport({ title, subtitle: `${subtitle ?? ""}${subtitle ? " · " : ""}${rows.length} registros`, landscape: true });
  // Las columnas que solo tienen números o importes se alinean a la derecha.
  const aligned = columns.map((column, index) => {
    const values = rows.map((row) => String(row[index] ?? "").trim()).filter((value) => value && value !== "-");
    return { ...column, align: values.length > 0 && values.every((value) => numeric.test(value)) ? ("right" as const) : ("left" as const) };
  });
  report.table(aligned, rows, { empty: "Sin datos" });
  return { bytes: await report.save(), filename };
}
