import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { defaultConfig } from "@chakra-ui/react";
import resolveConfig from "tailwindcss/resolveConfig";
import { describe, expect, it } from "vitest";

import { system } from "../../../../../components/ui/theme";
import tailwindConfig from "../../../../../../tailwind.config.js";
import { formatCssColor } from "./cssColor";
import * as data from "./tokenData";

/* Halaman Design System harus sama dengan yang diterapkan. Tes ini gagal saat konfigurasi berubah tanpa dokumentasinya. */

const { theme } = resolveConfig(tailwindConfig);
const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const indexCss = read("src/styles/index.css");
const toPx = (value) => (value.endsWith("rem") ? parseFloat(value) * 16 : parseFloat(value));

const listSources = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name).replaceAll("\\", "/");
    if (entry.isDirectory()) return path.endsWith("/DesignSystem") ? [] : listSources(path);
    return /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path) ? [path] : [];
  });
const sources = listSources("src").map((path) => ({ path, code: read(path) }));
const filesUsing = (pattern) => sources.filter(({ code }) => pattern.test(code)).map(({ path }) => path);

/** `bg-digital-blue-500` menjadi `theme.colors["digital-blue"][500]`. */
const resolveColor = (className) => {
  const name = className.replace(/^bg-/, "");
  const group = Object.keys(theme.colors)
    .filter((key) => name === key || name.startsWith(`${key}-`))
    .sort((a, b) => b.length - a.length)[0];
  const value = theme.colors[group];
  return typeof value === "string" ? value : value?.[name.slice(group.length + 1) || "DEFAULT"];
};

describe("colors", () => {
  const scales = { ...data.ACCENT_SCALES, ...data.FIXED_SCALES, ...data.EXTRA_SCALES };
  const tokens = [...data.SURFACE_TOKENS, ...data.SIDEBAR_TOKENS];

  it("lists classes that exist in the Tailwind config", () => {
    Object.values(scales).flat().forEach((className) => expect(resolveColor(className), className).toBeTruthy());
    tokens.forEach(({ className, variable }) => expect(resolveColor(className), className).toBe(`var(${variable})`));
  });

  it("documents every color added to Tailwind", () => {
    const documented = new Set([...Object.values(scales).flat(), ...tokens.map(({ className }) => className)]);
    const added = Object.entries(tailwindConfig.theme.extend.colors).flatMap(([group, value]) =>
      typeof value === "string"
        ? [`bg-${group}`]
        : Object.keys(value).map((step) => (step === "DEFAULT" ? `bg-${group}` : `bg-${group}-${step}`))
    );

    expect(added.filter((className) => !documented.has(className))).toEqual([]);
  });

  it("documents every CSS variable", () => {
    const root = indexCss.split(":root {")[1].split("\n}")[0];
    const defined = [...root.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name).sort();
    const documented = [...tokens, ...data.OTHER_VARIABLES].map(({ variable }) => variable);

    // --dark-tint berisi persentase, jadi dijelaskan di teks
    expect([...documented, "--dark-tint"].sort()).toEqual(defined);
  });

  it("documents every Chakra color token that was changed, and only dark mode changed", () => {
    const flatten = (node, path = []) =>
      node && "value" in node
        ? [[path.filter((part) => part !== "DEFAULT").join("."), node.value]]
        : Object.entries(node ?? {}).flatMap(([key, child]) => flatten(child, [...path, key]));
    const before = new Map(flatten(defaultConfig.theme.semanticTokens.colors));
    const changed = flatten(system._config.theme.semanticTokens.colors).filter(
      ([name, value]) => JSON.stringify(value) !== JSON.stringify(before.get(name))
    );

    expect(changed.map(([name]) => name).sort()).toEqual(data.CHAKRA_COLOR_TOKENS.map(({ token }) => token).sort());
    changed
      .filter(([name]) => before.has(name))
      .forEach(([name, value]) => expect(value._light ?? value.base, name).toBe(before.get(name)._light));
  });

  it("points surfaces to the Chakra token with the same dark value", () => {
    data.SURFACE_TOKENS.filter(({ chakra }) => chakra).forEach(({ variable, chakra }) => {
      const [group, name = "DEFAULT"] = chakra.split(".");
      expect(system._config.theme.semanticTokens.colors[group][name].value._dark).toBe(`var(${variable})`);
    });
  });

  it("is right about the scales nobody uses", () => {
    const uses = (scale) => filesUsing(new RegExp(`[a-z]-${scale}-(50|[1-9]00)\\b`));

    ["accent", "success", "warning", "error", "neutral"].forEach((scale) => expect(uses(scale), scale).toEqual([]));
    expect(uses("brand").filter((path) => !path.startsWith("src/pages/auth/"))).toEqual([]);
  });

  it("recommends pairs the app really uses", () => {
    [
      "text-gray-700 dark:text-gray-300",
      "text-gray-500 dark:text-gray-400",
      "text-red-600 dark:text-red-400",
      "border-gray-200 dark:border-white/10",
      "border-gray-300 dark:border-white/20",
    ].forEach((pair) => expect(sources.filter(({ code }) => code.includes(pair)).length, pair).toBeGreaterThan(5));
  });
});

