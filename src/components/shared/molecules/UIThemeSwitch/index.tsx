import { Flex, Switch } from "@chakra-ui/react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/** Molecule: saklar mode terang dan gelap. */
const UIThemeSwitch = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Flex align="center" gap="2">
      {isDark ? <Moon size={16} /> : <Sun size={16} />}
      <Switch.Root checked={isDark} onCheckedChange={({ checked }) => setTheme(checked ? "dark" : "light")}>
        <Switch.HiddenInput aria-label="Dark mode" />
        <Switch.Control />
      </Switch.Root>
    </Flex>
  );
};

export default UIThemeSwitch;
