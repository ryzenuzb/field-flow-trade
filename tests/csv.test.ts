import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { convertToCSV, escapeCSVCell } from "../src/lib/csv.ts";

describe("CSV injection protection", () => {
  for (const value of ["=1+1", "+SUM(A1:A2)", "-10+20", "@cmd", "  =HYPERLINK(\"x\")"]) {
    it(`neutralizes formula input ${value}`, () => {
      assert.equal(escapeCSVCell(value), `"'${value.replace(/"/g, '""')}"`);
    });
  }

  it("escapes quotes and keeps ordinary values unchanged", () => {
    assert.equal(escapeCSVCell('Pomidor, "Chala"'), '"Pomidor, ""Chala"""');
  });

  it("protects user, product and buyer fields in every exported row", () => {
    const csv = convertToCSV(
      [{ full_name: "=1+1", product_title: "+SUM(1)", buyer_name: "@cmd" }],
      ["full_name", "product_title", "buyer_name"],
    );
    assert.match(csv, /'=1\+1/);
    assert.match(csv, /'\+SUM\(1\)/);
    assert.match(csv, /'@cmd/);
  });
});
