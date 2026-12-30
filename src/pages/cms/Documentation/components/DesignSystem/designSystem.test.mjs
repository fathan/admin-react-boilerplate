import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { defaultConfig } from "@chakra-ui/react";
import resolveConfig from "tailwindcss/resolveConfig";
import { describe, expect, it } from "vitest";

import { system } from "../../../../../components/ui/theme";
import tailwindConfig from "../../../../../../tailwind.config.js";
import { CHART_PALETTE } from "../../../../../components/shared/organisms/AppChart/utils";
import { documentationMenu } from "../../../../../components/layouts/Sidebar/documentation.menu";
import { blend, getContrast } from "./contrast";
import { formatCssColor, parseCssColor } from "./cssColor";
import * as guide from "./guideData";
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
    // Baris yang dijadikan komentar tidak berlaku, jadi tidak ikut dibaca
    const css = indexCss.replace(/\/\*[\s\S]*?\*\//g, "");
    const [, font] = css.match(/body \{[^}]*font-family: "([^"]+)", sans-serif;/);
    const [importLine] = css.match(/@import url\('https:\/\/fonts\.googleapis\.com[^\n]+/);
    const page = read("src/pages/cms/Documentation/components/DesignSystem/Typography/index.tsx");

    expect(importLine).toContain(`family=${font.replaceAll(" ", "+")}:`);
    expect(page).toContain(importLine);
    expect(page).toContain(`font-family: "${font}", sans-serif;`);
    expect(page).toContain(`<strong>${font}</strong>`);
    // Grafik digambar di canvas, jadi tidak mewarisi font dari CSS
    expect(read("src/components/shared/organisms/AppChart/index.tsx")).toContain(`"${font}", sans-serif`);
    // Alasan `font-sans` dan `fontFamily="body"` dilarang
    expect(theme.fontFamily.sans.join()).not.toContain(font);
    expect(system.token("fonts.body")).not.toContain(font);
    expect(system.token("fonts.heading")).not.toContain(font);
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

describe("guides", () => {
  const directory = "src/pages/cms/Documentation/components/DesignSystem";
  const pages = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "components")
    .map(({ name }) => ({ name, code: read(`${directory}/${name}/index.tsx`) }));
  const listPaths = (items) => items.flatMap(({ path, children }) => (children ? listPaths(children) : [path]));
  const menuPaths = listPaths(documentationMenu);

  it("adds every page to the menu and the routes", () => {
    const routes = read("src/routes/private/documentation.routes.tsx");
    pages.forEach(({ name }) => expect(routes).toContain(`components/DesignSystem/${name}"`));
    menuPaths
      .filter((path) => path.startsWith("/documentations/design-system/"))
      .forEach((path) => expect(routes).toContain(`path: "${path.split("/").pop()}"`));
    expect(menuPaths.filter((path) => path.startsWith("/documentations/design-system/"))).toHaveLength(pages.length);
  });

  it.each(pages)("links $name to existing pages, components, and files", ({ code }) => {
    [...code.matchAll(/<DocLink to="([^"]+)"/g)].forEach(([, to]) => expect(menuPaths).toContain(`/documentations/${to}`));

    const shared = ["atoms", "molecules", "organisms"].flatMap((group) => readdirSync(`src/components/shared/${group}`));
    const names = [...code.matchAll(/\b(?:Base|UI|App)[A-Z]\w+/g)].map(([name]) => name);
    expect(names.filter((name) => !shared.includes(name) && !filesUsing(new RegExp(`\\b${name}\\b`)).length)).toEqual([]);

    [...code.matchAll(/\bsrc\/[\w/.-]+\.(?:tsx?|css)\b/g)].forEach(([path]) => expect(() => read(path)).not.toThrow());
  });

  it("matches the button sizes of Chakra", () => {
    const { size: sizes } = defaultConfig.theme.recipes.button.variants;
    guide.BUTTON_SIZES.forEach(({ size, height, icon }) => {
      expect(toPx(system.token(`sizes.${sizes[size].h}`)), size).toBe(height);
      expect(toPx(system.token(`sizes.${sizes[size]._icon.width}`)), size).toBe(icon);
    });
  });

  it("matches the icon sizes of Tailwind", () => {
    guide.ICON_SIZES.forEach(({ className, px }) => {
      const [, height, width] = className.match(/^h-(\S+) w-(\S+)$/);
      expect(width).toBe(height);
      expect(toPx(theme.spacing[height])).toBe(px);
    });
  });

  it("lists the icons that are mirrored in RTL", () => {
    const [, selector] = indexCss.match(/\[dir="rtl"\] :is\((\.lucide-[^)]+)\)/);
    expect(guide.MIRRORED_ICONS.map((name) => `.lucide-${name}`)).toEqual(selector.split(", "));
  });

  // Batas 7 seri dan catatan kontrasnya diukur untuk palet ini. Ukur ulang sebelum mengganti isinya.
  it("describes the current chart palette", () => {
    expect(CHART_PALETTE).toEqual([
      "#3b82f6",
      "#10b981",
      "#f59e0b",
      "#ef4444",
      "#8b5cf6",
      "#06b6d4",
      "#ec4899",
      "#64748b",
    ]);
  });
});

describe("contrast", () => {
  const WHITE = [255, 255, 255, 1];

  it("follows the WCAG formula", () => {
    expect(getContrast([0, 0, 0, 1], WHITE)).toBeCloseTo(21);
    expect(getContrast(WHITE, WHITE)).toBe(1);
    // #767676 adalah abu-abu paling terang yang masih lolos 4,5:1 di atas putih
    expect(getContrast(parseCssColor("rgb(118, 118, 118)"), WHITE)).toBeCloseTo(4.54, 2);
  });

  it("blends transparent colors with what is behind them", () => {
    expect(blend([0, 0, 0, 0.5], WHITE)).toEqual([127.5, 127.5, 127.5, 1]);
    expect(parseCssColor("oklch(0.5 0.1 200)")).toBeNull();
  });
});
