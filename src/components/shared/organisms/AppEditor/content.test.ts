import { describe, expect, it } from "vitest";

import { parseEditorContent, serializeEditorContent } from "./content";

const paragraph = (text: string) => [{ type: "paragraph" as const, children: [{ text }] }];

describe("editor content", () => {
  it("reads back what it saved", () => {
    expect(parseEditorContent(serializeEditorContent(paragraph("Halo")))).toEqual(paragraph("Halo"));
  });

  it("saves an empty document as an empty text, so that required fields work", () => {
    expect(serializeEditorContent(paragraph("  "))).toBe("");
    expect(parseEditorContent("")).toEqual(paragraph(""));
  });

  it.each(["Teks lama", "[]", '[{"foo":1}]', "{}", "12"])("shows %j as plain text instead of failing", (value) => {
    expect(parseEditorContent(value)).toEqual(paragraph(value));
  });
});
