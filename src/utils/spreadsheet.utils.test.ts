import { describe, expect, it } from "vitest";

import { createSpreadsheet, readSpreadsheet } from "./spreadsheet.utils";

describe("readSpreadsheet", () => {
  it("reads the rows written to an Excel file as text", async () => {
    const blob = await createSpreadsheet(["Name", "Code"], [["Andi", "007"]]);

    expect(await readSpreadsheet(new File([blob], "data.xlsx"))).toEqual([
      ["Name", "Code"],
      ["Andi", "007"],
    ]);
  });

  it("reads CSV, including quotes and the semicolons used by Indonesian Excel", async () => {
    const csv = '﻿Name;City\n"Andi; Budi";Bandung\n';

    expect(await readSpreadsheet(new File([csv], "data.csv"))).toEqual([
      ["Name", "City"],
      ["Andi; Budi", "Bandung"],
    ]);
  });

  it("explains which files are supported", async () => {
    await expect(readSpreadsheet(new File(["x"], "data.xls"))).rejects.toThrow(/\.xlsx.*\.csv/);
  });

  it("explains that a damaged Excel file cannot be read", async () => {
    await expect(readSpreadsheet(new File(["bukan excel"], "data.xlsx"))).rejects.toThrow(/could not be read/);
  });
});
