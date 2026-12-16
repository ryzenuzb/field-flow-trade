const FORMULA_PREFIX = /^[\s\uFEFF]*[=+\-@]/;

export const escapeCSVCell = (value: unknown): string => {
  if (value === null || value === undefined) return "";

  let text = String(value);
  if (FORMULA_PREFIX.test(text)) text = `'${text}`;

  return `"${text.replace(/"/g, '""')}"`;
};

export const convertToCSV = (
  data: Record<string, unknown>[],
  headers: string[],
): string => {
  const headerRow = headers.map(escapeCSVCell).join(",");
  const rows = data.map((item) =>
    headers.map((header) => escapeCSVCell(item[header])).join(","),
  );
  return [headerRow, ...rows].join("\n");
};
