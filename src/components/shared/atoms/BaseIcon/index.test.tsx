import { render } from "@testing-library/react";
import { Bell } from "lucide-react";
import { FaBell } from "react-icons/fa6";
import { TbBell } from "react-icons/tb";
import { describe, expect, it } from "vitest";

import BaseIcon from ".";

const renderIcon = (icon: React.ReactElement) => render(icon).container.querySelector("svg")!;

describe("BaseIcon", () => {
  it.each([
    ["Lucide", Bell, "2"],
    ["Tabler", TbBell, "2"],
    ["Font Awesome", FaBell, "0"],
  ])("keeps the stroke that %s was drawn with", (_, icon, strokeWidth) => {
    expect(renderIcon(<BaseIcon icon={icon} />)).toHaveAttribute("stroke-width", strokeWidth);
  });

  it("uses the given size and stroke for icons of any library", () => {
    for (const icon of [Bell, TbBell]) {
      const svg = renderIcon(<BaseIcon icon={icon} size={32} strokeWidth={1} />);
      expect(svg).toHaveAttribute("width", "32");
      expect(svg).toHaveAttribute("stroke-width", "1");
    }
  });
});
