import autoprefixer from "autoprefixer";
import tailwindcss from "tailwindcss";

import postcssLogical from "./scripts/postcss-logical.mjs";

export default {
  plugins: [tailwindcss(), postcssLogical(), autoprefixer()],
};
