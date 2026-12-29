import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";

import { documentationMenu } from "@/components/layouts/Sidebar/documentation.menu";
import type { NavChild } from "@/components/layouts/Sidebar";
import { renderWithProviders } from "@/test/test-utils";
import ModuleGeneratorDocumentation from ".";

const listPaths = (items: NavChild[]): (string | undefined)[] =>
  items.flatMap(({ path, children }) => (children ? listPaths(children) : [path]));

it("shows every input type, with links to pages that exist", () => {
  const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  renderWithProviders(
    <MemoryRouter>
      <ModuleGeneratorDocumentation />
    </MemoryRouter>
  );

  const links = screen.getAllByRole("link", { name: /^Dokumentasi / });
  expect(links).toHaveLength(23);
  const paths = listPaths(documentationMenu);
  links.forEach((link) => expect(paths).toContain(link.getAttribute("href")));
  expect(logError).not.toHaveBeenCalled();
  logError.mockRestore();
});
