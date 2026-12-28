import { Flex, Switch } from "@chakra-ui/react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { runThemeTransition } from "@/utils/themeTransition.utils";

/** Molecule: saklar mode terang dan gelap. */
const UIThemeSwitch = () => {
  // `resolvedTheme`, bukan `theme`: nilai `theme` bisa "system".
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Flex align="center" gap="2">
      {isDark ? <Moon size={16} /> : <Sun size={16} />}
      <Switch.Root checked={isDark} onCheckedChange={({ checked }) => runThemeTransition(() => setTheme(checked ? "dark" : "light"))}>
        <Switch.HiddenInput aria-label="Dark mode" />
        <Switch.Control />
      </Switch.Root>
    </Flex>
  );
};

export default UIThemeSwitch;
