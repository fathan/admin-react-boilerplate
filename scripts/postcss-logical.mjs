/**
 * Mengubah properti kiri/kanan menjadi awal/akhir, mis. `ml-2` menghasilkan `margin-inline-start`. Tampilan LTR tidak
 * berubah, dan di RTL semuanya otomatis tercermin tanpa menulis kelas `ms-*`/`rtl:*` di tiap komponen.
 *
 * Yang tetap fisik: nilai 50%, karena dipasangkan dengan `-translate-x-1/2`, dan CSS milik paket di node_modules.
 */
const SIDE = { left: "start", right: "end" };

const CORNER = {
  "border-top-left-radius": "border-start-start-radius",
  "border-top-right-radius": "border-start-end-radius",
  "border-bottom-left-radius": "border-end-start-radius",
  "border-bottom-right-radius": "border-end-end-radius",
};

const toLogical = (prop) => {
  if (SIDE[prop]) return `inset-inline-${SIDE[prop]}`;
  if (CORNER[prop]) return CORNER[prop];
  return prop.replace(
    /^((?:scroll-)?(?:margin|padding)|border)-(left|right)(-width|-style|-color)?$/,
    (_, base, side, suffix = "") => `${base}-inline-${SIDE[side]}${suffix}`
  );
};

/** @returns {import('postcss').Plugin} */
export default function postcssLogical() {
  return {
    postcssPlugin: "postcss-logical-direction",
    Once(root, { result }) {
      if (/[\\/]node_modules[\\/]/.test(result.opts.from ?? "")) return;

      root.walkDecls((decl) => {
        if (decl.prop === "text-align") {
          decl.value = SIDE[decl.value] ?? decl.value;
        } else if (decl.value !== "50%") {
          decl.prop = toLogical(decl.prop);
        }
      });
    },
  };
}
