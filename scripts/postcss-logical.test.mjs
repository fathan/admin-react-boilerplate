import postcss from "postcss";
import { describe, expect, it } from "vitest";

import postcssLogical from "./postcss-logical.mjs";

const run = async (css, from = "src/styles/index.css") =>
  (await postcss([postcssLogical()]).process(css, { from })).css;

describe("postcss-logical", () => {
  it.each([
    ["margin-left: 1px", "margin-inline-start: 1px"],
    ["padding-right: 1px", "padding-inline-end: 1px"],
    ["left: 0", "inset-inline-start: 0"],
    ["border-left-width: 1px", "border-inline-start-width: 1px"],
    ["border-top-right-radius: 1px", "border-start-end-radius: 1px"],
    ["text-align: right", "text-align: end"],
  ])("mirrors %s", async (input, output) => {
    expect(await run(`a { ${input} }`)).toBe(`a { ${output} }`);
  });

  it.each(["left: 50%", "text-align: center", "margin-top: 1px", "transition-property: margin-left"])(
    "keeps %s",
    async (input) => {
      expect(await run(`a { ${input} }`)).toBe(`a { ${input} }`);
    }
  );

  it("leaves the CSS of packages alone", async () => {
    expect(await run("a { left: 0 }", "/app/node_modules/leaflet/dist/leaflet.css")).toBe("a { left: 0 }");
  });
});