describe("typography", () => {
  it("names the font that is applied", () => {
    expect(indexCss).toContain("family=Lexend+Deca:wght@100..900&display=swap");
    expect(indexCss).toMatch(/body \{[^}]*font-family: "Lexend Deca", sans-serif;/);
    expect(read("src/components/shared/organisms/AppChart/index.tsx")).toContain('"Lexend Deca", sans-serif');
    // Alasan `font-sans` dan `fontFamily="body"` dilarang
    expect(theme.fontFamily.sans.join()).not.toContain("Lexend");
    expect(system.token("fonts.body")).not.toContain("Lexend");
    expect(system.token("fonts.heading")).not.toContain("Lexend");
  });

  it("matches the sizes of Tailwind and Chakra", () => {
    data.FONT_SIZES.forEach(({ className, chakra }) => {
      const [size] = theme.fontSize[className.replace("text-", "")];
      expect(system.token(`fontSizes.${chakra}`), className).toBe(size);
    });
    expect(theme.fontSize["3xl"]).toEqual(["1.875rem", { lineHeight: "2.25rem" }]);
    expect(theme.fontSize).toHaveProperty("7xl");
    expect(theme.fontSize).toHaveProperty("9xl");
  });

  it("lists weights, line heights, and letter spacings that exist", () => {
    data.FONT_WEIGHTS.forEach(({ className }) => {
      const name = className.replace("font-", "");
      expect(system.token(`fontWeights.${name}`), className).toBe(theme.fontWeight[name]);
    });
    data.LINE_HEIGHTS.forEach((name) => expect(theme.lineHeight).toHaveProperty(name.replace("leading-", "")));
    data.LETTER_SPACINGS.forEach((name) => expect(theme.letterSpacing).toHaveProperty(name.replace("tracking-", "")));
  });

  it("describes where the large sizes are used", () => {
    expect(read("src/components/shared/molecules/UIPageHeader/index.tsx")).toContain('fontSize="3xl" fontWeight="bold"');
    expect(read("src/components/shared/organisms/AppEditor/index.tsx")).toContain("text-4xl");
    expect(read("src/components/shared/molecules/UIChatBubble/index.tsx")).toContain("isEmojiOnly) return <p className=\"text-5xl");
    expect(read("src/pages/auth/LoginSplitGradient/index.tsx")).toContain("text-6xl");
  });
});

describe("design tokens", () => {
  it("uses the default Tailwind spacing of 0.25rem per step", () => {
    data.SPACINGS.forEach(({ step, width }) => {
      expect(width).toBe(`w-${step}`);
      expect(theme.spacing[step]).toBe(`${Number(step) * 0.25}rem`);
    });
  });

  it("maps radii of the same size", () => {
    data.RADII.forEach(({ className, chakra }) => {
      const radius = theme.borderRadius[className.split("-")[1] ?? "DEFAULT"];
      expect(toPx(system.token(`radii.${chakra}`)), className).toBe(toPx(radius));
    });
  });

  it("lists every default shadow", () => {
    const names = Object.keys(theme.boxShadow).filter((name) => name !== "none" && name !== "inner");
    expect(data.SHADOWS).toEqual(names.map((name) => (name === "DEFAULT" ? "shadow" : `shadow-${name}`)));
  });

  it("matches the breakpoints of Tailwind and Chakra", () => {
    expect(Object.fromEntries(data.BREAKPOINTS.map(({ name, tailwind }) => [name, `${tailwind}px`]))).toEqual(theme.screens);
    expect(Object.fromEntries(data.BREAKPOINTS.map(({ name, chakra }) => [name, `${chakra}px`]))).toEqual(
      system._config.theme.breakpoints
    );
  });

  it("matches the layers of Chakra", () => {
    data.CHAKRA_LAYERS.forEach(({ token, value }) => expect(system.token(`zIndex.${token}`), token).toBe(value));
    const recipes = JSON.stringify(system._config.theme.slotRecipes);
    ["dialog", "drawer", "menu", "popover"].forEach((name) =>
      expect(recipes, name).toContain(`"--${name}-z-index":"zIndex.popover"`)
    );
  });

  it.each([...data.LAYERS, ...data.DURATIONS, ...data.LAYOUT_SIZES])("finds $source in $file", ({ file, source, value }) => {
    expect(read(file)).toContain(source);

    const [, prefix, arbitrary, name] = source.match(/^(z|duration|h|w|max-w)-(?:\[(\d+)(?:px)?\]|(.+))$/) ?? [];
    if (!prefix) return expect(source).toBe(`DURATION_MS = ${value}`);
    const scale = { z: "zIndex", duration: "transitionDuration", h: "height", w: "width", "max-w": "maxWidth" }[prefix];
    expect(arbitrary ? Number(arbitrary) : toPx(theme[scale][name])).toBe(value);
  });

  it("describes the page padding and the default transition", () => {
    expect(read("src/components/layouts/CmsLayout.tsx")).toContain("px-4 pb-8 pt-4 outline-none lg:px-8 lg:pt-6");
    expect(theme.transitionDuration.DEFAULT).toBe("150ms");
  });
});

describe("formatCssColor", () => {
  it.each([
    ["rgb(0, 102, 255)", "#0066ff"],
    ["rgba(255, 255, 255, 0.1)", "#ffffff 10%"],
    ["color(srgb 0.0549 0.051 0.0431)", "#0e0d0b"],
    ["color(srgb 1 1 1 / 0.5)", "#ffffff 50%"],
    ["color(srgb 1e-7 0 0)", "#000000"],
    ["transparent", "transparent"],
  ])("turns %s into %s", (value, expected) => expect(formatCssColor(value)).toBe(expected));
});
